<script setup>
defineProps({
  audio: Object,
});
</script>

<template>
  <aside v-if="audio.hasPlayedOnce.value" class="mini-player" aria-label="Now Playing Bar">
    <div class="container mini-player-inner">
      <div class="mini-track-info">
        <img :src="audio.currentTrack.value.cover" :alt="audio.currentTrack.value.title" />
        <div>
          <strong>{{ audio.currentTrack.value.title }}</strong>
          <span>{{ audio.currentTrack.value.genre }} · {{ audio.currentTrack.value.release }}</span>
        </div>
      </div>

      <div class="mini-controls">
        <button class="icon-btn" type="button" aria-label="Previous track" @click="audio.prevTrack">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
          </svg>
        </button>
        <button class="mini-play-btn" type="button" aria-label="Play or pause" @click="audio.togglePlay">
          <svg v-if="!audio.isPlaying.value" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5.14v14l11-7-11-7z" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
          </svg>
        </button>
        <button class="icon-btn" type="button" aria-label="Next track" @click="audio.nextTrack">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </button>
      </div>

      <div class="mini-progress-bar">
        <div class="mini-progress-fill" :style="{ width: `${audio.progressPercent.value}%` }"></div>
      </div>
    </div>
  </aside>
</template>
