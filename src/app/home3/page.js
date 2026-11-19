import React from 'react';
import styles from './home3.module.css';

// Components
import Header from '@/components/Home3/Header';
import Hero from '@/components/Home3/Hero';
import StatsSection from '@/components/Home3/StatsSection';
import WhyChooseUs from '@/components/Home3/WhyChooseUs';
import Curriculum from '@/components/Home3/Curriculum';
import LifeWithUs from '@/components/Home3/LifeWithUs';
import Admissions from '@/components/Home3/Admissions';
import Achievements from '@/components/Home3/Achievements';
import Testimonials from '@/components/Home3/Testimonials';
import NewsEvents from '@/components/Home3/NewsEvents';
import Footer from '@/components/Home3/Footer';

export const metadata = {
  title: 'Sri Chaitanya | Premium International School',
  description: 'A nurturing environment where academic excellence, innovation, creativity, and character development come together.',
};

export default function Home3() {
  return (
    <div className={styles.home3Container}>
      <Header />
      <main>
        <Hero />
        <StatsSection />
        <WhyChooseUs />
        <Curriculum />
        <LifeWithUs />
        <Admissions />
        <Achievements />
        <Testimonials />
        <NewsEvents />
      </main>
      <Footer />
    </div>
  );
}
