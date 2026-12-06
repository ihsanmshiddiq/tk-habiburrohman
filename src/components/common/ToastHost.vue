<script setup>
import AppIcon from './AppIcon.vue'
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()

const icons = {
  success: 'check',
  error: 'alert',
  info: 'info',
}
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="`toast--${toast.type}`"
        role="status"
      >
        <span class="toast__icon" aria-hidden="true">
          <AppIcon :name="icons[toast.type] || 'info'" :size="17" />
        </span>
        <p class="toast__message">{{ toast.message }}</p>
        <button class="toast__close" type="button" aria-label="Tutup notifikasi" @click="dismiss(toast.id)">
          <AppIcon name="close" :size="15" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 1.1rem;
  bottom: 1.1rem;
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  width: min(calc(100vw - 2rem), 370px);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.8rem 0.9rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: var(--white);
  box-shadow: var(--shadow-md);
  pointer-events: auto;
}

.toast__icon {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--green-100);
  color: var(--green-700);
}

.toast--error .toast__icon {
  background: var(--danger-soft);
  color: var(--danger);
}

.toast--info .toast__icon {
  background: var(--gold-100);
  color: var(--gold-600);
}

.toast__message {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--ink);
  flex: 1;
  overflow-wrap: anywhere;
}

.toast__close {
  border: 0;
  background: transparent;
  color: var(--muted);
  padding: 0.15rem;
  margin-top: -0.1rem;
  border-radius: 6px;
  display: grid;
  place-items: center;
}

.toast__close:hover {
  background: var(--cream-200);
  color: var(--ink);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s var(--ease),
    transform 0.25s var(--ease);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
