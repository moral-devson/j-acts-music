<script setup>
import { reactive, ref, onMounted } from "vue";

const props = defineProps({
  merch: Array,
});

const emit = defineEmits(["reserve"]);

const STORAGE_KEY = "j_acts_custom_prices_v1";
const selectedColor = reactive({});
const selectedSize = reactive({});
const customPrices = reactive({});
const editingPrices = ref(false);

onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    Object.assign(customPrices, saved);
  } catch {
    // ignore storage errors
  }
});

function getPrice(item) {
  return customPrices[item.id] ?? item.price;
}

function updatePrice(itemId, value) {
  customPrices[itemId] = value;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customPrices));
  } catch {
    // ignore storage errors
  }
}

function resetPrices() {
  for (const key of Object.keys(customPrices)) {
    delete customPrices[key];
  }
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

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
    price: getPrice(item),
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

        <div class="merch-header-controls">
          <button
            v-if="editingPrices"
            type="button"
            class="btn-pill"
            @click="resetPrices"
          >
            Reset
          </button>
          <button
            type="button"
            class="btn-pill"
            :class="{ 'edit-prices-active': editingPrices }"
            @click="editingPrices = !editingPrices"
          >
            {{ editingPrices ? "✓ Done Editing Prices" : "✎ Set Prices" }}
          </button>
        </div>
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
              <input
                v-if="editingPrices"
                type="text"
                class="price-edit-input"
                :value="getPrice(item)"
                aria-label="Edit price"
                placeholder="e.g. R850"
                @input="(e) => updatePrice(item.id, e.target.value)"
              />
              <span v-else class="merch-price">{{ getPrice(item) }}</span>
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
