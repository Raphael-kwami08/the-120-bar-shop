<script setup>
import { ref, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useHead, useAsyncData } from "#imports";
import CartNotification from "~/components/CartNotification.vue";
import SizeSelector from "~/components/SizeSelector.vue";
import SkeletonLoader from "~/components/SkeletonLoader.vue";
import { fetchProductStock } from "~/utils/stock";

const route = useRoute();
const { $supabase, $gsap } = useNuxtApp();

/* STATE */
const product = ref(null);
const images = ref([]);
const activeImage = ref("");
const quantity = ref(1);
const selectedSize = ref(null);
const added = ref(false);
const stockData = ref(null);
const stockLoading = ref(true);

/* REFS */
const container = ref(null);
const mainImageEl = ref(null);
const thumbsEl = ref(null);
const detailsEl = ref(null);
const addBtn = ref(null);
const toast = ref(null);
const cartNotification = ref(null);

/* ---------------- FETCH PRODUCT ---------------- */
const { data: productData } = await useAsyncData(
  `product-${route.params.id}`,
  // NOTE: Supabase client is provided via a client-only plugin (plugins/supabase.client.ts).
  // Running this fetch on the server will cause `$supabase` to be undefined and crash
  // SSR (blank page on refresh). Force this data fetch to run only on the client.
  async () => {
    if (!process.client || !$supabase) return null;

    const { data, error } = await $supabase
      .from("products")
      .select(
        `
        id,
        name,
        description,
        price,
        sizes,
        product_images (
          image_url,
          position
        )
      `,
      )
      .eq("id", route.params.id)
      .single();

    if (error) return null;
    return data;
  },
  { server: false },
);

if (productData.value) {
  product.value = productData.value;

  images.value =
    product.value.product_images
      ?.sort((a, b) => a.position - b.position)
      .map((i) => i.image_url) || [];

  activeImage.value = images.value[0] || "";

  // Fetch stock data in background (don't block UI)
  if (product.value.id) {
    fetchProductStock($supabase, product.value.id).then((data) => {
      stockData.value = data;
      stockLoading.value = false;
    });
  }
}

// Watch for product data changes and animate when it arrives
watch(
  () => productData.value,
  (newVal) => {
    if (newVal && product.value) {
      // Fetch stock when product data changes (non-blocking)
      if (product.value.id) {
        stockLoading.value = true;
        fetchProductStock($supabase, product.value.id).then((data) => {
          stockData.value = data;
          stockLoading.value = false;
        });
      }
      // Add a small delay to ensure DOM refs are available
      setTimeout(() => animateProductPage(), 0);
    }
  },
);

// CLIENT-SIDE FALLBACK: if the async fetch didn't populate the product (route or plugin timing issues),
// try a client-only fetch using the address bar (window.location) or route param. This helps when
// the initial fetch was skipped or failed during hydration/refresh.
onMounted(() => {
  if (!process.client || !$supabase) return;

  // If product already loaded from useAsyncData, animate it
  if (product.value) {
    animateProductPage();
    return;
  }

  const fetchFromUrl = async () => {
    // Prefer route param but fall back to parsing the URL path
    let pid = route.params.id;
    if (!pid && typeof window !== "undefined") {
      const parts = window.location.pathname.split("/").filter(Boolean);
      pid = parts[parts.length - 1] || null;
    }
    if (!pid) return;

    try {
      const { data, error } = await $supabase
        .from("products")
        .select(
          `id, name, description, price, sizes, product_images ( image_url, position )`,
        )
        .eq("id", pid)
        .single();

      if (error) return;
      if (data) {
        product.value = data;
        images.value =
          product.value.product_images
            ?.sort((a, b) => a.position - b.position)
            .map((i) => i.image_url) || [];
        activeImage.value = images.value[0] || "";

        // Fetch stock for the product in background
        if (product.value.id) {
          fetchProductStock($supabase, product.value.id).then((data) => {
            stockData.value = data;
            stockLoading.value = false;
          });
        }

        // Animate after fallback data is loaded
        animateProductPage();
      }
    } catch (e) {
      // swallow errors — this is a best-effort fallback
      console.debug("product fallback fetch failed:", e);
    }
  };

  fetchFromUrl();
});

/* ---------------- SEO ---------------- */
useHead(() =>
  product.value
    ? {
        title: `${product.value.name} — The 120 Bar Shop`,
        meta: [
          {
            name: "description",
            content: product.value.description || "Everything costs GH¢120.",
          },
          { property: "og:image", content: activeImage.value },
        ],
      }
    : {},
);

