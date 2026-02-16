<script setup>
import SizeManager from "~/components/SizeManager.vue";
import {
  createProductStock,
  syncProductStock,
  fetchProductStock,
  updateStock,
} from "~/utils/stock";

definePageMeta({ layout: "admin" });

const { $supabase, $gsap } = useNuxtApp();

/* Categories with size requirements */
const categories = [
  { label: "T-Shirts", value: "T-Shirt", requiresSizes: true },
  { label: "Shorts", value: "Shorts", requiresSizes: true },
  { label: "Tank Tops & Socks", value: "Tank Top", requiresSizes: true },
  { label: "Jeans", value: "Jeans", requiresSizes: false },
  { label: "Hoodies", value: "Hoodie", requiresSizes: false },
  {
    label: "Jewelries & Accessories",
    value: "Accessories & Accessories",
    requiresSizes: false,
  },
  { label: "Dress", value: "Dress", requiresSizes: false },
  { label: "Joggers", value: "Joggers", requiresSizes: false },
  { label: "Thrifted", value: "Thrifted", requiresSizes: false },
  { label: "Longs Sleeve", value: "Longs Sleeve", requiresSizes: true },
  { label: "Hats & Caps", value: "Hats & Caps", requiresSizes: false },
  { label: "Jerseys", value: "Jersey", requiresSizes: false },
  { label: "Bags", value: "Bag", requiresSizes: false },
  { label: "Footwear & Steppers", value: "Footwear", requiresSizes: false },
  {
    label: "Perfumes & Colognes",
    value: "Perfume & Cologne",
    requiresSizes: false,
  },
];

const products = ref([]);
const loading = ref(true);
const showModal = ref(false);
const uploading = ref(false);
const isEditing = ref(false);
const editingProductId = ref(null);

const form = ref(resetForm());
const dragOverlay = ref(false);

const gridEl = ref(null);
const fileInput = ref(null);

// Stock state
const stockInputs = ref({});

onMounted(loadProducts);

/* ---------------- LOAD ---------------- */
async function loadProducts() {
  const { data } = await $supabase
    .from("products")
    .select("*, product_images(id,image_url,position)")
    .order("created_at", { ascending: false });

  products.value =
    data?.map((p) => ({
      ...p,
      product_images: [...(p.product_images || [])].sort(
        (a, b) => a.position - b.position,
      ),
      cover: p.product_images?.[0]?.image_url || null,
    })) || [];

  loading.value = false;

  nextTick(() => {
    if (gridEl.value?.children?.length) {
      $gsap.from(gridEl.value.children, {
        y: 20,
        opacity: 0,
        stagger: 0.05,
        duration: 0.5,
        ease: "power3.out",
      });
    }
  });
}

/* ---------------- FILES ---------------- */
function addFiles(files) {
  files.forEach((file) => {
    if (!file.type.startsWith("image/")) return;

    const exists = form.value.images.some(
      (img) => img.file?.name === file.name && img.file?.size === file.size,
    );
    if (exists) return;

    form.value.images.push({
      file,
      url: URL.createObjectURL(file),
    });
  });
}

function onFileChange(e) {
  addFiles([...e.target.files]);
}

function onDrop(e) {
  e.preventDefault();
  dragOverlay.value = false;
  addFiles([...e.dataTransfer.files]);
}

function removeImage(i) {
  URL.revokeObjectURL(form.value.images[i].url);
  form.value.images.splice(i, 1);
}

/* ---------------- CRUD ---------------- */
async function saveProduct() {
  if (!form.value.name || !form.value.category || !form.value.images.length)
    return;

  uploading.value = true;

  isEditing.value ? await updateProduct() : await createProduct();

  uploading.value = false;
  closeModal();
}

async function createProduct() {
  const { data: product } = await $supabase
    .from("products")
    .insert({
      name: form.value.name,
      description: form.value.description,
      price: form.value.price,
      category: form.value.category,
      is_active: form.value.is_active,
      sizes:
        form.value.sizes && form.value.sizes.length > 0
          ? form.value.sizes
          : null,
    })
    .select()
    .single();

  // Create stock records
  if (product.id) {
    await createProductStock(
      $supabase,
      product.id,
      form.value.sizes && form.value.sizes.length > 0 ? form.value.sizes : null,
    );

    // Set initial stock quantities if provided
    if (form.value.sizes && form.value.sizes.length > 0) {
      for (const size of form.value.sizes) {
        const qty = stockInputs.value[size] || 0;
        if (qty > 0) {
          await updateStock($supabase, product.id, size, qty);
        }
      }
    } else {
      const qty = stockInputs.value["default"] || 0;
      if (qty > 0) {
        await updateStock($supabase, product.id, null, qty);
      }
    }
  }

  await uploadImages(product.id);
}

