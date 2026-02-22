<template>
  <section class="legal-page">
    <div class="container">
      <h1>Terms & Conditions</h1>
      <p class="updated">Last updated: {{ year }}</p>

      <div class="content">
        <h2>1. Introduction</h2>
        <p>
          Welcome to The 120 Bar Shop. By accessing our website or placing an
          order, you agree to be bound by these Terms & Conditions. If you do
          not agree with any part of these terms, please do not use this
          website.
        </p>

        <h2>2. About The 120 Bar Shop</h2>
        <p>
          The 120 Bar Shop is an online retail platform offering curated fashion
          items at a fixed price model unless otherwise stated. We operate using
          a sourcing-based fulfillment system, meaning products are obtained
          from trusted suppliers after a customer places an order.
        </p>

        <h2>3. Product Information</h2>
        <p>
          We aim to ensure all product descriptions, images, pricing, and
          details are accurate. However, slight variations in color, texture, or
          design may occur due to lighting, display settings, or supplier
          differences.
        </p>
        <p>
          We reserve the right to correct errors or update information at any
          time without prior notice.
        </p>

        <h2>4. Pricing</h2>
        <p>
          All prices are listed in Ghana Cedis (GH¢). While most items are
          priced at GH¢120, exceptions may apply and will be clearly stated.
        </p>
        <p>Prices are subject to change without prior notice.</p>

        <h2>5. Orders</h2>
        <p>By placing an order, you confirm that:</p>
        <ul>
          <li>You are legally capable of entering a binding agreement.</li>
          <li>The information you provide is accurate and complete.</li>
        </ul>
        <p>
          Orders are subject to product availability from our suppliers. We
          reserve the right to cancel any order due to supplier unavailability,
          pricing errors, or suspected fraudulent activity.
        </p>

        <h2>6. Product Availability & Sourcing</h2>
        <p>
          The 120 Bar Shop does not physically store all listed products. Items
          are sourced from independent suppliers after an order is placed.
        </p>
        <p>
          In the event that a supplier cannot fulfill your order after payment,
          we will notify you promptly and offer:
        </p>
        <ul>
          <li>A full refund, or</li>
          <li>An alternative product of equal value (if available).</li>
        </ul>
        <p>
          We are not responsible for supplier-side stock changes that occur
          after a listing has been published.
        </p>

        <h2>7. Payment</h2>
        <p>
          Payments are processed securely through approved payment providers. We
          do not store full payment card details on our servers.
        </p>
        <p>
          If a transaction is declined or flagged for security reasons, your
          order may be delayed or cancelled.
        </p>

        <h2>8. Shipping & Delivery</h2>
        <p>
          Because products are sourced after orders are placed, delivery times
          may vary depending on supplier processing times and courier services.
        </p>
        <p>
          Estimated delivery timelines are provided for guidance only and are
          not guaranteed. We are not liable for delays caused by third-party
          suppliers or shipping providers.
        </p>

        <h2>9. Returns & Refunds</h2>
        <p>
          Returns and refunds are subject to our Refund Policy. Please review
          that page for detailed eligibility conditions and procedures.
        </p>

        <h2>10. Third-Party Suppliers</h2>
        <p>
          The 120 Bar Shop partners with independent suppliers to fulfill
          customer orders. While we carefully select our partners, we are not
          responsible for manufacturing defects, supplier-side delays, or supply
          chain disruptions beyond our control.
        </p>

        <h2>11. Intellectual Property</h2>
        <p>
          All website content, including logos, branding, product layouts, text,
          and design elements, belongs to The 120 Bar Shop and may not be
          copied, reproduced, or distributed without written permission.
        </p>

        <h2>12. Limitation of Liability</h2>
        <p>
          The 120 Bar Shop shall not be liable for indirect, incidental, or
          consequential damages arising from the use of our website or products.
        </p>
        <p>
          Our total liability shall not exceed the amount paid for the product
          in question.
        </p>

        <h2>13. User Conduct</h2>
        <p>
          You agree not to misuse this website, attempt unauthorized access,
          engage in fraudulent activity, or disrupt website functionality.
        </p>

        <h2>14. Privacy</h2>
        <p>
          Your personal information is handled in accordance with our Privacy
          Policy.
        </p>

        <h2>15. Changes to Terms</h2>
        <p>
          We reserve the right to update or modify these Terms & Conditions at
          any time. Continued use of the website after updates are posted
          constitutes acceptance of the revised terms.
        </p>

        <h2>16. Contact Information</h2>
        <p>
          For questions regarding these Terms & Conditions, please contact us
          through our Contact page.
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
