<template>
  <div class="home">
    <!-- NAV -->
    <Header />

    <!-- HERO -->
    <SectionOne />

    <!-- CURATED PRODUCTS -->
    <SectionTwo />

    <!-- BRAND STATEMENT -->
    <section class="brand-story">
      <div class="content">
        <h2>One Price. Real Style.</h2>
        <p>
          The 120 Bar Shop exists to remove noise from fashion. No confusing
          discounts. No fake markups. Just curated pieces, all at one honest
          price.
        </p>
      </div>
    </section>

    <!-- VALUE PROPS -->
    <section class="values">
      <div class="value">
        <h3>Transparent Pricing</h3>
        <p>Every item costs GH¢120. No tricks. No inflated “before” prices.</p>
      </div>

      <div class="value">
        <h3>Curated, Not Crowded</h3>
        <p>We don’t sell everything. We select what actually fits real life.</p>
      </div>

      <div class="value">
        <h3>Quality First</h3>
        <p>Materials, fit, and feel matter more than trends.</p>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta">
      <h2>Ready to find your next favorite piece?</h2>
      <NuxtLink to="/shop">
        <button>Shop the Collection</button>
      </NuxtLink>
    </section>

    <!-- FOOTER -->
    <Footer />
  </div>
</template>

<script>
export default {
  name: "HomePage",
};
</script>

<style scoped lang="scss">
.home {
  display: flex;
  flex-direction: column;
}

/* BRAND STORY */
.brand-story {
  padding: 6rem 0;
  background: #fafafa;
  display: flex;
  justify-content: center;
}

.brand-story .content {
  width: 90%;
  max-width: 720px;
  text-align: center;
}

.brand-story h2 {
  font-size: 2.4rem;
  margin-bottom: 1rem;
}

.brand-story p {
  font-size: 1.05rem;
  line-height: 1.8;
  color: #555;
}

/* VALUES */
.values {
  width: 90%;
  max-width: 1100px;
  margin: 6rem auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3rem;
}

.value h3 {
  font-size: 1.2rem;
  margin-bottom: 0.6rem;
}

.value p {
  color: #666;
  line-height: 1.6;
}

/* CTA */
.cta {
  padding: 6rem 0;
  background: #000;
  color: #fff;
  text-align: center;
}

.cta h2 {
  font-size: 2.2rem;
  margin-bottom: 1.5rem;
}

.cta button {
  padding: 1rem 2.2rem;
  border-radius: 999px;
  background: #fff;
  color: #000;
  font-weight: 600;
  cursor: pointer;
}

/* MOBILE */
@media (max-width: 900px) {
  .values {
    grid-template-columns: 1fr;
    gap: 2.5rem;
  }

  .brand-story h2,
  .cta h2 {
    font-size: 1.9rem;
  }
}
</style>
