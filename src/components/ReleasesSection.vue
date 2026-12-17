<script setup>
import { ref, computed } from "vue";

const props = defineProps({
  releases: Array,
});

const emit = defineEmits(["preview"]);

const activeFilter = ref("all");

const filters = [
  { key: "all", label: "All" },
  { key: "trap", label: "Trap" },
  { key: "hiphop", label: "Hip-Hop" },
  { key: "melodic", label: "Melodic / Singing" },
];

const filteredReleases = computed(() =>
  activeFilter.value === "all"
    ? props.releases
    : props.releases.filter((r) => r.category === activeFilter.value)
);
</script>

<template>
  <section class="section releases-section" id="releases">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">02 / DISCOGRAPHY</span>
          <h2 class="section-title">Selected Releases</h2>
        </div>

        <div class="filter-tabs" role="tablist" aria-label="Filter releases by style">
          <button
            v-for="tab in filters"
            :key="tab.key"
            class="filter-tab"
            :class="{ active: activeFilter === tab.key }"
            type="button"
            @click="activeFilter = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="releases-grid">
        <article v-for="rel in filteredReleases" :key="rel.id" class="release-card">
          <div class="release-art-wrap">
            <img :src="rel.cover" :alt="rel.title" />
            <span class="release-type-badge">{{ rel.type }}</span>
          </div>
          <div class="release-meta">
            <h3>{{ rel.title }}</h3>
            <span class="release-year">{{ rel.year }}</span>
          </div>
          <p class="release-genre">{{ rel.genreLabel }} · {{ rel.tracksCount }}</p>
          <div class="release-actions">
            <button
              class="btn-card btn-card-accent"
              type="button"
              @click="emit('preview', rel.previewTrackId)"
            >
              ▶ Play Preview
            </button>
            <a class="btn-card" :href="rel.streamUrl" target="_blank" rel="noopener noreferrer">
              Stream ↗
            </a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
