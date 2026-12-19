<script setup>
import { ref, reactive, onMounted, onUnmounted } from "vue";

const props = defineProps({
  tracks: Array,
  audio: Object,
});

const emit = defineEmits(["buy-track"]);

const SONG_PRICE_KEY = "j_acts_song_prices_v1";
const customSongPrices = reactive({});
const editingSongPrices = ref(false);

function getSongPrice(track) {
  return customSongPrices[track.id] ?? track.price ?? "R25";
}

function updateSongPrice(trackId, value) {
  customSongPrices[trackId] = value;
  try {
    localStorage.setItem(SONG_PRICE_KEY, JSON.stringify(customSongPrices));
  } catch {
    // ignore
  }
}

function handleBuyTrack(track) {
  emit("buy-track", {
    ...track,
    price: getSongPrice(track),
  });
}

const canvasRef = ref(null);
const spectrumModes = [
  { id: "mirror", label: "Mirror EQ" },
  { id: "wave", label: "Neon Wave" },
  { id: "pulse", label: "Bass Halo" },
];
const spectrumMode = ref("mirror");
let rafId = null;

function cycleSpectrumMode() {
  const idx = spectrumModes.findIndex((m) => m.id === spectrumMode.value);
  spectrumMode.value = spectrumModes[(idx + 1) % spectrumModes.length].id;
}

onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(SONG_PRICE_KEY) || "{}");
    Object.assign(customSongPrices, saved);
  } catch {
    // ignore
  }
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const bars = 48;
  const peaks = new Array(bars).fill(0);
  let phase = 0;

  function draw() {
    rafId = requestAnimationFrame(draw);
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const playing = props.audio.isPlaying.value;
    const bpm = props.audio.currentTrack.value?.bpm || 132;
    const speed = playing ? (bpm / 120) * 0.11 : 0.025;
    phase += speed;

    const mode = spectrumMode.value;

    if (mode === "mirror") {
      const barGap = 3.5;
      const barWidth = (w - barGap * (bars - 1)) / bars;
      const mid = bars / 2;

      for (let i = 0; i < bars; i++) {
        const distFromCenter = Math.abs(i - mid) / mid;
        let value = 0;
        if (playing) {
          const bassEnv = 1 - distFromCenter * 0.62;
          const w1 = Math.abs(Math.sin(phase * 1.6 + distFromCenter * 5.2));
          const w2 = Math.abs(Math.cos(phase * 2.4 - i * 0.22));
          const kick = Math.pow(Math.abs(Math.sin(phase * 1.9)), 3) * (1 - distFromCenter);
          value = Math.min(1, (0.14 + w1 * 0.42 + w2 * 0.28 + kick * 0.35) * bassEnv);
        } else {
          value = (0.08 + Math.abs(Math.sin(phase + i * 0.2)) * 0.1) * (1 - distFromCenter * 0.4);
        }

        const barHeight = Math.max(5, value * (h - 22));
        if (barHeight > peaks[i]) {
          peaks[i] = barHeight;
        } else {
          peaks[i] = Math.max(barHeight, peaks[i] - 0.85);
        }

        const x = i * (barWidth + barGap);
        const y = h - barHeight;

        const grad = ctx.createLinearGradient(0, y, 0, h);
        grad.addColorStop(0, "#fbbf24");
        grad.addColorStop(0.35, "#00e5a0");
        grad.addColorStop(0.75, "#38bdf8");
        grad.addColorStop(1, "rgba(37, 99, 235, 0.25)");

        ctx.save();
        ctx.shadowColor = "rgba(0, 229, 160, 0.45)";
        ctx.shadowBlur = playing ? 10 : 3;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
        ctx.fill();

        // Floating peak-hold cap
        ctx.fillStyle = "#f4f7fb";
        ctx.fillRect(x, h - peaks[i] - 4, barWidth, 2.5);
        ctx.restore();
      }
    } else if (mode === "wave") {
      const layers = [
        { amp: playing ? 34 : 9, freq: 0.022, speedMul: 1.5, color: "#00e5a0", width: 3 },
        { amp: playing ? 26 : 6, freq: 0.031, speedMul: -1.9, color: "#38bdf8", width: 2.4 },
        { amp: playing ? 18 : 4, freq: 0.044, speedMul: 2.3, color: "#fbbf24", width: 1.8 },
      ];
      const baseY = h * 0.56;

      layers.forEach((layer, idx) => {
        ctx.save();
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const env = Math.sin((x / w) * Math.PI);
          const y =
            baseY +
            Math.sin(x * layer.freq + phase * layer.speedMul + idx) * layer.amp * env +
            Math.cos(x * layer.freq * 0.5 - phase * 1.2) * (layer.amp * 0.35) * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = layer.width;
        ctx.shadowColor = layer.color;
        ctx.shadowBlur = playing ? 14 : 5;
        ctx.stroke();
        ctx.restore();
      });
    } else {
      // Bass Halo — concentric glowing studio pulse arcs
      const cx = w / 2;
      const cy = h + 14;
      const rings = 6;
      const colors = ["#00e5a0", "#38bdf8", "#818cf8", "#fbbf24", "#ff2e93", "#00e5a0"];

      for (let r = 0; r < rings; r++) {
        const pulse = playing
          ? Math.abs(Math.sin(phase * 1.5 - r * 0.55)) * 18
          : Math.abs(Math.sin(phase - r * 0.4)) * 4;
        const radius = 26 + r * 18 + pulse;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI, 0, false);
        ctx.strokeStyle = colors[r % colors.length];
        ctx.lineWidth = playing ? 3 : 2;
        ctx.globalAlpha = playing ? 0.85 - r * 0.1 : 0.45 - r * 0.05;
        ctx.shadowColor = colors[r % colors.length];
        ctx.shadowBlur = playing ? 14 : 4;
        ctx.stroke();
        ctx.restore();
      }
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
            <button
              type="button"
              class="spectrum-mode-btn"
              title="Switch spectrum visualizer style"
              @click="cycleSpectrumMode"
            >
              ✦ {{ spectrumModes.find((m) => m.id === spectrumMode)?.label }}
            </button>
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
              <div class="deck-price-actions">
                <span class="deck-price-tag">{{ getSongPrice(audio.currentTrack.value) }}</span>
                <button
                  type="button"
                  class="btn-pill deck-buy-btn"
                  @click="handleBuyTrack(audio.currentTrack.value)"
                >
                  Buy Track
                </button>
              </div>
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
            <span class="mono-label">CATALOG · {{ String(tracks.length).padStart(2, "0") }} TRACKS</span>
            <button
              type="button"
              class="btn-pill track-edit-price-btn"
              :class="{ 'edit-prices-active': editingSongPrices }"
              @click="editingSongPrices = !editingSongPrices"
            >
              {{ editingSongPrices ? "✓ Done" : "✎ Set Song Prices" }}
            </button>
          </div>
          <div class="tracklist" role="list">
            <div
              v-for="(track, idx) in tracks"
              :key="track.id"
              class="track-row"
              :class="{ active: idx === audio.currentTrackIndex.value }"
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
                <div class="track-sub-line">{{ track.release }} · {{ track.duration }}</div>
              </div>
              <input
                v-if="editingSongPrices"
                type="text"
                class="song-price-input"
                :value="getSongPrice(track)"
                aria-label="Edit song price"
                @click.stop
                @input="(e) => updateSongPrice(track.id, e.target.value)"
              />
              <button
                v-else
                type="button"
                class="song-buy-pill"
                @click.stop="handleBuyTrack(track)"
              >
                {{ getSongPrice(track) }} · Buy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
