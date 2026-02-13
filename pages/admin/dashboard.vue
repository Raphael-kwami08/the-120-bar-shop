<script setup>
import { fetchLowStockProducts } from "~/utils/stock";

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
const lowStockProducts = ref([]);
const loading = ref(true);

const cardsEl = ref(null);
const tableEl = ref(null);

onMounted(async () => {
  await loadStats();
  await loadRecentOrders();
  await loadLowStockProducts();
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

async function loadLowStockProducts() {
  lowStockProducts.value = await fetchLowStockProducts($supabase, 3);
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

    <!-- LOW STOCK ALERT -->
    <section v-if="!loading && lowStockProducts.length > 0" class="low-stock">
      <h2>⚠️ Low Stock Alert</h2>

      <div class="low-stock-grid">
        <div
          v-for="item in lowStockProducts"
          :key="`${item.product_id}-${item.size}`"
          class="stock-item"
        >
          <div class="stock-header">
            <h4>{{ item.product_name }}</h4>
            <span v-if="item.size !== 'default'" class="size-tag">
              {{ item.size }}
            </span>
          </div>
          <div class="stock-quantity">
            <span class="label">Available:</span>
            <strong :class="{ critical: item.stock_quantity === 0 }">
              {{ item.stock_quantity }} units
            </strong>
          </div>
        </div>
      </div>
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

.status.cancelled {
  background: #fab1a0;
  color: #e17055;
}

/* LOW STOCK SECTION */
.low-stock {
  padding: 2rem;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border: 2px solid #ffc107;
  border-left: 5px solid #ff9800;
}

.low-stock h2 {
  font-size: 1.4rem;
  font-weight: 700;
  margin: 0 0 1.5rem 0;
  color: #ff6b00;
}

.low-stock-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.stock-item {
  padding: 1.2rem;
  background: linear-gradient(135deg, #fff9f0 0%, #ffe8cc 100%);
  border-radius: 12px;
  border: 1px solid #ffd699;
  transition: all 0.3s;
}

.stock-item:hover {
  box-shadow: 0 6px 20px rgba(255, 107, 0, 0.15);
  transform: translateY(-2px);
}

.stock-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8rem;
  gap: 0.8rem;
}

.stock-header h4 {
  margin: 0;
  font-size: 0.95rem;
  color: #333;
  font-weight: 600;
}

.size-tag {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  background: #ffb300;
  color: #fff;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.stock-quantity {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.stock-quantity .label {
  font-size: 0.85rem;
  color: #666;
  font-weight: 500;
}

.stock-quantity strong {
  font-size: 1.1rem;
  color: #ff6b00;

  &.critical {
    color: #c00;
    font-weight: 800;
  }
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
