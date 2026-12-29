"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Search, ArrowRight, Menu, X, ChevronRight, ChevronDown, GraduationCap, Layers3, MapPin, Building2, Store } from "lucide-react";
import styles from "./Home2Header.module.css";
import Image from "next/image";
import { home2Routes } from "./home2InnerPagesData";

export default function Home2Header() {
  const headerRef = useRef(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isSchoolFinderOpen, setIsSchoolFinderOpen] = useState(false);

  useGSAP(() => {
    gsap.from(headerRef.current, {
      y: -100,
      opacity: 0,
      duration: 0.8,
      ease: "power2.out",
    });
  }, { scope: headerRef });

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleDropdown = (menu) => setActiveDropdown(activeDropdown === menu ? null : menu);

  return (
    <>
      <header className={styles.header} ref={headerRef}>
        <div className={styles.container}>
          
          <div className={styles.leftGroup}>
            {/* Hamburger for mobile/tablet */}
            <button className={styles.hamburgerBtn} onClick={toggleSidebar}>
              <Menu size={24} color="white" />
            </button>
            
            <div className={styles.logo}>
              <Image src="/images/logo.webp" alt="Sri Chaitanya Logo" width={40} height={40} />
              <div className={styles.logoText}>
                <strong>Sri Chaitanya School</strong>
                <span>Madhapur, Hyderabad</span>
              </div>
            </div>
          </div>

          <nav className={styles.nav}>
            {home2Routes.map((route) => (
              <Link key={route.href} href={route.href} className={styles.navLink}>
                {route.label}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <button className={styles.searchBtn} aria-label="Find a school" onClick={() => setIsSchoolFinderOpen(true)}>
              <Search size={18} />
            </button>
            <button className={styles.ctaBtn}>
              Enquire Now <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </header>

      <SchoolFinder isOpen={isSchoolFinderOpen} onClose={() => setIsSchoolFinderOpen(false)} />

      {/* Left Sidebar Menu */}
      <div className={`${styles.sidebarOverlay} ${isSidebarOpen ? styles.open : ""}`} onClick={toggleSidebar}></div>
      <div className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ""}`}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <Image src="/images/logo.webp" alt="Sri Chaitanya Logo" width={40} height={40} />
            <div className={styles.logoTextDark}>
              <strong>Sri Chaitanya</strong>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={toggleSidebar}>
            <X size={24} />
          </button>
        </div>

        <div className={styles.sidebarNav}>
          <Link href="/home2" className={styles.sidebarLink}>Home</Link>
          
          <div className={styles.dropdownGroup}>
            <button className={styles.sidebarLink} onClick={() => toggleDropdown('about')}>
              About Us <ChevronRight size={18} className={activeDropdown === 'about' ? styles.rotate : ""} />
            </button>
            <div className={`${styles.dropdownContent} ${activeDropdown === 'about' ? styles.show : ""}`}>
              <Link href="/home2/about">Our Legacy</Link>
              <Link href="/home2/about">Leadership</Link>
              <Link href="/home2/about">Vision & Mission</Link>
            </div>
          </div>

          <div className={styles.dropdownGroup}>
            <button className={styles.sidebarLink} onClick={() => toggleDropdown('academics')}>
              Academics <ChevronRight size={18} className={activeDropdown === 'academics' ? styles.rotate : ""} />
            </button>
            <div className={`${styles.dropdownContent} ${activeDropdown === 'academics' ? styles.show : ""}`}>
              <Link href="/home2/academics">Curriculum</Link>
              <Link href="/home2/academics">Co-Curricular</Link>
            </div>
          </div>

          <div className={styles.dropdownGroup}>
            <button className={styles.sidebarLink} onClick={() => toggleDropdown('facilities')}>
              Facilities <ChevronRight size={18} className={activeDropdown === 'facilities' ? styles.rotate : ""} />
            </button>
            <div className={`${styles.dropdownContent} ${activeDropdown === 'facilities' ? styles.show : ""}`}>
              <Link href="/home2/facilities">Labs & Library</Link>
              <Link href="/home2/facilities">Sports Complex</Link>
              <Link href="/home2/facilities">Transport</Link>
            </div>
          </div>

          <Link href="/home2/admissions" className={styles.sidebarLink}>Admissions</Link>
          <Link href="/home2/gallery" className={styles.sidebarLink}>Gallery</Link>
          <Link href="/home2/contact" className={styles.sidebarLink}>Contact Us</Link>
        </div>

        <div className={styles.sidebarFooter}>
          <button className={styles.sidebarCtaBtn}>Apply Now</button>
        </div>
      </div>
    </>
  );
}

function SchoolFinder({ isOpen, onClose }) {
  const [options, setOptions] = useState({ boards: [], states: [], cities: [], branches: [] });
  const [selection, setSelection] = useState({ boardId: "", stateId: "", cityId: "", branchId: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const controller = new AbortController();
    fetch("/api/school-finder?type=boards", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to load schools.");
        return payload;
      })
      .then((payload) => setOptions((current) => ({ ...current, boards: payload.items })))
      .catch((loadError) => {
        if (loadError.name !== "AbortError") setError(loadError.message);
      });
    return () => controller.abort();
  }, [isOpen]);

  useEffect(() => {
    if (!selection.boardId) return;
    loadOptions("states", { boardId: selection.boardId }, setOptions, setError);
  }, [selection.boardId]);

  useEffect(() => {
    if (!selection.boardId || !selection.stateId) return;
    loadOptions("cities", { boardId: selection.boardId, stateId: selection.stateId }, setOptions, setError);
  }, [selection.boardId, selection.stateId]);

  useEffect(() => {
    if (!selection.boardId || !selection.stateId || !selection.cityId) return;
    loadOptions("branches", {
      boardId: selection.boardId,
      stateId: selection.stateId,
      cityId: selection.cityId,
    }, setOptions, setError);
  }, [selection.boardId, selection.stateId, selection.cityId]);

  if (!isOpen) return null;

  const activeStep = selection.branchId ? 4 : selection.cityId ? 3 : selection.stateId ? 2 : 1;

  const updateSelection = (field, value) => {
    const next = { ...selection, [field]: value };
    if (field === "boardId") Object.assign(next, { stateId: "", cityId: "", branchId: "" });
    if (field === "stateId") Object.assign(next, { cityId: "", branchId: "" });
    if (field === "cityId") next.branchId = "";
    setSelection(next);
    setOptions((current) => ({
      ...current,
      ...(field === "boardId" ? { states: [], cities: [], branches: [] } : {}),
      ...(field === "stateId" ? { cities: [], branches: [] } : {}),
      ...(field === "cityId" ? { branches: [] } : {}),
    }));
  };

  return (
    <div className={styles.finderBackdrop} role="dialog" aria-modal="true" aria-label="Find a school" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={styles.finderModal}>
        <button type="button" className={styles.finderClose} onClick={onClose} aria-label="Close school finder"><X size={20} /></button>
        <div className={styles.finderBrand}>
          <GraduationCap size={76} strokeWidth={1.4} />
          <h2>Choose<br />your campus</h2>
        </div>

        <div className={styles.finderMain}>
          <div className={styles.finderSteps}>
            {["Board", "State", "City", "Branch"].map((step, index) => (
              <div className={`${styles.finderStep} ${activeStep >= index + 1 ? styles.finderStepActive : ""}`} key={step}>
                <span>{index + 1}</span><strong>{step}</strong>
              </div>
            ))}
          </div>

          <div className={styles.finderFields}>
            <FinderSelect icon={Layers3} label="Board" value={selection.boardId} options={options.boards} onChange={(value) => updateSelection("boardId", value)} />
            <FinderSelect icon={MapPin} label="State" value={selection.stateId} options={options.states} disabled={!selection.boardId} onChange={(value) => updateSelection("stateId", value)} />
            <FinderSelect icon={Building2} label="City" value={selection.cityId} options={options.cities} disabled={!selection.stateId} onChange={(value) => updateSelection("cityId", value)} />
            <FinderSelect icon={Store} label="Branch" value={selection.branchId} options={options.branches} disabled={!selection.cityId} onChange={(value) => updateSelection("branchId", value)} />
          </div>
          {error && <p className={styles.finderError}>{error}</p>}
          <button type="button" className={styles.finderSubmit} disabled={!selection.branchId}>Continue <ArrowRight size={18} /></button>
        </div>
      </div>
    </div>
  );
}

function FinderSelect({ icon: Icon, label, value, options, disabled, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);
  const selectedOption = options.find((option) => String(option.id) === String(value));

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!selectRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div className={styles.finderSelectLabel}>
      <span>{label}</span>
      <div ref={selectRef} className={`${styles.finderSelectWrap} ${isOpen ? styles.finderSelectOpen : ""}`}>
        {Icon && <Icon size={21} aria-hidden="true" />}
        <button
          type="button"
          className={styles.finderSelectButton}
          disabled={disabled}
          onClick={() => setIsOpen((open) => !open)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          {selectedOption?.name || `Select ${label}`}
        </button>
        <ChevronDown className={styles.finderSelectChevron} size={16} aria-hidden="true" />
        {isOpen && !disabled && (
          <div
            className={styles.finderOptions}
            role="listbox"
            aria-label={label}
            onWheel={(event) => event.stopPropagation()}
            onTouchMove={(event) => event.stopPropagation()}
          >
            <button type="button" className={styles.finderOption} onClick={() => { onChange(""); setIsOpen(false); }}>
              Select {label}
            </button>
            {options.map((option) => (
              <button
                type="button"
                role="option"
                aria-selected={String(option.id) === String(value)}
                className={`${styles.finderOption} ${String(option.id) === String(value) ? styles.finderOptionSelected : ""}`}
                key={option.id}
                onClick={() => { onChange(String(option.id)); setIsOpen(false); }}
              >
                {option.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

async function loadOptions(type, params, setOptions, setError) {
  try {
    const query = new URLSearchParams({ type, ...params });
    const response = await fetch(`/api/school-finder?${query}`, { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Unable to load schools.");
    setOptions((current) => ({ ...current, [type]: payload.items }));
  } catch (loadError) {
    setError(loadError.message);
  }
}
