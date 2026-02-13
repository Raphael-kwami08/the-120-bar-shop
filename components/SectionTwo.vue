<script>
import CartNotification from "~/components/CartNotification.vue";
import { fetchProductStock } from "~/utils/stock";

export default {
  name: "SectionTwo",
  components: {
    CartNotification,
  },

  data() {
    return {
      allProducts: [], // full dataset
      products: [], // displayed (max 5)
      loading: true,
      productStockMap: {}, // map of product.id -> stock data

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
      // animate products first, then position the underline to avoid layout jumps
      this.animateProducts();
      this.initUnderline();
    });

    // recompute underline on resize to keep it aligned when tabs wrap
    window.addEventListener("resize", this.initUnderline);
  },

  beforeDestroy() {
    try {
      window.removeEventListener("resize", this.initUnderline);
    } catch (e) {}
  },

  beforeUnmount() {
    try {
      window.removeEventListener("resize", this.initUnderline);
    } catch (e) {}
  },

  methods: {
    /* -----------------------------
       FETCH ALL PRODUCTS
    ----------------------------- */
    async fetchProducts() {
      const { data } = await this.$supabase
        .from("products")
        .select("*")
        .eq("is_active", true);

      this.allProducts = data || [];

      // Fetch stock data for all products
      for (const product of this.allProducts) {
        const stockData = await fetchProductStock(this.$supabase, product.id);
        this.productStockMap[product.id] = stockData;
      }

      this.selectProducts();
      this.loading = false;
    },

    hasStock(product) {
      const stockData = this.productStockMap[product.id];
      if (!stockData) return false;

      if (Array.isArray(stockData)) {
        // Product has sizes, check if any size has stock
        return stockData.some((s) => s.stock_quantity > 0);
      } else {
        // Single size product
        return stockData?.stock_quantity > 0;
      }
    },

    /* -----------------------------
       RANDOM PICK (MAX 5)
    ----------------------------- */
    selectProducts(category = "all") {
      let pool =
        category === "all"
          ? this.allProducts
          : this.allProducts.filter((p) => p.category === category);

      // Only show products with stock
      pool = pool.filter((p) => this.hasStock(p));

      // Shuffle array
      const shuffled = [...pool].sort(() => 0.5 - Math.random());

      // Take only 5
      this.products = shuffled.slice(0, 5);

      this.$nextTick(() => this.animateProducts(true));
    },

    /* -----------------------------
       FILTER TABS
    ----------------------------- */
    setCategory(value, index) {
      if (this.activeCategory === value) return;

      this.activeCategory = value;
      // wait for DOM updates (products/cards/tabs layout) before moving underline
      this.$nextTick(() => {
        this.selectProducts(value);
        this.moveUnderline(index);
      });
    },

    initUnderline() {
      // try to position underline under the currently active tab (or fallback to first)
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

    /* -----------------------------
       CART
    ----------------------------- */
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

    /* -----------------------------
       NAV
    ----------------------------- */
    goToProduct(product) {
      this.$router.push(`/shop/${product.id}`);
    },

    /* -----------------------------
       ANIMATIONS
    ----------------------------- */
    animateProducts(reset = false) {
      if (!this.$refs.cards) return;

      if (reset) {
        this.$gsap.killTweensOf(this.$refs.cards.children);
      }

      this.$gsap.from(this.$refs.cards.children, {
        y: 30,
        opacity: 0,
        stagger: 0.08,
        duration: 0.6,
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
    <div v-if="loading" class="loading">Loading products…</div>

    <!-- GRID -->
    <div v-else class="grid" ref="cards">
      <div
        v-for="product in products"
        :key="product.id"
        class="product-card"
        @mouseenter="hoverIn($event.currentTarget)"
        @mouseleave="hoverOut($event.currentTarget)"
      >
        <img
          :src="product.image_url"
          :alt="product.name"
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
