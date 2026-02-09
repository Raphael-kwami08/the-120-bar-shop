<script>
export default {
  name: "UserOrders",

  data() {
    return {
      orders: [],
      loading: true,
      error: null,
      user: null,
      expandedOrderId: null,
      selectedStatus: "all",
      searchQuery: "",
      statusOptions: [
        { value: "all", label: "All Orders" },
        { value: "pending", label: "Pending" },
        { value: "paid", label: "Paid" },
        { value: "shipped", label: "Shipped" },
        { value: "completed", label: "Completed" },
        { value: "cancelled", label: "Cancelled" },
      ],
    };
  },

  computed: {
    filteredOrders() {
      return this.orders.filter((order) => {
        const statusMatch =
          this.selectedStatus === "all" ||
          order.delivery_status.toLowerCase() === this.selectedStatus;

        const searchMatch =
          this.searchQuery === "" ||
          order.id.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          order.full_name
            .toLowerCase()
            .includes(this.searchQuery.toLowerCase());

        return statusMatch && searchMatch;
      });
    },
  },

  async mounted() {
    try {
      await this.loadUser();
      if (this.user) {
        await this.loadOrders();
      }
    } catch (err) {
      this.error = "Failed to load orders. Please try again.";
      console.error("Error:", err);
    } finally {
      this.loading = false;
    }
  },

  methods: {
    async loadUser() {
      const { data } = await this.$supabase.auth.getUser();
      this.user = data.user;

      if (!this.user) {
        this.$router.push("/login");
      }
    },

    goBack() {
      if (window.history.length > 1) {
        this.$router.back();
      } else {
        this.$router.push("/shop");
      }
    },

    async loadOrders() {
      this.error = null;
      const { data, error } = await this.$supabase
        .from("orders")
        .select(
          `
          id,
          total,
          status,
          delivery_status,
          created_at,
          full_name,
          phone,
          address_line,
          city,
          region,
          additional_info,
          order_items (
            id,
            product_name,
            unit_price,
            quantity,
            product_id
          )
        `,
        )
        .eq("user_id", this.user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading orders:", error);
        this.error = "Failed to load orders";
        return;
      }

      // Fetch images for each product in order items
      const ordersWithItems = await Promise.all(
        (data || []).map(async (order) => {
          const itemsWithImages = await Promise.all(
            order.order_items.map(async (item) => {
              // Fetch images
              const { data: images } = await this.$supabase
                .from("product_images")
                .select("image_url, position")
                .eq("product_id", item.product_id)
                .order("position", { ascending: true });

              // Try to fetch selected_size from order_items table directly
              const { data: itemDetail } = await this.$supabase
                .from("order_items")
                .select("selected_size")
                .eq("id", item.id)
                .single();

              return {
                ...item,
                selected_size: itemDetail?.selected_size || null,
                images: images?.map((i) => i.image_url) || [],
              };
            }),
          );

          return {
            ...order,
            order_items: itemsWithImages,
          };
        }),
      );

      this.orders = ordersWithItems;
    },

    toggleOrderExpand(orderId) {
      this.expandedOrderId = this.expandedOrderId === orderId ? null : orderId;
    },

    formatDate(date) {
      return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },

    formatTime(date) {
      return new Date(date).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    },

    getStatusColor(status) {
      const statusLower = status.toLowerCase();
      const colors = {
        pending: { bg: "#fff8f0", border: "#ff9500", text: "#ff9500" },
        paid: { bg: "#f0f7ff", border: "#0984e3", text: "#0984e3" },
        shipped: { bg: "#f5f0ff", border: "#7b68ee", text: "#7b68ee" },
        completed: { bg: "#f0fff4", border: "#22c55e", text: "#22c55e" },
        cancelled: { bg: "#fff0f0", border: "#ef4444", text: "#ef4444" },
      };
      return colors[statusLower] || colors.pending;
    },

    getStatusIcon(status) {
      const icons = {
        pending: "⏳",
        paid: "✓",
        shipped: "🚚",
        completed: "✓✓",
        cancelled: "✕",
      };
      return icons[status.toLowerCase()] || "•";
    },
  },
};
</script>