async function updateProduct() {
  const id = editingProductId.value;

  await $supabase
    .from("products")
    .update({
      name: form.value.name,
      description: form.value.description,
      price: form.value.price,
      category: form.value.category,
      is_active: form.value.is_active,
      sizes:
        form.value.sizes && form.value.sizes.length > 0
          ? form.value.sizes
          : null,
    })
    .eq("id", id);

  // Sync stock records (add new sizes, remove deleted sizes)
  await syncProductStock(
    $supabase,
    id,
    form.value.sizes && form.value.sizes.length > 0 ? form.value.sizes : null,
  );

  // Update stock quantities for all sizes
  if (form.value.sizes && form.value.sizes.length > 0) {
    for (const size of form.value.sizes) {
      const qty = stockInputs.value[size];
      if (qty !== undefined && qty >= 0) {
        await updateStock($supabase, id, size, qty);
      }
    }
  } else {
    const qty = stockInputs.value["default"];
    if (qty !== undefined && qty >= 0) {
      await updateStock($supabase, id, null, qty);
    }
  }

  await uploadImages(id);
}

async function uploadImages(productId) {
  const rows = [];

  for (let i = 0; i < form.value.images.length; i++) {
    const img = form.value.images[i];
    if (!img.file) continue;

    const ext = img.file.name.split(".").pop();
    const path = `products/${crypto.randomUUID()}.${ext}`;

    await $supabase.storage.from("products").upload(path, img.file);
    const { data } = $supabase.storage.from("products").getPublicUrl(path);

    rows.push({
      product_id: productId,
      image_url: data.publicUrl,
      position: i,
    });
  }

  if (rows.length) {
    await $supabase.from("product_images").insert(rows);
    await $supabase
      .from("products")
      .update({ image_url: rows[0].image_url })
      .eq("id", productId);
  }
}

async function editProduct(product) {
  isEditing.value = true;
  editingProductId.value = product.id;

  form.value = {
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    is_active: product.is_active,
    sizes: product.sizes || [],
    images: product.product_images.map((i) => ({
      url: i.image_url,
      image_url: i.image_url,
    })),
  };

  // Load existing stock for this product
  stockInputs.value = {};
  const existingStock = await fetchProductStock($supabase, product.id);

  if (Array.isArray(existingStock)) {
    existingStock.forEach((stock) => {
      stockInputs.value[stock.size] = stock.stock_quantity;
    });
  } else if (existingStock) {
    stockInputs.value[existingStock.size] = existingStock.stock_quantity;
  }

  showModal.value = true;
}

async function toggleActive(p) {
  p.is_active = !p.is_active;
  await $supabase
    .from("products")
    .update({ is_active: p.is_active })
    .eq("id", p.id);
}

async function deleteProduct(p) {
  if (!confirm("Delete product?")) return;
  await $supabase.from("products").delete().eq("id", p.id);
  products.value = products.value.filter((x) => x.id !== p.id);
}

/* ---------------- HELPERS ---------------- */
function closeModal() {
  form.value.images.forEach((i) => i.url && URL.revokeObjectURL(i.url));
  form.value = resetForm();
  stockInputs.value = {};
  showModal.value = false;
  isEditing.value = false;
  editingProductId.value = null;
  loadProducts();
}

function resetForm() {
  return {
    name: "",
    description: "",
    price: 120,
    category: "",
    sizes: [],
    images: [],
    is_active: true,
  };
}
</script>

