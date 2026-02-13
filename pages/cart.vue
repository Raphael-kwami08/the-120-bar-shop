<script>
import { checkStock, decreaseStock } from "~/utils/stock";

export default {
  name: "CartPage",

  data() {
    return {
      cart: [],
      loading: true,
      syncing: false,
      placingOrder: false,
      success: false,
      errorMsg: "",
      showAuthOverlay: false,

      user: null,
      supabaseCartId: null,

      userProfile: {
        name: "",
        phone_number: "",
      },

      address: {
        address_line: "",
        city: "",
        region: "",
      },
    };
  },

  async mounted() {
    await this.loadUser();

    if (!this.user) {
      this.showAuthOverlay = true;
      this.loading = false;
      this.$nextTick(() => this.animateAuthOverlay());
      return;
    }

    this.loadLocalCart();
    await this.loadUserProfile();

    // Always sync cart if there are items in local storage
    if (this.cart.length) {
      await this.syncCartToSupabase();
    }

    this.loading = false;
    this.$nextTick(() => this.animateIn());
  },

  computed: {
    totalItems() {
      return this.cart.reduce((sum, i) => sum + i.quantity, 0);
    },
    totalPrice() {
      return this.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    },
  },

  methods: {
    animateAuthOverlay() {
      const tl = this.$gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".auth-overlay", {
        opacity: 0,
        duration: 0.3,
      }).from(
        ".auth-modal",
        {
          y: 40,
          scale: 0.95,
          opacity: 0,
          duration: 0.5,
        },
        "-=0.2",
      );
    },

    async loadUser() {
      const { data } = await this.$supabase.auth.getUser();
      this.user = data.user;
    },

    async loadUserProfile() {
      const { data } = await this.$supabase
        .from("users")
        .select("name, phone_number")
        .eq("user_id", this.user.id)
        .single();

      if (data) this.userProfile = data;
    },

    /* ================= CART ================= */
    loadLocalCart() {
      const stored = localStorage.getItem("cart");
      this.cart = stored ? JSON.parse(stored) : [];
      console.log("Loaded local cart:", this.cart);
    },

    saveLocalCart() {
      localStorage.setItem("cart", JSON.stringify(this.cart));
    },

    async syncCartToSupabase() {
      if (!this.cart.length || !this.user) {
        console.warn("Skipping sync: cart empty or no user");
        return;
      }
      this.syncing = true;

      try {
        const { data: existingCart } = await this.$supabase
          .from("carts")
          .select("id")
          .eq("user_id", this.user.id)
          .eq("status", "active")
          .single();

        if (existingCart) {
          this.supabaseCartId = existingCart.id;
          console.log("Using existing cart:", this.supabaseCartId);
          await this.$supabase
            .from("cart_items")
            .delete()
            .eq("cart_id", existingCart.id);
        } else {
          const { data: newCart } = await this.$supabase
            .from("carts")
            .insert({ user_id: this.user.id })
            .select()
            .single();

          this.supabaseCartId = newCart.id;
          console.log("Created new cart:", this.supabaseCartId);
        }

        // Map local cart to cart_items (without selected_size since column may not exist)
        const cartItemsToInsert = this.cart.map((item) => ({
          cart_id: this.supabaseCartId,
          product_id: item.id,
          quantity: item.quantity,
          // Store size info in metadata if available, or we'll get it from local cart
        }));

        const { error: insertError } = await this.$supabase
          .from("cart_items")
          .insert(cartItemsToInsert);

        if (insertError) {
          console.error("SYNC ERROR:", insertError);
        } else {
          console.log("Cart synced successfully");
        }
      } catch (err) {
        console.error("SYNC EXCEPTION:", err);
      }

      this.syncing = false;
    },

    increase(item) {
      item.quantity++;
      this.saveLocalCart();
      this.syncCartToSupabase();
    },

    decrease(item) {
      if (item.quantity > 1) item.quantity--;
      else this.remove(item);

      this.saveLocalCart();
      this.syncCartToSupabase();
    },

    remove(item) {
      this.cart = this.cart.filter((p) => {
        // Don't remove if same product ID and same size (or both null)
        if (p.id === item.id) {
          const pSize = p.size || null;
          const itemSize = item.size || null;
          return pSize !== itemSize;
        }
        return true;
      });
      this.saveLocalCart();
      this.syncCartToSupabase();
    },

    async validateAndIncreaseQuantity(item) {
      try {
        // Check if enough stock is available
        const { available, currentStock } = await checkStock(
          this.$supabase,
          item.id,
          item.size || null,
          item.quantity + 1,
        );

        if (!available) {
          this.errorMsg = `Cannot increase: Only ${currentStock} in stock`;
          return;
        }

        this.increase(item);
      } catch (err) {
        console.error("Stock check error:", err);
        this.errorMsg = "Failed to check stock availability";
      }
    },

    /* ================= ORDER (FIXED) ================= */
    async placeOrder() {
      this.errorMsg = "";

      if (
        !this.address.address_line ||
        !this.address.city ||
        !this.address.region
      ) {
        this.errorMsg = "Please complete your delivery address.";
        return;
      }

      if (!this.user) {
        this.errorMsg = "Session error. Please refresh.";
        return;
      }

      this.placingOrder = true;

      // Ensure cart is synced first
      if (!this.supabaseCartId) {
        console.log("No cart ID, syncing now...");
        await this.syncCartToSupabase();
      }

      if (!this.supabaseCartId) {
        this.errorMsg = "Failed to sync cart. Please try again.";
        this.placingOrder = false;
        return;
      }

      console.log("Using cart ID:", this.supabaseCartId);

      /* 1️⃣ Fetch cart items WITH product info */
      const { data: cartItems, error: fetchError } = await this.$supabase
        .from("cart_items")
        .select(
          `
          quantity,
          product_id,
          products:product_id (
            id,
            name,
            price
          )
        `,
        )
        .eq("cart_id", this.supabaseCartId);

      console.log("Fetched cart items:", cartItems, "Error:", fetchError);

      if (fetchError) {
        console.error("FETCH CART ITEMS ERROR:", fetchError);
        this.errorMsg = "Failed to fetch cart items.";
        this.placingOrder = false;
        return;
      }

      if (!cartItems || !cartItems.length) {
        this.errorMsg = "Cart is empty.";
        this.placingOrder = false;
        return;
      }

      /* 1️⃣.5️⃣ Validate stock before creating order */
      for (let cartItem of cartItems) {
        const localItem = this.cart.find((ci) => ci.id === cartItem.product_id);
        const { available, currentStock } = await checkStock(
          this.$supabase,
          cartItem.product_id,
          localItem?.size || null,
          cartItem.quantity,
        );

        if (!available) {
          this.errorMsg = `Insufficient stock for ${cartItem.products.name}: Only ${currentStock} available`;
          this.placingOrder = false;
          return;
        }
      }

      /* 2️⃣ Create order */
      const { data: order, error: orderError } = await this.$supabase
        .from("orders")
        .insert({
          user_id: this.user.id,
          cart_id: this.supabaseCartId,
          full_name: this.userProfile.name,
          phone: this.userProfile.phone_number,
          address_line: this.address.address_line,
          city: this.address.city,
          region: this.address.region,
          total: this.totalPrice,
          status: "pending",
          delivery_status: "pending",
        })
        .select()
        .single();

      if (orderError || !order?.id) {
        console.error(orderError);
        this.errorMsg = "Failed to place order.";
        this.placingOrder = false;
        return;
      }

      /* 3️⃣ Insert order items WITH SIZES from local cart */
      const orderItems = cartItems.map((item) => {
        // Find matching item in local cart to get size
        const localItem = this.cart.find((ci) => ci.id === item.product_id);

        return {
          order_id: order.id,
          product_id: item.products.id,
          product_name: item.products.name,
          unit_price: item.products.price,
          quantity: item.quantity,
          selected_size: localItem?.size || null,
        };
      });

      const { error: itemsError } = await this.$supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("ORDER ITEMS ERROR:", itemsError);
        this.errorMsg = "Failed to save order items.";
        this.placingOrder = false;
        return;
      }

      /* 3️⃣.5️⃣ Decrease stock for each order item */
      for (let cartItem of cartItems) {
        const localItem = this.cart.find((ci) => ci.id === cartItem.product_id);
        const { success, error: stockError } = await decreaseStock(
          this.$supabase,
          cartItem.product_id,
          localItem?.size || null,
          cartItem.quantity,
        );

        if (!success) {
          console.error("STOCK DEDUCTION ERROR:", stockError);
          this.errorMsg = `Failed to update stock for ${cartItem.products.name}`;
          this.placingOrder = false;
          return;
        }
      }

      /* 4️⃣ Close cart */
      await this.$supabase
        .from("carts")
        .update({ status: "ordered" })
        .eq("id", this.supabaseCartId);

      /* 5️⃣ Clear local cart */
      localStorage.removeItem("cart");
      this.cart = [];
      this.success = true;
      this.placingOrder = false;

      this.$nextTick(() => this.animateSuccess());
    },

    /* ================= ANIMATIONS ================= */
    animateIn() {
      if (!this.$refs.items) return;
      this.$gsap.from(this.$refs.items.children, {
        y: 30,
        opacity: 0,
        stagger: 0.08,
        duration: 0.6,
        ease: "power3.out",
      });
    },

    animateSuccess() {
      const tl = this.$gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".success-icon", { scale: 0.6, opacity: 0, duration: 0.4 })
        .from(".success h2", { y: 10, opacity: 0 }, "-=0.2")
        .from(".success p", { y: 10, opacity: 0 }, "-=0.2")
        .from(".success .actions a", { y: 10, opacity: 0, stagger: 0.1 });
    },
  },
};
</script>

