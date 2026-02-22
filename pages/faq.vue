<template>
  <section class="faq-page" ref="faqSection">
    <div class="container">
      <header class="header">
        <h1>Frequently Asked Questions</h1>
        <p>Everything you need to know before you order.</p>
      </header>

      <div class="faq-list">
        <div
          v-for="(item, index) in faqs"
          :key="index"
          class="faq-item"
          :class="{ active: activeIndex === index }"
        >
          <button class="question" @click="toggle(index)">
            <span>{{ item.question }}</span>
            <span class="icon">
              {{ activeIndex === index ? "−" : "+" }}
            </span>
          </button>

          <div class="answer-wrapper" ref="answers">
            <div class="answer">
              {{ item.answer }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, nextTick } from "vue";

const { $gsap } = useNuxtApp();

const faqSection = ref(null);
const answers = ref([]);
const activeIndex = ref(null);

const faqs = [
  {
    question: "How long does delivery take?",
    answer:
      "Orders are processed within 1–3 business days. Delivery timelines depend on your location and courier service.",
  },
  {
    question: "Do you keep items in stock?",
    answer:
      "We operate a curated sourcing model. Items are sourced from trusted suppliers after your order is placed.",
  },
  {
    question: "What happens if my item is unavailable?",
    answer:
      "If a supplier cannot fulfill your order, you will receive a full refund or an alternative option.",
  },
  {
    question: "Do you offer refunds?",
    answer:
      "We do not offer cash refunds for delivered items. Exchanges are allowed once the item is returned and inspected.",
  },
  {
    question: "How do exchanges work?",
    answer:
      "Once your returned item is received and approved, you will receive store credit in your 120 Bar account. Delivery fees are non-refundable.",
  },
  {
    question: "Who pays for return shipping?",
    answer:
      "Customers are responsible for return shipping costs and any new delivery charges for exchanged items.",
  },
  {
    question: "How long does it take to receive store credit?",
    answer:
      "Store credit is issued within 1–3 business days after the returned item is inspected.",
  },
];

function toggle(index) {
  if (activeIndex.value === index) {
    close(index);
    activeIndex.value = null;
  } else {
    if (activeIndex.value !== null) close(activeIndex.value);
    open(index);
    activeIndex.value = index;
  }
}

function open(index) {
  const el = answers.value[index];
  $gsap.to(el, {
    height: el.scrollHeight,
    opacity: 1,
    duration: 0.4,
    ease: "power3.out",
  });
}

function close(index) {
  const el = answers.value[index];
  $gsap.to(el, {
    height: 0,
    opacity: 0,
    duration: 0.3,
    ease: "power3.inOut",
  });
}

onMounted(() => {
  nextTick(() => {
    answers.value = faqSection.value.querySelectorAll(".answer-wrapper");

    $gsap.set(answers.value, { height: 0, opacity: 0 });

    $gsap.from(".faq-item", {
      scrollTrigger: {
        trigger: faqSection.value,
        start: "top 85%",
      },
      y: 30,
      stagger: 0.08,
      duration: 0.6,
      ease: "power3.out",
    });
  });
});
</script>

<style scoped lang="scss">
.faq-page {
  width: 90%;
  max-width: 800px;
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
    font-size: clamp(1.8rem, 4vw, 2.4rem);
    font-weight: 700;
  }

  p {
    color: #666;
    margin-top: 0.5rem;
  }
}

/* FAQ LIST */
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* ITEM */
.faq-item {
  border: 1px solid #eee;
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
  transition: all 0.3s ease;
}

.faq-item.active {
  border-color: #000;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.06);
}

/* QUESTION */
.question {
  width: 100%;
  background: none;
  border: none;
  padding: 1.2rem;
  font-size: 0.95rem;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.icon {
  font-size: 1.2rem;
}

/* ANSWER */
.answer-wrapper {
  overflow: hidden;
}

.answer {
  padding: 0 1.2rem 1.2rem;
  font-size: 0.9rem;
  line-height: 1.7;
  color: #555;
}

/* MOBILE */
@media (max-width: 768px) {
  .faq-page {
    margin: 4rem auto;
  }
}
</style>
