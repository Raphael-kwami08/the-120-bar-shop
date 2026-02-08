<template>
  <div class="admin-layout">
    <!-- Sidebar -->
    <aside class="sidebar" ref="sidebarEl">
      <div class="top">
        <img
          src="../assets/images/logo.png"
          alt="120 bar shop logo"
          class="logo"
        />

        <nav>
          <ul>
            <li
              :class="{ active: isActive('/admin/dashboard') }"
              @click="go('/admin/dashboard')"
            >
              Dashboard
            </li>
            <li
              :class="{ active: isActive('/admin/products') }"
              @click="go('/admin/products')"
            >
              Products
            </li>
            <li
              :class="{ active: isActive('/admin/orders') }"
              @click="go('/admin/orders')"
            >
              Orders
            </li>
          </ul>
        </nav>
      </div>

      <button class="logout" @click="logout">Logout</button>
    </aside>

    <!-- Content -->
    <main class="content" ref="contentEl">
      <NuxtPage />
    </main>
  </div>
</template>
<script>
export default {
  name: "AdminLayout",

  mounted() {
    // Sidebar fade-in ONLY (no x translate)
    this.$gsap.from(this.$refs.sidebarEl, {
      opacity: 0,
      duration: 0.4,
      ease: "power2.out",
    });

    // Content entrance
    this.$gsap.from(this.$refs.contentEl, {
      y: 12,
      opacity: 0,
      duration: 0.35,
      ease: "power2.out",
      delay: 0.1,
    });
  },

  methods: {
    go(path) {
      if (this.$route.path === path) return;
      this.$router.push(path);
    },

    isActive(path) {
      return this.$route.path === path;
    },

    async logout() {
      await this.$supabase.auth.signOut();
      this.$router.push("/admin");
    },
  },
};
</script>
<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
}

/* SIDEBAR — FIXED, SOLID */
.sidebar {
  width: 260px;
  min-width: 260px;
  background: #0f0f0f;
  color: #fff;
  padding: 2rem 1.5rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex-shrink: 0;
}

.logo {
  width: 140px;
  margin-bottom: 2.5rem;
}

nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

nav li {
  margin-bottom: 1.1rem;
  cursor: pointer;
  opacity: 0.7;
  padding: 0.6rem 0.75rem;
  border-radius: 6px;
  transition:
    background 0.2s ease,
    opacity 0.2s ease;
}

nav li:hover {
  opacity: 1;
  background: rgba(255, 255, 255, 0.06);
}

nav li.active {
  opacity: 1;
  background: rgba(255, 255, 255, 0.14);
}

/* CONTENT — NEVER OVERLAPS SIDEBAR */
.content {
  flex: 1;
  padding: 2.5rem;
  background: #f7f7f7;
  overflow-y: auto;
}

/* LOGOUT */
.logout {
  background: transparent;
  border: 1px solid #333;
  color: #fff;
  padding: 0.75rem;
  cursor: pointer;
  border-radius: 6px;
}

.logout:hover {
  background: rgba(255, 255, 255, 0.06);
}
</style>
