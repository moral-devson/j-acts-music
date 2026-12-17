<script setup>
defineProps({
  artistName: String,
  stats: Array,
  aboutImage: String,
});
</script>

<template>
  <section class="section about-section" id="about">
    <div class="container about-grid">
      <div class="about-visual">
        <div class="about-image-frame">
          <img
            :src="aboutImage"
            alt="J-ACTS in the recording studio"
            class="about-img"
          />
          <div class="about-floating-tag">
            <span class="mono-label">SONIC IDENTITY</span>
            <strong>808 WEIGHT × VOCAL EMOTION</strong>
          </div>
        </div>
      </div>

      <div class="about-copy">
        <span class="section-kicker">03 / THE SOUND</span>
        <h2 class="section-title">Built Between the Trap &amp; the Melody.</h2>
        <p class="about-lead">
          Most artists pick one lane—either pure lyricism, club-ready trap, or late-night R&amp;B.
          <strong>{{ artistName }}</strong> fuses all three into one unmistakable signature.
        </p>
        <p class="about-body">
          From rattling sub-bass pockets and rapid-fire rap verses to layered, atmospheric vocal
          harmonies, every record is crafted to hit just as hard in a packed venue as it does
          through headphones at 2 AM.
        </p>

        <div class="pillar-grid">
          <div class="pillar-card">
            <span class="pillar-num">01</span>
            <h3>Hip-Hop</h3>
            <p>Sharp storytelling, pocket control, and punchline-heavy verses.</p>
          </div>
          <div class="pillar-card">
            <span class="pillar-num">02</span>
            <h3>Trap Rap</h3>
            <p>Dark cinematic synths, heavy 808 slides, and relentless bounce.</p>
          </div>
          <div class="pillar-card">
            <span class="pillar-num">03</span>
            <h3>Singing</h3>
            <p>Soulful hooks, falsetto harmonies, and hypnotic melodic bridges.</p>
          </div>
        </div>

        <div class="stats-row">
          <div v-for="st in stats" :key="st.label" class="stat-item">
            <strong>{{ st.value }}</strong>
            <span>{{ st.label }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
