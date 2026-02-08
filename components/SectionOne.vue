<template>
  <section class="section-one" ref="sectionEl">
    <div class="content">
      <h1 ref="titleEl">Everything GH¢ 120</h1>
      <p ref="subtitleEl">One price. Infinite possibilities.</p>

      <nuxt-link to="/shop">
        <div class="shop-now-button" ref="buttonEl">
          <button>Shop Now</button>
        </div>
      </nuxt-link>
    </div>

    <div class="scroll-indicator" ref="scrollEl">
      <span class="material-symbols-outlined">
        keyboard_double_arrow_down
      </span>
      <span class="scroll-text">Scroll down</span>
    </div>
  </section>
</template>

<script>
import { gsap } from "gsap";

export default {
  name: "SectionOne",

  mounted() {
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
    });

    // Title
    tl.from(this.$refs.titleEl, {
      y: 40,
      opacity: 0,
      duration: 0.8,
    });

    // Subtitle
    tl.from(
      this.$refs.subtitleEl,
      {
        y: 20,
        opacity: 0,
        duration: 0.6,
      },
      "-=0.4",
    );

    // Button
    tl.from(
      this.$refs.buttonEl,
      {
        y: 20,
        opacity: 0,
        scale: 0.95,
        duration: 0.5,
      },
      "-=0.3",
    );

    // Scroll indicator (continuous loop)
    gsap.fromTo(
      this.$refs.scrollEl,
      { y: 0, opacity: 0.6 },
      {
        y: 12,
        opacity: 1,
        duration: 1,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      },
    );
  },
};
</script>

<style lang="scss" scoped>
.section-one {
  height: 90vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  position: relative;
  padding: 0 1rem;

  .content {
    max-width: 800px;
  }

  h1 {
    font-size: clamp(2.8rem, 6vw, 4.5rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    margin-bottom: 1rem;
  }

  p {
    font-size: 1.2rem;
    color: #555;
    margin-bottom: 2.5rem;
  }

  .shop-now-button {
    button {
      padding: 14px 36px;
      font-size: 1rem;
      font-weight: 600;
      border-radius: 6px;
      border: none;
      background: #000;
      color: #fff;
      cursor: pointer;
      transition:
        transform 0.2s ease,
        background 0.2s ease;

      &:hover {
        transform: translateY(-2px);
        background: #111;
      }
    }
  }

  .scroll-indicator {
    position: absolute;
    bottom: 30px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font-size: 0.85rem;
    color: #777;
    pointer-events: none;

    span.material-symbols-outlined {
      font-size: 2rem;
    }
  }
}
</style>
