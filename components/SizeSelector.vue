<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  modelValue: {
    type: String,
    default: null,
  },
  sizes: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(["update:modelValue"]);

const selected = ref(props.modelValue);

watch(
  () => props.modelValue,
  (val) => {
    selected.value = val;
  },
);

function selectSize(size) {
  selected.value = size;
  emit("update:modelValue", size);
}
</script>

<template>
  <div class="size-selector">
    <label class="selector-label">Choose size</label>
    <div class="sizes-grid">
      <button
        v-for="size in sizes"
        :key="size"
        class="size-btn"
        :class="{ active: selected === size }"
        @click="selectSize(size)"
      >
        {{ size }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.size-selector {
  margin: 1.5rem 0;
}

.selector-label {
  display: block;
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 0.8rem;
}

.sizes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(50px, 1fr));
  gap: 0.6rem;
}

.size-btn {
  padding: 0.8rem 0.4rem;
  border: 2px solid #ddd;
  background: #fff;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
}

.size-btn:hover {
  border-color: #000;
}

.size-btn.active {
  background: #000;
  color: #fff;
  border-color: #000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
