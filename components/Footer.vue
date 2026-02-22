<template>
  <footer class="footer" ref="footerEl">
    <div class="footer-inner">
      <!-- BRAND -->
      <div class="brand">
        <h3>The 120 Bar Shop</h3>
        <p>
          One price. Curated pieces.
          <br />
          No confusion.
        </p>
      </div>

      <!-- LINKS -->
      <div class="links">
        <!-- SHOP -->
        <div class="col">
          <span>Shop</span>
          <NuxtLink to="/shop">All Products</NuxtLink>
          <NuxtLink to="/cart">Cart</NuxtLink>
          <NuxtLink to="/size-guide">Size Guide</NuxtLink>
        </div>

        <!-- CUSTOMER CARE -->
        <div class="col">
          <span>Customer Care</span>
          <NuxtLink to="/shipping-policy">Shipping Policy</NuxtLink>
          <NuxtLink to="/refund-policy">Refund Policy</NuxtLink>
          <NuxtLink to="/faq">FAQ</NuxtLink>
          <NuxtLink to="/contact">Contact Us</NuxtLink>
        </div>

        <!-- LEGAL -->
        <div class="col">
          <span>Legal</span>
          <NuxtLink to="/terms">Terms & Conditions</NuxtLink>
          <NuxtLink to="/privacy-policy">Privacy Policy</NuxtLink>
        </div>

        <!-- COMPANY -->
        <div class="col">
          <span>Company</span>
          <NuxtLink to="/about">About</NuxtLink>
        </div>

        <!-- FOLLOW -->
        <div class="col">
          <span>Follow</span>
          <a
            href="https://www.instagram.com/the120barshop/"
            target="_blank"
            rel="noopener"
            >Instagram</a
          >
          <a
            href="https://www.tiktok.com/@the120barshop"
            target="_blank"
            rel="noopener"
            >Tiktok</a
          >
        </div>
      </div>
    </div>

    <!-- BOTTOM -->
    <div class="bottom">
      <span>© {{ year }} The 120 Bar Shop</span>
      <span>Built with intention</span>
    </div>
  </footer>
</template>

<script setup>
import { ref, onMounted } from "vue";

const { $gsap } = useNuxtApp();
const footerEl = ref(null);
const year = new Date().getFullYear();

onMounted(() => {
  if (!footerEl.value) return;

  $gsap.from(footerEl.value.querySelectorAll(".brand, .col, .bottom"), {
    scrollTrigger: {
      trigger: footerEl.value,
      start: "top 85%",
    },
    y: 24,
    opacity: 0,
    stagger: 0.12,
    duration: 0.7,
    ease: "power3.out",
  });
});
</script>

<style scoped lang="scss">
.footer {
  background: #000;
  color: #fff;
  padding: 4rem 0 2rem;
}

.footer-inner {
  width: 90%;
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.5fr 2fr;
  gap: 4rem;
}

/* BRAND */
.brand h3 {
  font-size: 1.2rem;
  margin-bottom: 0.8rem;
}

.brand p {
  font-size: 0.9rem;
  line-height: 1.7;
  color: #aaa;
}

/* LINKS */
.links {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 2rem;
}

.col {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.col span {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #777;
  margin-bottom: 0.4rem;
}

.col a {
  color: #fff;
  font-size: 0.9rem;
  text-decoration: none;
  opacity: 0.85;
  transition: opacity 0.2s ease;
}

.col a:hover {
  opacity: 1;
}

/* BOTTOM */
.bottom {
  width: 90%;
  max-width: 1100px;
  margin: 3rem auto 0;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #888;
}

/* MOBILE */
@media (max-width: 900px) {
  .footer-inner {
    grid-template-columns: 1fr;
    gap: 3rem;
  }

  .links {
    grid-template-columns: repeat(2, 1fr);
  }

  .bottom {
    flex-direction: column;
    gap: 0.6rem;
    text-align: center;
  }
}
</style>
