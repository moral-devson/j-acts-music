<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const props = defineProps({
  tracks: Array,
  audio: Object,
});

const canvasRef = ref(null);
let rafId = null;

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const bars = 42;
  let phase = 0;

  function draw() {
    rafId = requestAnimationFrame(draw);
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const playing = props.audio.isPlaying.value;
    const bpm = props.audio.currentTrack.value?.bpm || 132;
    const speed = playing ? (bpm / 120) * 0.12 : 0.03;
    phase += speed;

    const barGap = 4;
    const barWidth = (w - barGap * (bars - 1)) / bars;

    for (let i = 0; i < bars; i++) {
      let value = 0;
      if (playing) {
        const wave1 = Math.abs(Math.sin(phase * 1.4 + i * 0.28));
        const wave2 = Math.abs(Math.cos(phase * 2.1 - i * 0.19));
        const bassBoost = i < 10 ? 0.28 : i < 24 ? 0.16 : 0.06;
        value = Math.min(1, 0.18 + wave1 * 0.45 + wave2 * 0.32 + bassBoost * Math.abs(Math.sin(phase * 2.6)));
      } else {
        value = 0.07 + Math.abs(Math.sin(phase + i * 0.25)) * 0.1;
      }

      const barHeight = Math.max(4, value * (h - 14));
      const x = i * (barWidth + barGap);
      const y = h - barHeight;

      const grad = ctx.createLinearGradient(0, y, 0, h);
      grad.addColorStop(0, "#00c2ff");
      grad.addColorStop(0.5, "#ff2e93");
      grad.addColorStop(1, "#ffb800");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
      ctx.fill();
    }
  }

  draw();
});

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId);
});

function handleRowClick(idx) {
  if (idx === props.audio.currentTrackIndex.value) {
    props.audio.togglePlay();
  } else {
    props.audio.selectTrack(idx, true);
  }
}
</script>

<template>
  <section class="section music-section" id="music">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">01 / STUDIO SESSION</span>
          <h2 class="section-title">Featured Tracks</h2>
        </div>
        <p class="section-desc">
          Press play on any record below to preview the sonic palette—from hard-hitting 808 trap
          records to smooth vocal hooks.
        </p>
      </div>

      <div class="player-grid">
        <!-- Left Deck -->
        <div class="player-deck" :class="{ playing: audio.isPlaying.value }">
          <div class="deck-visual">
            <img
              :src="audio.currentTrack.value.cover"
              :alt="audio.currentTrack.value.title"
              class="deck-cover"
            />
            <div class="deck-cover-overlay"></div>
            <canvas
              ref="canvasRef"
              class="visualizer-canvas"
              width="520"
              height="120"
              aria-label="Live audio visualizer"
            ></canvas>
          </div>

          <div class="deck-info">
            <div class="deck-meta-row">
              <div>
                <span class="mono-tag">
                  {{ audio.currentTrack.value.genre.toUpperCase() }} ·
                  {{ audio.currentTrack.value.bpm }} BPM
                </span>
                <h3 class="deck-title">{{ audio.currentTrack.value.title }}</h3>
                <p class="deck-release">{{ audio.currentTrack.value.release }}</p>
              </div>
              <span class="preview-badge">
                {{ audio.currentTrack.value.audioUrl ? "STUDIO MASTER AUDIO" : "STUDIO SYNTH PREVIEW" }}
              </span>
            </div>

            <div class="progress-wrap">
              <span class="time-text">{{ audio.formatTime(audio.currentSec.value) }}</span>
              <input
                type="range"
                class="progress-slider"
                min="0"
                max="100"
                :value="audio.progressPercent.value"
                aria-label="Track progress"
                @input="(e) => audio.seekToPercent(Number(e.target.value))"
              />
              <span class="time-text">{{ audio.formatTime(audio.totalSec.value) }}</span>
            </div>

            <div class="deck-controls">
              <div class="control-group">
                <button class="icon-btn" type="button" aria-label="Previous track" @click="audio.prevTrack">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                  </svg>
                </button>
                <button class="play-main-btn" type="button" aria-label="Play or pause" @click="audio.togglePlay">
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

              <div class="volume-group">
                <svg class="vol-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path
                    d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"
                  />
                </svg>
                <input
                  type="range"
                  class="volume-slider"
                  min="0"
                  max="1"
                  step="0.01"
                  :value="audio.volume.value"
                  aria-label="Volume"
                  @input="(e) => audio.setVolume(e.target.value)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Right Tracklist -->
        <div class="tracklist-panel">
          <div class="tracklist-header">
            <span class="mono-label">CATALOG SELECTION</span>
            <span class="mono-label">{{ String(tracks.length).padStart(2, "0") }} TRACKS</span>
          </div>
          <div class="tracklist" role="list">
            <button
              v-for="(track, idx) in tracks"
              :key="track.id"
              class="track-row"
              :class="{ active: idx === audio.currentTrackIndex.value }"
              type="button"
              role="listitem"
              @click="handleRowClick(idx)"
            >
              <span class="track-num">{{ track.number || String(idx + 1).padStart(2, "0") }}</span>
              <div class="track-thumb-wrap">
                <img :src="track.cover" :alt="track.title" />
              </div>
              <div class="track-main">
                <div class="track-title-line">
                  <span>{{ track.title }}</span>
                  <span v-if="track.explicit" class="explicit-tag">E</span>
                </div>
                <div class="track-sub-line">{{ track.release }} · {{ track.bpm }} BPM</div>
              </div>
              <span class="track-genre-pill">{{ track.genre }}</span>
              <span class="track-dur">{{ track.duration }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
