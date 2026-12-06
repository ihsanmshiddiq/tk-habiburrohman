<script setup>
import { ref } from 'vue'
import SmartImage from './SmartImage.vue'
import AppIcon from './AppIcon.vue'
import { uploadSchoolImage, validateImage } from '@/services/storage'
import { addMediaRecord } from '@/services/media'

const props = defineProps({
  modelValue: { type: String, default: '' },
  folder: { type: String, default: 'media' },
  alt: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const uploading = ref(false)
const progress = ref(0)
const error = ref('')

function pickFile() {
  fileInput.value?.click()
}

async function onFileChange(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  const invalid = validateImage(file)
  if (invalid) {
    error.value = invalid
    return
  }
  error.value = ''
  uploading.value = true
  progress.value = 0
  try {
    const result = await uploadSchoolImage(file, props.folder, (value) => {
      progress.value = value
    })
    emit('update:modelValue', result.url)
    addMediaRecord({ ...result, name: file.name, alt: props.alt }).catch(() => {})
  } catch (err) {
    error.value = err.message || 'Upload gambar gagal. Coba lagi.'
  } finally {
    uploading.value = false
  }
}

function removeImage() {
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="uploader">
    <SmartImage :src="modelValue" :alt="alt" ratio="16 / 10" rounded="var(--radius-sm)" />

    <div class="uploader__actions">
      <button type="button" class="uploader__button" :disabled="uploading" @click="pickFile">
        <AppIcon name="upload" :size="16" />
        {{ modelValue ? 'Ganti gambar' : 'Unggah gambar' }}
      </button>
      <button
        v-if="modelValue && !uploading"
        type="button"
        class="uploader__remove"
        @click="removeImage"
      >
        <AppIcon name="trash" :size="15" /> Hapus
      </button>
      <input
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        class="sr-only"
        @change="onFileChange"
      />
    </div>

    <div v-if="uploading" class="uploader__progress" role="status">
      <span class="uploader__bar" :style="{ width: `${progress}%` }"></span>
      <span class="uploader__percent">Mengunggah… {{ progress }}%</span>
    </div>
    <p v-if="error" class="uploader__error" role="alert">{{ error }}</p>
    <p class="uploader__hint">JPEG, PNG, atau WebP. Maksimal 5 MB.</p>
  </div>
</template>

<style scoped>
.uploader {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.uploader__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.uploader__button,
.uploader__remove {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border-radius: var(--radius-full);
  font-family: var(--font-heading);
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.45rem 0.85rem;
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--green-800);
}

.uploader__button:hover {
  border-color: var(--green-500);
  background: var(--green-50);
}

.uploader__button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.uploader__remove {
  color: var(--danger);
  border-color: #ecd2d2;
}

.uploader__remove:hover {
  background: var(--danger-soft);
}

.uploader__progress {
  position: relative;
  height: 24px;
  border-radius: var(--radius-full);
  background: var(--cream-200);
  overflow: hidden;
}

.uploader__bar {
  position: absolute;
  inset: 0 auto 0 0;
  background: var(--green-200);
  transition: width 0.2s var(--ease);
}

.uploader__percent {
  position: relative;
  display: block;
  text-align: center;
  font-size: 0.72rem;
  line-height: 24px;
  font-weight: 600;
  color: var(--green-800);
}

.uploader__error {
  margin: 0;
  font-size: 0.78rem;
  color: var(--danger);
}

.uploader__hint {
  margin: 0;
  font-size: 0.72rem;
  color: var(--muted);
}
</style>
