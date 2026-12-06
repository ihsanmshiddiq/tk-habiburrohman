<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Konfirmasi' },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Hapus' },
  cancelLabel: { type: String, default: 'Batal' },
  danger: { type: Boolean, default: true },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['confirm', 'cancel'])
const confirmButton = ref(null)

function onKeydown(event) {
  if (event.key === 'Escape' && !props.loading) emit('cancel')
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', onKeydown)
      await nextTick()
      confirmButton.value?.$el?.focus?.() ?? confirmButton.value?.focus?.()
    } else {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKeydown)
    }
  },
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div v-if="open" class="dialog" role="presentation">
        <div class="dialog__backdrop" @click="!loading && $emit('cancel')"></div>
        <div class="dialog__panel" role="dialog" aria-modal="true" :aria-label="title">
          <div class="dialog__icon" :class="{ 'dialog__icon--danger': danger }" aria-hidden="true">
            <AppIcon :name="danger ? 'alert' : 'info'" :size="22" />
          </div>
          <h2 class="dialog__title">{{ title }}</h2>
          <p v-if="message" class="dialog__message">{{ message }}</p>
          <slot />
          <div class="dialog__actions">
            <AppButton ref="confirmButton" variant="secondary" :disabled="loading" @click="$emit('cancel')">
              {{ cancelLabel }}
            </AppButton>
            <AppButton
              :variant="danger ? 'danger' : 'primary'"
              :loading="loading"
              @click="$emit('confirm')"
            >
              {{ confirmLabel }}
            </AppButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dialog {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: grid;
  place-items: center;
  padding: 1.25rem;
}

.dialog__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(16, 44, 21, 0.45);
  backdrop-filter: blur(2px);
}

.dialog__panel {
  position: relative;
  width: min(100%, 420px);
  padding: 1.6rem;
  border-radius: var(--radius-lg);
  background: var(--white);
  box-shadow: var(--shadow-lg);
}

.dialog__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  margin-bottom: 0.9rem;
  border-radius: 50%;
  color: var(--green-700);
  background: var(--green-100);
}

.dialog__icon--danger {
  color: var(--danger);
  background: var(--danger-soft);
}

.dialog__title {
  margin: 0 0 0.4rem;
  font-size: 1.15rem;
}

.dialog__message {
  margin: 0 0 1.25rem;
  font-size: 0.9rem;
  color: var(--ink-soft);
  white-space: pre-line;
}

.dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 1.25rem;
}

.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.2s var(--ease);
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}

.dialog-enter-active .dialog__panel {
  transition: transform 0.25s var(--ease);
}

.dialog-enter-from .dialog__panel {
  transform: translateY(12px) scale(0.98);
}
</style>
