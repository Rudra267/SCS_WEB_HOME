"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./Milestones.module.css";
import { Trophy, Star, Users, GraduationCap } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function Milestones() {
  const containerRef = useRef(null);
  const numberRefs = useRef([]);
  const [statistics, setStatistics] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/statistics", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to load statistics.");
        return payload;
      })
      .then((payload) => setStatistics(payload.cards))
      .catch((error) => { if (error.name !== "AbortError") setStatistics([]); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    statistics.forEach((stat, index) => {
      const node = numberRefs.current[index];
      const target = Number.parseInt(stat.value, 10);
      if (!node || Number.isNaN(target)) return;
      gsap.fromTo(node, { innerText: 0 }, { innerText: target, duration: 2, ease: "power2.out", snap: { innerText: 1 }, scrollTrigger: { trigger: ".statsGrid", start: "top 85%" } });
    });
  }, [statistics]);

  useGSAP(() => {
    // Container Entrance
    gsap.from(containerRef.current, {
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 80%",
      },
      opacity: 0,
      y: 50,
      duration: 1,
      ease: "power3.out",
    });

    // Staggered Stat Cards
    gsap.from(".statCard", {
      scrollTrigger: {
        trigger: ".statsGrid",
        start: "top 85%",
      },
      opacity: 0,
      y: 40,
      duration: 0.8,
      stagger: 0.15,
      ease: "back.out(1.2)",
    });

    // Staggered Awards Grid with 3D Reveal
    gsap.from(".awardCard", {
      scrollTrigger: {
        trigger: ".awardsGrid",
        start: "top 85%",
      },
      opacity: 0,
      y: 50,
      rotationX: -45,
      transformOrigin: "top center",
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out",
    });

  }, { scope: containerRef });

  return (
    <div className={styles.container} ref={containerRef}>
      
      {/* Background Glowing Blobs */}
      <div className={styles.bgElements}>
        <div className={`${styles.glowBlob} ${styles.glow1}`}></div>
        <div className={`${styles.glowBlob} ${styles.glow2}`}></div>
      </div>

      {/* Header */}
      <div className={styles.header}>
        <span className={styles.eyebrow}>ACHIEVEMENTS</span>
        <h2 className={styles.title}>A Legacy of Excellence</h2>
        <p className={styles.subtitle}>
          Decades of commitment to shaping brilliant minds and achieving extraordinary outcomes globally.
        </p>
      </div>

      {/* Large Stats */}
      <div className={`${styles.statsGrid} statsGrid`}>
        {statistics.map((stat, index) => {
          const Icon = stat.icon === "people" ? Users : stat.icon === "cap" ? GraduationCap : Trophy;
          return (
            <div className={`${styles.statCard} statCard`} key={stat.id}>
              <div className={styles.iconWrapper} style={{ background: stat.color, boxShadow: `0 10px 20px ${stat.color}33` }}><Icon color="white" size={32} /></div>
              <div className={styles.numberWrapper}>
                <span className={styles.number} ref={(node) => { numberRefs.current[index] = node; }}>{stat.value}</span>
                <span className={styles.suffix} style={{ color: stat.color }}>{stat.suffix}</span>
              </div>
              <span className={styles.label}>{stat.label}</span>
            </div>
          );
        })}
      </div>

      {/* Awards */}

    </div>
  );
}
