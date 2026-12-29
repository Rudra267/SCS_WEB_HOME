"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./PreFooterCTA.module.css";
import { ArrowRight } from "lucide-react";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

export default function PreFooterCTA() {
  const containerRef = useRef(null);
  const [content, setContent] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admissions-cta", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to load admissions CTA.");
        return payload;
      })
      .then((payload) => setContent(payload.section))
      .catch((error) => { if (error.name !== "AbortError") setContent(null); });
    return () => controller.abort();
  }, []);

  useGSAP(() => {
    gsap.from(containerRef.current, {
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 80%",
      },
      opacity: 0,
      scale: 0.95,
      duration: 0.8,
      ease: "power2.out",
    });
  }, { scope: containerRef });

  return (
    <section 
      className={styles.section}
      ref={containerRef}
    >
      <div className={styles.container}>
        
        {content?.image_url && <img src={content.image_url} alt={content.image_name || content.heading} className={styles.studentsImg} />}
        <div className={styles.overlay}></div>

        <div className={styles.content}>
          <span className={styles.eyebrow}>{content?.subheading}</span>
          <h2 className={styles.title}>{content?.heading}</h2>
          <p className={styles.subtitle}>{content?.description}</p>
          <button className={styles.applyBtn} onClick={() => content?.button_link && (window.location.href = content.button_link)}>
            {content?.button_text} <ArrowRight size={18} />
          </button>
        </div>

        <div className={styles.admissionBlock}>
          <div>
            <span className={styles.admTitle}>{content?.badge_title}</span>
            <span className={styles.admYear}>{content?.badge_year}</span>
          </div>
          <button className={styles.circleBtn} onClick={() => content?.badge_link && (window.location.href = content.badge_link)}><ArrowRight size={20} color="#04061A" /></button>
        </div>

      </div>
    </section>
  );
}
