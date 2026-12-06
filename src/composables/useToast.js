import { ref } from 'vue'

const toasts = ref([])
let seed = 0

export function notify(message, type = 'success', timeout = 4500) {
  const id = ++seed
  toasts.value = [...toasts.value, { id, message, type }]
  if (timeout > 0) {
    window.setTimeout(() => dismiss(id), timeout)
  }
  return id
}

export function dismiss(id) {
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

export function useToast() {
  return { toasts, notify, dismiss }
}
