"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./FacilitiesRadial.module.css";
import { ArrowRight, Trophy, FlaskConical, Building, Bus, BookOpen } from "lucide-react";
import libraryImage from "@/imgs/about/our_journey.jpg";
import visionImage from "@/imgs/about/vision.jpg";
import missionImage from "@/imgs/about/mission.jpg";
import whoWeAreImage from "@/imgs/about/who_we_are.jpg";

gsap.registerPlugin(ScrollTrigger);

const localFacilityImages = {
  "our_journey.jpg": libraryImage.src,
  "vision.jpg": visionImage.src,
  "mission.jpg": missionImage.src,
  "who_we_are.jpg": whoWeAreImage.src,
};
const facilityIcons = [
  <FlaskConical size={24} color="#f59e0b" key="lab" />,
  <Trophy size={24} color="#3b82f6" key="sports" />,
  <BookOpen size={24} color="#10b981" key="library" />,
  <Building size={24} color="#8b5cf6" key="hostel" />,
  <Bus size={24} color="#ec4899" key="transport" />,
];

export default function FacilitiesRadial() {
  const containerRef = useRef(null);
  const galleryRef = useRef(null);
  const [activeCard, setActiveCard] = useState(0);
  const [facilities, setFacilities] = useState([]);
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/facilities", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to load facilities.");
        return payload;
      })
      .then((payload) => {
        setFacilities(payload.cards.map((card, index) => ({
          ...card,
          title: card.heading || card.title,
          desc: card.description,
          icon: facilityIcons[index % facilityIcons.length],
          image: card.background_image || localFacilityImages[card.image_name] || "",
          fallbackImage: localFacilityImages[card.image_name] || "",
        })));
      })
      .catch((error) => {
        if (error.name !== "AbortError") setFacilities([]);
      });
    return () => controller.abort();
  }, []);

  useGSAP(() => {
    // Entrance Animation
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

    // Gallery staggered entrance
    gsap.from(".facilityCard", {
      scrollTrigger: {
        trigger: galleryRef.current,
        start: "top 85%",
      },
      opacity: 0,
      x: 50,
      duration: 0.8,
      stagger: 0.1,
      ease: "power2.out",
    });
  }, { scope: containerRef });

  // Handle accordion hover using GSAP
  const handleMouseEnter = (index) => {
    setActiveCard(index);
    const cards = gsap.utils.toArray(".facilityCard");
    const desc = gsap.utils.toArray(".cardDesc");

    gsap.to(cards, {
      flex: (i) => (i === index ? 4 : 1),
      duration: 0.6,
      ease: "power3.out",
    });

    gsap.to(desc, {
      opacity: (i) => (i === index ? 1 : 0),
      y: (i) => (i === index ? 0 : 20),
      duration: 0.4,
      delay: (i) => (i === index ? 0.2 : 0),
      ease: "power2.out",
    });
  };

  return (
    <div className={styles.container} ref={containerRef}>
      
      {/* Header Area */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <span className={styles.eyebrow}>WORLD CLASS FACILITIES</span>
          <h2 className={styles.title}>Nurturing Growth <br /> Beyond Academics</h2>
        </div>
        
        <button className={styles.exploreBtn}>
          Explore All Facilities <ArrowRight size={18} />
        </button>
      </div>

      {/* Interactive Gallery */}
      <div className={styles.gallery} ref={galleryRef}>
        {facilities.map((facility, index) => (
          <div 
            key={facility.id}
            className={`${styles.card} ${!facility.image || failedImages[facility.id] === "hidden" ? styles.cardNoImage : ""} facilityCard`}
            style={{ flex: index === activeCard ? 4 : 1 }}
            onMouseEnter={() => handleMouseEnter(index)}
          >
            {(failedImages[facility.id] || facility.image) && failedImages[facility.id] !== "hidden" && (
              <img
                src={failedImages[facility.id] || facility.image}
                alt={facility.title}
                className={styles.cardImage}
                onError={() => setFailedImages((current) => ({
                  ...current,
                  [facility.id]: facility.fallbackImage && current[facility.id] !== facility.fallbackImage
                    ? facility.fallbackImage
                    : "hidden",
                }))}
              />
            )}
            {facility.image && failedImages[facility.id] !== "hidden" && <div className={styles.cardOverlay}></div>}
            
            <div className={styles.cardContent}>
              <div className={styles.iconWrapper}>
                {facility.icon}
              </div>
              <div>
                <h3 className={`${styles.cardTitle} ${index === activeCard ? styles.cardTextActive : ""}`}>
                  {facility.title}
                </h3>
                <p 
                  className={`${styles.cardDesc} ${index === activeCard ? styles.cardTextActive : ""} cardDesc`}
                  style={{ 
                    opacity: index === activeCard ? 1 : 0, 
                    transform: `translateY(${index === activeCard ? '0px' : '20px'})` 
                  }}
                >
                  {facility.desc}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