/* ---------------- STOCK HELPERS ---------------- */
const sizeStockMap = computed(() => {
  const map = {};
  if (Array.isArray(stockData.value)) {
    stockData.value.forEach((s) => {
      map[s.size] = s.stock_quantity;
    });
  }
  return map;
});

const availableSizes = computed(() => {
  if (!product.value?.sizes || product.value.sizes.length === 0) {
    return [];
  }
  // Only return sizes that have stock > 0
  return product.value.sizes.filter((size) => sizeStockMap.value[size] > 0);
});

const currentStock = computed(() => {
  if (!stockData.value) return 0;

  if (Array.isArray(stockData.value)) {
    if (selectedSize.value) {
      const sizeStock = stockData.value.find(
        (s) => s.size === selectedSize.value,
      );
      return sizeStock?.stock_quantity ?? 0;
    }
    return stockData.value.length > 0
      ? (stockData.value[0].stock_quantity ?? 0)
      : 0;
  } else if (stockData.value && typeof stockData.value === "object") {
    const stock = stockData.value;
    return stock.stock_quantity ?? 0;
  }
  return 0;
});

const isOutOfStock = computed(() => {
  return currentStock.value <= 0;
});

const sizeStockRecordExists = computed(() => {
  if (!selectedSize.value) return false;

  if (Array.isArray(stockData.value)) {
    return stockData.value.some((s) => s.size === selectedSize.value);
  }
  return !!stockData.value;
});

const stockLabel = computed(() => {
  const stock = currentStock.value;
  if (stock === 0) return "Out of stock";
  if (stock <= 3) return `Only ${stock} left in stock`;
  return `${stock} in stock`;
});

/* ---------------- IMAGE SWITCH ---------------- */
function setImage(img) {
  if (img === activeImage.value) return;
  activeImage.value = img;
}

