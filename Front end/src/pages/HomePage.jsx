import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const SUGGESTED_API_URL = "http://localhost:3000/api/suggested-place";
const TRIP_SEARCH_API_URL = "http://localhost:3000/api/trip/search";
const TRIP_API_URL = "http://localhost:3000/api/trip";

/* ─── Inline global styles ─── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --sand:       #f5efe6;
    --sand-dark:  #ede4d6;
    --clay:       #c8602a;
    --clay-light: #e8a07a;
    --clay-pale:  #f9ede4;
    --ink:        #1a1410;
    --ink-mid:    #4a3f35;
    --ink-light:  #8a7b6f;
    --sage:       #4a6741;
    --sage-light: #ccdec9;
    --white:      #fffdf9;
    --radius-sm:  6px;
    --radius-md:  12px;
    --radius-lg:  20px;
    --radius-xl:  32px;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body { background: var(--sand); font-family: 'DM Sans', sans-serif; color: var(--ink); }

  .hp-root {
    min-height: 100vh;
    background: var(--sand);
    position: relative;
    overflow-x: hidden;
  }

  /* Noise texture overlay */
  .hp-root::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");
    pointer-events: none;
    z-index: 0;
    opacity: 0.5;
  }

  .hp-main {
    position: relative;
    z-index: 1;
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 2rem;
  }

  /* ── HERO ── */
  .hero {
    padding-top: 2.5rem;
    padding-bottom: 4rem;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
    align-items: center;
  }
  @media (max-width: 900px) {
    .hero { grid-template-columns: 1fr; padding-top: 5rem; }
    .hero-visual { display: none; }
  }

  .hero-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--clay-pale);
    border: 1px solid var(--clay-light);
    color: var(--clay);
    padding: 0.4rem 1rem;
    border-radius: var(--radius-sm);
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 1.5rem;
  }
  .hero-eyebrow span { width: 6px; height: 6px; border-radius: 50%; background: var(--clay); display: inline-block; }

  .hero-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: clamp(3rem, 6vw, 5rem);
    font-weight: 900;
    line-height: 1.05;
    color: var(--ink);
    margin-bottom: 1.5rem;
    letter-spacing: -0.02em;
  }
  .hero-title em {
    font-style: italic;
    color: var(--clay);
    display: block;
  }

  .hero-sub {
    font-size: 1.1rem;
    color: var(--ink-mid);
    line-height: 1.7;
    max-width: 480px;
    margin-bottom: 2.5rem;
    font-weight: 300;
  }

  /* ── SEARCH ── */
  .search-wrap {
    background: var(--white);
    border-radius: var(--radius-lg);
    border: 1.5px solid var(--sand-dark);
    box-shadow: 0 4px 24px rgba(26,20,16,0.06);
    padding: 0.5rem;
    display: flex;
    gap: 0.5rem;
    align-items: center;
    transition: box-shadow 0.3s, border-color 0.3s;
  }
  .search-wrap.focused {
    box-shadow: 0 8px 40px rgba(200,96,42,0.15);
    border-color: var(--clay-light);
  }
  .search-input-area {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 1rem;
  }
  .search-input-area input {
    flex: 1;
    border: none;
    background: transparent;
    font-family: 'DM Sans', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    color: var(--ink);
    outline: none;
  }
  .search-input-area input::placeholder { color: var(--ink-light); }

  .btn-search {
    background: var(--clay);
    color: var(--white);
    border: none;
    padding: 0.875rem 1.75rem;
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, transform 0.15s;
    white-space: nowrap;
    letter-spacing: 0.01em;
  }
  .btn-search:hover { background: #b0521f; transform: translateY(-1px); }

  .btn-filter {
    width: 46px; height: 46px;
    border-radius: var(--radius-md);
    background: var(--sand);
    border: 1px solid var(--sand-dark);
    color: var(--ink-mid);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: all 0.2s; flex-shrink: 0;
  }
  .btn-filter.active { background: var(--clay-pale); border-color: var(--clay-light); color: var(--clay); }
  .btn-filter:hover { background: var(--clay-pale); }

  .filter-panel {
    overflow: hidden;
    transition: max-height 0.35s ease, opacity 0.3s ease;
    max-height: 0;
    opacity: 0;
  }
  .filter-panel.open { max-height: 200px; opacity: 1; }
  .filter-inner {
    margin-top: 0.75rem;
    background: var(--white);
    border: 1.5px solid var(--sand-dark);
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    display: flex;
    gap: 2rem;
    flex-wrap: wrap;
    align-items: flex-end;
  }
  .filter-group { display: flex; flex-direction: column; gap: 0.4rem; }
  .filter-label { font-size: 0.72rem; font-weight: 700; color: var(--ink-light); text-transform: uppercase; letter-spacing: 0.08em; }
  .filter-select {
    padding: 0.6rem 1rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--sand-dark);
    background: var(--sand);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    color: var(--ink);
    cursor: pointer;
    outline: none;
    min-width: 140px;
  }
  .filter-checkbox-label {
    display: flex; align-items: center; gap: 0.6rem;
    font-size: 0.9rem; color: var(--ink-mid); cursor: pointer; font-weight: 500;
  }
  .filter-checkbox-label input { accent-color: var(--clay); width: 16px; height: 16px; cursor: pointer; }

  /* ── STATS BAR ── */
  .stats-bar {
    display: flex;
    gap: 0;
    background: var(--ink);
    border-radius: var(--radius-lg);
    overflow: hidden;
    margin-bottom: 5rem;
  }
  .stat-item {
    flex: 1;
    padding: 1.75rem 2rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    position: relative;
    transition: background 0.2s;
  }
  .stat-item:not(:last-child)::after {
    content: '';
    position: absolute;
    right: 0; top: 25%; bottom: 25%;
    width: 1px;
    background: rgba(255,255,255,0.1);
  }
  .stat-item:hover { background: rgba(255,255,255,0.04); }
  .stat-icon { font-size: 1.75rem; line-height: 1; }
  .stat-value { font-family: 'Playfair Display', serif; font-size: 1.75rem; font-weight: 700; color: var(--white); line-height: 1; }
  .stat-label { font-size: 0.75rem; color: rgba(255,255,255,0.45); font-weight: 500; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 0.25rem; }
  @media (max-width: 640px) {
    .stats-bar { flex-direction: column; border-radius: var(--radius-md); }
    .stat-item::after { display: none; }
  }

  /* ── HERO VISUAL ── */
  .hero-visual {
    position: relative;
    height: 520px;
  }
  .hero-card-big {
    position: absolute;
    inset: 0;
    background: transparent;
    border-radius: var(--radius-xl);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 2.5rem;
  }
  .hero-card-big-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    z-index: 0;
    transition: transform 6s ease;
  }
  .hero-card-big:hover .hero-card-big-img { transform: scale(1.04); }
  .hero-card-big-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(160deg, rgba(139,58,26,0.45) 0%, rgba(26,20,16,0.75) 100%);
    z-index: 1;
  }
  .hero-card-text {
    position: relative;
    z-index: 2;
  }
  .hero-card-tag {
    display: inline-block;
    background: rgba(255,255,255,0.18);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.25);
    color: white;
    padding: 0.35rem 0.9rem;
    border-radius: var(--radius-sm);
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-bottom: 0.75rem;
  }
  .hero-card-title {
    font-family: 'Playfair Display', serif;
    font-size: 2.25rem;
    font-weight: 700;
    color: white;
    line-height: 1.15;
    text-shadow: 0 2px 20px rgba(0,0,0,0.3);
  }
  .hero-card-sub {
    font-size: 0.9rem;
    color: rgba(255,255,255,0.7);
    margin-top: 0.5rem;
    font-weight: 300;
  }
  .hero-float-pill {
    position: absolute;
    top: 2rem; right: 2rem;
    background: var(--white);
    border-radius: var(--radius-xl);
    z-index: 2;
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    box-shadow: 0 8px 32px rgba(26,20,16,0.2);
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--ink);
  }
  .hero-float-dot { width: 8px; height: 8px; border-radius: 50%; background: #3aaa5e; flex-shrink: 0; box-shadow: 0 0 0 3px rgba(58,170,94,0.2); }
  .hero-float-pill-sub { font-weight: 400; font-size: 0.75rem; color: var(--ink-light); margin-top: 0.15rem; }

  /* ── SECTION HEADER ── */
  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 2rem;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .section-kicker {
    display: flex; align-items: center; gap: 0.5rem;
    font-size: 0.75rem; font-weight: 700; color: var(--clay);
    text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 0.5rem;
  }
  .section-kicker::before { content: ''; width: 20px; height: 1.5px; background: var(--clay); }
  .section-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.75rem, 3vw, 2.25rem);
    font-weight: 700;
    color: var(--ink);
    line-height: 1.15;
  }
  .section-sub { font-size: 0.95rem; color: var(--ink-light); margin-top: 0.35rem; font-weight: 300; }

  .btn-ghost {
    display: inline-flex; align-items: center; gap: 0.4rem;
    background: transparent;
    border: 1.5px solid var(--ink);
    color: var(--ink);
    padding: 0.6rem 1.25rem;
    border-radius: var(--radius-sm);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.01em;
    white-space: nowrap;
  }
  .btn-ghost:hover { background: var(--ink); color: var(--white); }

  .btn-primary-large {
    display: inline-flex; align-items: center; gap: 0.75rem;
    background: var(--clay);
    color: var(--white);
    border: none;
    padding: 1.1rem 2rem;
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.01em;
  }
  .btn-primary-large:hover { background: #b0521f; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(200,96,42,0.3); }

  /* ── DESTINATIONS GRID ── */
  .dest-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 1.5rem;
  }
  .dest-card {
    background: var(--white);
    border-radius: var(--radius-lg);
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.3s, box-shadow 0.3s;
    border: 1px solid var(--sand-dark);
  }
  .dest-card:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(26,20,16,0.12); }
  .dest-img-wrap {
    height: 200px;
    overflow: hidden;
    background: var(--sand-dark);
    position: relative;
  }
  .dest-img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
  .dest-card:hover .dest-img-wrap img { transform: scale(1.07); }
  .dest-img-placeholder {
    height: 100%;
    display: flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, var(--sand-dark), var(--clay-pale));
    color: var(--clay-light);
  }
  .dest-badge {
    position: absolute;
    top: 0.75rem; left: 0.75rem;
    background: var(--white);
    color: var(--clay);
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 0.3rem 0.65rem;
    border-radius: var(--radius-sm);
    display: flex; align-items: center; gap: 0.3rem;
  }
  .dest-body { padding: 1.25rem; }
  .dest-name {
    font-family: 'Playfair Display', serif;
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--ink);
    margin-bottom: 0.4rem;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .dest-loc {
    font-size: 0.85rem;
    color: var(--ink-light);
    display: flex; align-items: center; gap: 0.35rem;
  }

  /* ── SEARCH RESULTS ── */
  .results-section { margin-bottom: 5rem; }
  .results-header {
    display: flex; align-items: center; gap: 1.5rem;
    margin-bottom: 2rem;
  }
  .results-count {
    display: inline-flex; align-items: center;
    background: var(--clay-pale);
    color: var(--clay);
    border: 1px solid var(--clay-light);
    padding: 0.3rem 0.75rem;
    border-radius: var(--radius-sm);
    font-size: 0.8rem;
    font-weight: 700;
  }
  .result-card {
    background: var(--white);
    border-radius: var(--radius-lg);
    overflow: hidden;
    cursor: pointer;
    border: 1px solid var(--sand-dark);
    transition: transform 0.25s, box-shadow 0.25s;
    display: flex;
    flex-direction: column;
  }
  .result-card:hover { transform: translateY(-5px); box-shadow: 0 12px 36px rgba(26,20,16,0.1); }
  .result-card-header {
    height: 120px;
    background: linear-gradient(135deg, var(--clay), #6b2a0a);
    display: flex; align-items: center; justify-content: center;
    padding: 1rem;
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .result-card-header::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image: radial-gradient(circle at 2px 2px, rgba(255,255,255,0.08) 1px, transparent 0);
    background-size: 18px 18px;
  }
  .result-card-title {
    font-family: 'Playfair Display', serif;
    color: white;
    font-size: 1.5rem;
    font-weight: 700;
    position: relative; z-index: 1;
    text-shadow: 0 2px 10px rgba(0,0,0,0.3);
    line-height: 1.2;
  }
  .result-card-body { padding: 1.25rem; flex: 1; display: flex; flex-direction: column; }
  .chip {
    display: inline-flex; align-items: center; gap: 0.3rem;
    padding: 0.3rem 0.7rem;
    border-radius: var(--radius-sm);
    font-size: 0.8rem;
    font-weight: 600;
  }
  .chip-clay { background: var(--clay-pale); color: var(--clay); }
  .chip-sand { background: var(--sand); color: var(--ink-mid); border: 1px solid var(--sand-dark); }
  .result-desc {
    font-size: 0.9rem; color: var(--ink-light); line-height: 1.6;
    margin-top: auto; padding-top: 0.75rem;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    font-weight: 300;
  }

  /* ── PREVIOUS TRIPS ── */
  .prev-trips-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.25rem;
  }
  .prev-trip-card {
    background: var(--white);
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    cursor: pointer;
    border: 1px solid var(--sand-dark);
    border-left: 4px solid var(--sage);
    transition: transform 0.25s, box-shadow 0.25s;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .prev-trip-card:hover { transform: translateX(4px); box-shadow: 0 6px 24px rgba(26,20,16,0.08); }
  .prev-trip-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; }
  .prev-trip-name {
    font-family: 'Playfair Display', serif;
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--ink);
    line-height: 1.2;
  }
  .badge-done {
    background: var(--sage-light);
    color: var(--sage);
    padding: 0.2rem 0.6rem;
    border-radius: var(--radius-sm);
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .prev-trip-dates {
    font-size: 0.85rem;
    color: var(--ink-light);
    display: flex; align-items: center; gap: 0.4rem;
    font-weight: 400;
  }

  /* ── EMPTY STATES ── */
  .empty-state {
    text-align: center;
    padding: 5rem 2rem;
    background: var(--white);
    border-radius: var(--radius-xl);
    border: 2px dashed var(--sand-dark);
  }
  .empty-icon {
    width: 72px; height: 72px;
    background: var(--sand);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 1.5rem;
    color: var(--ink-light);
  }
  .empty-title { font-family: 'Playfair Display', serif; font-size: 1.5rem; font-weight: 700; color: var(--ink); margin-bottom: 0.5rem; }
  .empty-sub { color: var(--ink-light); font-size: 1rem; font-weight: 300; margin-bottom: 2rem; line-height: 1.6; }

  /* ── SPINNER ── */
  .spinner-wrap { text-align: center; padding: 4rem; }
  .spinner-ring {
    width: 36px; height: 36px;
    border: 3px solid var(--sand-dark);
    border-top-color: var(--clay);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    margin: 0 auto 1rem;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── ERROR ── */
  .error-box {
    padding: 1rem 1.5rem;
    background: #fef2f2;
    color: #b91c1c;
    border-radius: var(--radius-md);
    font-weight: 500;
    border: 1px solid #fecaca;
    font-size: 0.95rem;
  }

  /* ── FAB ── */
  .fab {
    position: fixed;
    bottom: 2rem; right: 2rem;
    background: var(--clay);
    color: var(--white);
    border: none;
    padding: 1rem 1.75rem;
    border-radius: var(--radius-xl);
    display: flex; align-items: center; gap: 0.6rem;
    font-family: 'DM Sans', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 6px 24px rgba(200,96,42,0.4);
    z-index: 100;
    transition: all 0.25s;
    letter-spacing: 0.01em;
  }
  .fab:hover { background: #b0521f; transform: translateY(-3px); box-shadow: 0 12px 32px rgba(200,96,42,0.5); }

  /* ── GROUP HEADER ── */
  .group-header {
    font-family: 'Playfair Display', serif;
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--clay);
    margin-bottom: 1.25rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid var(--clay-pale);
    display: inline-flex;
    align-items: baseline;
    gap: 0.5rem;
  }
  .group-header span { font-family: 'DM Sans', sans-serif; font-size: 0.8rem; color: var(--ink-light); font-weight: 500; }

  /* ── DIVIDER ── */
  .divider { height: 1px; background: var(--sand-dark); margin: 4rem 0; }

  /* ── CAROUSEL ── */
  .carousel-track {
    display: flex;
    gap: 1.5rem;
    overflow-x: auto;
    scroll-behavior: smooth;
    scrollbar-width: none;
    -ms-overflow-style: none;
    cursor: grab;
    user-select: none;
    padding-bottom: 0.5rem;
  }
  .carousel-track::-webkit-scrollbar { display: none; }
  .carousel-track.dragging { cursor: grabbing; scroll-behavior: auto; }
  .carousel-slide {
    flex: 0 0 280px;
    border-radius: var(--radius-lg);
    overflow: hidden;
    cursor: pointer;
    position: relative;
    transition: transform 0.3s, box-shadow 0.3s;
    border: 1px solid var(--sand-dark);
    background: var(--white);
  }
  .carousel-slide:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(26,20,16,0.15); }
  .carousel-slide-img {
    height: 200px;
    width: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.5s ease;
  }
  .carousel-slide:hover .carousel-slide-img { transform: scale(1.06); }
  .carousel-slide-placeholder {
    height: 200px;
    background: linear-gradient(135deg, var(--sand-dark), var(--clay-pale));
    display: flex; align-items: center; justify-content: center;
    font-size: 3rem;
  }
  .carousel-slide-body {
    padding: 1.1rem 1.25rem;
  }
  .carousel-slide-name {
    font-family: 'Playfair Display', serif;
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--ink);
    margin-bottom: 0.3rem;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .carousel-slide-loc {
    font-size: 0.82rem;
    color: var(--ink-light);
    display: flex; align-items: center; gap: 0.3rem;
    font-weight: 400;
  }
  .carousel-slide-badge {
    position: absolute;
    top: 0.75rem; left: 0.75rem;
    background: var(--white);
    color: var(--clay);
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 0.28rem 0.65rem;
    border-radius: var(--radius-sm);
    display: flex; align-items: center; gap: 0.3rem;
  }
  .carousel-nav-btn {
    width: 40px; height: 40px;
    border-radius: 50%;
    background: var(--white);
    border: 1.5px solid var(--sand-dark);
    color: var(--ink-mid);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    flex-shrink: 0;
  }
  .carousel-nav-btn:hover { background: var(--clay); border-color: var(--clay); color: var(--white); }
  .carousel-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--sand-dark);
    transition: all 0.3s;
    cursor: pointer;
    border: none;
  }
  .carousel-dot.active { background: var(--clay); width: 18px; border-radius: 3px; }

  /* ── ANIMATIONS ── */
  @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
  .fade-up { animation: fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) both; }
  .fade-up-2 { animation: fadeUp 0.7s 0.1s cubic-bezier(0.16,1,0.3,1) both; }
  .fade-up-3 { animation: fadeUp 0.7s 0.2s cubic-bezier(0.16,1,0.3,1) both; }
  .fade-up-4 { animation: fadeUp 0.7s 0.3s cubic-bezier(0.16,1,0.3,1) both; }
