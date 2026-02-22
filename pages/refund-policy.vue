<template>
  <section class="legal-page">
    <div class="container">
      <h1>Refund & Exchange Policy</h1>
      <p class="updated">Last updated: {{ year }}</p>

      <div class="content">
        <h2>1. Overview</h2>
        <p>
          The 120 Bar Shop operates a curated sourcing model. Because items are
          sourced specifically after orders are placed, we do not offer direct
          cash refunds for delivered products.
        </p>

        <h2>2. Exchanges Only</h2>
        <p>
          We offer exchanges only. If you are not satisfied with your item, you
          may request an exchange under the conditions below.
        </p>

        <h2>3. Eligibility for Exchange</h2>
        <ul>
          <li>The item must be returned within 3 days of delivery.</li>
          <li>The item must be unused and in its original condition.</li>
          <li>The item must not be damaged, altered, or worn.</li>
        </ul>

        <h2>4. Store Credit (120 Bar Balance)</h2>
        <p>
          Once the returned item has been received and inspected, you will
          receive store credit in your 120 Bar Shop account.
        </p>
        <p>
          This store credit can be used toward future purchases on our website.
        </p>
        <p>Store credit is non-transferable and cannot be converted to cash.</p>

        <h2>5. Delivery Fees</h2>
        <p>Delivery fees are non-refundable.</p>
        <p>
          If you request an exchange, you are responsible for any return
          shipping costs and any additional delivery charges for the new item.
        </p>

        <h2>6. Non-Returnable Situations</h2>
        <ul>
          <li>Items returned damaged or worn.</li>
          <li>Items returned outside the allowed return window.</li>
          <li>Items marked as final sale (if applicable).</li>
        </ul>

        <h2>7. Supplier Unavailability</h2>
        <p>
          If an item becomes unavailable from our supplier after your order has
          been placed and paid for, you will receive a full refund to your
          original payment method.
        </p>

        <h2>8. Processing Time</h2>
        <p>
          Once we receive and inspect a returned item, store credit will be
          issued within 1–3 business days.
        </p>

        <h2>9. How to Request an Exchange</h2>
        <p>
          To request an exchange, please contact us through our Contact page
          with your order number and reason for exchange.
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
const year = new Date().getFullYear();
</script>

<style scoped lang="scss">
.legal-page {
  width: 90%;
  max-width: 800px;
  margin: 6rem auto;
}

.container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

h1 {
  font-size: clamp(1.8rem, 4vw, 2.4rem);
  font-weight: 700;
}

.updated {
  font-size: 0.85rem;
  color: #777;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
}

h2 {
  font-size: 1.1rem;
  font-weight: 600;
  margin-top: 1rem;
}

p {
  line-height: 1.7;
  color: #444;
  font-size: 0.95rem;
}

ul {
  padding-left: 1.2rem;
  color: #444;
  font-size: 0.95rem;

  li {
    margin-bottom: 0.4rem;
  }
}

@media (max-width: 768px) {
  .legal-page {
    margin: 4rem auto;
  }
}
</style>
