<script setup>
defineProps({
  artist: Object,
});

const emit = defineEmits(["play-latest"]);
</script>

<template>
  <section class="hero" id="top">
    <div class="hero-media">
      <img
        :src="artist.heroImage"
        alt="Artist portrait in moody recording studio"
        class="hero-bg"
      />
      <div class="hero-vignette"></div>
      <div class="hero-glow"></div>
    </div>

    <div class="container hero-content">
      <div class="hero-left">
        <div class="hero-eyebrow">
          <span class="hero-live-pill">
            <span class="pulse-dot" aria-hidden="true"></span>
            {{ artist.artistName }} · OFFICIAL SOUND
          </span>
        </div>

        <h1 class="hero-title hero-title-kinetic">
          <span class="hero-line-top">BUILT DIFFERENT.</span>
          <span class="text-gradient hero-line-accent">LOUD ENERGY.</span>
          <span class="hero-line-outline">REAL STORY.</span>
        </h1>

        <div class="genre-badges genre-badges-vibrant">
          <span class="badge badge-1">REAL HIP-HOP</span>
          <span class="badge badge-2">HEAVY TRAP</span>
          <span class="badge badge-3">SOULFUL VOCALS</span>
        </div>

        <p class="hero-subcopy">{{ artist.heroSubcopy }}</p>

        <div class="hero-cta-row">
          <button class="btn-primary" type="button" @click="emit('play-latest')">
            <svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v14l11-7-11-7z" />
            </svg>
            <span>Play Latest Drop</span>
          </button>
          <a href="#contact" class="btn-secondary">Book / Feature</a>
        </div>

        <div class="streaming-bar">
          <span class="streaming-label">STREAM ON</span>
          <div class="streaming-links">
            <a
              v-for="soc in artist.socials"
              :key="soc.label"
              :href="soc.url"
              target="_blank"
              rel="noopener noreferrer"
              class="stream-chip"
            >
              {{ soc.label }}
            </a>
          </div>
        </div>
      </div>

      <div class="hero-right">
        <div class="featured-drop-card">
          <div class="drop-card-top">
            <span class="mono-label">NEW ALBUM OUT NOW</span>
            <span class="live-dot">2026</span>
          </div>
          <div class="drop-cover-wrap">
            <img
              :src="artist.featuredCover"
              alt="J-ACTS Featured Portrait"
              class="drop-cover drop-cover-portrait"
            />
            <button
              class="drop-play-overlay"
              type="button"
              aria-label="Play Midnight Drive"
              @click="emit('play-latest')"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            </button>
          </div>
          <div class="drop-card-meta">
            <div>
              <h2 class="drop-title">NOCTURNE VOL. 1</h2>
              <p class="drop-sub">12 Tracks · Trap &amp; Melodic Rap</p>
            </div>
            <span class="bpm-pill">142 BPM</span>
          </div>
        </div>
      </div>
    </div>

    <a href="#music" class="scroll-cue" aria-label="Scroll to music player">
      <span>SCROLL</span>
      <span class="scroll-line"></span>
    </a>
  </section>
</template>
