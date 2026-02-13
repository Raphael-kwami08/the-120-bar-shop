<script setup>
import { fetchProductStock } from "~/utils/stock";

definePageMeta({ layout: "admin" });

const { $supabase, $gsap } = useNuxtApp();

const orders = ref([]);
const activeOrder = ref(null);
const loading = ref(true);

// filters
const search = ref("");
const statusFilter = ref("all");
const deliveryFilter = ref("all");

// refs
const detailEl = ref(null);

/* ================= LOAD ================= */
onMounted(async () => {
  const { data, error } = await $supabase.from("admin_orders_view").select("*");

  if (error) {
    console.error(error);
    return;
  }

  // Fetch detailed items with sizes for each order
  const ordersWithItems = await Promise.all(
    (data || []).map(async (order) => {
      const { data: items } = await $supabase
        .from("order_items")
        .select(
          "id, product_name, unit_price, quantity, product_id, selected_size",
        )
        .eq("order_id", order.order_id);

      // Fetch product images and stock for each item
      const itemsWithImagesAndStock = await Promise.all(
        (items || []).map(async (item) => {
          const { data: images } = await $supabase
            .from("product_images")
            .select("image_url")
            .eq("product_id", item.product_id)
            .limit(3);

          // Fetch current stock for this product size
          const stockData = await fetchProductStock(
            $supabase,
            item.product_id,
            item.selected_size || null,
          );

          let currentStock = 0;

          if (stockData && typeof stockData === "object") {
            if (Array.isArray(stockData)) {
              currentStock =
                stockData.length > 0 ? stockData[0].stock_quantity : 0;
            } else {
              currentStock = stockData.stock_quantity ?? 0;
            }
          }

          return {
            ...item,
            images: images?.map((i) => i.image_url) || [],
            current_stock: currentStock,
          };
        }),
      );

      return {
        ...order,
        items: itemsWithImagesAndStock,
      };
    }),
  );

  orders.value = ordersWithItems;
  loading.value = false;

  $gsap.from(".order-row", {
    y: 30,
    opacity: 0,
    stagger: 0.06,
    duration: 0.6,
    ease: "power3.out",
  });
});

/* ================= FILTERED ================= */
const filteredOrders = computed(() => {
  return orders.value.filter((o) => {
    const matchSearch = !search.value || o.order_id.includes(search.value);

    const matchStatus =
      statusFilter.value === "all" || o.payment_status === statusFilter.value;

    const matchDelivery =
      deliveryFilter.value === "all" ||
      o.delivery_status === deliveryFilter.value;

    return matchSearch && matchStatus && matchDelivery;
  });
});

/* ================= SELECT ================= */
function selectOrder(order) {
  activeOrder.value = order;

  nextTick(() => {
    $gsap.fromTo(
      detailEl.value,
      { x: 40, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.4 },
    );
  });
}

/* ================= UPDATE ================= */
async function updateDelivery(status) {
  await $supabase
    .from("orders")
    .update({ delivery_status: status })
    .eq("id", activeOrder.value.order_id);

  activeOrder.value.delivery_status = status;
}

