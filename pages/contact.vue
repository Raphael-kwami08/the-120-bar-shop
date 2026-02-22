<template>
  <section class="contact-page" ref="contactSection">
    <div class="container">
      <!-- HEADER -->
      <header class="header">
        <h1>Contact Us</h1>
        <p>
          Have a question about your order or an exchange? We’re here to help.
        </p>
      </header>

      <!-- CONTENT -->
      <div class="contact-grid">
        <!-- FORM -->
        <div class="form-card">
          <form @submit.prevent="submitForm">
            <div class="field">
              <label>Full Name</label>
              <input v-model="form.name" type="text" required />
            </div>

            <div class="field">
              <label>Email</label>
              <input v-model="form.email" type="email" required />
            </div>

            <div class="field">
              <label>Order Number (Optional)</label>
              <input v-model="form.order" type="text" />
            </div>

            <div class="field">
              <label>Message</label>
              <textarea v-model="form.message" rows="5" required></textarea>
            </div>

            <button class="submit-btn" type="submit">Send Message</button>
          </form>

          <p v-if="submitted" class="success">
            Message sent successfully. We'll get back to you shortly.
          </p>
        </div>

        <!-- INFO -->
        <div class="info-card">
          <h2>Business Information</h2>

          <div class="info-item">
            <strong>Email</strong>
            <span>support@the120barshop.com</span>
          </div>

          <div class="info-item">
            <strong>Response Time</strong>
            <span>Within 24–48 business hours</span>
          </div>

          <div class="info-item">
            <strong>Order Processing</strong>
            <span>1–3 business days</span>
          </div>

          <div class="info-item">
            <strong>Exchanges</strong>
            <span>Store credit only (delivery fees non-refundable)</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";

const { $gsap } = useNuxtApp();
const contactSection = ref(null);

const form = ref({
  name: "",
  email: "",
  order: "",
  message: "",
});

const submitted = ref(false);

function submitForm() {
  // You can connect this to Supabase later
  submitted.value = true;

  form.value = {
    name: "",
    email: "",
    order: "",
    message: "",
  };
}

onMounted(() => {
  if (!contactSection.value) return;

  $gsap.from(".header", {
    y: 30,
    opacity: 0,
    duration: 0.7,
    ease: "power3.out",
  });

  $gsap.from(".form-card, .info-card", {
    y: 40,
    opacity: 0,
    stagger: 0.15,
    duration: 0.7,
    delay: 0.2,
    ease: "power3.out",
  });
});
</script>

<style scoped lang="scss">
.contact-page {
  width: 90%;
  max-width: 1100px;
  margin: 6rem auto;
}

.container {
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

/* HEADER */
.header {
  text-align: center;

  h1 {
    font-size: clamp(1.8rem, 4vw, 2.5rem);
    font-weight: 700;
  }

  p {
    color: #666;
    margin-top: 0.6rem;
  }
}

/* GRID */
.contact-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 3rem;
}

/* FORM CARD */
.form-card {
  background: #fff;
  border-radius: 18px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.05);
}

.field {
  display: flex;
  flex-direction: column;
  margin-bottom: 1.2rem;

  label {
    font-size: 0.85rem;
    margin-bottom: 0.4rem;
    color: #555;
  }

  input,
  textarea {
    padding: 0.7rem 0.9rem;
    border-radius: 10px;
    border: 1px solid #ddd;
    font-size: 0.9rem;
    transition: all 0.2s ease;
  }

  input:focus,
  textarea:focus {
    border-color: #000;
    outline: none;
  }
}

/* BUTTON */
.submit-btn {
  width: 100%;
  padding: 0.9rem;
  background: #000;
  color: #fff;
  border-radius: 12px;
  border: none;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #222;
  }

  &:active {
    transform: scale(0.98);
  }
}

.success {
  margin-top: 1rem;
  color: #2e7d32;
  font-size: 0.9rem;
}

/* INFO CARD */
.info-card {
  background: #f9f9f9;
  border-radius: 18px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  h2 {
    font-size: 1.2rem;
  }
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;

  strong {
    font-size: 0.8rem;
    color: #777;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  span {
    font-size: 0.95rem;
    color: #333;
  }
}

/* MOBILE */
@media (max-width: 900px) {
  .contact-grid {
    grid-template-columns: 1fr;
  }

  .contact-page {
    margin: 4rem auto;
  }
}
</style>