<template>
  <section class="cart-page">
    <!-- AUTH OVERLAY -->
    <div v-if="showAuthOverlay" class="auth-overlay">
      <div class="auth-modal">
        <h2>Create an account to continue</h2>
        <p>Please sign up or log in to view your cart and place orders.</p>

        <div class="auth-actions">
          <NuxtLink to="/signup" class="primary">Sign Up</NuxtLink>
          <NuxtLink to="/login" class="secondary">Login</NuxtLink>
        </div>
      </div>
    </div>
    <div :class="{ blurred: showAuthOverlay }">
      <header class="cart-header">
        <h1>Your Cart</h1>
        <p v-if="cart.length">{{ totalItems }} item(s)</p>
      </header>

      <!-- SUCCESS -->
      <div v-if="success" class="success">
        <div class="success-icon">✓</div>
        <h2>Order placed successfully</h2>
        <p>Your order has been received and is being processed.</p>

        <div class="actions">
          <NuxtLink to="/shop">Continue shopping</NuxtLink>
          <NuxtLink to="/orders">View orders</NuxtLink>
        </div>
      </div>

      <!-- EMPTY -->
      <div v-else-if="!loading && cart.length === 0" class="empty">
        <h2>Your cart is empty</h2>
        <p>Looks like you haven’t added anything yet.</p>
        <NuxtLink to="/shop">Browse products</NuxtLink>
      </div>

      <!-- CART -->
      <div v-else class="cart-content">
        <div class="items" ref="items">
          <div
            v-for="(item, index) in cart"
            :key="`${item.id}-${item.size}-${index}`"
            class="cart-item"
          >
            <img :src="item.image_url" />

            <div class="details">
              <h3>{{ item.name }}</h3>
              <span>GH¢ {{ item.price }}</span>
              <span v-if="item.size" class="size-badge">{{ item.size }}</span>

              <div class="quantity">
                <button @click="decrease(item)">−</button>
                <span>{{ item.quantity }}</span>
                <button @click="validateAndIncreaseQuantity(item)">+</button>
              </div>
            </div>

            <button class="remove" @click="remove(item)">Remove</button>
          </div>
        </div>

        <aside class="summary">
          <h3>Delivery Address</h3>
          <input v-model="address.address_line" placeholder="Address" />
          <input v-model="address.city" placeholder="City" />
          <input v-model="address.region" placeholder="Region" />

          <div class="row">
            <span>Total</span>
            <strong>GH¢ {{ totalPrice }}</strong>
          </div>

          <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

          <button class="checkout" @click="placeOrder" :disabled="placingOrder">
            {{ placingOrder ? "Placing order…" : "Place order" }}
          </button>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.cart-page {
  width: 90%;
  max-width: 1100px;
  margin: 6rem auto;
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

.cart-header {
  text-align: center;
}

/* SUCCESS */
.success,
.empty {
  text-align: center;
  background: #fff;
  padding: 3rem 2rem;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.06);

  p {
    margin: 20px 0;
  }

  a {
    text-decoration: none;
  }
}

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

