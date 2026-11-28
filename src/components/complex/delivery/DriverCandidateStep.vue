<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { EmptyState, ErrorBanner } from '@/components/common'
import DriverCandidateCard from './DriverCandidateCard.vue'
import {
  listDriverCandidatesApi,
  type DriverCandidate,
  type DriverCandidateSort,
  type Location,
  type PackageSize,
} from '@/features/delivery'

interface Props {
  pickup: Location
  packageSize: PackageSize
  modelValue: DriverCandidate | null
  errorMessage?: string
  refreshKey?: number
}

const props = withDefaults(defineProps<Props>(), {
  errorMessage: undefined,
  refreshKey: 0,
})

const emit = defineEmits<{
  'update:modelValue': [candidate: DriverCandidate | null]
}>()

const sort = ref<DriverCandidateSort>('DISTANCE')
const radiusMeters = ref<number>(10000)
const candidates = ref<DriverCandidate[]>([])
const totalItems = ref(0)
const isLoading = ref(false)
const loadError = ref<unknown>(null)

const sortOptions: { value: DriverCandidateSort; label: string; icon: string }[] = [
  { value: 'DISTANCE', label: 'Nearest First', icon: 'mdi-map-marker-distance' },
  { value: 'RATING', label: 'Highest Rating', icon: 'mdi-star-outline' },
  { value: 'TRUST', label: 'Trust Score', icon: 'mdi-shield-check-outline' },
]

const radiusOptions: { value: number; label: string }[] = [
  { value: 10000, label: '10 km radius' },
  { value: 25000, label: '25 km radius' },
  { value: 50000, label: '50 km radius' },
]

async function fetchCandidates(): Promise<void> {
  isLoading.value = true
  loadError.value = null
  try {
    const pageResult = await listDriverCandidatesApi({
      pickupLat: props.pickup.lat,
      pickupLng: props.pickup.lng,
      packageSize: props.packageSize,
      sort: sort.value,
      radiusMeters: radiusMeters.value,
      page: 0,
      size: 20,
    })
    candidates.value = pageResult.items
    totalItems.value = pageResult.totalItems

    // If previously selected driver is no longer in the list, clear selection
    if (
      props.modelValue &&
      !pageResult.items.some((c) => c.driverId === props.modelValue?.driverId)
    ) {
      emit('update:modelValue', null)
    }
  } catch (err: unknown) {
    loadError.value = err
  } finally {
    isLoading.value = false
  }
}

watch(
  [
    () => props.pickup.lat,
    () => props.pickup.lng,
    () => props.packageSize,
    () => props.refreshKey,
    sort,
    radiusMeters,
  ],
  () => {
    fetchCandidates()
  },
)

onMounted(() => {
  fetchCandidates()
})

function expandRadius(): void {
  radiusMeters.value = 50000
}
</script>

<template>
  <div class="d-flex flex-column ga-4">
    <!-- Filter & Sort Bar -->
    <div class="toolbar-box pa-3 rounded-lg d-flex flex-wrap align-center justify-space-between ga-3">
      <div class="d-flex align-center flex-wrap ga-2">
        <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis mr-1">
          Sort By:
        </span>
        <v-chip
          v-for="opt in sortOptions"
          :key="opt.value"
          size="small"
          :variant="sort === opt.value ? 'flat' : 'outlined'"
          :color="sort === opt.value ? 'primary' : 'secondary'"
          :prepend-icon="opt.icon"
          class="font-weight-semibold cursor-pointer"
          @click="sort = opt.value"
        >
          {{ opt.label }}
        </v-chip>
      </div>

      <div class="d-flex align-center flex-wrap ga-2">
        <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis mr-1">
          Search Radius:
        </span>
        <v-chip
          v-for="rad in radiusOptions"
          :key="rad.value"
          size="small"
          :variant="radiusMeters === rad.value ? 'tonal' : 'outlined'"
          :color="radiusMeters === rad.value ? 'primary' : 'secondary'"
          class="font-mono cursor-pointer"
          @click="radiusMeters = rad.value"
        >
          {{ rad.label }}
        </v-chip>

        <v-btn
          icon="mdi-refresh"
          variant="text"
          size="small"
          :loading="isLoading"
          aria-label="Refresh courier list"
          @click="fetchCandidates"
        />
      </div>
    </div>

    <ErrorBanner
      v-if="errorMessage"
      title="Courier Selection Required"
      :detail="errorMessage"
      :retryable="false"
    />

    <!-- Loading Skeleton -->
    <div v-if="isLoading" class="py-8 text-center">
      <v-progress-circular indeterminate color="primary" size="36" />
      <div class="text-caption text-medium-emphasis mt-2">
        Scanning nearby approved couriers with {{ packageSize }} capacity...
      </div>
    </div>

    <!-- Error State -->
    <ErrorBanner
      v-else-if="loadError"
      title="Could not load nearby couriers"
      :error="loadError"
      @retry="fetchCandidates"
    />

    <!-- Empty State -->
    <EmptyState
      v-else-if="candidates.length === 0"
      icon="mdi-radar"
      title="No available couriers nearby"
      :description="`No approved, online couriers with a vehicle that fits a ${packageSize} parcel were found within ${radiusMeters / 1000} km of your pickup point.`"
      :action-label="radiusMeters < 50000 ? 'Expand Search Radius to 50 km' : 'Retry Search'"
      @action="radiusMeters < 50000 ? expandRadius() : fetchCandidates()"
    />

    <!-- Populated Candidate Cards -->
    <div v-else class="d-flex flex-column ga-3">
      <div class="d-flex align-center justify-space-between text-caption text-medium-emphasis px-1">
        <span>Showing {{ candidates.length }} of {{ totalItems }} eligible couriers near pickup</span>
        <span class="font-mono">Capacity &ge; {{ packageSize }}</span>
      </div>

      <DriverCandidateCard
        v-for="item in candidates"
        :key="item.driverId"
        :candidate="item"
        :selected="modelValue?.driverId === item.driverId"
        @select="emit('update:modelValue', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.toolbar-box {
  background-color: rgba(var(--v-theme-surface-variant), 0.35);
  border: 1px solid var(--border-subtle);
}
</style>
