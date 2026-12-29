"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./NewsEvents.module.css";
import { ArrowRight, ChevronRight, Play } from "lucide-react";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

export default function NewsEvents() {
  const containerRef = useRef(null);
  const [newsList, setNewsList] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/parent-stories-news", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to load news.");
        return payload;
      })
      .then((payload) => setNewsList(payload.news))
      .catch((error) => { if (error.name !== "AbortError") setNewsList([]); });
    return () => controller.abort();
  }, []);

  useGSAP(() => {
    gsap.from(containerRef.current, {
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 80%",
      },
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: "power2.out",
    });
  }, { scope: containerRef });

  return (
    <div 
      className={styles.bentoCard}
      ref={containerRef}
    >
      
      {/* Header */}
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>NEWS & EVENTS</span>
          <h2 className={styles.title}>Stay Updated With<br/>Our Latest Happenings</h2>
        </div>
        <button className={styles.viewAllBtn}>
          View All <ArrowRight size={16} />
        </button>
      </div>

      <div className={styles.contentGrid}>
        
        {/* Left Featured Item */}
        {newsList[0] && <div className={styles.featuredCard} style={newsList[0].image_url ? { backgroundImage: `url(${newsList[0].image_url})` } : undefined}>
          <div className={styles.overlay}></div>
          <button className={styles.playBtn}>
            <Play fill="white" size={20} />
          </button>
          <div className={styles.featuredContent}>
            <h3>{newsList[0].title}</h3>
            <span className={styles.date}>{newsList[0].event_date}</span>
            <p>{newsList[0].description}</p>
          </div>
          <div className={styles.featuredArrow}>
            <ArrowRight size={16} />
          </div>
        </div>}

        {/* Right List Items */}
        <div
          className={styles.listContainer}
          onWheel={(event) => {
            const list = event.currentTarget;
            if (list.scrollHeight <= list.clientHeight) return;
            event.preventDefault();
            event.stopPropagation();
            list.scrollTop += event.deltaY;
          }}
        >
          {newsList.slice(1).map((item) => (
            <div key={item.id} className={styles.listItem}>
              <div 
                className={styles.listImg} 
                style={item.image_url ? { backgroundImage: `url(${item.image_url})` } : undefined}
              />
              <div className={styles.listContent}>
                <h4>{item.title}</h4>
                <span>{item.event_date}</span>
              </div>
              <ChevronRight size={16} className={styles.listArrow} />
            </div>
          ))}
        </div>

      </div>

    </div>
  );
}
