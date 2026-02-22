<template>
  <section class="legal-page">
    <div class="container">
      <h1>Privacy Policy</h1>
      <p class="updated">Last updated: {{ year }}</p>

      <div class="content">
        <h2>1. Introduction</h2>
        <p>
          The 120 Bar Shop respects your privacy and is committed to protecting
          your personal information. This Privacy Policy explains how we
          collect, use, store, and protect your information when you use our
          website or place an order.
        </p>

        <h2>2. Information We Collect</h2>
        <p>We may collect the following information:</p>
        <ul>
          <li>Full name</li>
          <li>Email address</li>
          <li>Phone number</li>
          <li>Delivery address</li>
          <li>Order details</li>
          <li>Payment confirmation details</li>
        </ul>
        <p>
          We do not store full debit or credit card information on our servers.
        </p>

        <h2>3. How We Use Your Information</h2>
        <p>Your information is used to:</p>
        <ul>
          <li>Process and fulfill your orders</li>
          <li>Source products from our suppliers</li>
          <li>Arrange delivery through courier partners</li>
          <li>Communicate with you about your order</li>
          <li>Improve our website and services</li>
        </ul>

        <h2>4. Payment Processing</h2>
        <p>
          Payments are processed securely through trusted third-party payment
          providers. These providers handle your payment details directly and
          operate under their own privacy and security policies.
        </p>
        <p>
          The 120 Bar Shop does not store or have access to your full payment
          card details.
        </p>

        <h2>5. Sharing of Information</h2>
        <p>We may share limited customer information only when necessary to:</p>
        <ul>
          <li>Fulfill orders through trusted suppliers</li>
          <li>Arrange delivery with courier services</li>
          <li>Comply with legal obligations</li>
        </ul>
        <p>
          We do not sell, rent, or trade your personal information to third
          parties for marketing purposes.
        </p>

        <h2>6. Data Security</h2>
        <p>
          We implement reasonable technical and organizational measures to
          protect your personal information against unauthorized access,
          disclosure, or misuse.
        </p>
        <p>
          However, no method of internet transmission or electronic storage is
          100% secure.
        </p>

        <h2>7. Cookies & Tracking</h2>
        <p>
          Our website may use cookies or similar technologies to improve user
          experience, remember preferences, and analyze site traffic.
        </p>
        <p>
          You may disable cookies in your browser settings, but this may affect
          certain website features.
        </p>

        <h2>8. Data Retention</h2>
        <p>We retain customer information only for as long as necessary to:</p>
        <ul>
          <li>Fulfill orders</li>
          <li>Comply with legal obligations</li>
          <li>Resolve disputes</li>
        </ul>

        <h2>9. Your Rights</h2>
        <p>
          You have the right to request access to, correction of, or deletion of
          your personal information, subject to applicable laws.
        </p>

        <h2>10. Third-Party Links</h2>
        <p>
          Our website may contain links to third-party websites. We are not
          responsible for the privacy practices of those external sites.
        </p>

        <h2>11. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy at any time. Continued use of our
          website after updates are posted constitutes acceptance of the revised
          policy.
        </p>

        <h2>12. Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy or how your data
          is handled, please contact us through our Contact page.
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
