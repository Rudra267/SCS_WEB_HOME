"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Grid, Navigation } from "swiper/modules";
import { ArrowLeft, ArrowRight, ArrowRight as ArrowRightSmall, BookOpen, Users, Trophy, Lightbulb, Globe, Laptop } from "lucide-react";
import "swiper/css";
import "swiper/css/grid";
import "swiper/css/navigation";
import styles from "./ChooseUs.module.css";
import whoWeAreImage from "@/imgs/about/who_we_are.jpg";
import missionImage from "@/imgs/about/mission.jpg";
import visionImage from "@/imgs/about/vision.jpg";
import managementImage from "@/imgs/about/management.jpg";
import ourJourneyImage from "@/imgs/about/our_journey.jpg";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

const cardPresentation = [
  {
    id: 1,
    icon: <BookOpen size={24} />,
    themeClass: styles.cardBlue,
    bgImage: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 2,
    icon: <Users size={24} />,
    themeClass: styles.cardRed,
    bgImage: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 3,
    icon: <Trophy size={24} />,
    themeClass: styles.cardPurple,
    bgImage: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 4,
    icon: <Lightbulb size={24} />,
    themeClass: styles.cardTeal,
    bgImage: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 5,
    icon: <Globe size={24} />,
    themeClass: styles.cardDarkBlue,
    bgImage: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 6,
    icon: <Laptop size={24} />,
    themeClass: styles.cardYellow,
    bgImage: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 7,
    icon: <Users size={24} />,
    themeClass: styles.cardRed,
    bgImage: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 8,
    icon: <BookOpen size={24} />,
    themeClass: styles.cardPurple,
    bgImage: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=800",
  }
];

const defaultCardPresentation = cardPresentation[0];

const localCmsImages = {
  "who_we_are.jpg": whoWeAreImage.src,
  "mission.jpg": missionImage.src,
  "vision.jpg": visionImage.src,
  "management.jpg": managementImage.src,
  "our_journey.jpg": ourJourneyImage.src,
};

function renderCardText(value) {
  return String(value || "")
    .split("\n")
    .map((line, index, lines) => (
      <React.Fragment key={`${line}-${index}`}>
        {line}
        {index < lines.length - 1 && <br />}
      </React.Fragment>
    ));
}

function toRgba(hex, alpha) {
  const normalized = String(hex || "").replace("#", "");
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/i.test(normalized)) return null;

  const value = normalized.length === 3
    ? normalized.split("").map((character) => character + character).join("")
    : normalized;
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export default function ChooseUs({ selectedBranchId }) {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const containerRef = useRef(null);
  const leftColRef = useRef(null);
  const rightColRef = useRef(null);
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const query = selectedBranchId ? `?branchId=${encodeURIComponent(selectedBranchId)}` : "";

    async function loadWhyChooseUs() {
      setIsLoading(true);
      setError("");

      try {
        const result = await fetch(`/api/why-choose-us${query}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const contentType = result.headers.get("content-type") || "";
        const payload = contentType.includes("application/json")
          ? await result.json()
          : { error: `Why Parents Choose Us API returned ${result.status}.` };

        if (!result.ok) {
          throw new Error(payload?.error || "Unable to load this section.");
        }

        if (!payload?.section || !Array.isArray(payload.cards) || !["corporate", "branch"].includes(payload?.scope?.source)) {
          throw new Error("The Why Parents Choose Us response is invalid.");
        }

        setResponse(payload);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Unable to load this section.");
          setResponse(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadWhyChooseUs();
    return () => controller.abort();
  }, [selectedBranchId]);

  const cards = useMemo(
    () => [...(response?.cards || [])].sort((a, b) => Number(a.sort_order) - Number(b.sort_order)),
    [response],
  );

  useGSAP(() => {
    gsap.from(leftColRef.current, {
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 80%",
      },
      opacity: 0,
      x: -50,
      duration: 0.8,
      ease: "power2.out",
    });

    gsap.from(rightColRef.current, {
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 80%",
      },
      opacity: 0,
      x: 50,
      duration: 0.8,
      delay: 0.2,
      ease: "power2.out",
    });
  }, { scope: containerRef });

  return (
    <section className={styles.chooseUsSection} ref={containerRef} data-source={response?.scope?.source || undefined}>
      <div className={styles.container}>
        
        {/* Left Column: Fixed Content */}
        <div className={styles.leftCol} ref={leftColRef}>
          <div className={styles.orbContainer}>
            <div className={styles.floatingOrb}></div>
          </div>
          
          <div className={styles.textContent}>
            <span className={styles.eyebrow}>{response?.section?.eyebrow || "WHY PARENTS"}</span>
            <h2 className={styles.title}>{response?.section?.heading || "CHOOSE US"}</h2>
          </div>

          <div className={styles.navButtons}>
            <button ref={prevRef} className={styles.navBtn}>
              <ArrowLeft size={20} />
            </button>
            <button ref={nextRef} className={styles.navBtn}>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>

        {/* Right Column: Swiper Grid */}
        <div className={styles.rightCol} ref={rightColRef}>
          {isLoading && <div className={styles.statusMessage}>Loading…</div>}
          {error && <div className={styles.statusMessage}>{error}</div>}
          {!isLoading && !error && <Swiper
            modules={[Grid, Navigation]}
            slidesPerView={3}
            grid={{
              rows: 2,
              fill: 'row',
            }}
            spaceBetween={20}
            onBeforeInit={(swiper) => {
              // Attach navigation to custom refs
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
            }}
            className={styles.swiperContainer}
          >
            {cards.map((card, index) => {
              const presentation = cardPresentation[index] || defaultCardPresentation;
              const backgroundImage = localCmsImages[card.image_name] || card.background_image;
              const cardColor = toRgba(card.color, 0.9);
              const cardGradient = cardColor
                ? `linear-gradient(135deg, ${cardColor} 0%, ${toRgba(card.color, 0.72)} 100%)`
                : undefined;

              return (
              <SwiperSlide key={card.id} className={styles.swiperSlide}>
                <div
                  className={`${styles.card} ${presentation.themeClass}`}
                  style={cardGradient ? { background: cardGradient } : undefined}
                >
                  
                  {/* Background Image with Mask */}
                  {backgroundImage && (
                    <div
                      className={styles.cardBg}
                      style={{ backgroundImage: `url(${backgroundImage})` }}
                    />
                  )}

                  {/* Content Overlay */}
                  <div className={styles.cardContent}>
                    <div className={styles.cardIcon}>
                      {presentation.icon}
                    </div>
                    
                    <div className={styles.cardTextWrapper}>
                      <h3 className={styles.cardTitle}>
                        {renderCardText(card.title)}
                      </h3>
                      <p className={styles.cardSubtitle}>
                        {renderCardText(card.description)}
                      </p>
                    </div>

                    <button className={styles.cardBtn}>
                      <ArrowRightSmall size={16} strokeWidth={3} />
                    </button>
                  </div>

                </div>
              </SwiperSlide>
              );
            })}
          </Swiper>}
        </div>

      </div>
    </section>
  );
}
