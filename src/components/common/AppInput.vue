<script setup>
import AppIcon from './AppIcon.vue'

defineOptions({ inheritAttrs: false })

defineProps({
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  icon: { type: String, default: '' },
  invalid: { type: Boolean, default: false },
})

defineEmits(['update:modelValue'])
</script>

<template>
  <div class="input-wrap" :class="{ 'input-wrap--icon': icon, 'input-wrap--invalid': invalid }">
    <AppIcon v-if="icon" :name="icon" :size="18" class="input-wrap__icon" />
    <input
      v-bind="$attrs"
      class="input-wrap__input"
      :value="modelValue"
      :type="type"
      :aria-invalid="invalid || undefined"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>

<style scoped>
.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrap__icon {
  position: absolute;
  left: 0.95rem;
  color: var(--muted);
  pointer-events: none;
}

.input-wrap__input {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--white);
  padding: 0.7rem 0.9rem;
  font-size: 0.925rem;
  color: var(--ink);
  transition:
    border-color 0.2s var(--ease),
    box-shadow 0.2s var(--ease);
}

.input-wrap__input::placeholder {
  color: #9aa79d;
}

.input-wrap--icon .input-wrap__input {
  padding-left: 2.6rem;
}

.input-wrap__input:focus {
  outline: none;
  border-color: var(--green-600);
  box-shadow: 0 0 0 3px rgba(53, 123, 59, 0.16);
}

.input-wrap--invalid .input-wrap__input {
  border-color: var(--danger);
}
</style>
