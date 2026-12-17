<script setup>
import { reactive } from "vue";

const props = defineProps({
  merch: Array,
});

const emit = defineEmits(["reserve"]);

const selectedColor = reactive({});
const selectedSize = reactive({});

function getActiveColorObj(item) {
  const activeName = selectedColor[item.id];
  return (
    item.colors?.find((c) => c.name === activeName) ||
    item.colors?.[0] || { name: "Default", hex: "#FF2E93", filter: "none", tint: "transparent" }
  );
}

function getActiveColor(item) {
  return getActiveColorObj(item).name;
}

function getActiveSize(item) {
  return selectedSize[item.id] || item.sizes?.[1] || item.sizes?.[0] || "OS";
}

function handleReserve(item) {
  emit("reserve", {
    ...item,
    chosenColor: getActiveColor(item),
    chosenSize: getActiveSize(item),
  });
}
</script>

<template>
  <section class="section merch-section" id="merch">
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">05 / J-ACTS ARTS CAPSULE</span>
          <h2 class="section-title">J-ACTS ARTS Streetwear Drop</h2>
        </div>
        <span class="mono-label">BRIGHT EDITION · LIMITED SMALL BATCH</span>
      </div>

      <div class="merch-grid">
        <article v-for="item in merch" :key="item.id" class="merch-card merch-card-vibrant">
          <div class="merch-img-wrap">
            <img
              :key="`${item.id}-${getActiveColor(item)}`"
              :src="getActiveColorObj(item).cover || item.cover"
              :alt="`${item.name} in ${getActiveColor(item)}`"
              class="merch-product-img"
              :style="{ filter: getActiveColorObj(item).filter || 'none' }"
            />
            <div
              class="merch-color-tint"
              :style="{ backgroundColor: getActiveColorObj(item).tint || 'transparent' }"
              aria-hidden="true"
            ></div>
            <span class="merch-badge">{{ item.badge }}</span>
          </div>

          <div class="merch-body">
            <div class="merch-top">
              <h3 class="merch-title-creative">
                {{ item.name }}
              </h3>
              <span class="merch-price">{{ item.price }}</span>
            </div>
            <p class="merch-edition">{{ item.edition }}</p>

            <!-- Interactive Colorway Swatches -->
            <div v-if="item.colors?.length" class="merch-options-row">
              <div class="color-swatches" role="group" aria-label="Select colorway">
                <button
                  v-for="color in item.colors"
                  :key="color.name"
                  type="button"
                  class="color-dot-btn"
                  :class="{ active: getActiveColor(item) === color.name }"
                  :style="{ background: color.hex }"
                  :title="color.name"
                  @click="selectedColor[item.id] = color.name"
                ></button>
              </div>
              <span class="selected-color-label">{{ getActiveColor(item) }}</span>
            </div>

            <!-- Interactive Size Pills -->
            <div v-if="item.sizes?.length" class="size-pills">
              <button
                v-for="sz in item.sizes"
                :key="sz"
                type="button"
                class="size-pill"
                :class="{ active: getActiveSize(item) === sz }"
                @click="selectedSize[item.id] = sz"
              >
                {{ sz }}
              </button>
            </div>

            <button
              class="btn-primary btn-full merch-cta-btn"
              type="button"
              @click="handleReserve(item)"
            >
              Reserve Drop
            </button>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
