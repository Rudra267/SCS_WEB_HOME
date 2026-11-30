"use client";

import React, { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import styles from "./Home2Hero.module.css";
import {
  BookOpen,
  FlaskConical,
  Footprints,
  ShieldCheck,
  Landmark,
} from "lucide-react";

const slides = [
  {
    image: "/crousel-img3.png",
    title: <>Experience<br />campus life</>,
    description:
      "Academics, sports, co-curriculars and a vibrant student community — all in one inspiring campus at Madhapur.",
    category: "Academics",
    icon: BookOpen,
  },
  {
    image: "/crousel-img2.png",
    title: <>Discover<br />what’s possible</>,
    description:
      "Explore hands-on learning, modern labs and the ideas that help every student build a bright future.",
    category: "Innovation & Labs",
    icon: FlaskConical,
  },
  {
    image: "/crousel-img1.png",
    title: <>More than<br />the classroom</>,
    description:
      "Find your passion through sport, creativity and a close-knit campus community that grows together.",
    category: "Sports",
    icon: Footprints,
  },
  {
    image: "/crousel-img3.png",
    title: <>Learn, grow<br />and belong</>,
    description:
      "A supportive school community where students discover their strengths and make every day count.",
    category: "Co-curriculars",
    icon: ShieldCheck,
  },
  {
    image: "/crousel-img3.png",
    title: <>A campus<br />to call your own</>,
    description:
      "See the spaces, people and experiences that make school life at Madhapur inspiring and memorable.",
    category: "Campus Life",
    icon: Landmark,
  },
];

export default function Home2Hero() {
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className={styles.heroSection} aria-label="Campus life carousel">
      <Swiper
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop
        speed={950}
        autoplay={{ delay: 6500, disableOnInteraction: false, pauseOnMouseEnter: true }}
        onSwiper={(swiper) => { swiperRef.current = swiper; }}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className={styles.swiperContainer}
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.category}>
            <div className={styles.slide}>
              <div
                className={styles.photo}
                style={{ backgroundImage: `url("${slide.image}")` }}
                aria-hidden="true"
              />
              <div className={styles.shade} aria-hidden="true" />
              <div className={styles.copy}>
                <h1 className={styles.title}>{slide.title}</h1>
                <span className={styles.accentLine} />
                <p className={styles.description}>{slide.description}</p>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <nav className={styles.categoryBar} aria-label="Campus highlights">
        {slides.map((slide, index) => {
          const Icon = slide.icon;
          return (
            <button
              type="button"
              key={slide.category}
              className={`${styles.category} ${activeIndex === index ? styles.categoryActive : ""}`}
              aria-current={activeIndex === index ? "true" : undefined}
              onClick={() => swiperRef.current?.slideToLoop(index)}
            >
              <Icon size={27} strokeWidth={1.8} aria-hidden="true" />
              <span>{slide.category}</span>
            </button>
          );
        })}
      </nav>
    </section>
  );
}
