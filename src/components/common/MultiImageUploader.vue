<script setup>
import { ref } from 'vue'
import SmartImage from './SmartImage.vue'
import AppIcon from './AppIcon.vue'
import { uploadSchoolImage, validateImage } from '@/services/storage'
import { addMediaRecord } from '@/services/media'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  folder: { type: String, default: 'media' },
})

const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const uploading = ref(false)
const progressText = ref('')
const error = ref('')

function pickFiles() {
  fileInput.value?.click()
}

async function onFilesChange(event) {
  const files = Array.from(event.target.files || [])
  event.target.value = ''
  if (!files.length) return

  for (const file of files) {
    const invalid = validateImage(file)
    if (invalid) {
      error.value = `${file.name}: ${invalid}`
      continue
    }
  }

  uploading.value = true
  error.value = ''
  const uploaded = []
  let index = 0
  for (const file of files) {
    index += 1
    if (validateImage(file)) continue
    progressText.value = `Mengunggah ${index} dari ${files.length}…`
    try {
      const result = await uploadSchoolImage(file, props.folder)
      uploaded.push(result.url)
      addMediaRecord({ ...result, name: file.name }).catch(() => {})
    } catch (err) {
      error.value = err.message || `Gagal mengunggah ${file.name}.`
    }
  }
  if (uploaded.length) emit('update:modelValue', [...props.modelValue, ...uploaded])
  uploading.value = false
  progressText.value = ''
}

function removeAt(index) {
  emit(
    'update:modelValue',
    props.modelValue.filter((_, itemIndex) => itemIndex !== index),
  )
}

function move(index, direction) {
  const list = [...props.modelValue]
  const target = index + direction
  if (target < 0 || target >= list.length) return
  ;[list[index], list[target]] = [list[target], list[index]]
  emit('update:modelValue', list)
}
</script>

<template>
  <div class="multi">
    <div v-if="modelValue.length" class="multi__grid">
      <div v-for="(url, index) in modelValue" :key="url" class="multi__item">
        <SmartImage :src="url" ratio="4 / 3" rounded="var(--radius-sm)" hide-label />
        <div class="multi__item-actions">
          <button type="button" aria-label="Geser ke kiri" :disabled="index === 0" @click="move(index, -1)">
            <AppIcon name="chevron-left" :size="14" />
          </button>
          <button
            type="button"
            aria-label="Geser ke kanan"
            :disabled="index === modelValue.length - 1"
            @click="move(index, 1)"
          >
            <AppIcon name="chevron-right" :size="14" />
          </button>
          <button type="button" class="is-danger" aria-label="Hapus foto" @click="removeAt(index)">
            <AppIcon name="trash" :size="14" />
          </button>
        </div>
      </div>
    </div>
    <p v-else class="multi__empty">Belum ada foto pendukung.</p>

    <div class="multi__actions">
      <button type="button" class="multi__button" :disabled="uploading" @click="pickFiles">
        <AppIcon name="plus" :size="16" />
        Tambah foto
      </button>
      <span v-if="uploading" class="multi__progress">{{ progressText }}</span>
      <input
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        class="sr-only"
        @change="onFilesChange"
      />
    </div>
    <p v-if="error" class="multi__error" role="alert">{{ error }}</p>
    <p class="multi__hint">JPEG, PNG, atau WebP. Maksimal 5 MB per foto.</p>
  </div>
</template>

<style scoped>
.multi {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.multi__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.6rem;
}

.multi__item {
  position: relative;
}

.multi__item-actions {
  position: absolute;
  inset: auto 0.3rem 0.3rem auto;
  display: flex;
  gap: 0.2rem;
}

.multi__item-actions button {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.92);
  color: var(--green-800);
  box-shadow: var(--shadow-sm);
}

.multi__item-actions button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.multi__item-actions .is-danger {
  color: var(--danger);
}

.multi__empty {
  margin: 0;
  font-size: 0.8rem;
  color: var(--muted);
}

.multi__actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.multi__button {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border-radius: var(--radius-full);
  font-family: var(--font-heading);
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--green-800);
}

.multi__button:hover {
  border-color: var(--green-500);
  background: var(--green-50);
}

.multi__button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.multi__progress {
  font-size: 0.78rem;
  color: var(--muted);
}

.multi__error {
  margin: 0;
  color: var(--danger);
  font-size: 0.78rem;
}

.multi__hint {
  margin: 0;
  font-size: 0.72rem;
  color: var(--muted);
}
</style>
