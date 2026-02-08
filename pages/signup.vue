<template>
  <section class="signup-page" ref="pageEl">
    <div class="signup-card" ref="cardEl">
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
    };
  },

  mounted() {
    // Entrance animation
    const tl = this.$gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(this.$refs.pageEl, {
      opacity: 0,
      duration: 0.4,
    })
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

      // 1️⃣ Create auth user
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

      // 2️⃣ Insert user profile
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

      // 3️⃣ Success animation + redirect
      this.$gsap.to(this.$refs.cardEl, {
        scale: 0.95,
        opacity: 0,
        duration: 0.4,
        onComplete: () => {
          this.$router.push("/");
        },
      });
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
  border-radius: 6px;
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
</style>