<template>
  <div class="user-orders-page">
    <!-- Top Navigation -->
    <div class="top-nav">
      <button class="back-btn" @click="goBack" aria-label="Go back">
        <span class="back-icon">←</span>
      </button>
      <h1 class="page-title">My Orders</h1>
      <div class="nav-spacer"></div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="spinner-container">
        <div class="spinner"></div>
      </div>
      <p class="loading-text">Loading your orders...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <h2>Oops! Something went wrong</h2>
      <p>{{ error }}</p>
      <button class="btn btn-primary" @click="loadOrders">Try Again</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="!orders.length" class="empty-state">
      <div class="empty-icon">📦</div>
      <h2>No orders yet</h2>
      <p>Start shopping to see your orders here</p>
      <NuxtLink to="/shop" class="btn btn-primary">Continue Shopping</NuxtLink>
    </div>

    <!-- Orders View -->
    <div v-else class="orders-view">
      <!-- Header with Stats and Search -->
      <div class="view-header">
        <div class="header-info">
          <h2 class="subtitle">Order History</h2>
          <p class="order-count">
            {{ filteredOrders.length }} of {{ orders.length }} order{{
              orders.length !== 1 ? "s" : ""
            }}
          </p>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-section">
        <!-- Search Bar -->
        <div class="search-bar">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by order ID or name..."
            class="search-input"
          />
        </div>

        <!-- Status Filter -->
        <div class="status-filters">
          <button
            v-for="status in statusOptions"
            :key="status.value"
            class="filter-btn"
            :class="{ active: selectedStatus === status.value }"
            @click="selectedStatus = status.value"
          >
            {{ status.label }}
          </button>
        </div>
      </div>

      <!-- Orders List -->
      <div v-if="filteredOrders.length" class="orders-container">
        <div
          v-for="order in filteredOrders"
          :key="order.id"
          class="order-card"
          :class="{ expanded: expandedOrderId === order.id }"
        >
          <!-- Card Header / Summary -->
          <div class="card-header" @click="toggleOrderExpand(order.id)">
            <div class="header-left">
              <div class="order-meta">
                <div class="order-id">
                  #{{ order.id.slice(0, 8).toUpperCase() }}
                </div>
                <div class="order-date">
                  {{ formatDate(order.created_at) }} at
                  {{ formatTime(order.created_at) }}
                </div>
              </div>
            </div>

            <div class="header-right">
              <div class="order-info">
                <div
                  class="status-text"
                  :style="{ color: getStatusColor(order.delivery_status).text }"
                >
                  {{ order.delivery_status }}
                </div>
                <div class="order-total">GH¢ {{ order.total }}</div>
              </div>
              <span class="expand-toggle">
                {{ expandedOrderId === order.id ? "−" : "+" }}
              </span>
            </div>
          </div>

          <!-- Card Details (Expandable) -->
          <transition name="expand">
            <div v-if="expandedOrderId === order.id" class="card-details">
              <!-- Customer Info -->
              <div class="detail-section">
                <h3 class="section-title">📍 Delivery Details</h3>
                <div class="info-grid">
                  <div class="info-row">
                    <span class="label">Name</span>
                    <span class="value">{{ order.full_name }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Phone</span>
                    <span class="value">{{ order.phone }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Address</span>
                    <span class="value">
                      {{ order.address_line }}, {{ order.city }},
                      {{ order.region }}
                    </span>
                  </div>
                  <div v-if="order.additional_info" class="info-row">
                    <span class="label">Notes</span>
                    <span class="value">{{ order.additional_info }}</span>
                  </div>
                </div>
              </div>

              <!-- Items -->
              <div class="detail-section">
                <h3 class="section-title">
                  🛍️ Items ({{ order.order_items.length }})
                </h3>
                <div class="items-list">
                  <div
                    v-for="item in order.order_items"
                    :key="item.id"
                    class="item-card"
                  >
                    <!-- Image -->
                    <div class="item-image-container">
                      <img
                        v-if="item.images.length"
                        :src="item.images[0]"
                        :alt="item.product_name"
                        class="item-image"
                      />
                      <div v-else class="no-image">📷</div>
                    </div>

                    <!-- Item Details -->
                    <div class="item-details">
                      <h4 class="item-name">{{ item.product_name }}</h4>
                      <div class="item-meta">
                        <span class="quantity">× {{ item.quantity }}</span>
                        <span v-if="item.selected_size" class="size-badge">
                          {{ item.selected_size }}
                        </span>
                        <span class="price">GH¢ {{ item.unit_price }}</span>
                      </div>
                    </div>

                    <!-- Item Total -->
                    <div class="item-subtotal">
                      GH¢ {{ item.unit_price * item.quantity }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Order Summary -->
              <div class="detail-section order-summary">
                <div class="summary-row">
                  <span>Subtotal</span>
                  <span>GH¢ {{ order.total }}</span>
                </div>
                <div class="summary-row">
                  <span>Delivery Fee</span>
                  <span>Free</span>
                </div>
                <div class="summary-divider"></div>
                <div class="summary-row total">
                  <span>Order Total</span>
                  <span>GH¢ {{ order.total }}</span>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </div>

      <!-- No Results -->
      <div v-else class="no-results">
        <div class="no-results-icon">🔎</div>
        <h3>No orders found</h3>
        <p>Try adjusting your filters or search query</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
/* Root Variables */
:root {
  --primary: #000;
  --primary-light: #f5f5f5;
  --primary-lighter: #fafafa;
  --accent: #ff9500;
  --text-primary: #000;
  --text-secondary: #666;
  --text-tertiary: #999;
  --border: #f0f0f0;
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.12);
  --shadow-lg: 0 12px 32px rgba(0, 0, 0, 0.15);
  --radius: 16px;
  --radius-md: 12px;
  --radius-sm: 8px;
}

/* Base Styles */
.user-orders-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
    Arial, sans-serif;
}

/* Top Navigation */
.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 1.5rem;
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
  gap: 1rem;
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  background: var(--primary-light);
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 1.4rem;
  color: var(--text-primary);
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: var(--border);
  transform: translateX(-4px);
}

