<script setup>
import { computed } from 'vue'

const props = defineProps({
  to: { type: [String, Object], default: null },
  href: { type: String, default: '' },
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md' },
  type: { type: String, default: 'button' },
  block: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  external: { type: Boolean, default: false },
})

const tag = computed(() => {
  if (props.to) return 'RouterLink'
  if (props.href) return 'a'
  return 'button'
})

const isDisabled = computed(() => props.disabled || props.loading)
</script>

<template>
  <component
    :is="tag"
    :to="to || undefined"
    :href="href || undefined"
    :type="tag === 'button' ? type : undefined"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    :disabled="tag === 'button' ? isDisabled : undefined"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block, 'btn--loading': loading }]"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true"></span>
    <slot />
  </component>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: 1px solid transparent;
  border-radius: var(--radius-full);
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 0.9rem;
  line-height: 1.2;
  padding: 0.75rem 1.4rem;
  text-align: center;
  transition:
    background-color 0.2s var(--ease),
    color 0.2s var(--ease),
    border-color 0.2s var(--ease),
    transform 0.2s var(--ease),
    box-shadow 0.2s var(--ease);
  text-decoration: none;
  white-space: nowrap;
}

.btn:hover {
  transform: translateY(-1px);
}

.btn:active {
  transform: translateY(0);
}

.btn[disabled],
.btn[aria-disabled='true'] {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn--primary {
  background: var(--green-700);
  color: var(--white);
  box-shadow: 0 8px 20px -12px rgba(27, 66, 32, 0.8);
}

.btn--primary:hover {
  background: var(--green-800);
  color: var(--white);
}

.btn--accent {
  background: var(--gold-500);
  color: var(--green-950);
}

.btn--accent:hover {
  background: var(--gold-600);
  color: var(--green-950);
}

.btn--secondary {
  background: var(--white);
  border-color: var(--line);
  color: var(--green-900);
}

.btn--secondary:hover {
  border-color: var(--green-500);
  background: var(--green-50);
  color: var(--green-800);
}

.btn--ghost {
  background: transparent;
  color: var(--green-700);
  border-color: transparent;
}

.btn--ghost:hover {
  background: rgba(39, 101, 44, 0.08);
  color: var(--green-800);
}

.btn--white {
  background: var(--white);
  color: var(--green-800);
}

.btn--white:hover {
  background: var(--cream);
  color: var(--green-900);
}

.btn--danger {
  background: var(--danger);
  color: var(--white);
}

.btn--danger:hover {
  background: #982f2f;
  color: var(--white);
}

.btn--sm {
  font-size: 0.8rem;
  padding: 0.55rem 0.95rem;
}

.btn--lg {
  font-size: 1rem;
  padding: 0.95rem 1.75rem;
}

.btn--block {
  width: 100%;
}

.btn__spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
