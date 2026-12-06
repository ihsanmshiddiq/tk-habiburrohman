<script setup>
import FormField from '@/components/common/FormField.vue'
import AppInput from '@/components/common/AppInput.vue'
import AppTextarea from '@/components/common/AppTextarea.vue'
import AppSelect from '@/components/common/AppSelect.vue'
import ImageUploader from '@/components/common/ImageUploader.vue'
import MultiImageUploader from '@/components/common/MultiImageUploader.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { slugify } from '@/utils/format'

const props = defineProps({
  fields: { type: Array, required: true },
  modelValue: { type: Object, required: true },
  errors: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue'])

function update(key, value) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function inputType(field) {
  const map = {
    date: 'date',
    number: 'number',
    email: 'email',
    url: 'url',
    tel: 'tel',
  }
  return map[field.type] || 'text'
}

function generateSlug(field) {
  const source = props.modelValue[field.from]
  if (!source) return
  update(field.key, slugify(source))
}
</script>

<template>
  <div class="content-fields">
    <FormField
      v-for="field in fields"
      :key="field.key"
      :label="field.label"
      :html-for="`field-${field.key}`"
      :required="field.required"
      :hint="field.hint"
      :error="errors[field.key]"
    >
      <div v-if="field.type === 'slug'" class="slug">
        <AppInput
          :id="`field-${field.key}`"
          :model-value="modelValue[field.key]"
          :invalid="Boolean(errors[field.key])"
          :placeholder="field.placeholder || 'slug-halaman'"
          @update:model-value="update(field.key, $event)"
        />
        <button type="button" class="slug__button" @click="generateSlug(field)">
          <AppIcon name="sparkles" :size="14" />
          Dari judul
        </button>
      </div>

      <AppTextarea
        v-else-if="field.type === 'textarea' || field.type === 'lines'"
        :id="`field-${field.key}`"
        :model-value="modelValue[field.key]"
        :rows="field.rows || 4"
        :invalid="Boolean(errors[field.key])"
        :placeholder="field.placeholder || ''"
        @update:model-value="update(field.key, $event)"
      />

      <AppSelect
        v-else-if="field.type === 'select'"
        :id="`field-${field.key}`"
        :model-value="modelValue[field.key]"
        :options="field.options || []"
        :invalid="Boolean(errors[field.key])"
        @update:model-value="update(field.key, $event)"
      />

      <ImageUploader
        v-else-if="field.type === 'image'"
        :model-value="modelValue[field.key]"
        :folder="field.folder || 'media'"
        :alt="modelValue.imageAlt || modelValue.thumbnailAlt || ''"
        @update:model-value="update(field.key, $event)"
      />

      <MultiImageUploader
        v-else-if="field.type === 'images'"
        :model-value="modelValue[field.key] || []"
        :folder="field.folder || 'media'"
        @update:model-value="update(field.key, $event)"
      />

      <AppInput
        v-else
        :id="`field-${field.key}`"
        :type="inputType(field)"
        :model-value="modelValue[field.key]"
        :invalid="Boolean(errors[field.key])"
        :placeholder="field.placeholder || ''"
        @update:model-value="update(field.key, $event)"
      />
    </FormField>
  </div>
</template>

<style scoped>
.content-fields {
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
}

.slug {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.slug :deep(.input-wrap) {
  flex: 1;
}

.slug__button {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
  padding: 0.55rem 0.7rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--green-800);
  font-size: 0.72rem;
  font-weight: 600;
}

.slug__button:hover {
  border-color: var(--green-500);
  background: var(--green-50);
}
</style>
