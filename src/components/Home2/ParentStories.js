"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./ParentStories.module.css";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { Play, Star, ArrowRight, ArrowLeft } from "lucide-react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

export default function ParentStories() {
  const containerRef = useRef(null);
  const [stories, setStories] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/parent-stories-news", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to load parent stories.");
        return payload;
      })
      .then((payload) => setStories(payload.stories))
      .catch((error) => { if (error.name !== "AbortError") setStories([]); });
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
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>PARENT STORIES</span>
          <h2 className={styles.title}>Voices That Inspire</h2>
        </div>
      </div>

      <div className={styles.sliderContainer}>
        <Swiper
          modules={[Navigation, Pagination]}
          spaceBetween={15}
          slidesPerView={2.2}
          navigation={{
            nextEl: `.${styles.nextNavBtn}`,
          }}
          pagination={{ clickable: true, el: `.${styles.customPagination}` }}
          className={styles.swiper}
        >
          {stories.map((story) => (
            <SwiperSlide key={story.id}>
              <div 
                className={styles.storyCard} 
                style={story.image_url ? { backgroundImage: `url(${story.image_url})` } : undefined}
              >
                <div className={styles.overlay}></div>
                
                <button className={styles.playBtn}>
                  <Play fill="white" size={20} />
                </button>

                <div className={styles.cardContent}>
                  <p className={styles.quote}>&quot;{story.quote}&quot;</p>
                  <div className={styles.cardFooter}>
                    <span className={styles.author}>- {story.author}</span>
                    <div className={styles.stars}>
                  {[...Array(story.stars || 0)].map((_, i) => (
                        <Star key={i} size={10} fill="#EAB308" color="#EAB308" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
          
          {/* Custom Navigation & Pagination overlap */}
          <button className={styles.nextNavBtn}>
            <ArrowRight size={20} />
          </button>
          
        </Swiper>
        <div className={styles.customPagination}></div>
      </div>
    </div>
  );
}
