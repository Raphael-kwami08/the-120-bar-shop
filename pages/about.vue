<script>
export default {
  name: "AboutPage",

  head() {
    return {
      title: "About Us — The 120 Bar Shop",
      meta: [
        {
          name: "description",
          content:
            "The 120 Bar Shop is built around one clear idea: everything costs GH¢120. No confusing prices, no pressure — just thoughtfully curated products.",
        },
        {
          property: "og:title",
          content: "The 120 Bar Shop — One Price, Clear Choices",
        },
        {
          property: "og:description",
          content:
            "A simpler way to shop. Every product costs GH¢120, curated with intention and designed for real life.",
        },
        {
          property: "og:type",
          content: "website",
        },
        {
          property: "og:image",
          content: "/images/og-about.jpg",
        },
        {
          name: "twitter:card",
          content: "summary_large_image",
        },
      ],
    };
  },

  mounted() {
    this.pageEnter();
    this.animateHero();
    this.animateSections();
    this.animateCTA();
  },

  methods: {
    prefersReducedMotion() {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    },

    pageEnter() {
      if (this.prefersReducedMotion()) return;

      this.$gsap.from(this.$el, {
        opacity: 0,
        duration: 0.4,
        ease: "power1.out",
      });
    },

    animateHero() {
      if (this.prefersReducedMotion()) return;

      const title = this.$refs.heroTitle;
      const subtitle = this.$refs.heroSubtitle;

      const split = new this.$SplitText(title, { type: "words" });

      this.$gsap.from(split.words, {
        y: 90,
        opacity: 0,
        stagger: 0.12,
        duration: 1.1,
        ease: "power4.out",
      });

      this.$gsap.from(subtitle, {
        y: 24,
        opacity: 0,
        duration: 0.6,
        delay: 0.6,
        ease: "power2.out",
      });
    },

    animateSections() {
      const sections = Array.isArray(this.$refs.sections)
        ? this.$refs.sections
        : [this.$refs.sections];

      sections.forEach((section, index) => {
        const image = section.querySelector("img");

        this.$gsap.from(section, {
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
          },
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
        });

        if (image && !this.prefersReducedMotion()) {
          this.$gsap.to(image, {
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
            y: index % 2 === 0 ? -30 : -15,
            ease: "none",
          });
        }
      });
    },

    animateCTA() {
      if (this.prefersReducedMotion()) return;

      this.$gsap.from(this.$refs.cta, {
        scrollTrigger: {
          trigger: this.$refs.cta,
          start: "top 80%",
        },
        y: 60,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
      });
    },
  },
};
</script>
<template>
  <section class="about-page">
    <!-- HERO -->
    <div class="hero">
      <h1 ref="heroTitle">The 120 Bar Shop</h1>
      <p ref="heroSubtitle">One clear price. Thoughtfully chosen products.</p>
    </div>

    <!-- CONTENT -->
    <div class="content">
      <section class="block" ref="sections">
        <div class="text">
          <h2>Why This Store Exists</h2>
          <p>
            Shopping shouldn’t feel like work. Prices change, discounts confuse,
            and simple decisions become exhausting. The 120 Bar Shop removes
            that friction by making pricing clear from the start.
          </p>
        </div>
        <img src="../assets/images/about-1.jpg" alt="Curated products" />
      </section>

      <section class="block reverse" ref="sections">
        <div class="text">
          <h2>One Price, Always</h2>
          <p>
            Every product here costs GH¢120. No tiers. No pressure. When the
            price never changes, you shop based on what fits your life — not
            what’s on sale.
          </p>
        </div>
        <img
          src="../assets/images/about-2.jpg"
          alt="Fixed pricing philosophy"
        />
      </section>

      <section class="block" ref="sections">
        <div class="text">
          <h2>Curated With Intention</h2>
          <p>
            We don’t sell everything. We sell what makes sense. Each product is
            chosen for quality, usefulness, and design that lasts.
          </p>
        </div>
        <img src="../assets/images/about-3.jpg" alt="Product selection" />
      </section>

      <section class="block reverse" ref="sections">
        <div class="text">
          <h2>Designed for Real Life</h2>
          <p>
            Whether you’re buying one item or several, you already know the
            total before checkout. That clarity makes shopping calmer and more
            confident.
          </p>
        </div>
        <img src="../assets/images/about-4.jpg" alt="Everyday shopping" />
      </section>
    </div>

    <!-- CTA -->
    <div class="cta" ref="cta">
      <h2>Ready to Shop Without the Noise?</h2>
      <p>Explore the collection and experience a simpler way to buy.</p>
      <NuxtLink to="/shop" class="cta-btn"> Shop Now </NuxtLink>
    </div>
  </section>
</template>
<style lang="scss" scoped>
.about-page {
  width: 100%;
}

/* HERO */
.hero {
  height: 90vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 1rem;
}

.hero h1 {
  font-size: clamp(2.8rem, 6vw, 5rem);
  font-weight: 600;
  letter-spacing: -0.02em;
}

.hero p {
  font-size: 1.1rem;
  color: #555;
}

/* CONTENT */
.content {
  width: 90%;
  max-width: 1100px;
  margin: 6rem auto;
  display: flex;
  flex-direction: column;
  gap: 7rem;
}

/* BLOCK */
.block {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 3rem;
  align-items: center;
}

.block.reverse {
  direction: rtl;
}

.block.reverse .text {
  direction: ltr;
}

.block img {
  width: 100%;
  height: 380px;
  object-fit: cover;
  border-radius: 16px;
}

.text h2 {
  font-size: 2rem;
  margin-bottom: 0.8rem;
}

.text p {
  font-size: 1rem;
  line-height: 1.9;
  color: #444;
}

/* CTA */
.cta {
  margin: 8rem auto 6rem;
  text-align: center;
  max-width: 700px;
}

.cta h2 {
  font-size: 2.4rem;
  margin-bottom: 0.6rem;
}

.cta p {
  color: #555;
  margin-bottom: 1.5rem;
}

.cta-btn {
  display: inline-block;
  padding: 0.9rem 2.2rem;
  background: #000;
  color: #fff;
  border-radius: 999px;
  text-decoration: none;
}

/* MOBILE */
@media (max-width: 900px) {
  .block {
    grid-template-columns: 1fr;
  }

  .block.reverse {
    direction: ltr;
  }

  .block img {
    height: 260px;
  }

  .hero {
    height: 75vh;
  }
}
</style>
