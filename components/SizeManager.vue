<script setup>
import { ref, computed, watch } from "vue";

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  isViewMode: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:modelValue"]);

const sizes = ref([...props.modelValue]);
const newSize = ref("");
const draggedIndex = ref(null);

watch(
  () => props.modelValue,
  (val) => {
    sizes.value = [...val];
  },
);

const presetSizes = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL"];

const suggestionsList = computed(() => {
  return presetSizes.filter((s) => !sizes.value.includes(s));
});

function addSize() {
  const trimmed = newSize.value.toUpperCase().trim();
  if (!trimmed) return;
  if (sizes.value.includes(trimmed)) return;

  sizes.value.push(trimmed);
  newSize.value = "";
  emit("update:modelValue", sizes.value);
}

function removeSize(index) {
  sizes.value.splice(index, 1);
  emit("update:modelValue", sizes.value);
}

function addPresetSize(size) {
  if (sizes.value.includes(size)) return;
  sizes.value.push(size);
  emit("update:modelValue", sizes.value);
}

function dragStart(index) {
  draggedIndex.value = index;
}

function dragOver(e) {
  e.preventDefault();
}

function drop(targetIndex) {
  if (draggedIndex.value === null) return;
  const [moved] = sizes.value.splice(draggedIndex.value, 1);
  sizes.value.splice(targetIndex, 0, moved);
  draggedIndex.value = null;
  emit("update:modelValue", sizes.value);
}

function handleKeyPress(e) {
  if (e.key === "Enter") {
    addSize();
  }
}
</script>

<template>
  <div class="size-manager">
    <div class="size-header">
      <label>Sizes</label>
      <span class="optional">{{ isViewMode ? "" : "optional" }}</span>
    </div>

    <!-- DISPLAY MODE -->
    <div v-if="isViewMode" class="sizes-display">
      <span v-if="sizes.length === 0" class="no-sizes">No sizes</span>
      <span v-for="(s, i) in sizes" :key="i" class="size-chip">
        {{ s }}
      </span>
    </div>

    <!-- EDIT MODE -->
    <div v-else>
      <!-- INPUT -->
      <div class="input-container">
        <input
          v-model="newSize"
          type="text"
          placeholder="e.g., S, M, L, XL"
          @keypress="handleKeyPress"
        />
        <button class="add-btn" @click="addSize" :disabled="!newSize.trim()">
          Add
        </button>
      </div>

      <!-- CURRENT SIZES -->
      <div class="sizes-list" v-if="sizes.length > 0">
        <div
          v-for="(s, i) in sizes"
          :key="i"
          class="size-chip editable"
          draggable="true"
          @dragstart="dragStart(i)"
          @dragover="dragOver"
          @drop="drop(i)"
        >
          <span class="drag-handle">⋮</span>
          {{ s }}
          <button class="remove-btn" @click="removeSize(i)">×</button>
        </div>
      </div>

      <!-- SUGGESTIONS -->
      <div class="suggestions" v-if="suggestionsList.length > 0">
        <p class="suggestion-label">Quick add:</p>
        <div class="suggestion-chips">
          <button
            v-for="s in suggestionsList"
            :key="s"
            class="suggestion-chip"
            @click="addPresetSize(s)"
          >
            {{ s }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.size-manager {
  margin-top: 1rem;
}

.size-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
}

.size-header label {
  font-weight: 600;
  font-size: 0.95rem;
}

.optional {
  font-size: 0.8rem;
  color: #999;
}

.input-container {
  display: flex;
  gap: 0.6rem;
  margin-bottom: 1rem;
}

.input-container input {
  flex: 1;
  padding: 0.6rem 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.95rem;
  font-family: inherit;
}

.input-container input:focus {
  outline: none;
  border-color: #000;
}

.add-btn {
  padding: 0.6rem 1.2rem;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.add-btn:hover:not(:disabled) {
  background: #222;
}

.add-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* SIZES LIST */
.sizes-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-bottom: 1rem;
}

.size-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.8rem;
  background: #f0f0f0;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
}

.size-chip.editable {
  background: #e8e8e8;
  cursor: move;
  user-select: none;
  transition: all 0.2s;
}

.size-chip.editable:hover {
  background: #ddd;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.drag-handle {
  opacity: 0.5;
  cursor: grab;
  font-size: 0.8rem;
}

.drag-handle:active {
  cursor: grabbing;
}

.remove-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #666;
  cursor: pointer;
  padding: 0;
  margin-left: 0.2rem;
  transition: 0.2s;
}

.remove-btn:hover {
  color: #000;
}

/* SUGGESTIONS */
.suggestions {
  padding: 0.8rem;
  background: #fafafa;
  border-radius: 8px;
}

.suggestion-label {
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.6rem;
  font-weight: 600;
}

.suggestion-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.suggestion-chip {
  padding: 0.4rem 0.8rem;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 16px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.suggestion-chip:hover {
  border-color: #000;
  background: #f5f5f5;
}

/* DISPLAY MODE */
.sizes-display {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.no-sizes {
  color: #999;
  font-size: 0.9rem;
}

.sizes-display .size-chip {
  background: #f0f0f0;
}
</style>
