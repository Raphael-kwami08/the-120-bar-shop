<script setup>
definePageMeta({
  layout: "admin",
});

const { $supabase, $gsap } = useNuxtApp();

const stats = ref({
  totalOrders: 0,
  totalRevenue: 0,
  totalProducts: 0,
  totalUsers: 0,
});

const recentOrders = ref([]);
const loading = ref(true);

const cardsEl = ref(null);
const tableEl = ref(null);

onMounted(async () => {
  await loadStats();
  await loadRecentOrders();
  loading.value = false;
});

async function loadStats() {
  try {
    const [
      { count: ordersCount },
      { data: revenueData },
      { count: productsCount },
      { count: usersCount },
    ] = await Promise.all([
      $supabase.from("orders").select("id", { count: "exact", head: true }),
      $supabase.from("orders").select("total"),
      $supabase.from("products").select("id", { count: "exact", head: true }),
      $supabase.from("users").select("id", { count: "exact", head: true }),
    ]);

    stats.value.totalOrders = ordersCount || 0;
    stats.value.totalProducts = productsCount || 0;
    stats.value.totalUsers = usersCount || 0;
    stats.value.totalRevenue =
      revenueData?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;
  } catch (error) {
    console.error("Error loading stats:", error);
  }
}

async function loadRecentOrders() {
  const { data } = await $supabase
    .from("orders")
    .select(
      `
      id,
      total,
      delivery_status,
      created_at
    `,
    )
    .order("created_at", { ascending: false })
    .limit(5);

  recentOrders.value = data || [];
}

function formatDate(date) {
  return new Date(date).toLocaleDateString();
}
</script>

<template>
  <div class="dashboard">
    <header class="header">
      <h1>Dashboard</h1>
      <p>Overview of The 120 Bar Shop</p>
    </header>

    <!-- STATS -->
    <section class="stats" ref="cardsEl">
      <div class="card">
        <h3>Orders</h3>
        <span>{{ stats.totalOrders }}</span>
      </div>

      <div class="card">
        <h3>Revenue</h3>
        <span>GH¢ {{ stats.totalRevenue }}</span>
      </div>

      <div class="card">
        <h3>Products</h3>
        <span>{{ stats.totalProducts }}</span>
      </div>

      <div class="card">
        <h3>Users</h3>
        <span>{{ stats.totalUsers }}</span>
      </div>
    </section>

    <!-- RECENT ORDERS -->
    <section class="orders" ref="tableEl">
      <h2>Recent Orders</h2>

      <div v-if="loading">Loading…</div>

      <table v-else>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Total</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="order in recentOrders" :key="order.id">
            <td>#{{ order.id.slice(0, 8) }}</td>
            <td>GH¢ {{ order.total }}</td>
            <td>
              <span class="status" :class="order.delivery_status">
                {{ order.delivery_status }}
              </span>
            </td>
            <td>{{ formatDate(order.created_at) }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.dashboard {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  padding: 1rem 0;
}

/* Header */
.header {
  margin-bottom: 0.5rem;
}

.header h1 {
  font-size: 2.8rem;
  font-weight: 800;
  margin: 0 0 0.3rem 0;
  color: #000;
  letter-spacing: -1px;
}

.header p {
  color: #999;
  font-size: 1rem;
  margin: 0;
  font-weight: 500;
}

/* STATS CARDS */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
}

.card {
  background: #ffffff;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border: 1px solid #efefef;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  backdrop-filter: none;
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  border-color: #e0e0e0;
}

.card h3 {
  font-size: 0.8rem;
  color: #999;
  margin: 0 0 0.8rem 0;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.card span {
  font-size: 2.4rem;
  font-weight: 800;
  color: #000;
  display: block;
  letter-spacing: -1px;
  line-height: 1.1;
}

/* ORDERS TABLE */
.orders {
  background: #fff;
  border-radius: 20px;
  padding: 2.5rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid #f5f5f5;
}

.orders h2 {
  font-size: 1.4rem;
  font-weight: 800;
  margin: 0 0 1.8rem 0;
  color: #000;
  letter-spacing: -0.5px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 1.1rem 1.2rem;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

th {
  background: transparent;
  font-size: 0.8rem;
  color: #999;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  position: sticky;
  top: 0;
  z-index: 10;
}

tbody tr {
  transition: all 0.2s;
}

tbody tr:hover {
  background: #fafafa;
}

tbody tr:last-child td {
  border-bottom: none;
}

td {
  color: #333;
  font-size: 0.95rem;
}

td:first-child {
  font-weight: 600;
  color: #000;
}

/* STATUS BADGES */
.status {
  padding: 0.5rem 1rem;
  border-radius: 10px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  display: inline-block;
  letter-spacing: 0.5px;
}

.status.pending {
  background: #ffeaa7;
  color: #d63031;
}

.status.shipped {
  background: #a29bfe;
  color: #6c5ce7;
}

.status.completed {
  background: #55efc4;
  color: #00b894;
}

.status.cancelled {
  background: #fab1a0;
  color: #e17055;
}

/* RESPONSIVE */
@media (max-width: 1024px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .dashboard {
    gap: 2.5rem;
  }
}

@media (max-width: 768px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .header h1 {
    font-size: 2rem;
  }

  .orders {
    padding: 1.8rem;
  }

  .card {
    padding: 1.5rem;
  }

  th,
  td {
    padding: 0.8rem;
    font-size: 0.85rem;
  }

  .card h3 {
    font-size: 0.7rem;
  }

  .card span {
    font-size: 1.8rem;
  }

  .orders h2 {
    font-size: 1.2rem;
  }
}

@media (max-width: 480px) {
  .dashboard {
    gap: 1.5rem;
  }

  .header h1 {
    font-size: 1.6rem;
  }

  .stats {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .card {
    padding: 1.2rem;
  }

  .card h3 {
    font-size: 0.65rem;
    margin-bottom: 0.6rem;
  }

  .card span {
    font-size: 1.6rem;
  }

  .orders {
    padding: 1.2rem;
    border-radius: 16px;
  }

  .orders h2 {
    font-size: 1rem;
    margin-bottom: 1.2rem;
  }

  th,
  td {
    padding: 0.6rem;
    font-size: 0.8rem;
  }

  table {
    display: block;
    overflow-x: auto;
  }

  .status {
    padding: 0.4rem 0.8rem;
    font-size: 0.65rem;
  }
}
</style>
