<script>
import CartNotification from "~/components/CartNotification.vue";
import SkeletonLoader from "~/components/SkeletonLoader.vue";
import { fetchProductStock } from "~/utils/stock";

export default {
  name: "SectionTwo",
  components: {
    CartNotification,
    SkeletonLoader,
  },

  data() {
    return {
      allProducts: [],
      products: [],
      loading: true,
      productStockMap: {},

      observer: null,
      hasAnimated: false,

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

  async mounted() {
    await this.fetchProducts();

    this.$nextTick(() => {
      this.initUnderline();
      this.setupObserver();
    });

    window.addEventListener("resize", this.initUnderline);
  },

  beforeUnmount() {
    window.removeEventListener("resize", this.initUnderline);
    if (this.observer) this.observer.disconnect();
  },

  methods: {
    /* ================= FETCH PRODUCTS ================= */
    async fetchProducts() {
      const { data } = await this.$supabase
        .from("products")
        .select("*")
        .eq("is_active", true);

      this.allProducts = data || [];
      this.loading = false;

      for (const product of this.allProducts) {
        fetchProductStock(this.$supabase, product.id)
          .then((stockData) => {
            this.$set(this.productStockMap, product.id, stockData);
          })
          .catch(() => {});
      }

      this.selectProducts();
    },

    hasStock(product) {
      const stockData = this.productStockMap[product.id];
      if (!stockData) return true;

      if (Array.isArray(stockData)) {
        return stockData.some((s) => s.stock_quantity > 0);
      } else {
        return stockData?.stock_quantity > 0;
      }
    },

    /* ================= RANDOM SELECT ================= */
    selectProducts(category = "all") {
      let pool =
        category === "all"
          ? this.allProducts
          : this.allProducts.filter((p) => p.category === category);

      pool = pool.filter((p) => this.hasStock(p));

      const shuffled = [...pool].sort(() => 0.5 - Math.random());
      this.products = shuffled.slice(0, 5);

      this.$nextTick(() => {
        if (this.hasAnimated) {
          this.animateProducts();
        }
      });
    },

    /* ================= CATEGORY ================= */
    setCategory(value, index) {
      if (this.activeCategory === value) return;

      this.activeCategory = value;

      this.$nextTick(() => {
        this.selectProducts(value);
        this.moveUnderline(index);
      });
    },

    /* ================= UNDERLINE ================= */
    initUnderline() {
      const tabs = this.$refs.tabs || [];
      const activeIndex = this.categories.findIndex(
        (c) => c.value === this.activeCategory,
      );
      const el = tabs[activeIndex] || tabs[0];
      if (!el) return;

      this.$gsap.set(this.$refs.underline, {
        width: el.offsetWidth,
        x: el.offsetLeft,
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

    /* ================= VIEWPORT STAGGER ================= */
    setupObserver() {
      if (!this.$refs.cards) return;

      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !this.hasAnimated) {
              this.hasAnimated = true;
              this.animateProducts();
            }
          });
        },
        { threshold: 0.2 },
      );

      this.observer.observe(this.$refs.cards);
    },

    animateProducts() {
      if (!this.$refs.cards) return;

      this.$gsap.from(this.$refs.cards.children, {
        y: 40,
        opacity: 0,
        stagger: 0.08,
        duration: 0.6,
        ease: "power3.out",
      });
    },

    /* ================= CART ================= */
    addToCart(product, event) {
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
        });
      }

      localStorage.setItem("cart", JSON.stringify(cart));
      this.$refs.cartNotification.showNotification(product.name, 1);

      this.$gsap.fromTo(
        event.currentTarget,
        { scale: 0.95 },
        { scale: 1, duration: 0.25, ease: "power2.out" },
      );
    },

    goToProduct(product) {
      this.$router.push(`/shop/${product.id}`);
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
  <section class="section-two">
    <!-- CART NOTIFICATION -->
    <CartNotification ref="cartNotification" />

    <!-- HEADER -->
    <header class="section-header">
      <h2>Shop Everything</h2>
      <p>Curated picks — everything GH¢120.</p>

      <!-- FILTER -->
      <div class="filter">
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
    </header>

    <!-- LOADING -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading products…</p>
    </div>

    <!-- GRID -->
    <div v-else class="grid" ref="cards">
      <div
        v-for="product in products"
        :key="product.id"
        class="product-card"
        @mouseenter="hoverIn($event.currentTarget)"
        @mouseleave="hoverOut($event.currentTarget)"
      >
        <div v-if="!product.image_url" class="image-skeleton">
          <SkeletonLoader type="image" />
        </div>
        <img
          v-else
          :src="product.image_url"
          :alt="product.name"
          loading="lazy"
          @click="goToProduct(product)"
        />

        <div class="info">
          <h3 @click="goToProduct(product)">
            {{ product.name }}
          </h3>
          <span class="price">GH¢ {{ product.price }}</span>
          <span class="stock-badge in-stock">✓ In Stock</span>
        </div>

        <button class="add-btn" @click="addToCart(product, $event)">
          Add to cart
        </button>
      </div>
    </div>

    <!-- FOOTER -->
    <div class="under">
      <NuxtLink to="/shop">
        <button>View More Products</button>
      </NuxtLink>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.section-two {
  width: 90%;
  max-width: 1200px;
  margin: 6rem auto;
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

/* ================= HEADER ================= */
.section-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1rem;

  h2 {
    font-size: clamp(1.6rem, 5vw, 2.2rem);
  }

  p {
    color: #666;
    font-size: 0.95rem;
  }
}

/* ================= FILTER ================= */
.filter {
  width: 100%;
  overflow: hidden;
}

/* ================= TABS ================= */
.tabs {
  position: relative;
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  padding-bottom: 0.6rem;
  scrollbar-width: none;

  /* 🔑 CRITICAL FIX */
  justify-content: flex-start;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tabs button {
  flex-shrink: 0; /* keeps all tabs visible */
  white-space: nowrap; /* prevents wrapping */
  background: none;
  border: none;
  font-size: 0.85rem;
  padding: 0.3rem 0.2rem;
  cursor: pointer;
  color: #666;
}

.tabs button.active {
  color: #000;
  font-weight: 600;
}

/* underline */
.underline {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  background: #000;
  border-radius: 2px;
}

/* spacing at end so last tab is reachable */
.tabs::after {
  content: "";
  flex: 0 0 1rem;
}

/* ================= GRID ================= */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.8rem;
}

/* ================= CARD ================= */
.product-card {
  background: #fff;
  border-radius: 14px;
  padding-bottom: 1.2rem;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.product-card img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  border-radius: 12px;
  cursor: pointer;
}

/* ================= INFO ================= */
.info {
  padding: 1rem 1.1rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  width: 100%;
  gap: 0.5rem;

  h3 {
    font-size: 0.95rem;
    line-height: 1.2;
  }
}

.price {
  font-weight: 600;
  font-size: 0.9rem;
}

.stock-badge {
  display: inline-block;
  padding: 0.3rem 0.6rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  margin-top: 0.4rem;

  &.in-stock {
    background: #d4edda;
    color: #155724;
  }
}

/* ================= BUTTON ================= */
.add-btn {
  margin-top: auto;
  padding: 0.75rem;
  background: #000;
  color: #fff;
  border-radius: 10px;
  width: 90%;
  font-size: 0.9rem;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;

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

/* ================= LOADING ================= */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 3rem;
  color: #666;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f0f0f0;
  border-top-color: #000;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.image-skeleton {
  width: 100%;
  height: 240px;
  border-radius: 14px;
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

.stock-badge.loading {
  background: #e3f2fd;
  color: #1976d2;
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

/* ================= FOOTER ================= */
.under {
  display: flex;
  justify-content: center;
  margin-top: 2rem;

  button {
    padding: 0.8rem 1.6rem;
    background: #000;
    color: #fff;
    border-radius: 12px;
    font-size: 0.95rem;
  }
}

/* ================= TABLET ================= */
@media (max-width: 768px) {
  .section-two {
    margin: 4rem auto;
    gap: 2.5rem;
  }

  .grid {
    gap: 1.5rem;
  }

  .product-card img {
    height: 200px;
  }
}

/* ================= MOBILE ================= */
@media (max-width: 480px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .product-card {
    padding-bottom: 1rem;
  }

  .product-card img {
    height: 190px;
  }

  .add-btn {
    padding: 0.9rem;
    font-size: 1rem;
  }
}
</style>