/* ---------------- CART ---------------- */
function addToCart() {
  const needsSize = product.value?.sizes?.length > 0;
  if (needsSize && !selectedSize.value) return;

  // Check stock availability
  if (isOutOfStock.value) {
    alert("This item is out of stock");
    return;
  }

  const stored = localStorage.getItem("cart");
  const cart = stored ? JSON.parse(stored) : [];

  const existing = cart.find(
    (i) =>
      i.id === product.value.id &&
      i.size === (needsSize ? selectedSize.value : null),
  );

  if (existing) {
    existing.quantity += quantity.value;
  } else {
    cart.push({
      id: product.value.id,
      name: product.value.name,
      price: product.value.price,
      image_url: activeImage.value,
      quantity: quantity.value,
      size: needsSize ? selectedSize.value : null,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  cartNotification.value?.showNotification(product.value.name, quantity.value);

  // No animations: simply show the added toast briefly
  added.value = true;
  setTimeout(() => (added.value = false), 1600);
}

/* ---------------- QUANTITY ---------------- */
const increase = () => quantity.value++;
const decrease = () => quantity.value > 1 && quantity.value--;

/* ---------------- GSAP ANIMATIONS ---------------- */
function animateProductPage() {
  if (!$gsap) return;

  // Animate main image (fade in + slight scale)
  $gsap.fromTo(
    mainImageEl.value,
    { opacity: 0, scale: 0.95 },
    { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" },
  );

  // Animate thumbnail images (stagger)
  const thumbs = thumbsEl.value?.querySelectorAll("button");
  if (thumbs) {
    $gsap.fromTo(
      thumbs,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" },
    );
  }

  // Animate details section
  const detailsChildren = detailsEl.value?.children;
  if (detailsChildren) {
    $gsap.fromTo(
      detailsChildren,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: "power2.out",
        delay: 0.1,
      },
    );
  }
}
</script>

<template>
  <NormalHeader />
  <CartNotification ref="cartNotification" />

  <section v-if="product" class="product-page" ref="container">
    <div v-show="added" ref="toast" class="toast">Added to cart</div>

    <div class="wrapper">
      <!-- IMAGES -->
      <div class="media">
        <div class="main-image" ref="mainImageEl">
          <img :src="activeImage" />
        </div>

        <div class="thumbs" ref="thumbsEl">
          <button
            v-for="img in images"
            :key="img"
            :class="{ active: img === activeImage }"
            @click="setImage(img)"
          >
            <img :src="img" />
          </button>
        </div>
      </div>

      <!-- DETAILS -->
      <div class="details" ref="detailsEl">
        <h1>{{ product.name }}</h1>
        <p class="price">GH¢ {{ product.price }}</p>
        <p class="description">{{ product.description }}</p>

        <div class="quantity">
          <span>Quantity</span>
          <div class="controls">
            <button @click="decrease">−</button>
            <span>{{ quantity }}</span>
            <button @click="increase">+</button>
          </div>
        </div>

        <SizeSelector
          v-model="selectedSize"
          :sizes="product.sizes"
          :size-stock="sizeStockMap"
        />

        <!-- STOCK INFO -->
        <div class="stock-info">
          <div v-if="stockLoading" class="stock-skeleton">
            <SkeletonLoader type="text" />
          </div>
          <div
            v-else-if="
              sizeStockRecordExists && currentStock <= 3 && currentStock > 0
            "
            class="stock-badge low-stock"
          >
            Only {{ currentStock }} left in stock
          </div>
          <p
            v-else-if="sizeStockRecordExists && currentStock > 3"
            class="stock-text"
          >
            {{ currentStock }} available
          </p>
        </div>

        <button
          ref="addBtn"
          class="add-btn"
          @click="addToCart"
          :disabled="
            (product.sizes?.length > 0 && !selectedSize) ||
            (sizeStockRecordExists && isOutOfStock)
          "
        >
          {{
            !selectedSize && product.sizes?.length > 0
              ? "Select a size"
              : sizeStockRecordExists && isOutOfStock
                ? "Out of stock"
                : `Add to cart — GH¢ ${product.price * quantity}`
          }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.product-page {
  width: 90%;
  max-width: 1100px;
  margin: 6rem auto;
}

.wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
}

/* MEDIA */
.media {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.main-image img {
  width: 100%;
  height: 520px;
  object-fit: contain;
  border-radius: 18px;
}

.thumbs {
  display: flex;
  gap: 0.6rem;
  overflow-x: auto;
}

.thumbs button {
  border: none;
  background: none;
  padding: 0;
  opacity: 0.6;
  cursor: pointer;
}

.thumbs button.active {
  opacity: 1;
}

.thumbs img {
  width: 64px;
  height: 64px;
  border-radius: 10px;
  object-fit: cover;
}

/* DETAILS */
.details {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  position: relative;
  z-index: 1;
}

.details h1 {
  font-size: 2.4rem;
}

.price {
  font-size: 1.4rem;
  font-weight: 600;
}

.description {
  line-height: 1.8;
  color: #444;
}

.quantity {
  margin-top: 1rem;
}

.controls {
  display: flex;
  gap: 0.8rem;
  margin-top: 0.4rem;
}

.controls button {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid #ddd;
  background: #fff;
}

.add-btn {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #000;
  color: #fff;
  border-radius: 14px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
  width: 100%;
  position: relative;
  z-index: 10;
  flex-shrink: 0;
}

.add-btn:hover:not(:disabled) {
  background: #222;
}

.add-btn:disabled {
  background: #ccc;
  color: #999;
  cursor: not-allowed;
  position: relative;
  z-index: 10;
}

/* STOCK INFO */
.stock-info {
  margin: 1rem 0;
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.stock-badge {
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;

  &.out-of-stock {
    background: #fce4e4;
    color: #c00;
  }

  &.low-stock {
    background: #fff3cd;
    color: #856404;
  }
}

.stock-text {
  font-size: 0.9rem;
  color: #666;
  margin: 0;
}

.out-of-stock-message {
  padding: 1rem;
  background: #fce4e4;
  border-radius: 8px;
  color: #c00;
  font-size: 0.9rem;
  font-weight: 500;
  text-align: center;
  margin: 1rem 0;
}

/* DEBUG: force-visible highlight for troubleshooting - remove after debug */
.add-btn.debug-force-visible {
  position: relative !important;
  z-index: 10 !important;
  outline: 3px solid rgba(255, 0, 0, 0.9) !important;
  background: #ff0055 !important;
  color: #fff !important;
}

.toast {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: #000;
  color: #fff;
  padding: 0.7rem 1.2rem;
  border-radius: 999px;
}

/* MOBILE */
@media (max-width: 900px) {
  .wrapper {
    grid-template-columns: 1fr;
  }

  .main-image img {
    height: 360px;
  }
}
</style>
