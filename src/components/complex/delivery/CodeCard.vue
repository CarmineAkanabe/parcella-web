<script setup lang="ts">
import { computed } from 'vue'
import { useToast } from '@/shared/composables/useToast'

interface Props {
  type: 'pickup' | 'delivery'
  code: string
}

const props = defineProps<Props>()
const toast = useToast()

const digits = computed(() => {
  return String(props.code).split('')
})

const title = computed(() =>
  props.type === 'pickup' ? '6-Digit Pickup Code' : '6-Digit Delivery Code',
)

const eyebrow = computed(() =>
  props.type === 'pickup'
    ? 'SENDER PICKUP CODE'
    : 'RECEIVER DELIVERY CODE',
)

const instruction = computed(() =>
  props.type === 'pickup'
    ? 'Give this code to your courier only when they arrive to pick up your package.'
    : 'Give this code to your courier only when they hand over your package at drop-off.',
)

async function copyCode(): Promise<void> {
  try {
    await navigator.clipboard.writeText(props.code)
    toast.success(`${title.value} copied to clipboard.`)
  } catch {
    toast.info(`Code: ${props.code}`)
  }
}
</script>

<template>
  <div class="code-lockbox pa-5 rounded-lg d-flex flex-column justify-space-between ga-4 h-100">
    <div>
      <div class="d-flex align-center justify-space-between mb-1">
        <span class="font-mono text-caption font-weight-bold text-primary">
          {{ eyebrow }}
        </span>
        <v-icon icon="mdi-shield-key-outline" color="primary" size="20" />
      </div>
      <h3 class="text-h6 font-weight-bold mb-0">{{ title }}</h3>
    </div>

    <!-- Spaced Digit Tiles (Preserves leading zeros per slice-4.md §0.3) -->
    <div class="digit-grid my-2" :aria-label="`${title}: ${code}`">
      <div
        v-for="(digit, index) in digits"
        :key="index"
        class="digit-tile font-mono text-h5 font-weight-bold d-flex align-center justify-center rounded-lg"
      >
        {{ digit }}
      </div>
    </div>

    <div class="d-flex flex-column ga-3">
      <p class="text-caption text-medium-emphasis mb-0">
        {{ instruction }}
      </p>

      <v-btn
        color="primary"
        variant="flat"
        block
        prepend-icon="mdi-content-copy"
        class="font-weight-bold"
        @click="copyCode"
      >
        Copy {{ title }}
      </v-btn>
    </div>
  </div>
</template>

<style scoped>
.code-lockbox {
  background-color: rgba(var(--v-theme-surface-variant), 0.55);
  border: 1.5px dashed rgba(var(--v-theme-primary), 0.45);
}

.digit-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

.digit-tile {
  height: 54px;
  background-color: rgb(var(--v-theme-surface));
  border: 1.5px solid var(--border-subtle);
  color: rgb(var(--v-theme-on-surface));
}
</style>
