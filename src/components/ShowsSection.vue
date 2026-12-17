<script setup>
defineProps({
  shows: Array,
});

const emit = defineEmits(["rsvp"]);
</script>

<template>
  <section class="section shows-section" id="shows">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">04 / LIVE DATES</span>
          <h2 class="section-title">Upcoming Shows</h2>
        </div>
        <p class="section-desc">
          Catch the live experience. High-energy trap sets paired with stripped-back vocal moments.
        </p>
      </div>

      <div class="shows-list">
        <div v-for="show in shows" :key="`${show.date}-${show.city}`" class="show-row">
          <div class="show-date">
            <strong>{{ show.date }}</strong>
            <span>{{ show.year }}</span>
          </div>
          <div>
            <div class="show-city">{{ show.city }}</div>
            <div class="show-venue">{{ show.venue }}</div>
          </div>
          <span class="show-tag">{{ show.tag }}</span>
          <button class="btn-pill" type="button" @click="emit('rsvp', show)">
            {{ show.status }} →
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
