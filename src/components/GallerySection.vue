<script setup>
import { ref } from "vue";

const props = defineProps({
  photos: Array,
});

const lightboxIndex = ref(null);

function openLightbox(idx) {
  lightboxIndex.value = idx;
}

function closeLightbox() {
  lightboxIndex.value = null;
}

function prevPhoto() {
  if (lightboxIndex.value === null) return;
  lightboxIndex.value = (lightboxIndex.value - 1 + props.photos.length) % props.photos.length;
}

function nextPhoto() {
  if (lightboxIndex.value === null) return;
  lightboxIndex.value = (lightboxIndex.value + 1) % props.photos.length;
}
</script>

<template>
  <section class="section gallery-section" id="gallery">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">04 / VISUALS &amp; STUDIO LIFE</span>
          <h2 class="section-title">Artist Gallery</h2>
        </div>
        <p class="section-desc">
          Behind the mic, late-night sessions, and editorial lookbook frames. Click any photo to
          view full screen.
        </p>
      </div>

      <div class="gallery-grid">
        <button
          v-for="(photo, idx) in photos"
          :key="photo.src"
          type="button"
          class="gallery-tile"
          :class="{ 'gallery-tile-wide': photo.wide }"
          @click="openLightbox(idx)"
        >
          <img :src="photo.src" :alt="photo.caption" loading="lazy" />
          <div class="gallery-tile-caption">
            <span class="mono-label">{{ photo.tag }}</span>
            <strong>{{ photo.caption }}</strong>
          </div>
        </button>
      </div>
    </div>

    <!-- Full-screen Lightbox -->
    <div
      v-if="lightboxIndex !== null"
      class="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="closeLightbox"
    >
      <button class="lightbox-close" type="button" aria-label="Close photo" @click="closeLightbox">
        ×
      </button>
      <button class="lightbox-nav lightbox-prev" type="button" aria-label="Previous photo" @click="prevPhoto">
        ‹
      </button>
      <figure class="lightbox-figure">
        <img :src="photos[lightboxIndex].src" :alt="photos[lightboxIndex].caption" />
        <figcaption>
          <span class="mono-label">{{ photos[lightboxIndex].tag }}</span>
          <span>{{ photos[lightboxIndex].caption }}</span>
        </figcaption>
      </figure>
      <button class="lightbox-nav lightbox-next" type="button" aria-label="Next photo" @click="nextPhoto">
        ›
      </button>
    </div>
  </section>
</template>
