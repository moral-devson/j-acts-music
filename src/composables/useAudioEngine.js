import { ref, computed } from "vue";

export function useAudioEngine(tracks) {
  const currentTrackIndex = ref(0);
  const isPlaying = ref(false);
  const hasPlayedOnce = ref(false);
  const currentSec = ref(0);
  const totalSec = ref(parseDuration(tracks[0]?.duration || "3:00"));
  const volume = ref(0.85);
  const audioError = ref("");

  const htmlAudio = new Audio();
  htmlAudio.preload = "auto";
  htmlAudio.volume = volume.value;

  const currentTrack = computed(() => tracks[currentTrackIndex.value]);
  const progressPercent = computed(() =>
    totalSec.value > 0 ? Math.min(100, (currentSec.value / totalSec.value) * 100) : 0
  );

  function parseDuration(str) {
    const [m, s] = str.split(":").map(Number);
    return (m || 0) * 60 + (s || 0);
  }

  function formatTime(seconds) {
    const sec = Math.max(0, Math.floor(seconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  htmlAudio.addEventListener("loadedmetadata", () => {
    if (htmlAudio.duration && !Number.isNaN(htmlAudio.duration) && Number.isFinite(htmlAudio.duration)) {
      totalSec.value = htmlAudio.duration;
    }
  });

  htmlAudio.addEventListener("timeupdate", () => {
    currentSec.value = htmlAudio.currentTime || 0;
    if (htmlAudio.duration && !Number.isNaN(htmlAudio.duration) && Number.isFinite(htmlAudio.duration)) {
      totalSec.value = htmlAudio.duration;
    }
  });

  htmlAudio.addEventListener("playing", () => {
    isPlaying.value = true;
    audioError.value = "";
  });

  htmlAudio.addEventListener("pause", () => {
    isPlaying.value = false;
  });

  htmlAudio.addEventListener("ended", () => {
    nextTrack();
  });

  htmlAudio.addEventListener("error", () => {
    isPlaying.value = false;
    audioError.value = "Could not load this audio track.";
  });

  function loadAndPlay(track, shouldPlay) {
    audioError.value = "";
    const targetUrl = new URL(track.audioUrl, window.location.href).href;

    if (htmlAudio.src !== targetUrl) {
      htmlAudio.src = track.audioUrl;
      htmlAudio.load();
    }

    htmlAudio.volume = volume.value;

    if (shouldPlay) {
      hasPlayedOnce.value = true;
      const playPromise = htmlAudio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            isPlaying.value = true;
          })
          .catch((err) => {
            isPlaying.value = false;
            audioError.value = `Playback blocked: ${err.message}`;
          });
      }
    }
  }

  function selectTrack(index, autoplay = false) {
    currentTrackIndex.value = (index + tracks.length) % tracks.length;
    const track = currentTrack.value;
    currentSec.value = 0;
    totalSec.value = parseDuration(track.duration);

    if (autoplay || isPlaying.value) {
      loadAndPlay(track, true);
    } else {
      htmlAudio.pause();
      htmlAudio.src = track.audioUrl;
      htmlAudio.load();
    }
  }

  function selectTrackById(id, autoplay = true) {
    const idx = tracks.findIndex((t) => t.id === id);
    selectTrack(idx >= 0 ? idx : 0, autoplay);
  }

  function togglePlay() {
    const track = currentTrack.value;
    if (isPlaying.value) {
      htmlAudio.pause();
      isPlaying.value = false;
    } else {
      loadAndPlay(track, true);
    }
  }

  function nextTrack() {
    selectTrack(currentTrackIndex.value + 1, true);
  }

  function prevTrack() {
    selectTrack(currentTrackIndex.value - 1, true);
  }

  function seekToPercent(pct) {
    const ratio = pct / 100;
    if (htmlAudio.duration && Number.isFinite(htmlAudio.duration)) {
      htmlAudio.currentTime = ratio * htmlAudio.duration;
      currentSec.value = htmlAudio.currentTime;
    }
  }

  function setVolume(val) {
    volume.value = Number(val);
    htmlAudio.volume = volume.value;
  }

  // Preload first track metadata cleanly
  if (tracks[0]?.audioUrl) {
    htmlAudio.src = tracks[0].audioUrl;
  }

  return {
    currentTrackIndex,
    currentTrack,
    isPlaying,
    hasPlayedOnce,
    currentSec,
    totalSec,
    progressPercent,
    volume,
    audioError,
    formatTime,
    selectTrack,
    selectTrackById,
    togglePlay,
    nextTrack,
    prevTrack,
    seekToPercent,
    setVolume,
  };
}