.success .actions {
  margin-top: 2rem;
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.success .actions a,
.empty a {
  padding: 0.8rem 1.5rem;
  background: #000;
  color: #fff;
  border-radius: 12px;
}

/* CART */
.cart-content {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 3rem;
}

.items {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.cart-item {
  background: #fff;
  padding: 1.2rem;
  border-radius: 16px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.06);
  display: grid;
  grid-template-columns: 100px 1fr auto;
  gap: 1.5rem;
  align-items: center;
}

.cart-item img {
  width: 100%;
  height: 100px;
  border-radius: 10px;
  object-fit: cover;
}

.quantity {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.6rem;
}

.quantity button {
  width: 32px;
  height: 32px;
  border-radius: 50%;
}

.size-badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  background: #f0f0f0;
  border-radius: 4px;
  font-size: 0.85rem;
  color: #666;
  margin-top: 0.4rem;
}

.remove {
  background: none;
  border: none;
  color: #888;
}

.summary {
  background: #fff;
  padding: 1.5rem;
  border-radius: 18px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.06);
}

.checkout {
  width: 100%;
  margin-top: 1rem;
  padding: 0.9rem;
  background: #000;
  color: #fff;
  border-radius: 12px;
}

.error {
  color: #c00;
  font-size: 0.85rem;
  margin-top: 0.5rem;
}

@media (max-width: 900px) {
  .cart-content {
    grid-template-columns: 1fr;
  }
}

.summary {
  input {
    width: 100%;
    padding: 0.8rem;
    margin-top: 0.8rem;
    border-radius: 8px;
    border: 1px solid #ccc;
  }
}

.blurred {
  filter: blur(8px);
  pointer-events: none;
  user-select: none;
}

.auth-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.auth-modal {
  background: #fff;
  padding: 3rem;
  border-radius: 20px;
  max-width: 420px;
  text-align: center;
  box-shadow: 0 40px 80px rgba(0, 0, 0, 0.25);
}

.auth-modal h2 {
  margin-bottom: 1rem;
}

.auth-modal p {
  margin-bottom: 2rem;
  color: #555;
}

.auth-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.auth-actions a {
  padding: 0.8rem 1.5rem;
  border-radius: 12px;
  text-decoration: none;
  font-weight: 600;
}

.primary {
  background: #000;
  color: #fff;
}

.secondary {
  background: #f3f3f3;
  color: #000;
}
</style>
