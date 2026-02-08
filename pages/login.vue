<template>
  <section class="login-page" ref="pageEl">
    <div class="login-card" ref="cardEl">
      <h1 ref="titleEl">Welcome back</h1>
      <p ref="subtitleEl">Sign in to The 120 Bar Shop</p>

      <form @submit.prevent="login" ref="formEl">
        <input type="email" placeholder="Email" v-model="email" required />

        <input
          type="password"
          placeholder="Password"
          v-model="password"
          required
        />

        <button type="submit" :disabled="loading">
          {{ loading ? "Signing in..." : "Login" }}
        </button>
      </form>
      <p class="create-acc">
        Dont have an account ? <nuxt-link to="/signup">Sign Up</nuxt-link>
      </p>

      <p class="error" v-if="error">{{ error }}</p>
    </div>
  </section>
</template>

<script>
export default {
  name: "LoginPage",

  data() {
    return {
      email: "",
      password: "",
      loading: false,
      error: "",
    };
  },

  mounted() {
    // Entrance animation
    const tl = this.$gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(this.$refs.pageEl, {
      opacity: 0,
      duration: 0.4,
    })
      .from(
        this.$refs.cardEl,
        {
          y: 40,
          opacity: 0,
          duration: 0.6,
        },
        "-=0.2",
      )
      .from(
        this.$refs.titleEl,
        {
          y: 10,
          opacity: 0,
          duration: 0.4,
        },
        "-=0.3",
      )
      .from(
        this.$refs.subtitleEl,
        {
          y: 10,
          opacity: 0,
          duration: 0.4,
        },
        "-=0.3",
      )
      .from(
        this.$refs.formEl.children,
        {
          y: 10,
          opacity: 0,
          stagger: 0.1,
          duration: 0.3,
        },
        "-=0.2",
      );
  },

  methods: {
    async login() {
      this.loading = true;
      this.error = "";

      const { error } = await this.$supabase.auth.signInWithPassword({
        email: this.email,
        password: this.password,
      });

      this.loading = false;

      if (error) {
        this.error = error.message;
        this.$gsap.fromTo(
          this.$refs.cardEl,
          { x: -6 },
          { x: 6, yoyo: true, repeat: 5, duration: 0.05 },
        );
        return;
      }

      // Success animation
      this.$gsap.to(this.$refs.cardEl, {
        scale: 0.95,
        opacity: 0,
        duration: 0.4,
        onComplete: () => {
          this.$router.push("/");
        },
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7f7f7;
  padding: 1rem;
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: #fff;
  padding: 3rem 2.5rem;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
  text-align: center;
}

h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

p {
  color: #666;
  margin-bottom: 2rem;
}

form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

input {
  padding: 14px;
  font-size: 1rem;
  border-radius: 6px;
  border: 1px solid #ddd;
  outline: none;

  &:focus {
    border-color: #000;
  }
}

button {
  margin-top: 1rem;
  padding: 14px;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: #111;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.create-acc {
  margin-top: 10px;

  a {
    color: #000;
  }
}

.error {
  margin-top: 1rem;
  color: #c00;
  font-size: 0.9rem;
}
</style>
