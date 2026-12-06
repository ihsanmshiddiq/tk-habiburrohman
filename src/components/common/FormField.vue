<script setup>
defineProps({
  label: { type: String, default: '' },
  htmlFor: { type: String, default: '' },
  required: { type: Boolean, default: false },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
})
</script>

<template>
  <div class="form-field" :class="{ 'form-field--error': error }">
    <label v-if="label" :for="htmlFor" class="form-field__label">
      {{ label }}
      <span v-if="required" class="form-field__required" aria-hidden="true">*</span>
    </label>
    <slot />
    <p v-if="error" class="form-field__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="form-field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}

.form-field__label {
  font-family: var(--font-heading);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ink);
}

.form-field__required {
  color: var(--danger);
}

.form-field__hint {
  margin: 0;
  font-size: 0.78rem;
  color: var(--muted);
  line-height: 1.5;
}

.form-field__error {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--danger);
}

.form-field--error :deep(input),
.form-field--error :deep(textarea),
.form-field--error :deep(select) {
  border-color: var(--danger);
}
</style>
