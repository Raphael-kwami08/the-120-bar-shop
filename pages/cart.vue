<script>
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
    this.loadLocalCart();

    if (this.user) {
      await this.loadUserProfile();
      if (this.cart.length) {
        await this.syncCartToSupabase();
      }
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
    /* ================= AUTH ================= */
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
    },

    saveLocalCart() {
      localStorage.setItem("cart", JSON.stringify(this.cart));
    },

    async syncCartToSupabase() {
      if (!this.cart.length || !this.user) return;
      this.syncing = true;

      const { data: existingCart } = await this.$supabase
        .from("carts")
        .select("id")
        .eq("user_id", this.user.id)
        .eq("status", "active")
        .single();

      if (existingCart) {
        this.supabaseCartId = existingCart.id;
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
      }

      await this.$supabase.from("cart_items").insert(
        this.cart.map((item) => ({
          cart_id: this.supabaseCartId,
          product_id: item.id,
          quantity: item.quantity,
        })),
      );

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
      this.cart = this.cart.filter((p) => p.id !== item.id);
      this.saveLocalCart();
      this.syncCartToSupabase();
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

      if (!this.user || !this.supabaseCartId) {
        this.errorMsg = "Session error. Please refresh.";
        return;
      }

      this.placingOrder = true;

      /* 1️⃣ Fetch cart items WITH product info */
      const { data: cartItems } = await this.$supabase
        .from("cart_items")
        .select(
          `
          quantity,
          products:product_id (
            id,
            name,
            price
          )
        `,
        )
        .eq("cart_id", this.supabaseCartId);

      if (!cartItems || !cartItems.length) {
        this.errorMsg = "Cart is empty.";
        this.placingOrder = false;
        return;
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

      /* 3️⃣ Insert order items (THIS WAS MISSING) */
      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.products.id,
        product_name: item.products.name,
        unit_price: item.products.price,
        quantity: item.quantity,
      }));

      const { error: itemsError } = await this.$supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("ORDER ITEMS ERROR:", itemsError);
        this.errorMsg = "Failed to save order items.";
        this.placingOrder = false;
        return;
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
        <div v-for="item in cart" :key="item.id" class="cart-item">
          <img :src="item.image_url" />

          <div class="details">
            <h3>{{ item.name }}</h3>
            <span>GH¢ {{ item.price }}</span>

            <div class="quantity">
              <button @click="decrease(item)">−</button>
              <span>{{ item.quantity }}</span>
              <button @click="increase(item)">+</button>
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
</style>
