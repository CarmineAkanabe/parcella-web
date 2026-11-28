<script setup lang="ts">
import { computed } from 'vue'
import { UserAvatar } from '@/components/common'
import type { DriverCandidate } from '@/features/delivery'
import { formatDistance } from '@/shared/utils'

interface Props {
  candidate: DriverCandidate
  selected?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selected: false,
})

const emit = defineEmits<{
  select: [candidate: DriverCandidate]
}>()

const vehicleMeta = computed(() => {
  switch (props.candidate.vehicleType) {
    case 'BIKE':
      return { icon: 'mdi-bicycle', label: 'Bicycle' }
    case 'MOTORBIKE':
      return { icon: 'mdi-motorbike', label: 'Motorbike' }
    case 'CAR':
      return { icon: 'mdi-car-side', label: 'Car / Sedan' }
    case 'VAN':
      return { icon: 'mdi-van-utility', label: 'Van / Pickup' }
    default:
      return { icon: 'mdi-car', label: props.candidate.vehicleType }
  }
})
</script>

<template>
  <div
    role="button"
    tabindex="0"
    class="candidate-card pa-4 rounded-lg d-flex flex-column justify-space-between ga-3"
    :class="{ 'candidate-card--selected': selected }"
    :aria-pressed="selected"
    @click="emit('select', candidate)"
    @keydown.enter.prevent="emit('select', candidate)"
    @keydown.space.prevent="emit('select', candidate)"
  >
    <div class="d-flex align-start justify-space-between ga-3">
      <div class="d-flex align-center ga-3 min-w-0">
        <UserAvatar
          :avatar-url="candidate.avatarUrl"
          :full-name="candidate.fullName"
          :size="48"
          rounded="lg"
        />
        <div class="min-w-0">
          <div class="d-flex align-center ga-2 flex-wrap">
            <span class="text-subtitle-1 font-weight-bold text-truncate">
              {{ candidate.fullName }}
            </span>
            <v-chip
              v-if="selected"
              size="x-small"
              color="primary"
              variant="flat"
              class="font-weight-bold"
            >
              SELECTED
            </v-chip>
          </div>

          <div class="d-flex align-center ga-2 flex-wrap mt-1">
            <v-chip size="x-small" variant="tonal" color="secondary" class="font-mono">
              <v-icon :icon="vehicleMeta.icon" size="14" start />
              {{ vehicleMeta.label }} ({{ candidate.vehicleType }})
            </v-chip>
            <span class="font-mono text-caption text-medium-emphasis">
              <v-icon icon="mdi-map-marker-distance" size="14" class="mr-0-5" />
              {{ formatDistance(candidate.distanceMeters) }} away
            </span>
          </div>
        </div>
      </div>

      <v-icon
        :icon="selected ? 'mdi-check-circle' : 'mdi-radiobox-blank'"
        :color="selected ? 'primary' : 'medium-emphasis'"
        size="24"
        class="flex-shrink-0"
      />
    </div>

    <div class="candidate-metrics pt-3 d-flex align-center justify-space-between flex-wrap ga-2">
      <div class="d-flex align-center ga-3">
        <span class="font-mono text-caption font-weight-bold">
          <v-icon icon="mdi-star" color="warning" size="16" class="mr-0-5" />
          {{ candidate.averageRating.toFixed(1) }} / 5.0
        </span>
        <v-chip size="x-small" color="success" variant="tonal" class="font-mono font-weight-bold">
          <v-icon icon="mdi-shield-check-outline" size="13" start />
          Trust: {{ candidate.trustScore.toFixed(0) }} pts
        </v-chip>
      </div>

      <span class="text-caption text-medium-emphasis">
        Verified &amp; Online
      </span>
    </div>
  </div>
</template>

<style scoped>
.candidate-card {
  background-color: rgb(var(--v-theme-surface));
  border: 1.5px solid var(--border-subtle);
  cursor: pointer;
  transition: border-color var(--transition-fast), background-color var(--transition-fast), transform var(--transition-fast);
}

.candidate-card:hover {
  border-color: rgba(var(--v-theme-primary), 0.55);
  background-color: rgba(var(--v-theme-surface-variant), 0.35);
}

.candidate-card--selected {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.06);
}

.candidate-metrics {
  border-top: 1px dashed var(--border-subtle);
}

.mr-0-5 {
  margin-right: 2px;
}
</style>