.back-btn:active {
  transform: translateX(-4px) scale(0.95);
}

.back-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  flex: 1;
  text-align: center;
}

.nav-spacer {
  width: 44px;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 1.5rem;
  padding: 2rem;
}

.spinner-container {
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  width: 56px;
  height: 56px;
  border: 4px solid var(--primary-light);
  border-top-color: var(--text-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 1rem;
  color: var(--text-secondary);
  margin: 0;
}

/* Error State */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 1.5rem;
  text-align: center;
  background: #fff;
  margin: 2rem;
  border-radius: var(--radius);
  padding: 3rem 2rem;
  box-shadow: var(--shadow-sm);
}

.error-icon {
  font-size: 4rem;
}

.error-state h2 {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 0.5rem 0;
}

.error-state p {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0 0 1.5rem 0;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 1.5rem;
  text-align: center;
  background: #fff;
  margin: 2rem;
  border-radius: var(--radius);
  padding: 3rem 2rem;
  box-shadow: var(--shadow-sm);
}

.empty-icon {
  font-size: 5rem;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-12px);
  }
}

.empty-state h2 {
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 0.5rem 0;
}

.empty-state p {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0 0 1.5rem 0;
}

/* Buttons */
.btn {
  padding: 0.95rem 2rem;
  border-radius: var(--radius-md);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.25s ease;
  border: none;
  cursor: pointer;
  display: inline-block;
}

.btn-primary {
  background: var(--text-primary);
  color: #fff;
}

.btn-primary:hover {
  background: #222;
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.btn-primary:active {
  transform: translateY(0);
}

/* Orders View */
.orders-view {
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 2rem;
  gap: 1.5rem;
}

.header-info {
  flex: 1;
}

.subtitle {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 0.5rem 0;
}

.order-count {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0;
}

/* Filters Section */
.filters-section {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  margin-bottom: 2rem;
}

.search-bar {
  position: relative;
  display: flex;
  align-items: center;
  border-radius: 30px;
  overflow: hidden;
}

.search-icon {
  position: absolute;
  left: 1.2rem;
  font-size: 1rem;
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 0.95rem 1.2rem 0.95rem 2.8rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 0.95rem;
  background: #fff;
  transition: all 0.2s ease;
  font-family: inherit;
}

.search-input:focus {
  outline: none;
  border-color: var(--text-primary);
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.search-input::placeholder {
  color: var(--text-tertiary);
}

.status-filters {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 0.65rem 1.2rem;
  border: 1.5px solid var(--border);
  background: #fff;
  border-radius: var(--radius-md);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--text-secondary);
  white-space: nowrap;
  border: none;
  border-radius: 20px;
}

.filter-btn:hover {
  border-color: var(--text-primary);
  color: var(--text-primary);
}

.filter-btn.active {
  background: black;
  color: #fff;
}

/* Orders Container */
.orders-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Order Card */
.order-card {
  background: #fff;
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  border: 1px solid var(--border);
}

.order-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.order-card.expanded {
  box-shadow: var(--shadow-lg);
}

/* Card Header */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.4rem 1.8rem;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  background: #fff;
}

