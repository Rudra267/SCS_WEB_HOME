import "server-only";

import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const bucket = process.env.AWS_S3_BUCKET || process.env.S3_BUCKET || "schoolnewinfra";
const region = process.env.AWS_REGION || "ap-south-1";
const allowedHost = `${bucket}.s3.${region}.amazonaws.com`;

const client = new S3Client({
  region,
  ...(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? {
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      }
    : {}),
});

export async function signCmsImage(url) {
  if (!url) return url;

  const parsed = new URL(url);
  if (parsed.hostname !== allowedHost) return url;

  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: decodeURIComponent(parsed.pathname.replace(/^\//, "")),
    }),
    { expiresIn: 3600 },
  );
}
