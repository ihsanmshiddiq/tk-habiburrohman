<script setup>
defineOptions({ inheritAttrs: false })

defineProps({
  modelValue: { type: String, default: '' },
  rows: { type: [Number, String], default: 4 },
  invalid: { type: Boolean, default: false },
})

defineEmits(['update:modelValue'])
</script>

<template>
  <textarea
    v-bind="$attrs"
    class="textarea"
    :class="{ 'textarea--invalid': invalid }"
    :value="modelValue"
    :rows="rows"
    :aria-invalid="invalid || undefined"
    @input="$emit('update:modelValue', $event.target.value)"
  ></textarea>
</template>

<style scoped>
.textarea {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--white);
  padding: 0.7rem 0.9rem;
  font-size: 0.925rem;
  color: var(--ink);
  resize: vertical;
  min-height: 84px;
  line-height: 1.6;
  transition:
    border-color 0.2s var(--ease),
    box-shadow 0.2s var(--ease);
}

.textarea:focus {
  outline: none;
  border-color: var(--green-600);
  box-shadow: 0 0 0 3px rgba(53, 123, 59, 0.16);
}

.textarea--invalid {
  border-color: var(--danger);
}
</style>
