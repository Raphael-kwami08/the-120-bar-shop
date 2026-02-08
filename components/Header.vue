<template>
  <header ref="headerEl">
    <nav>
      <!-- LOGO -->
      <img
        src="../assets/images/logo.png"
        alt="The 120 Bar Shop Logo"
        id="logo"
        ref="logoEl"
      />

      <!-- NAV LINKS -->
      <ul ref="navList">
        <li class="nav-item">
          <nuxt-link to="/shop">Shop</nuxt-link>
        </li>

        <li class="nav-item">
          <nuxt-link to="/about">About</nuxt-link>
        </li>
        <li class="nav-item">
          <nuxt-link to="/orders">My Orders</nuxt-link>
        </li>

        <!-- CART / LOGIN -->
        <li v-if="isLoggedIn" class="nav-item no-underline">
          <nuxt-link to="/cart">
            <button ref="cartBtn" class="cart-btn-wrapper">
              <span class="material-symbols-outlined">sell</span>
              Cart
              <span v-if="cartCount > 0" ref="cartBadge" class="cart-badge">{{
                cartCount
              }}</span>
            </button>
          </nuxt-link>
        </li>

        <li v-else class="nav-item no-underline" @click="goToLogin">
          <button class="login-btn">Login</button>
        </li>

        <!-- SETTINGS (NOW INSIDE UL FOR RESPONSIVENESS) -->
        <li class="nav-item no-underline settings-item">
          <nuxt-link to="/settings">
            <span class="material-symbols-outlined">settings</span>
          </nuxt-link>
        </li>
      </ul>
    </nav>
  </header>
</template>

<script>
export default {
  name: "HeaderComponent",

  data() {
    return {
      isLoggedIn: false,
      cartCount: 0,
    };
  },

  watch: {
    cartCount(newVal, oldVal) {
      if (newVal > oldVal && this.$refs.cartBadge) {
        // Animate badge when cart count increases
        this.$gsap.to(this.$refs.cartBadge, {
          scale: 1.3,
          duration: 0.15,
          ease: "back.out",
          onComplete: () => {
            this.$gsap.to(this.$refs.cartBadge, {
              scale: 1,
              duration: 0.15,
              ease: "power2.inOut",
            });
          },
        });
      }
    },
  },

  async mounted() {
    // Update cart count
    this.updateCartCount();
    // Listen for cart updates from other tabs
    window.addEventListener("storage", this.updateCartCount);

    // ✅ CHECK INITIAL SESSION
    const {
      data: { session },
    } = await this.$supabase.auth.getSession();

    this.isLoggedIn = !!session;

    // ✅ LISTEN FOR AUTH CHANGES
    this.$supabase.auth.onAuthStateChange((_event, session) => {
      this.isLoggedIn = !!session;
    });

    // ===== GSAP ANIMATIONS =====
    const tl = this.$gsap.timeline({
      defaults: { ease: "power3.out" },
    });

    // Header slide down
    tl.from(this.$refs.headerEl, {
      y: -30,
      opacity: 0,
      duration: 0.6,
    });

    // Logo fade + slight rise
    tl.from(
      this.$refs.logoEl,
      {
        y: 10,
        opacity: 0,
        duration: 0.5,
      },
      "-=0.3",
    );

    // Nav items stagger
    tl.from(
      this.$refs.navList.querySelectorAll(".nav-item"),
      {
        y: 15,
        opacity: 0,
        stagger: 0.1,
        duration: 0.4,
      },
      "-=0.3",
    );

    // Cart hover animation (only if logged in)
    this.$nextTick(() => {
      if (this.isLoggedIn && this.$refs.cartBtn) {
        this.$refs.cartBtn.addEventListener("mouseenter", () => {
          this.$gsap.to(this.$refs.cartBtn, {
            scale: 1.05,
            duration: 0.2,
          });
        });

        this.$refs.cartBtn.addEventListener("mouseleave", () => {
          this.$gsap.to(this.$refs.cartBtn, {
            scale: 1,
            duration: 0.2,
          });
        });
      }
    });
  },

  beforeUnmount() {
    window.removeEventListener("storage", this.updateCartCount);
  },

  methods: {
    goToLogin() {
      this.$router.push("/login");
    },

    updateCartCount() {
      const stored = localStorage.getItem("cart");
      const cart = stored ? JSON.parse(stored) : [];
      this.cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    },
  },
};
</script>
<style lang="scss" scoped>
header {
  width: 100%;
  padding: 0.6rem 0;

  nav {
    width: 90%;
    margin: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }
}

/* LOGO */
#logo {
  max-height: 120px;
  cursor: pointer;
}

/* NAV LIST */
ul {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 0;
  margin: 0;
}

.nav-item {
  font-size: 1.05rem;
  cursor: pointer;
  position: relative;

  a {
    text-decoration: none;
    color: inherit;
  }

  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -4px;
    width: 0;
    height: 2px;
    background: #000;
    transition: width 0.3s ease;
  }

  &:hover::after {
    width: 100%;
  }

  &.no-underline::after {
    display: none;
  }
}

/* BUTTONS */
button {
  padding: 8px 16px;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  position: relative;
}

.cart-btn-wrapper {
  position: relative;
}

.cart-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background: linear-gradient(135deg, #ff6b6b, #ee5a6f);
  color: white;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.login-btn {
  background: transparent;
  color: #000;
  border: 1px solid #000;

  &:hover {
    background: #000;
    color: #fff;
  }
}

/* SETTINGS */
.settings-item {
  font-size: 1.4rem;

  span {
    vertical-align: middle;
  }
}

/* ================= TABLET ================= */
@media (max-width: 900px) {
  nav {
    flex-direction: column;
    align-items: center;
    gap: 0.8rem;
  }

  #logo {
    max-height: 70px;
  }

  ul {
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
  }
}

/* ================= MOBILE ================= */
@media (max-width: 600px) {
  #logo {
    max-height: 56px;
  }

  ul {
    gap: 10px;
  }

  .nav-item {
    font-size: 0.95rem;
  }

  .settings-item {
    font-size: 1.5rem;
  }
}
</style>
