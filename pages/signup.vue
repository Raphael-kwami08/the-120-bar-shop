<template>
  <section class="signup-page" ref="pageEl">
    <div class="signup-card" ref="cardEl">
      <!-- SUCCESS STATE -->
      <div v-if="success" class="success">
        <div class="success-icon">✓</div>
        <h2>Check your email</h2>
        <p>
          We’ve sent a confirmation link to <strong>{{ email }}</strong
          >. Please verify your email to activate your account.
        </p>
        <p class="small">
          If you don’t see the email, please check your spam or junk folder.
        </p>

        <NuxtLink to="/login" class="login-link"> Go to Login </NuxtLink>
      </div>

      <!-- FORM STATE -->
      <template v-else>
        <h1 ref="titleEl">Create an account</h1>
        <p ref="subtitleEl">Join The 120 Bar Shop</p>

        <form @submit.prevent="signup" ref="formEl">
          <input type="text" placeholder="Full name" v-model="name" required />
          <input type="date" v-model="dob" required />
          <input
            type="email"
            placeholder="Email address"
            v-model="email"
            required
          />
          <input
            type="tel"
            placeholder="Phone number"
            v-model="phone_number"
            required
          />
          <input
            type="password"
            placeholder="Password"
            v-model="password"
            required
          />

          <button type="submit" :disabled="loading">
            {{ loading ? "Creating account..." : "Sign Up" }}
          </button>
        </form>

        <p class="error" v-if="error">{{ error }}</p>
      </template>
    </div>
  </section>
</template>

<script>
export default {
  name: "SignupPage",

  data() {
    return {
      name: "",
      dob: "",
      email: "",
      phone_number: "",
      password: "",
      loading: false,
      error: "",
      success: false,
    };
  },

  mounted() {
    const tl = this.$gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(this.$refs.pageEl, { opacity: 0, duration: 0.4 })
      .from(this.$refs.cardEl, { y: 40, opacity: 0, duration: 0.6 }, "-=0.2")
      .from(
        [this.$refs.titleEl, this.$refs.subtitleEl],
        { y: 10, opacity: 0, stagger: 0.1, duration: 0.3 },
        "-=0.3",
      )
      .from(
        this.$refs.formEl.children,
        { y: 10, opacity: 0, stagger: 0.08, duration: 0.3 },
        "-=0.2",
      );
  },

  methods: {
    async signup() {
      this.loading = true;
      this.error = "";

      const { data, error: authError } = await this.$supabase.auth.signUp({
        email: this.email,
        password: this.password,
      });

      if (authError) {
        this.loading = false;
        this.error = authError.message;
        this.shake();
        return;
      }

      const userId = data.user?.id;

      if (!userId) {
        this.loading = false;
        this.error = "Signup failed. Please try again.";
        this.shake();
        return;
      }

      const { error: dbError } = await this.$supabase.from("users").insert({
        user_id: userId,
        name: this.name,
        dob: this.dob,
        email: this.email,
        phone_number: this.phone_number,
      });

      if (dbError) {
        this.loading = false;
        this.error = dbError.message;
        this.shake();
        return;
      }

      this.loading = false;
      this.success = true;

      this.$nextTick(() => {
        this.animateSuccess();
      });
    },

    animateSuccess() {
      const tl = this.$gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".success-icon", {
        scale: 0.6,
        opacity: 0,
        duration: 0.4,
      })
        .from(".success h2", { y: 10, opacity: 0 }, "-=0.2")
        .from(".success p", { y: 10, opacity: 0, stagger: 0.1 }, "-=0.2")
        .from(".login-link", { y: 10, opacity: 0 }, "-=0.2");
    },

    shake() {
      this.$gsap.fromTo(
        this.$refs.cardEl,
        { x: -6 },
        { x: 6, repeat: 5, yoyo: true, duration: 0.05 },
      );
    },
  },
};
</script>

<style lang="scss" scoped>
.signup-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7f7f7;
  padding: 1rem;
}

.signup-card {
  width: 100%;
  max-width: 440px;
  background: #fff;
  padding: 3rem 2.5rem;
  border-radius: 16px;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.08);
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
  border-radius: 8px;
  border: 1px solid #ddd;

  &:focus {
    border-color: #000;
    outline: none;
  }
}

button {
  margin-top: 1rem;
  padding: 14px;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.error {
  margin-top: 1rem;
  color: #c00;
  font-size: 0.9rem;
}

/* SUCCESS STYLING */
.success-icon {
  font-size: 3rem;
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: #000;
  color: #fff;
  display: grid;
  place-items: center;
  margin: 0 auto 1.5rem;
}

.success h2 {
  margin-bottom: 1rem;
}

.success .small {
  font-size: 0.9rem;
  color: #888;
}

.login-link {
  display: inline-block;
  margin-top: 2rem;
  padding: 0.8rem 1.6rem;
  background: #000;
  color: #fff;
  border-radius: 10px;
  text-decoration: none;
}
</style>
