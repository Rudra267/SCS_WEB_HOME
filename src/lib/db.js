import "server-only";

import pg from "pg";

const { Pool } = pg;
const CMS_SCHEMA = "cms_managment";

function getDatabaseConfig() {
  const requiredVariables = [
    "DB_HOST",
    "DB_PORT",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
  ];
  const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable],
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing database environment variables: ${missingVariables.join(", ")}`,
    );
  }

  const port = Number(process.env.DB_PORT);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT must be a valid TCP port.");
  }

  const configuredSchema = process.env.DB_SCHEMA || CMS_SCHEMA;
  if (![CMS_SCHEMA, "cms_management"].includes(configuredSchema)) {
    throw new Error(`This application may only use the ${CMS_SCHEMA} schema.`);
  }

  return {
    host: process.env.DB_HOST,
    port,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : false,
    options: `-c search_path=${CMS_SCHEMA} -c statement_timeout=10000`,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    max: 10,
  };
}

function createPool() {
  const pool = new Pool(getDatabaseConfig());

  pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error", error);
  });

  return pool;
}

const globalForDatabase = globalThis;
const pool = globalForDatabase.__cmsDatabasePool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.__cmsDatabasePool = pool;
}

export async function queryCms(text, values = []) {
  return pool.query(text, values);
}

export async function checkDatabaseConnection() {
  const result = await queryCms(
    "select current_database() as database, current_schema() as schema",
  );
  const connection = result.rows[0];

  if (connection.schema !== CMS_SCHEMA) {
    throw new Error(
      `Expected PostgreSQL schema ${CMS_SCHEMA}, received ${connection.schema ?? "none"}.`,
    );
  }

  return connection;
}
