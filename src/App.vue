<script setup>
import { ref, reactive } from "vue";
import { artistData } from "./data/artistData";
import { useAudioEngine } from "./composables/useAudioEngine";

import Navbar from "./components/Navbar.vue";
import HeroSection from "./components/HeroSection.vue";
import MusicPlayer from "./components/MusicPlayer.vue";
import ReleasesSection from "./components/ReleasesSection.vue";
import AboutSection from "./components/AboutSection.vue";
import GallerySection from "./components/GallerySection.vue";
import ShowsSection from "./components/ShowsSection.vue";
import MerchSection from "./components/MerchSection.vue";
import ContactSection from "./components/ContactSection.vue";
import MiniPlayer from "./components/MiniPlayer.vue";

const audio = useAudioEngine(artistData.tracks);
const currentYear = new Date().getFullYear();

// Dynamic bright color themes
const themes = [
  { id: "emerald", label: "Emerald", dot: "#00c896" },
  { id: "sunset", label: "Sunset", dot: "#ff5e1a" },
  { id: "electric", label: "Electric", dot: "#ff2e93" },
  { id: "royal", label: "Royal", dot: "#2563eb" },
];
const activeTheme = ref("emerald");

function cycleTheme() {
  const idx = themes.findIndex((t) => t.id === activeTheme.value);
  activeTheme.value = themes[(idx + 1) % themes.length].id;
}

// Toast notification state
const toastMessage = ref("");
const toastVisible = ref(false);
let toastTimer = null;

function showToast(msg) {
  toastMessage.value = msg;
  toastVisible.value = true;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastVisible.value = false;
  }, 3400);
}

// Interactive modal state (Shows RSVP & Merch Reserve)
const modal = reactive({
  open: false,
  kicker: "",
  title: "",
  desc: "",
  cta: "Confirm",
  successMsg: "",
  email: "",
});

function openShowModal(show) {
  modal.kicker = "LIVE SHOW ACCESS";
  modal.title = `${show.city} — ${show.venue}`;
  modal.desc = `Enter your email to get priority ${show.status.toLowerCase()} & venue details for ${show.date}, ${show.year}.`;
  modal.cta = `Request ${show.status}`;
  modal.successMsg = `Priority link sent for ${show.city} (${show.date})!`;
  modal.email = "";
  modal.open = true;
}

function openTrackPurchaseModal(track) {
  modal.kicker = "DIGITAL TRACK PURCHASE";
  modal.title = `${track.title} (${track.price})`;
  modal.desc = `Order the high-quality digital download of "${track.title}" for ${track.price}. Enter your email to receive payment & download delivery details.`;
  modal.cta = `Buy for ${track.price}`;
  modal.successMsg = `Purchase request sent for "${track.title}" (${track.price})! Check your inbox shortly.`;
  modal.email = "";
  modal.open = true;
}

function openMerchModal(item) {
  const details = [item.chosenColor, item.chosenSize].filter(Boolean).join(" · ");
  modal.kicker = "LIMITED CAPSULE DROP";
  modal.title = item.name;
  modal.desc = `${item.edition} (${item.price})${details ? ` — Selected: ${details}` : ""}. Drop your email to lock in early access before public release.`;
  modal.cta = "Lock In Access";
  modal.successMsg = `Reserved ${item.name}${details ? ` (${details})` : ""}!`;
  modal.email = "";
  modal.open = true;
}

const modalSending = ref(false);

async function submitModal() {
  modalSending.value = true;
  try {
    const res = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        formType: "reservation",
        item: modal.title,
        email: modal.email.trim(),
        message: modal.desc,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "Could not send reservation email.");
    }
    modal.open = false;
    showToast(modal.successMsg);
  } catch (err) {
    showToast(err.message);
  } finally {
    modalSending.value = false;
  }
}

function scrollToMusicAndPlay(trackId) {
  if (trackId) {
    audio.selectTrackById(trackId, true);
  } else {
    audio.selectTrack(0, true);
  }
  document.getElementById("music")?.scrollIntoView({ behavior: "smooth" });
}

function handleNavListen() {
  if (!audio.isPlaying.value) {
    audio.selectTrack(audio.currentTrackIndex.value, true);
  }
  document.getElementById("music")?.scrollIntoView({ behavior: "smooth" });
}
</script>

<template>
  <div
    class="app-shell"
    :class="[`theme-${activeTheme}`, { 'has-mini-player': audio.hasPlayedOnce.value }]"
  >
    <div class="grain-overlay" aria-hidden="true"></div>

    <Navbar
      :artist-name="artistData.artistName"
      :is-playing="audio.isPlaying.value"
      :active-theme="activeTheme"
      :themes="themes"
      @listen="handleNavListen"
      @cycle-theme="cycleTheme"
    />

    <main>
      <HeroSection :artist="artistData" @play-latest="scrollToMusicAndPlay()" />

      <MusicPlayer
        :tracks="artistData.tracks"
        :audio="audio"
        @buy-track="openTrackPurchaseModal"
      />

      <ReleasesSection :releases="artistData.releases" @preview="scrollToMusicAndPlay" />

      <AboutSection
        :artist-name="artistData.artistName"
        :stats="artistData.stats"
        :about-image="artistData.aboutImage"
      />

      <GallerySection :photos="artistData.gallery" />

      <ShowsSection :shows="artistData.shows" @rsvp="openShowModal" />

      <MerchSection :merch="artistData.merch" @reserve="openMerchModal" />

      <ContactSection
        :booking-email="artistData.bookingEmail"
        :footer-socials="artistData.footerSocials"
        @notify="showToast"
      />
    </main>

    <footer class="footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <span class="brand-dot" aria-hidden="true"></span>
          <span>{{ artistData.artistName }}</span>
        </div>
        <p class="footer-copy">
          © {{ currentYear }} {{ artistData.artistName }} MUSIC. ALL RIGHTS RESERVED.
        </p>
        <a href="#top" class="back-to-top">Back to top ↑</a>
      </div>
    </footer>

    <MiniPlayer :audio="audio" />

    <!-- Modal -->
    <div
      v-if="modal.open"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="modal.open = false"
    >
      <div class="modal-card">
        <button class="modal-close" type="button" aria-label="Close modal" @click="modal.open = false">
          ×
        </button>
        <span class="mono-label">{{ modal.kicker }}</span>
        <h3>{{ modal.title }}</h3>
        <p>{{ modal.desc }}</p>
        <form class="modal-form" @submit.prevent="submitModal">
          <input v-model="modal.email" type="email" placeholder="you@domain.com" required />
          <button type="submit" class="btn-primary btn-full" :disabled="modalSending">
            {{ modalSending ? "Sending..." : modal.cta }}
          </button>
        </form>
      </div>
    </div>

    <!-- Toast -->
    <div class="toast" :class="{ show: toastVisible }" role="status" aria-live="polite">
      {{ toastMessage }}
    </div>
  </div>
</template>
