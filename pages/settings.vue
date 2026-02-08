<script>
export default {
  name: "UserSettings",

  data() {
    return {
      loading: true,
      saving: false,
      loggingOut: false,
      user: {
        name: "",
        email: "",
        phone_number: "",
        dob: "",
      },
    };
  },

  async mounted() {
    await this.loadUser();
    this.$nextTick(() => this.animateIn());
  },

  methods: {
    async loadUser() {
      const {
        data: { user },
      } = await this.$supabase.auth.getUser();

      if (!user) return;

      const { data } = await this.$supabase
        .from("users")
        .select("name, email, phone_number, dob")
        .eq("user_id", user.id)
        .single();

      if (data) {
        this.user = data;
      }

      this.loading = false;
    },

    async saveProfile() {
      this.saving = true;

      const {
        data: { user },
      } = await this.$supabase.auth.getUser();

      await this.$supabase
        .from("users")
        .update({
          name: this.user.name,
          phone_number: this.user.phone_number,
        })
        .eq("user_id", user.id);

      this.saving = false;

      this.$gsap.fromTo(
        this.$refs.saveBtn,
        { scale: 0.95 },
        { scale: 1, duration: 0.25, ease: "power2.out" },
      );
    },

    async logout() {
      // set a simple loading state, sign out via Supabase, then redirect to login
      this.loggingOut = true;

      try {
        await this.$supabase.auth.signOut();
      } catch (err) {
        // ignore errors for now; could show a toast here
        // console.error('Sign out failed', err);
      } finally {
        this.loggingOut = false;
      }

      // navigate to login page after sign-out
      if (this.$router) {
        this.$router.push("/login");
      } else if (this.$nuxt && this.$nuxt.$router) {
        this.$nuxt.$router.push("/login");
      }
    },

    animateIn() {
      this.$gsap.from(this.$refs.card.children, {
        y: 20,
        opacity: 0,
        stagger: 0.12,
        duration: 0.45,
        ease: "power3.out",
      });
    },
  },
};
</script>
<template>
  <section class="settings-page">
    <header class="header">
      <h1>Account Settings</h1>
      <p>Manage your personal information</p>
    </header>

    <div v-if="loading">Loading your profile…</div>

    <div v-else class="card" ref="card">
      <label>
        Full name
        <input v-model="user.name" type="text" />
      </label>

      <label>
        Email address
        <input :value="user.email" type="email" disabled />
      </label>

      <label>
        Phone number
        <input v-model="user.phone_number" type="tel" />
      </label>

      <label>
        Date of birth
        <input :value="user.dob" type="date" disabled />
      </label>

      <button
        ref="saveBtn"
        class="save-btn"
        @click="saveProfile"
        :disabled="saving"
      >
        {{ saving ? "Saving…" : "Save changes" }}
      </button>

      <button
        ref="logoutBtn"
        class="logout-btn"
        @click="logout"
        :disabled="loggingOut"
      >
        {{ loggingOut ? "Logging out…" : "Log out" }}
      </button>
    </div>
  </section>
</template>
<style scoped>
.settings-page {
  width: 90%;
  max-width: 520px;
  margin: 5rem auto;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

.header p {
  color: #666;
}

/* CARD */
.card {
  background: #fff;
  padding: 2rem;
  border-radius: 14px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

/* FORM */
label {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 0.85rem;
}

input {
  padding: 0.6rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

input:disabled {
  background: #f3f3f3;
}

/* BUTTON */
.save-btn {
  margin-top: 1rem;
  padding: 0.7rem;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.logout-btn {
  margin-top: 0.6rem;
  padding: 0.7rem;
  background: transparent;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 10px;
  cursor: pointer;
}

.logout-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* MOBILE */
@media (max-width: 600px) {
  .settings-page {
    margin: 3rem auto;
  }
}
</style>
