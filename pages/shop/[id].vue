<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { useHead } from "#imports";
import CartNotification from "~/components/CartNotification.vue";

const route = useRoute();
const { $supabase, $gsap } = useNuxtApp();

const product = ref(null);
const images = ref([]);
const activeImage = ref("");
const quantity = ref(1);
const added = ref(false);
const cartNotification = ref(null);

/* animation refs */
const container = ref(null);
const mainImageEl = ref(null);
const thumbsEl = ref(null);
const detailsEl = ref(null);
const addBtn = ref(null);
const toast = ref(null);

/* -----------------------
   FETCH PRODUCT + IMAGES
----------------------- */
const { data } = await useAsyncData("product", async () => {
  const { data, error } = await $supabase
    .from("products")
    .select(
      `
      id,
      name,
      description,
      price,
      product_images (
        image_url,
        position
      )
    `,
    )
    .eq("id", route.params.id)
    .single();

  if (error) throw error;

  return data;
});

product.value = data.value;

if (product.value?.product_images) {
  images.value = product.value.product_images
    .sort((a, b) => a.position - b.position)
    .map((i) => i.image_url);

  activeImage.value = images.value[0];
}

/* -----------------------
   SEO
----------------------- */
useHead(() => {
  if (!product.value) return {};
  return {
    title: `${product.value.name} — The 120 Bar Shop`,
    meta: [
      {
        name: "description",
        content: product.value.description || "Everything costs GH¢120.",
      },
      {
        property: "og:image",
        content: activeImage.value,
      },
    ],
  };
});

/* -----------------------
   IMAGE SWITCH
----------------------- */
function setImage(img) {
  if (img === activeImage.value) return;

  $gsap.to(mainImageEl.value, {
    opacity: 0,
    scale: 0.98,
    duration: 0.25,
    ease: "power2.out",
    onComplete: () => {
      activeImage.value = img;
      $gsap.fromTo(
        mainImageEl.value,
        { opacity: 0, scale: 1.02 },
        { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" },
      );
    },
  });
}

/* -----------------------
   CART
----------------------- */
function addToCart() {
  const stored = localStorage.getItem("cart");
  const cart = stored ? JSON.parse(stored) : [];

  const existing = cart.find((i) => i.id === product.value.id);

  if (existing) {
    existing.quantity += quantity.value;
  } else {
    cart.push({
      id: product.value.id,
      name: product.value.name,
      price: product.value.price,
      image_url: activeImage.value,
      quantity: quantity.value,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  // Show notification
  cartNotification.value.showNotification(product.value.name, quantity.value);

  // Button animation
  $gsap.fromTo(
    addBtn.value,
    { scale: 0.95 },
    { scale: 1, duration: 0.25, ease: "power2.out" },
  );

  // Optional: Keep the old toast animation
  added.value = true;

  $gsap.fromTo(
    toast.value,
    { y: 20, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.3 },
  );

  setTimeout(() => {
    $gsap.to(toast.value, { y: -10, opacity: 0, duration: 0.3 });
    added.value = false;
  }, 1800);
}

/* -----------------------
   QUANTITY
----------------------- */
const increase = () => quantity.value++;
const decrease = () => quantity.value > 1 && quantity.value--;

/* -----------------------
   ANIMATIONS
----------------------- */
onMounted(() => {
  const tl = $gsap.timeline({ defaults: { ease: "power3.out" } });

  tl.from(container.value, { opacity: 0, duration: 0.3 })
    .from(mainImageEl.value, { y: 40, opacity: 0, duration: 0.6 })
    .from(
      thumbsEl.value.children,
      { y: 10, opacity: 0, stagger: 0.05, duration: 0.4 },
      "-=0.3",
    )
    .from(
      detailsEl.value.children,
      { y: 30, opacity: 0, stagger: 0.08, duration: 0.5 },
      "-=0.4",
    );
});
</script>
<template>
  <NormalHeader />

  <CartNotification ref="cartNotification" />

  <section v-if="product" class="product-page" ref="container">
    <div v-show="added" ref="toast" class="toast">Added to cart</div>

    <div class="wrapper">
      <!-- LEFT: IMAGES -->
      <div class="media">
        <div class="main-image" ref="mainImageEl">
          <img :src="activeImage" :alt="product.name" />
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

      <!-- RIGHT: DETAILS -->
      <div class="details" ref="detailsEl">
        <h1>{{ product.name }}</h1>
        <p class="price">GH¢ {{ product.price }}</p>

        <p class="description">{{ product.description }}</p>

        <ul class="features">
          <li>Fixed price — GH¢120</li>
          <li>No hidden fees</li>
          <li>Carefully curated</li>
        </ul>

        <div class="quantity">
          <span>Quantity</span>
          <div class="controls">
            <button @click="decrease">−</button>
            <span>{{ quantity }}</span>
            <button @click="increase">+</button>
          </div>
        </div>

        <button ref="addBtn" class="add-btn" @click="addToCart">
          Add to cart — GH¢ {{ product.price * quantity }}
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
  object-fit: cover;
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
