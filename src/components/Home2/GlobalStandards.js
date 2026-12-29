"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Globe, Lightbulb, ShieldCheck, Cpu } from "lucide-react";
import styles from "./GlobalStandards.module.css";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

const icons = [Globe, Lightbulb, ShieldCheck, Cpu];

export default function GlobalStandards({ selectedBranchId }) {
  const containerRef = useRef(null);
  const [content, setContent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const query = selectedBranchId ? `?branchId=${encodeURIComponent(selectedBranchId)}` : "";

    fetch(`/api/global-standards${query}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.error || "Unable to load Global Standards content.");
        return payload;
      })
      .then(setContent)
      .catch((loadError) => {
        if (loadError.name !== "AbortError") setError(loadError.message);
      });

    return () => controller.abort();
  }, [selectedBranchId]);

  useGSAP(() => {
    // Header animation
    gsap.from(".globalHeader", {
      scrollTrigger: {
        trigger: ".globalHeader",
        start: "top 90%",
      },
      opacity: 0,
      y: -20,
      duration: 0.7,
    });

    // Grid staggering animation
    gsap.from(".globalCard", {
      scrollTrigger: {
        trigger: ".globalGrid",
        start: "top 85%",
      },
      opacity: 0,
      y: 30,
      duration: 0.6,
      stagger: 0.2,
      ease: "power2.out",
    });
  }, { scope: containerRef });

  return (
    <section className={styles.globalStandards} ref={containerRef}>
      {/* Background Orbs */}
      <div className={styles.bgGlowTop} />
      <div className={styles.bgGlowBottom} />

      <div className={styles.container}>
        <div className={`${styles.header} globalHeader`}>
          <span className={styles.eyebrow}>{content?.section?.subheading || "WORLD CLASS"}</span>
          <h2 className={styles.title}>{content?.section?.heading || "Global Standards of Education"}</h2>
          <p className={styles.subtitle}>{content?.section?.description || (error || "Loading Global Standards content…")}</p>
        </div>

        <div className={`${styles.grid} globalGrid`}>
          {(content?.cards || []).map((card, index) => {
            const Icon = icons[index % icons.length];
            const cardClass = index === 0 ? styles.cardLarge : index === 3 ? styles.cardWide : "";
            const iconClass = [styles.iconBlue, styles.iconYellow, styles.iconGreen, styles.iconPurple][index % 4];
            return (
              <div key={card.id} className={`${styles.card} ${cardClass} globalCard`}>
                <div className={index === 3 ? styles.cardContent : undefined}>
                  <div className={styles.iconWrapper}><Icon size={28} className={iconClass} /></div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
                {index === 0 && <div className={styles.cardImageGlow} />}
                {index === 3 && <div className={styles.techGraphic}><div className={styles.dotGrid} /></div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
