<template>
  <transition name="slide-up">
    <div v-if="show" class="cart-notification">
      <div class="toast-content">
        <span class="material-symbols-outlined">check_circle</span>
        <div class="text">
          <p class="title">Added to Cart!</p>
          <p class="subtitle">{{ message }}</p>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: "CartNotification",

  data() {
    return {
      show: false,
      message: "",
      timeout: null,
    };
  },

  methods: {
    showNotification(itemName, quantity = 1) {
      this.message = `${quantity}x ${itemName} added to your cart`;
      this.show = true;

      if (this.timeout) clearTimeout(this.timeout);

      this.timeout = setTimeout(() => {
        this.show = false;
      }, 2000);
    },
  },
};
</script>

<style lang="scss" scoped>
.cart-notification {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(46, 204, 113, 0.3);
  z-index: 9999;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.toast-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.material-symbols-outlined {
  font-size: 1.5rem;
  animation: checkBounce 0.6s ease-out;
}

.text {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;

  .title {
    font-weight: 600;
    margin: 0;
    font-size: 0.95rem;
  }

  .subtitle {
    font-size: 0.8rem;
    opacity: 0.9;
    margin: 0;
  }
}

@keyframes checkBounce {
  0% {
    transform: scale(0) rotate(-45deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(30px) translateX(10px);
  opacity: 0;
}

.slide-up-leave-to {
  transform: translateY(10px) translateX(10px);
  opacity: 0;
}

/* Mobile responsive */
@media (max-width: 640px) {
  .cart-notification {
    bottom: 20px;
    right: 20px;
    left: 20px;
    margin-right: auto;
    margin-left: auto;
    width: calc(100% - 40px);
  }

  .text {
    .title {
      font-size: 0.9rem;
    }

    .subtitle {
      font-size: 0.75rem;
    }
  }
}
</style>
