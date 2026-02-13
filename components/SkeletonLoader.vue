<template>
  <div class="skeleton" :class="`skeleton-${type}`">
    <slot v-if="$slots.default"></slot>
  </div>
</template>

<script>
export default {
  name: "SkeletonLoader",
  props: {
    type: {
      type: String,
      default: "card", // card, image, text, product
    },
  },
};
</script>

<style scoped>
.skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* Card Skeleton */
.skeleton-card {
  border-radius: 18px;
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.skeleton-card::before {
  content: "";
  height: 260px;
  border-radius: 14px;
}

.skeleton-card::after {
  content: "";
  height: 2rem;
  border-radius: 8px;
}

/* Image Skeleton */
.skeleton-image {
  border-radius: 14px;
  width: 100%;
  aspect-ratio: 1;
}

/* Product Card Skeleton */
.skeleton-product {
  border-radius: 18px;
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.skeleton-product::before {
  content: "";
  height: 280px;
  border-radius: 14px;
}

.skeleton-product::after {
  content: "";
  height: 1rem;
  border-radius: 6px;
}

/* Text Skeleton */
.skeleton-text {
  height: 1rem;
  border-radius: 6px;
  width: 80%;
}

/* Sizing variations */
.skeleton {
  min-height: 60px;
}
</style>