`;

const HomePage = () => {
  const [searchQuery, setSearchQuery]           = useState("");
  const [suggestedPlaces, setSuggestedPlaces]   = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [error, setError]                       = useState("");
  const [tripResults, setTripResults]           = useState([]);
  const [tripLoading, setTripLoading]           = useState(false);
  const [tripError, setTripError]               = useState("");
  const [previousTrips, setPreviousTrips]       = useState([]);
  const [previousTripsLoading, setPreviousTripsLoading] = useState(true);
  const [showFilters, setShowFilters]           = useState(false);
  const [sortBy, setSortBy]                     = useState("date");
  const [groupBy, setGroupBy]                   = useState("none");
  const [searchAllTrips, setSearchAllTrips]     = useState(false);
  const [hasSearched, setHasSearched]           = useState(false);
  const [isFocused, setIsFocused]               = useState(false);
  const [carouselIndex, setCarouselIndex]       = useState(0);
  const carouselRef  = useRef(null);
  const autoPlayRef  = useRef(null);
  const isDragging   = useRef(false);
  const dragStart    = useRef(0);
  const scrollStart  = useRef(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSuggestedPlaces();
    fetchPreviousTrips();
  }, []);

  // Start carousel auto-play once places have loaded
  useEffect(() => {
    if (loading || suggestedPlaces.length === 0) return;
    autoPlayRef.current = setInterval(() => {
      const el = carouselRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 296, behavior: "smooth" });
      }
    }, 3000);
    return () => clearInterval(autoPlayRef.current);
  }, [loading, suggestedPlaces]);

  const fetchSuggestedPlaces = () => {
    fetch(SUGGESTED_API_URL)
      .then((res) => res.json())
      .then((data) => { setSuggestedPlaces(data.places || []); setLoading(false); })
      .catch(() => { setError("Failed to load suggested places"); setLoading(false); });
  };

  const fetchPreviousTrips = () => {
    const userId = localStorage.getItem("userId");
    if (!userId) { setPreviousTripsLoading(false); return; }
    fetch(`${TRIP_API_URL}/user/${userId}/completed`)
      .then((res) => res.json())
      .then((data) => { setPreviousTrips(data.trips || []); setPreviousTripsLoading(false); })
      .catch(() => setPreviousTripsLoading(false));
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) { setTripResults([]); setTripError(""); setHasSearched(false); return; }
    setHasSearched(true); setTripLoading(true); setTripError("");
    try {
      const userId = localStorage.getItem("userId");
      const url = `${TRIP_SEARCH_API_URL}?q=${encodeURIComponent(searchQuery)}${!searchAllTrips && userId ? `&userId=${userId}` : ""}`;
      const res  = await fetch(url);
      const data = await res.json();
      let searchResults = data.trips || [];
      const localMatches = previousTrips.filter((t) => t.placeName.toLowerCase().includes(searchQuery.toLowerCase()));
      const allResults   = [...searchResults];
      localMatches.forEach((t) => { if (!allResults.find((e) => e._id === t._id)) allResults.push(t); });
      setTripResults(allResults);
    } catch {
      const localMatches = previousTrips.filter((t) => t.placeName.toLowerCase().includes(searchQuery.toLowerCase()));
      setTripResults(localMatches);
      if (localMatches.length === 0) setTripError("Failed to search trips");
    } finally {
      setTripLoading(false);
    }
  };

  const sortTrips = (trips) => {
    const s = [...trips];
    if (sortBy === "date")   return s.sort((a,b) => new Date(b.startDate) - new Date(a.startDate));
    if (sortBy === "name")   return s.sort((a,b) => a.placeName.localeCompare(b.placeName));
    if (sortBy === "people") return s.sort((a,b) => b.numberOfPeople - a.numberOfPeople);
    return s;
  };

  const groupTrips = (trips) => {
    if (groupBy === "none") return { "All Results": trips };
    const g = {};
    trips.forEach((t) => {
      let key;
      if (groupBy === "location") key = t.placeName;
      else if (groupBy === "people") key = `${t.numberOfPeople} People`;
      else if (groupBy === "month") key = new Date(t.startDate).toLocaleDateString("en-US", { year: "numeric", month: "long" });
      else key = "All";
      if (!g[key]) g[key] = [];
      g[key].push(t);
    });
    return g;
  };

  const handleTripClick   = (id) => navigate(`/itinerary/${id}`);
  const handleKeyDown     = (e)  => { if (e.key === "Enter") handleSearch(); };
  const handleDestClick   = (place) => {
    setSearchQuery(place.name);
    setTimeout(() => { handleSearch(); window.scrollTo({ top: 0, behavior: "smooth" }); }, 50);
  };

  return (
    <div className="hp-root">
      <style>{GLOBAL_CSS}</style>
      <Navbar />

      <main className="hp-main">
        {/* ── HERO ── */}
        <section className="hero">
          <div className="fade-up">
            <div className="hero-eyebrow">
              <span></span>
              Discover · Plan · Explore
            </div>
            <h1 className="hero-title">
              Where will your next
              <em>adventure begin?</em>
            </h1>
            <p className="hero-sub">
              Design personalized itineraries, explore curated destinations,
              and connect with a global community of travelers.
            </p>

            {/* Search */}
            <div style={{ transition: "transform 0.3s", transform: isFocused ? "scale(1.015)" : "scale(1)" }}>
              <div className={`search-wrap${isFocused ? " focused" : ""}`}>
                <div className="search-input-area">
                  <svg width="20" height="20" fill="none" stroke="var(--ink-light)" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                  <input
                    type="text"
                    placeholder="Destinations, cities, activities…"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); if (!e.target.value.trim()) setHasSearched(false); }}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                  />
                </div>
                <button className={`btn-filter${showFilters ? " active" : ""}`} onClick={() => setShowFilters(!showFilters)} title="Filters">
                  <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4h18M7 10h10M11 16h2"/>
                  </svg>
                </button>
                <button className="btn-search" onClick={handleSearch}>Search →</button>
              </div>

              {/* Filter panel */}
              <div className={`filter-panel${showFilters ? " open" : ""}`}>
                <div className="filter-inner">
                  <div className="filter-group">
                    <label className="filter-label">Group By</label>
                    <select className="filter-select" value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>
                      <option value="none">None</option>
                      <option value="location">Location</option>
                      <option value="people">Group Size</option>
                      <option value="month">Month</option>
                    </select>
                  </div>
                  <div className="filter-group">
                    <label className="filter-label">Sort By</label>
                    <select className="filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <option value="date">Date</option>
                      <option value="name">Name</option>
                      <option value="people">Group Size</option>
                    </select>
                  </div>
                  <div className="filter-group" style={{ justifyContent: "flex-end" }}>
                    <label className="filter-checkbox-label">
                      <input type="checkbox" checked={searchAllTrips} onChange={(e) => setSearchAllTrips(e.target.checked)} />
                      Include all public trips
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right decorative card */}
          <div className="hero-visual fade-up-2">
            <div className="hero-card-big">
              {/* Background photo */}
              <img
                src="https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=900&q=80"
                alt="Kyoto, Japan"
                className="hero-card-big-img"
              />
              {/* Gradient overlay */}
              <div className="hero-card-big-overlay" />
              <div className="hero-float-pill">
                <div className="hero-float-dot"></div>
                <div>
                  <div>Live Travelers</div>
                  <div className="hero-float-pill-sub">10,000+ active now</div>
                </div>
              </div>
              <div className="hero-card-text">
                <div className="hero-card-tag">✦ Featured Destination</div>
                <div className="hero-card-title">Kyoto, Japan</div>
                <div className="hero-card-sub">Cherry blossoms · Ancient temples · Timeless culture</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── TOP REGIONAL SELECTIONS CAROUSEL ── */}
        <section style={{ marginBottom: "5rem" }} className="fade-up-3">
          <div className="section-head">
            <div>
              <div className="section-kicker">Curated</div>
              <h2 className="section-title">Top Regional Selections</h2>
              <p className="section-sub">Hand-picked destinations by our travel experts</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <button
                className="carousel-nav-btn"
                onClick={() => {
                  const el = carouselRef.current;
                  if (!el) return;
                  el.scrollBy({ left: -300, behavior: "smooth" });
                }}
                title="Previous"
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
              </button>
              <button
                className="carousel-nav-btn"
                onClick={() => {
                  const el = carouselRef.current;
                  if (!el) return;
                  el.scrollBy({ left: 300, behavior: "smooth" });
                }}
                title="Next"
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
              </button>
              <button className="btn-ghost" onClick={() => navigate("/community")}>Explore All →</button>
            </div>
          </div>

          {loading ? (
            <div className="spinner-wrap"><div className="spinner-ring"></div></div>
          ) : error ? (
            <div className="error-box">{error}</div>
          ) : (
            <>
              <div
                className="carousel-track"
                ref={carouselRef}
                onMouseEnter={() => clearInterval(autoPlayRef.current)}
                onMouseLeave={() => {
                  autoPlayRef.current = setInterval(() => {
                    const el = carouselRef.current;
                    if (!el) return;
                    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
                      el.scrollTo({ left: 0, behavior: "smooth" });
                    } else {
                      el.scrollBy({ left: 296, behavior: "smooth" });
                    }
                  }, 3000);
                }}
                onMouseDown={(e) => {
                  isDragging.current = true;
                  dragStart.current = e.pageX;
                  scrollStart.current = carouselRef.current.scrollLeft;
                  carouselRef.current.classList.add("dragging");
                }}
                onMouseMove={(e) => {
                  if (!isDragging.current) return;
                  const dx = e.pageX - dragStart.current;
                  carouselRef.current.scrollLeft = scrollStart.current - dx;
                }}
                onMouseUp={() => { isDragging.current = false; carouselRef.current?.classList.remove("dragging"); }}
                onMouseLeaveCapture={() => { isDragging.current = false; carouselRef.current?.classList.remove("dragging"); }}
              >
                {suggestedPlaces.map((place) => (
                  <div
                    key={place._id}
                    className="carousel-slide"
                    onClick={() => { if (!isDragging.current) handleDestClick(place); }}
                  >
                    <div style={{ overflow: "hidden", height: "200px" }}>
                      {place.images && place.images.length > 0 ? (
                        <img src={place.images[0]} alt={place.name} className="carousel-slide-img" />
                      ) : (
                        <div className="carousel-slide-placeholder">🏝️</div>
                      )}
                    </div>
                    <div className="carousel-slide-badge">
                      <svg width="9" height="9" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"/></svg>
                      Featured
                    </div>
                    <div className="carousel-slide-body">
                      <div className="carousel-slide-name">{place.name}</div>
                      <div className="carousel-slide-loc">
                        <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        {place.location}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ── SEARCH RESULTS ── */}
        {hasSearched && (
          <section className="results-section fade-up">
            <div className="results-header">
              <div>
                <div className="section-kicker">Search</div>
                <h2 className="section-title">Results</h2>
              </div>
              {!tripLoading && !tripError && tripResults.length > 0 && (
                <div className="results-count">{tripResults.length} trip{tripResults.length !== 1 ? "s" : ""} found</div>
              )}
            </div>

            {tripLoading ? (
              <div className="spinner-wrap">
                <div className="spinner-ring"></div>
                <p style={{ color: "var(--ink-light)", fontWeight: 300 }}>Exploring the globe for you…</p>
              </div>
            ) : tripError ? (
              <div className="error-box">{tripError}</div>
            ) : tripResults.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <div className="empty-title">No trips found</div>
                <p className="empty-sub">We couldn't find any trips matching "{searchQuery}".<br/>Try a different location or destination.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
                {Object.entries(groupTrips(sortTrips(tripResults))).map(([groupName, trips]) => (
                  <div key={groupName}>
                    {groupBy !== "none" && (
                      <div className="group-header">
                        {groupName} <span>({trips.length})</span>
                      </div>
                    )}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
                      {trips.map((trip) => (
                        <div key={trip._id} className="result-card" onClick={() => handleTripClick(trip._id)}>
                          <div className="result-card-header">
                            <div className="result-card-title">{trip.placeName}</div>
                          </div>
                          <div className="result-card-body">
                            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                              <span className="chip chip-clay">
                                <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                                {new Date(trip.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                              </span>
                              <span className="chip chip-sand">
                                <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                                {trip.numberOfPeople} People
                              </span>
                            </div>
                            {trip.description
                              ? <p className="result-desc">{trip.description}</p>
                              : <p className="result-desc" style={{ fontStyle: "italic" }}>No description provided.</p>
                            }
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}



        <div className="divider"></div>

        {/* ── PREVIOUS TRIPS ── */}
        <section style={{ marginBottom: "7rem" }}>
          <div className="section-head">
            <div>
              <div className="section-kicker">History</div>
              <h2 className="section-title">Your Travel Diary</h2>
              <p className="section-sub">Relive your completed adventures</p>
            </div>
            <button className="btn-ghost" onClick={() => navigate("/my-trips")}>View All →</button>
          </div>

          {previousTripsLoading ? (
            <div className="spinner-wrap"><div className="spinner-ring"></div></div>
          ) : previousTrips.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div className="empty-title">No completed trips yet</div>
              <p className="empty-sub">Your finished itineraries will live here as a beautiful travel diary.</p>
              <button className="btn-primary-large" onClick={() => navigate("/plan-trip")}>
                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                </svg>
                Start Your First Adventure
              </button>
            </div>
          ) : (
            <div className="prev-trips-grid">
              {previousTrips.map((trip) => (
                <div key={trip._id} className="prev-trip-card" onClick={() => handleTripClick(trip._id)}>
                  <div className="prev-trip-top">
                    <div className="prev-trip-name">{trip.placeName}</div>
                    <div className="badge-done">Done</div>
                  </div>
                  <div className="prev-trip-dates">
                    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                    {new Date(trip.startDate).toLocaleDateString()} — {new Date(trip.endDate).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* ── FAB ── */}
      <button className="fab" onClick={() => navigate("/plan-trip")}>
        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"/>
        </svg>
        Plan a Trip
      </button>
    </div>
  );
};

export default HomePage;