<template>
  <div class="products-page">
    <header class="header">
      <div>
        <h1>Products</h1>
        <p>Manage store inventory</p>
      </div>
      <button class="btn primary" @click="showModal = true">
        + Add Product
      </button>
    </header>

    <div v-if="loading" class="grid">
      <div v-for="n in 6" :key="n" class="card skeleton" />
    </div>

    <div v-else class="grid" ref="gridEl">
      <div v-for="p in products" :key="p.id" class="card">
        <img :src="p.cover" />
        <span class="badge" :class="p.is_active ? 'active' : 'inactive'">
          {{ p.is_active ? "Active" : "Inactive" }}
        </span>

        <div class="card-body">
          <h3>{{ p.name }}</h3>
          <p>{{ p.category }}</p>
          <strong>GH¢ {{ p.price }}</strong>
        </div>

        <div class="actions">
          <button class="btn ghost" @click="editProduct(p)">Edit</button>
          <button class="btn ghost" @click="toggleActive(p)">
            {{ p.is_active ? "Disable" : "Enable" }}
          </button>
          <button class="btn danger" @click="deleteProduct(p)">Delete</button>
        </div>
      </div>
    </div>

    <!-- MODAL -->
    <div v-if="showModal" class="overlay">
      <div class="modal">
        <h2>{{ isEditing ? "Edit Product" : "Add Product" }}</h2>

        <input v-model="form.name" placeholder="Product name" />
        <textarea v-model="form.description" placeholder="Description" />
        <input type="number" v-model="form.price" />

        <select v-model="form.category">
          <option disabled value="">Select category</option>
          <option v-for="c in categories" :key="c.value" :value="c.value">
            {{ c.label }}
          </option>
        </select>

        <!-- SIZE MANAGER -->
        <SizeManager v-model="form.sizes" />

        <!-- STOCK INPUTS -->
        <div v-if="form.sizes && form.sizes.length > 0" class="stock-section">
          <h4>Stock by Size</h4>
          <div v-for="size in form.sizes" :key="size" class="stock-input-row">
            <label>{{ size }}</label>
            <input
              v-model.number="stockInputs[size]"
              type="number"
              min="0"
              placeholder="0"
            />
          </div>
        </div>

        <div v-else class="stock-section">
          <h4>Stock Quantity</h4>
          <input
            v-model.number="stockInputs['default']"
            type="number"
            min="0"
            placeholder="0"
          />
        </div>

        <input
          ref="fileInput"
          type="file"
          multiple
          hidden
          @change="onFileChange"
        />

        <div
          class="dropzone"
          :class="{ active: dragOverlay }"
          @click="fileInput.click()"
          @dragover.prevent="dragOverlay = true"
          @dragleave.prevent="dragOverlay = false"
          @drop="onDrop"
        >
          Drop images here or click
        </div>

        <div class="thumbs">
          <div v-for="(img, i) in form.images" :key="i">
            <img :src="img.url" />
            <button @click="removeImage(i)">×</button>
          </div>
        </div>

        <label>
          <input type="checkbox" v-model="form.is_active" /> Active
        </label>

        <div class="modal-actions">
          <button
            class="btn primary"
            @click="saveProduct"
            :disabled="uploading"
          >
            {{ uploading ? "Saving…" : "Save" }}
          </button>
          <button class="btn ghost" @click="closeModal">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* ---------- BUTTON SYSTEM ---------- */
.products-page {
  height: 100vh;
  overflow: hidden;
  overflow-y: auto;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}
.btn {
  padding: 0.7rem 1.2rem;
  border-radius: 10px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: 0.25s;
}

.btn.primary {
  background: #000;
  color: #fff;
}

.btn.primary:hover {
  background: #111;
}

.btn.ghost {
  background: #f4f4f4;
}

.btn.ghost:hover {
  background: #e9e9e9;
}

.btn.danger {
  background: #ffe5e5;
  color: #b00000;
}

.btn.danger:hover {
  background: #ffcccc;
}

/* ---------- CARDS ---------- */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 2rem;
}

.card {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.06);

  .badge {
    position: absolute;
    top: 12px;
    left: 12px;
    padding: 0.3rem 0.6rem;
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 600;
    color: #fff;

    &.active {
      background: #28a745;
    }

    &.inactive {
      background: #dc3545;
    }
  }
}

.card img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.card-body {
  padding: 1rem;
}

.actions {
  display: flex;
  gap: 0.5rem;
  padding: 1rem;
}

/* ---------- MODAL ---------- */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  top: 0;
}

.modal {
  background: #fff;
  padding: 2rem;
  border-radius: 20px;
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
  height: 80%;

  input {
    padding: 0.7rem 1rem;
    border-radius: 8px;
    border: 1px solid #ccc;
  }

  textarea {
    padding: 0.7rem 1rem;
    border-radius: 8px;
    border: 1px solid #ccc;
    resize: vertical;
  }

  select {
    padding: 0.7rem 1rem;
    border-radius: 8px;
    border: 1px solid #ccc;
    background: #fff;
  }
}

.dropzone {
  border: 2px dashed #ccc;
  padding: 2rem;
  text-align: center;
  border-radius: 12px;
  cursor: pointer;
}

.dropzone.active {
  border-color: #000;
}

/* ---------- THUMBS ---------- */
.thumbs {
  display: grid;
  grid-template-columns: repeat(auto-fill, 60px);
  gap: 0.5rem;
}

.thumbs img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
}

/* ---------- STOCK SECTION ---------- */
.stock-section {
  padding: 1rem;
  background: #f9f9f9;
  border-radius: 12px;
  border: 1px solid #efefef;

  h4 {
    margin: 0 0 0.8rem 0;
    font-size: 0.9rem;
    font-weight: 600;
    color: #333;
  }
}

.stock-input-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
  align-items: center;
  margin-bottom: 0.6rem;

  label {
    font-size: 0.9rem;
    font-weight: 500;
    color: #555;
  }

  input {
    width: 100%;
  }

  &:last-child {
    margin-bottom: 0;
  }
}
</style>