.card-header:hover {
  background: var(--primary-lighter);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  flex: 1;
  min-width: 0;
}

.status-indicator {
  width: 48px;
  height: 48px;
  border: 2px solid;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.order-card:hover .status-indicator {
  transform: scale(1.08);
}

.status-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-meta {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}

.order-id {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: 0.5px;
}

.order-date {
  font-size: 0.85rem;
  color: var(--text-tertiary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-shrink: 0;
}

.order-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3rem;
}

.status-text {
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: capitalize;
  letter-spacing: 0.3px;
}

.order-total {
  font-weight: 700;
  font-size: 1.15rem;
  color: var(--text-primary);
}

.expand-toggle {
  font-size: 1.8rem;
  font-weight: 300;
  color: var(--text-secondary);
  width: 24px;
  text-align: center;
  transition: all 0.3s ease;
}

.order-card.expanded .expand-toggle {
  color: var(--text-primary);
  transform: rotate(180deg);
}

/* Card Details */
.card-details {
  padding: 2rem 1.8rem;
  border-top: 1px solid var(--border);
  background: var(--primary-lighter);
}

.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.detail-section {
  margin-bottom: 2rem;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 1rem;
  font-weight: 700;
  margin: 0 0 1.2rem 0;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-row {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  font-size: 0.95rem;
}

.info-row .label {
  font-weight: 700;
  color: var(--text-secondary);
  min-width: 80px;
  flex-shrink: 0;
}

.info-row .value {
  color: var(--text-primary);
  flex: 1;
  word-break: break-word;
  line-height: 1.5;
}

/* Items List */
.items-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.item-card {
  display: grid;
  grid-template-columns: 90px 1fr auto;
  gap: 1.2rem;
  align-items: center;
  padding: 1.2rem;
  background: #fff;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  transition: all 0.2s ease;
}

.item-card:hover {
  border-color: #ddd;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.item-image-container {
  width: 90px;
  height: 90px;
  background: var(--primary-light);
  border-radius: var(--radius-sm);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  flex-shrink: 0;
}

.item-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.2s ease;
}

.item-card:hover .item-image {
  transform: scale(1.05);
}

.no-image {
  font-size: 2rem;
}

.item-details {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-width: 0;
}

.item-name {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  letter-spacing: -0.3px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.item-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
  align-items: center;
  flex-wrap: wrap;
}

.quantity,
.price {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.size-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.6rem;
  background: #f0f0f0;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #666;
}

.item-subtotal {
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--text-primary);
  text-align: right;
  min-width: 80px;
}