/* ================= PRINT ================= */
function printOrder() {
  const printWindow = window.open("", "", "width=600,height=800");
  const itemsHTML = activeOrder.value.items
    .map(
      (item) => `
    <tr>
      <td>${item.product_name}${item.selected_size ? ` (${item.selected_size})` : ""}</td>
      <td style="text-align: center;">${item.quantity}</td>
      <td style="text-align: right;">GH¢ ${item.unit_price}</td>
      <td style="text-align: right;">GH¢ ${item.unit_price * item.quantity}</td>
    </tr>
  `,
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Order Receipt</title>
      <style>
        body {
          font-family: 'Courier New', monospace;
          width: 400px;
          margin: 0;
          padding: 20px;
          background: #fff;
        }
        .receipt {
          border: 1px solid #000;
          padding: 20px;
        }
        .header {
          text-align: center;
          margin-bottom: 20px;
          border-bottom: 2px dashed #000;
          padding-bottom: 15px;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: bold;
        }
        .order-id {
          font-size: 14px;
          margin-top: 10px;
          color: #333;
        }
        .customer-info {
          margin-bottom: 15px;
          font-size: 12px;
          line-height: 1.6;
          border-bottom: 1px dashed #000;
          padding-bottom: 10px;
        }
        .customer-info p {
          margin: 3px 0;
        }
        .logo {
          max-width: 80px;
          height: auto;
          margin-bottom: 10px;
        }
        .tagline {
          font-size: 11px;
          color: #555;
          margin: 5px 0;
        }
        .items-table {
          width: 100%;
          margin: 15px 0;
          font-size: 11px;
          border-collapse: collapse;
          border-bottom: 1px dashed #000;
          padding-bottom: 10px;
        }
        .items-table th {
          text-align: left;
          border-bottom: 1px solid #000;
          padding: 5px 0;
          font-weight: bold;
        }
        .items-table td {
          padding: 8px 0;
          border-bottom: 1px dotted #ddd;
        }
        .summary {
          margin: 15px 0;
          font-size: 12px;
          border-bottom: 2px dashed #000;
          padding-bottom: 15px;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          margin: 5px 0;
        }
        .summary-row.total {
          font-weight: bold;
          font-size: 14px;
          margin-top: 10px;
        }
        .footer {
          text-align: center;
          margin-top: 15px;
          font-size: 10px;
          color: #666;
        }
        @media print {
          body {
            margin: 0;
            padding: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="header">
          <img src="/images/logo.png" alt="Logo" class="logo" />
          <h1>THE 120 BAR SHOP</h1>
          <div class="order-id">Order #${activeOrder.value.order_id.slice(0, 8).toUpperCase()}</div>
        </div>

        <div class="customer-info">
          <p><strong>${activeOrder.value.full_name}</strong></p>
          <p>📱 ${activeOrder.value.phone}</p>
          <p>📍 ${activeOrder.value.address_line}</p>
          <p>${activeOrder.value.city}, ${activeOrder.value.region}</p>
        </div>

        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <div class="summary">
          <div class="summary-row">
            <span>Total Items:</span>
            <span>${activeOrder.value.total_items}</span>
          </div>
          <div class="summary-row">
            <span>Total Quantity:</span>
            <span>${activeOrder.value.total_quantity}</span>
          </div>
          <div class="summary-row total">
            <span>TOTAL:</span>
            <span>GH¢ ${activeOrder.value.total}</span>
          </div>
        </div>

        <div style="text-align: center; margin: 10px 0; color: #999; font-size: 12px;">✂ ✂ ✂</div>

        <div class="footer">
          <p><strong>Thank you for your order!</strong></p>
          <p>Delivery Status: <strong>${activeOrder.value.delivery_status.toUpperCase()}</strong></p>
          <p style="margin-top: 10px; font-size: 9px;">Printed: ${new Date().toLocaleString()}</p>
          <p style="margin-top: 15px; font-size: 9px;">The 120 Bar Shop</p>
        </div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.print();
}
</script>

<template>
  <div class="orders-layout">
    <!-- LEFT -->
    <aside class="orders-stream">
      <h1>Orders</h1>

      <div class="filters">
        <input v-model="search" placeholder="Search order ID" />

        <select v-model="statusFilter">
          <option value="all">All Payments</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
        </select>

        <select v-model="deliveryFilter">
          <option value="all">All Deliveries</option>
          <option value="pending">Pending</option>
          <option value="shipped">Shipped</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div
        v-for="o in filteredOrders"
        :key="o.order_id"
        class="order-row"
        :class="{ active: activeOrder?.order_id === o.order_id }"
        @click="selectOrder(o)"
      >
        <div>
          <strong>#{{ o.order_id.slice(0, 8) }}</strong>
          <p>{{ o.full_name }}</p>
        </div>

        <div class="right">
          <span>GH¢ {{ o.total }}</span>
          <small>{{ o.total_items }} items</small>
        </div>
      </div>
    </aside>

    <!-- RIGHT -->
    <section v-if="activeOrder" class="order-detail" ref="detailEl">
      <header class="detail-header">
        <h2>Order Summary</h2>
        <button @click="printOrder">Print</button>
      </header>

      <!-- CUSTOMER -->
      <div class="customer">
        <strong>{{ activeOrder.full_name }}</strong>
        <p>{{ activeOrder.phone }}</p>
        <p>
          {{ activeOrder.address_line }}, {{ activeOrder.city }},
          {{ activeOrder.region }}
        </p>
      </div>

      <!-- SUMMARY -->
      <div class="summary">
        <span>Total Items: {{ activeOrder.total_items }}</span>
        <span>Total Quantity: {{ activeOrder.total_quantity }}</span>
        <strong>Total: GH¢ {{ activeOrder.total }}</strong>
      </div>

      <!-- ITEMS -->
      <div class="items">
        <div v-for="item in activeOrder.items" :key="item.id" class="item">
          <div class="images">
            <img v-for="(img, i) in item.images || []" :key="i" :src="img" />
          </div>

          <div class="info">
            <strong>{{ item.product_name }}</strong>
            <span>Qty {{ item.quantity }}</span>
            <span v-if="item.selected_size" class="size-badge">
              Size: {{ item.selected_size }}
            </span>
            <div v-if="item.current_stock !== null" class="stock-status">
              <span
                v-if="item.current_stock === 0"
                class="stock-badge out-of-stock"
              >
                Out of stock
              </span>
              <span v-else class="stock-info">
                {{ item.current_stock }} remaining
              </span>
            </div>
          </div>

          <span>GH¢ {{ item.unit_price }}</span>
        </div>
      </div>

      <!-- DELIVERY -->
      <div class="delivery">
        <label>Delivery Status</label>
        <select
          :value="activeOrder.delivery_status"
          @change="updateDelivery($event.target.value)"
        >
          <option value="pending">Pending</option>
          <option value="shipped">Shipped</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    </section>

    <section v-else class="empty-detail">Select an order</section>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.orders-layout {
  display: grid;
  grid-template-columns: 350px 1fr;
  height: calc(100vh - 80px);
  background: #f9f9f9;
}

/* ==================== LEFT SIDEBAR ==================== */
.orders-stream {
  background: #fff;
  border-right: 1px solid #e8e8e8;
  padding: 1.5rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.orders-stream h1 {
  font-size: 1.8rem;
  font-weight: 700;
  margin: 0 0 1.5rem 0;
  color: #000;
}

.filters {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}

.filters input,
.filters select {
  padding: 0.75rem 0.9rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: all 0.2s;
  background: #f8f8f8;
  color: #333;
}

.filters input:focus,
.filters select:focus {
  outline: none;
  border-color: #000;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.filters input::placeholder {
  color: #999;
}

.order-row {
  padding: 1rem;
  border-radius: 10px;
  cursor: pointer;
  margin-bottom: 0.8rem;
  transition: all 0.25s ease;
  background: #f8f8f8;
  border: 1px solid transparent;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-row:hover {
  background: #f0f0f0;
  border-color: #ddd;
  transform: translateX(4px);
}

.order-row.active {
  background: #000;
  color: #fff;
  border-color: #000;
}

.order-row > div:first-child strong {
  display: block;
  font-size: 1rem;
  margin-bottom: 0.3rem;
}

.order-row > div:first-child p {
  margin: 0;
  font-size: 0.85rem;
  opacity: 0.7;
}

.order-row .right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3rem;
}

.order-row .right span {
  font-weight: 700;
  font-size: 0.95rem;
}

.order-row .right small {
  font-size: 0.8rem;
  opacity: 0.6;
}

/* ==================== RIGHT DETAIL ==================== */
.order-detail {
  padding: 2.5rem;
  overflow-y: auto;
  background: #fff;
}

.empty-detail {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 1.1rem;
  background: #f9f9f9;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 1.5rem;
}

.detail-header h2 {
  font-size: 1.8rem;
  font-weight: 700;
  margin: 0;
}

.detail-header button {
  padding: 0.7rem 1.4rem;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.detail-header button:hover {
  background: #222;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Customer Info */
.customer {
  background: linear-gradient(135deg, #f5f5f5 0%, #fafafa 100%);
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  border-left: 4px solid #000;
}

.customer strong {
  display: block;
  font-size: 1.15rem;
  margin-bottom: 0.6rem;
  color: #000;
}

.customer p {
  margin: 0.4rem 0;
  color: #555;
  font-size: 0.95rem;
  line-height: 1.5;
}

/* Summary */
.summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.2rem;
  margin: 2rem 0;
  padding: 1.5rem;
  background: #f8f8f8;
  border-radius: 10px;
}

.summary span {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.summary span:first-child,
.summary span:nth-child(2) {
  font-size: 0.9rem;
  color: #666;
}

.summary strong {
  font-size: 1.15rem;
  color: #000;
}

/* Items Section */
.items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 2rem 0;
}

.items::before {
  content: "Order Items";
  font-size: 1.1rem;
  font-weight: 700;
  color: #000;
  margin-bottom: 0.5rem;
  display: block;
}

.item {
  display: grid;
  grid-template-columns: 100px 1fr auto;
  gap: 1.2rem;
  align-items: center;
  padding: 1.2rem;
  background: #f9f9f9;
  border-radius: 10px;
  border: 1px solid #f0f0f0;
  transition: all 0.2s;
}

.item:hover {
  border-color: #ddd;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.images {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.images img {
  width: 80px;
  height: 80px;
  border-radius: 10px;
  object-fit: cover;
  border: 1px solid #ddd;
  transition: transform 0.2s;
}

.images img:hover {
  transform: scale(1.05);
}

.info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.info strong {
  font-size: 1rem;
  color: #000;
}

.info span {
  font-size: 0.9rem;
  color: #666;
}

.stock-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.4rem;
}

.stock-badge {
  padding: 0.3rem 0.6rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;

  &.out-of-stock {
    background: #fce4e4;
    color: #c00;
  }
}

.stock-info {
  font-size: 0.85rem;
  color: #666;
  font-weight: 500;
}

.size-badge {
  display: inline-flex;
  width: fit-content;
  padding: 0.25rem 0.6rem;
  background: #f0f0f0;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #666;
}

.item > span:last-child {
  font-weight: 700;
  font-size: 1.1rem;
  color: #000;
  text-align: right;
}

/* Delivery Status */
.delivery {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid #f0f0f0;
}

.delivery label {
  display: block;
  font-weight: 700;
  margin-bottom: 0.8rem;
  color: #000;
  font-size: 1rem;
}

.delivery select {
  width: 100%;
  max-width: 300px;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.95rem;
  background: #f8f8f8;
  color: #333;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.delivery select:focus {
  outline: none;
  border-color: #000;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

/* Responsive */
@media (max-width: 1024px) {
  .orders-layout {
    grid-template-columns: 300px 1fr;
  }

  .order-detail {
    padding: 1.8rem;
  }

  .summary {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .orders-layout {
    grid-template-columns: 1fr;
    height: auto;
  }

  .orders-stream {
    border-right: none;
    border-bottom: 1px solid #eee;
    max-height: 50vh;
  }

  .order-detail {
    border-top: 1px solid #eee;
  }

  .detail-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .item {
    grid-template-columns: 80px 1fr;
  }

  .item > span:last-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 480px) {
  .orders-stream h1 {
    font-size: 1.4rem;
  }

  .order-detail {
    padding: 1.2rem;
  }

  .customer {
    padding: 1rem;
  }

  .item {
    grid-template-columns: 60px 1fr;
    gap: 0.8rem;
    padding: 0.8rem;
  }

  .images img {
    width: 60px;
    height: 60px;
  }
}

/* PRINT */
@media print {
  .orders-stream,
  .detail-header button,
  .filters {
    display: none;
  }

  .orders-layout {
    grid-template-columns: 1fr;
  }

  .order-detail {
    padding: 0;
  }
}
</style>
