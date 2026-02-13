<script>
import CartNotification from "~/components/CartNotification.vue";
import SkeletonLoader from "~/components/SkeletonLoader.vue";
import { fetchProductStock } from "~/utils/stock";

export default {
  name: "ShopPage",
  components: {
    CartNotification,
    SkeletonLoader,
  },

  data() {
    return {
      products: [],
      loading: true,
      productStockMap: {},

      search: "",
      searchTimeout: null,
      activeCategory: "all",

      categories: [
        { label: "All", value: "all" },
        { label: "T-Shirts", value: "T-Shirt" },
        { label: "Shorts", value: "Shorts" },
        { label: "Tank Tops & Socks", value: "Tank Top" },
        { label: "Jeans", value: "Jeans" },
        { label: "Hoodies", value: "Hoodie" },
        {
          label: "Jewelries & Accessories",
          value: "Accessories & Accessories",
        },
        { label: "Dress", value: "Dress" },
        { label: "Joggers", value: "Joggers" },
        { label: "Thrifted", value: "Thrifted" },
        { label: "Longs Sleeve", value: "Longs Sleeve" },
        { label: "Hats & Caps", value: "Hats & Caps" },
        { label: "Jerseys", value: "Jersey" },
      ],
    };
  },

  computed: {
    filteredProducts() {
      let list = this.products;

      if (this.activeCategory !== "all") {
        list = list.filter((p) => p.category === this.activeCategory);
      }

      if (this.search) {
        list = list.filter((p) =>
          p.name.toLowerCase().includes(this.search.toLowerCase()),
        );
      }

      return list;
    },
  },

  watch: {
    search() {
      // Debounce search to avoid excessive rendering
      clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        this.animateProducts(true);
      }, 300);
    },
  },

  async mounted() {
    await this.fetchProducts();
    this.$nextTick(() => {
      this.animateProducts();
      this.animateFilterUnderline();
    });
  },

  methods: {
    /* ---------------- FETCH ---------------- */
    async fetchProducts() {
      const { data } = await this.$supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      this.products = data || [];
      this.loading = false;

      // Fetch stock data for all products in parallel (non-blocking)
      this.products.forEach((product) => {
        fetchProductStock(this.$supabase, product.id)
          .then((stockData) => {
            this.$set(this.productStockMap, product.id, stockData);
          })
          .catch(() => {
            // Handle error silently, product will show as in-stock by default
          });
      });
    },

    hasStock(product) {
      const stockData = this.productStockMap[product.id];

      // If stock data hasn't loaded yet, assume in-stock (optimistic)
      if (!stockData) return true;

      if (Array.isArray(stockData)) {
        // Product has sizes, check if any size has stock
        return stockData.some((s) => s.stock_quantity > 0);
      } else {
        // Single size product
        return stockData?.stock_quantity > 0;
      }
    },

    /* ---------------- FILTER ---------------- */
    setCategory(cat, index) {
      if (this.activeCategory === cat) return;

      this.activeCategory = cat;

      this.$nextTick(() => {
        this.animateProducts(true);
        this.moveUnderline(index);
      });
    },

    /* ---------------- CART ---------------- */
    addToCart(product, event) {
      // If product has sizes, redirect to product page instead
      if (product.sizes && product.sizes.length > 0) {
        this.$router.push(`/shop/${product.id}`);
        return;
      }

      const stored = localStorage.getItem("cart");
      let cart = stored ? JSON.parse(stored) : [];

      const existing = cart.find((i) => i.id === product.id);

      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url,
          quantity: 1,
          size: null,
        });
      }

      localStorage.setItem("cart", JSON.stringify(cart));

      // Show notification
      this.$refs.cartNotification.showNotification(product.name, 1);

      // Button animation
      this.$gsap.fromTo(
        event.currentTarget,
        { scale: 0.95 },
        { scale: 1, duration: 0.25, ease: "power2.out" },
      );

      // Ripple effect
      this.createRipple(event);
    },

    createRipple(event) {
      const button = event.currentTarget;
      const ripple = document.createElement("span");
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = event.clientX - rect.left - size / 2;
      const y = event.clientY - rect.top - size / 2;

      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = x + "px";
      ripple.style.top = y + "px";
      ripple.classList.add("ripple");

      button.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    },

    goToProduct(product) {
      this.$router.push(`/shop/${product.id}`);
    },

    /* ---------------- ANIMATIONS ---------------- */
    animateProducts(reset = false) {
      if (!this.$refs.grid) return;

      if (reset) {
        this.$gsap.killTweensOf(this.$refs.grid.children);
        // Reset to visible state
        this.$gsap.set(this.$refs.grid.children, { opacity: 1, y: 0 });
      }

      this.$gsap.from(this.$refs.grid.children, {
        y: 30,
        opacity: 0,
        stagger: 0.06,
        duration: 0.6,
        ease: "power3.out",
      });
    },

    animateFilterUnderline() {
      const first = this.$refs.tabs?.[0];
      if (!first) return;

      this.$gsap.set(this.$refs.underline, {
        width: first.offsetWidth,
        x: first.offsetLeft,
      });
    },

    moveUnderline(index) {
      const el = this.$refs.tabs[index];
      if (!el) return;

      this.$gsap.to(this.$refs.underline, {
        width: el.offsetWidth,
        x: el.offsetLeft,
        duration: 0.35,
        ease: "power3.out",
      });
    },

    hoverIn(el) {
      this.$gsap.to(el, {
        y: -6,
        scale: 1.015,
        duration: 0.25,
        ease: "power2.out",
      });
    },

    hoverOut(el) {
      this.$gsap.to(el, {
        y: 0,
        scale: 1,
        duration: 0.25,
        ease: "power2.out",
      });
    },
  },
};
</script>