/* Order Summary */
.order-summary {
  padding: 1.5rem;
  background: linear-gradient(135deg, #f9f9f9 0%, #f5f5f5 100%);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin-bottom: 0.8rem;
  font-weight: 500;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-row.total {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-top: 0.8rem;
  padding-top: 0.8rem;
  border-top: 1px solid var(--border);
}

.summary-divider {
  height: 1px;
  background: var(--border);
  margin: 0.8rem 0;
}

/* No Results */
.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  text-align: center;
  background: #fff;
  border-radius: var(--radius);
  padding: 3rem 2rem;
  box-shadow: var(--shadow-sm);
}

.no-results-icon {
  font-size: 4rem;
}

.no-results h3 {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 0.5rem 0;
}

.no-results p {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0;
}

/* Responsive Design */
@media (max-width: 768px) {
  .top-nav {
    padding: 1rem 1.2rem;
  }

  .page-title {
    font-size: 1.2rem;
  }

  .orders-view {
    padding: 1.5rem 1rem;
  }

  .view-header {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 1.5rem;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.2rem;
  }

  .header-right {
    width: 100%;
    justify-content: space-between;
    gap: 1rem;
  }

  .status-filters {
    gap: 0.6rem;
  }

  .filter-btn {
    font-size: 0.85rem;
    padding: 0.6rem 1rem;
  }

  .item-card {
    grid-template-columns: 80px 1fr;
    gap: 1rem;
    padding: 1rem;
  }

  .item-image-container {
    width: 80px;
    height: 80px;
  }

  .item-image {
    width: 80px;
    height: 80px;
  }

  .item-subtotal {
    grid-column: 1 / -1;
    text-align: left;
    margin-top: 0.8rem;
  }

  .card-details {
    padding: 1.5rem;
  }

  .section-title {
    font-size: 0.95rem;
  }
}

@media (max-width: 480px) {
  .user-orders-page {
    min-height: 100vh;
  }

  .top-nav {
    padding: 1rem;
    gap: 0.8rem;
  }

  .back-btn {
    width: 40px;
    height: 40px;
    font-size: 1.2rem;
  }

  .page-title {
    font-size: 1rem;
  }

  .orders-view {
    padding: 1rem;
  }

  .view-header {
    margin-bottom: 1.2rem;
  }

  .subtitle {
    font-size: 1.1rem;
  }

  .order-count {
    font-size: 0.85rem;
  }

  .filters-section {
    gap: 0.8rem;
    margin-bottom: 1.5rem;
  }

  .search-input {
    padding: 0.85rem 1rem 0.85rem 2.4rem;
    font-size: 0.9rem;
  }

  .search-icon {
    left: 1rem;
    font-size: 0.9rem;
  }

  .status-filters {
    gap: 0.5rem;
  }

  .filter-btn {
    font-size: 0.75rem;
    padding: 0.5rem 0.9rem;
  }

  .order-card {
    border-radius: 12px;
  }

  .card-header {
    padding: 1rem;
    gap: 0.8rem;
  }

  .status-indicator {
    width: 44px;
    height: 44px;
    font-size: 1.2rem;
  }

  .order-id {
    font-size: 0.85rem;
  }

  .order-date {
    font-size: 0.75rem;
  }

  .status-text {
    font-size: 0.75rem;
  }

  .order-total {
    font-size: 1rem;
  }

  .expand-toggle {
    font-size: 1.4rem;
  }

  .card-details {
    padding: 1rem;
  }

  .detail-section {
    margin-bottom: 1.5rem;
  }

  .section-title {
    font-size: 0.9rem;
  }

  .info-row {
    font-size: 0.9rem;
    gap: 0.8rem;
  }

  .info-row .label {
    min-width: 70px;
    font-size: 0.85rem;
  }

  .info-row .value {
    font-size: 0.9rem;
  }

  .item-card {
    grid-template-columns: 70px 1fr;
    gap: 0.8rem;
    padding: 0.8rem;
  }

  .item-image-container {
    width: 70px;
    height: 70px;
  }

  .item-image {
    width: 70px;
    height: 70px;
  }

  .item-name {
    font-size: 0.85rem;
  }

  .item-meta {
    font-size: 0.75rem;
    gap: 0.8rem;
  }

  .item-subtotal {
    font-size: 0.95rem;
    min-width: 70px;
  }

  .order-summary {
    padding: 1rem;
  }

  .summary-row {
    font-size: 0.9rem;
    margin-bottom: 0.6rem;
  }

  .summary-row.total {
    font-size: 1rem;
    margin-top: 0.6rem;
    padding-top: 0.6rem;
  }

  .empty-state,
  .no-results {
    margin: 1rem;
    padding: 2rem 1.5rem;
  }

  .empty-icon,
  .no-results-icon {
    font-size: 3.5rem;
  }

  .empty-state h2,
  .no-results h3 {
    font-size: 1.2rem;
  }

  .empty-state p,
  .no-results p {
    font-size: 0.9rem;
  }

  .btn {
    padding: 0.8rem 1.5rem;
    font-size: 0.9rem;
  }
}
</style>
