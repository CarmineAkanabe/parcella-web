<script setup lang="ts">
import type { PackageSize } from '@/features/delivery'

interface Props {
  packageSize: PackageSize
  packageDescription: string
  descriptionError?: string
}

defineProps<Props>()

const emit = defineEmits<{
  'update:packageSize': [size: PackageSize]
  'update:packageDescription': [desc: string]
  back: []
  next: []
}>()

const packageSizes: { value: PackageSize; label: string; desc: string; icon: string }[] = [
  {
    value: 'SMALL',
    label: 'Small Parcel',
    desc: 'Documents, envelopes, phones (< 5 kg)',
    icon: 'mdi-email-fast-outline',
  },
  {
    value: 'MEDIUM',
    label: 'Medium Box',
    desc: 'Shoes, electronics, groceries (< 15 kg)',
    icon: 'mdi-package-variant-closed',
  },
  {
    value: 'LARGE',
    label: 'Large Cargo',
    desc: 'Appliances, crates, bulk goods (< 50 kg)',
    icon: 'mdi-cube-send',
  },
]
</script>

<template>
  <div class="d-flex flex-column ga-5">
    <div>
      <label class="field-label">Select Parcel Size Category</label>
      <v-row dense>
        <v-col v-for="item in packageSizes" :key="item.value" cols="12" md="4">
          <div
            role="button"
            tabindex="0"
            class="size-card pa-4 rounded-lg h-100 d-flex flex-column justify-space-between ga-2"
            :class="{ 'size-card--selected': packageSize === item.value }"
            @click="emit('update:packageSize', item.value)"
          >
            <div class="d-flex align-center justify-space-between">
              <v-icon
                :icon="item.icon"
                :color="packageSize === item.value ? 'primary' : 'secondary'"
                size="28"
              />
              <v-chip
                size="x-small"
                :color="packageSize === item.value ? 'primary' : 'secondary'"
                variant="tonal"
                class="font-mono"
              >
                {{ item.value }}
              </v-chip>
            </div>
            <div>
              <div class="text-subtitle-2 font-weight-bold">{{ item.label }}</div>
              <div class="text-caption text-medium-emphasis">{{ item.desc }}</div>
            </div>
          </div>
        </v-col>
      </v-row>
    </div>

    <div>
      <label class="field-label">Package Description &amp; Handling Notes</label>
      <v-textarea
        :model-value="packageDescription"
        rows="3"
        counter="500"
        placeholder="Describe what you are sending (e.g. Boxed laptop and signed business contract — keep dry)"
        :error="Boolean(descriptionError)"
        :error-messages="descriptionError"
        @update:model-value="emit('update:packageDescription', $event)"
      />
    </div>

    <div class="d-flex align-center justify-space-between">
      <v-btn variant="tonal" color="secondary" prepend-icon="mdi-arrow-left" @click="emit('back')">
        Back
      </v-btn>
      <v-btn
        color="primary"
        variant="flat"
        size="large"
        append-icon="mdi-arrow-right"
        class="font-weight-bold"
        @click="emit('next')"
      >
        Continue to Receiver Lookup
      </v-btn>
    </div>
  </div>
</template>

<style scoped>
.size-card {
  background-color: rgba(var(--v-theme-surface-variant), 0.35);
  border: 1.5px solid var(--border-subtle);
  cursor: pointer;
  transition: border-color var(--transition-fast), background-color var(--transition-fast);
}

.size-card--selected {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.08);
}
</style>