<template>
  <NormalHeader />

  <section class="shop-page">
    <!-- CART NOTIFICATION -->
    <CartNotification ref="cartNotification" />
    <!-- HEADER -->
    <header class="shop-header">
      <h1>Shop</h1>
      <p>Everything here costs GH¢120. Choose what fits your life.</p>

      <!-- FILTER BAR -->
      <div class="filter-bar">
        <div class="tabs">
          <button
            v-for="(cat, i) in categories"
            :key="cat.value"
            ref="tabs"
            :class="{ active: activeCategory === cat.value }"
            @click="setCategory(cat.value, i)"
          >
            {{ cat.label }}
          </button>

          <span class="underline" ref="underline"></span>
        </div>
      </div>
      <input v-model="search" class="search" placeholder="Search products" />
    </header>

    <!-- LOADING -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading products…</p>
    </div>

    <!-- GRID -->
    <div v-else class="grid" ref="grid">
      <article
        v-for="product in filteredProducts"
        :key="product.id"
        class="card"
        @mouseenter="hoverIn($event.currentTarget)"
        @mouseleave="hoverOut($event.currentTarget)"
      >
        <div class="image-wrap" @click="goToProduct(product)">
          <img :src="product.image_url" loading="lazy" />
        </div>

        <div class="info">
          <h2 @click="goToProduct(product)">
            {{ product.name }}
          </h2>
          <span class="price">GH¢ {{ product.price }}</span>
          <span v-if="!hasStock(product)" class="out-of-stock-badge"
            >Out of stock</span
          >
          <span v-else class="in-stock-badge">In stock</span>
        </div>

        <button class="add-btn" @click="addToCart(product, $event)">
          {{
            product.sizes && product.sizes.length > 0
              ? "Select size"
              : "Add to cart"
          }}
        </button>
      </article>
    </div>

    <div v-if="!loading && !filteredProducts.length" class="loading">
      No products found.
    </div>
  </section>
</template>

<style lang="scss" scoped>
.shop-page {
  width: 90%;
  max-width: 1200px;
  margin: 6rem auto;
  display: flex;
  flex-direction: column;
  gap: 4rem;
}

/* LOADING */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 4rem;
  color: #666;
  min-height: 400px;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f0f0f0;
  border-top-color: #000;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.tiny-spinner {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 2px solid #1976d2;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* HEADER */
.shop-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;

  h1 {
    font-size: clamp(1.8rem, 5vw, 2.5rem);
  }

  p {
    font-size: 0.95rem;
    color: #555;
  }
}

/* FILTER BAR */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
  overflow-x: auto;
  scrollbar-width: none;
}

/* TABS */
.tabs {
  position: relative;
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  padding-bottom: 0.4rem;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tabs button {
  white-space: nowrap;
  background: none;
  border: none;
  font-size: 0.85rem;
  padding: 0.4rem 0.2rem;
  cursor: pointer;
  color: #666;
}

.tabs button.active {
  color: #000;
  font-weight: 600;
}

.underline {
  position: absolute;
  bottom: 0;
  height: 2px;
  background: #000;
  border-radius: 2px;
}

/* SEARCH */
.search {
  padding: 0.6rem 1rem;
  border-radius: 999px;
  border: 1px solid #ddd;
  min-width: 220px;
  max-width: 50%;

  display: flex;
  align-self: center;
}

/* GRID */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 2rem;
}

/* CARD */
.card {
  background: #fff;
  border-radius: 18px;
  padding: 1.2rem;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* IMAGE */
.image-wrap {
  height: 260px;
  border-radius: 14px;
  overflow: hidden;
  background: #f4f4f4;
  cursor: pointer;
}

.image-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* INFO */
.info {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;

  h2 {
    font-size: 1rem;
    line-height: 1.2;
  }
}

.price {
  font-weight: 600;
  font-size: 0.95rem;
}

.out-of-stock-badge {
  font-size: 0.75rem;
  padding: 0.3rem 0.6rem;
  background: #fce4e4;
  color: #d32f2f;
  border-radius: 4px;
  font-weight: 600;
}

.in-stock-badge {
  font-size: 0.75rem;
  padding: 0.3rem 0.6rem;
  background: #e8f5e9;
  color: #2e7d32;
  border-radius: 4px;
  font-weight: 600;
}

.loading-badge {
  font-size: 0.75rem;
  padding: 0.3rem 0.6rem;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 4px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

/* BUTTON */
.add-btn {
  margin-top: auto;
  padding: 0.75rem;
  background: #000;
  color: #fff;
  border-radius: 10px;
  font-size: 0.9rem;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    background: #222;
  }

  &:active {
    transform: scale(0.98);
  }
}

.ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  transform: scale(0);
  animation: ripple-animation 0.6s ease-out;
  pointer-events: none;
}

@keyframes ripple-animation {
  to {
    transform: scale(4);
    opacity: 0;
  }
}

/* LOADING */
.loading {
  text-align: center;
  color: #777;
}

/* ---------------- MOBILE ---------------- */
@media (max-width: 768px) {
  .shop-page {
    margin: 4rem auto;
    gap: 3rem;
  }

  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .search {
    width: 100%;
  }

  .image-wrap {
    height: 220px;
  }

  .grid {
    gap: 1.5rem;
  }
}

/* ---------------- SMALL MOBILE ---------------- */
@media (max-width: 480px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .card {
    padding: 1rem;
  }

  .image-wrap {
    height: 200px;
  }

  .add-btn {
    padding: 0.9rem;
    font-size: 1rem;
  }
}
</style>
