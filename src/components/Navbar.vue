<script setup>
import { ref, onMounted, onUnmounted } from "vue";

defineProps({
  artistName: String,
  isPlaying: Boolean,
  activeTheme: String,
  themes: Array,
});

const emit = defineEmits(["listen", "cycle-theme"]);

const isScrolled = ref(false);
const mobileOpen = ref(false);

const navItems = [
  { label: "Music", href: "#music" },
  { label: "Releases", href: "#releases" },
  { label: "The Sound", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Shows", href: "#shows" },
  { label: "Merch", href: "#merch" },
  { label: "Booking", href: "#contact" },
];

function handleScroll() {
  isScrolled.value = window.scrollY > 36;
}

onMounted(() => window.addEventListener("scroll", handleScroll));
onUnmounted(() => window.removeEventListener("scroll", handleScroll));
</script>

<template>
  <header class="navbar" :class="{ scrolled: isScrolled }">
    <div class="container nav-inner">
      <a href="#top" class="brand" aria-label="Home">
        <span class="brand-dot" aria-hidden="true"></span>
        <span class="brand-name">{{ artistName }}</span>
      </a>

      <nav class="nav-links" aria-label="Primary Navigation">
        <a v-for="item in navItems" :key="item.href" :href="item.href">{{ item.label }}</a>
      </nav>

      <div class="nav-actions">
        <button
          class="btn-pill theme-toggle-btn"
          type="button"
          title="Switch bright color theme"
          @click="emit('cycle-theme')"
        >
          <span class="theme-swatch" aria-hidden="true"></span>
          <span>{{ themes?.find((t) => t.id === activeTheme)?.label || "Theme" }}</span>
        </button>

        <button
          class="btn-pill nav-listen-btn"
          :class="{ 'is-playing': isPlaying }"
          type="button"
          @click="emit('listen')"
        >
          <span class="eq-bars" aria-hidden="true">
            <span></span><span></span><span></span>
          </span>
          <span>{{ isPlaying ? "Now Playing" : "Listen Now" }}</span>
        </button>

        <button
          class="mobile-menu-btn"
          type="button"
          aria-label="Toggle Menu"
          :aria-expanded="mobileOpen"
          @click="mobileOpen = !mobileOpen"
        >
          <span></span>
          <span></span>
        </button>
      </div>
    </div>

    <div class="mobile-drawer" :class="{ open: mobileOpen }">
      <a
        v-for="item in navItems"
        :key="item.href"
        :href="item.href"
        class="mobile-link"
        @click="mobileOpen = false"
      >
        {{ item.label }}
      </a>
    </div>
  </header>
</template>
