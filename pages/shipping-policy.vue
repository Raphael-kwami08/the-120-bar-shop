<template>
  <section class="legal-page">
    <div class="container">
      <h1>Shipping Policy</h1>
      <p class="updated">Last updated: {{ year }}</p>

      <div class="content">
        <h2>1. Order Processing</h2>
        <p>
          The 120 Bar Shop operates on a curated sourcing model. Once an order
          is placed and payment is confirmed, we begin sourcing the item from
          our trusted suppliers.
        </p>
        <p>
          Orders are typically processed and prepared for dispatch within
          <strong>1–3 business days</strong>.
        </p>
        <p>Business days exclude weekends and public holidays.</p>

        <h2>2. Delivery Time</h2>
        <p>
          After processing, delivery timelines depend on your location and the
          courier service used.
        </p>
        <p>
          Most deliveries are completed within a few business days after
          dispatch. However, delivery times may vary due to:
        </p>
        <ul>
          <li>Location</li>
          <li>Courier delays</li>
          <li>High order volume periods</li>
          <li>Unforeseen supply chain disruptions</li>
        </ul>

        <h2>3. Shipping Confirmation</h2>
        <p>
          Once your order has been dispatched, you may receive confirmation
          details via email or phone where applicable.
        </p>

        <h2>4. Delays</h2>
        <p>
          While we aim to meet the 1–3 business day processing window, delays
          may occasionally occur due to supplier availability or external
          courier factors.
        </p>
        <p>
          The 120 Bar Shop is not responsible for delivery delays caused by
          third-party suppliers or courier services once an order has been
          dispatched.
        </p>

        <h2>5. Incorrect Address</h2>
        <p>
          Customers are responsible for providing accurate delivery information.
          We are not liable for delays or losses resulting from incorrect or
          incomplete addresses provided at checkout.
        </p>

        <h2>6. Failed Deliveries</h2>
        <p>
          If a delivery attempt fails due to customer unavailability or
          incorrect information, additional delivery charges may apply.
        </p>

        <h2>7. Order Issues</h2>
        <p>
          If there is an issue with supplier availability after payment,
          customers will be notified promptly and offered a full refund or
          alternative solution.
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
