<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Location } from '@/shared/types'
import {
  reverseNominatim,
  searchNominatim,
  useLeafletMap,
  type NominatimSearchResult,
} from '@/features/map'

interface Props {
  modelValue: Location | null
  label?: string
  errorMessage?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: 'Street Address & Landmark',
  errorMessage: undefined,
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [location: Location]
}>()

const mapContainer = ref<HTMLElement | null>(null)
const searchQuery = ref('')
const isSearching = ref(false)
const isReversing = ref(false)
const searchError = ref<string | null>(null)
const searchResults = ref<NominatimSearchResult[]>([])
const isFullscreen = ref(false)

const localLat = ref<number | null>(props.modelValue?.lat ?? null)
const localLng = ref<number | null>(props.modelValue?.lng ?? null)
const localAddress = ref<string>(props.modelValue?.address ?? '')

const hasCoordinates = computed(
  () => typeof localLat.value === 'number' && typeof localLng.value === 'number',
)

const formattedCoords = computed(() =>
  localLat.value !== null && localLng.value !== null
    ? `${localLat.value.toFixed(5)}° N, ${localLng.value.toFixed(5)}° E`
    : 'No pin placed yet',
)

function emitCurrentLocation(): void {
  if (localLat.value === null || localLng.value === null) return
  emit('update:modelValue', {
    lat: localLat.value,
    lng: localLng.value,
    address: localAddress.value,
  })
}

const { initMap, setMarker, invalidateSize } = useLeafletMap(mapContainer, {
  initialCenter:
    props.modelValue &&
    typeof props.modelValue.lat === 'number' &&
    typeof props.modelValue.lng === 'number'
      ? { lat: props.modelValue.lat, lng: props.modelValue.lng }
      : null,
  disabled: () => props.disabled,
  onSelectCoordinates: async ({ lat, lng }) => {
    localLat.value = lat
    localLng.value = lng
    emitCurrentLocation()

    isReversing.value = true
    const resolvedAddress = await reverseNominatim(lat, lng)
    isReversing.value = false

    if (resolvedAddress) {
      localAddress.value = resolvedAddress.slice(0, 255)
    } else if (!localAddress.value.trim()) {
      localAddress.value = `Pinned Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`
    }
    emitCurrentLocation()
  },
})

async function toggleFullscreen(force?: boolean): Promise<void> {
  const nextState = typeof force === 'boolean' ? force : !isFullscreen.value
  isFullscreen.value = nextState
  if (typeof document !== 'undefined') {
    document.body.style.overflow = nextState ? 'hidden' : ''
  }
  await nextTick()
  invalidateSize()
  setTimeout(() => invalidateSize(), 150)
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isFullscreen.value) {
    toggleFullscreen(false)
  }
}

onMounted(async () => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeydown)
  }
  await nextTick()
  initMap()
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
  }
  if (typeof document !== 'undefined' && isFullscreen.value) {
    document.body.style.overflow = ''
  }
})

watch(
  () => props.modelValue,
  (next) => {
    if (!next) {
      localLat.value = null
      localLng.value = null
      localAddress.value = ''
      return
    }
    localLat.value = next.lat
    localLng.value = next.lng
    if (next.address !== localAddress.value) {
      localAddress.value = next.address
    }
    setMarker(next.lat, next.lng, false)
  },
  { deep: true },
)

async function handleSearch(): Promise<void> {
  const query = searchQuery.value.trim()
  if (!query || props.disabled || isSearching.value) return

  isSearching.value = true
  searchError.value = null
  searchResults.value = []

  try {
    const results = await searchNominatim(query)
    searchResults.value = results
    if (results.length === 0) {
      searchError.value = 'No matching places found. Try a broader neighborhood or click directly on the map.'
    } else if (results.length === 1 && results[0]) {
      selectSearchResult(results[0])
    }
  } catch {
    searchError.value = 'Search is temporarily unavailable. Click on the map to place your pin.'
  } finally {
    isSearching.value = false
  }
}

function selectSearchResult(item: NominatimSearchResult): void {
  const lat = Number(Number.parseFloat(item.lat).toFixed(6))
  const lng = Number(Number.parseFloat(item.lon).toFixed(6))
  if (Number.isNaN(lat) || Number.isNaN(lng)) return

  localLat.value = lat
  localLng.value = lng
  localAddress.value = item.display_name.slice(0, 255)
  searchResults.value = []
  searchError.value = null

  setMarker(lat, lng, true)
  emitCurrentLocation()
}

function handleAddressInput(val: string): void {
  localAddress.value = val
  if (localLat.value !== null && localLng.value !== null) {
    emitCurrentLocation()
  }
}

defineExpose({
  invalidateSize,
})
</script>

<template>
  <div
    class="location-picker d-flex flex-column ga-3"
    :class="{ 'location-picker--fullscreen pa-4 pa-md-6': isFullscreen }"
  >
    <!-- Fullscreen Header Bar -->
    <div
      v-if="isFullscreen"
      class="d-flex align-center justify-space-between ga-3 pb-2 fullscreen-header"
    >
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-map-marker-radius" color="primary" size="22" />
        <span class="text-subtitle-1 font-weight-bold">{{ label }}</span>
      </div>
      <v-btn
        color="primary"
        variant="flat"
        size="small"
        prepend-icon="mdi-check"
        class="font-weight-bold"
        @click="toggleFullscreen(false)"
      >
        Done Picking Location
      </v-btn>
    </div>

    <!-- Search Box + Search Button + Fullscreen Button -->
    <div class="d-flex flex-column flex-sm-row align-stretch align-sm-center ga-2">
      <v-text-field
        v-model="searchQuery"
        placeholder="Search neighborhood or landmark (e.g. Akwa, Bastos)"
        prepend-inner-icon="mdi-magnify"
        density="compact"
        :disabled="disabled || isSearching"
        class="flex-grow-1"
        @keydown.enter.prevent="handleSearch"
      />
      <div class="d-flex align-center ga-2">
        <v-btn
          color="primary"
          variant="flat"
          height="40"
          prepend-icon="mdi-magnify"
          :loading="isSearching"
          :disabled="disabled || !searchQuery.trim()"
          class="font-weight-bold px-4 flex-grow-1 flex-sm-grow-0"
          @click="handleSearch"
        >
          Search
        </v-btn>
        <v-btn
          variant="tonal"
          color="secondary"
          height="40"
          :prepend-icon="isFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'"
          :aria-label="isFullscreen ? 'Exit full screen map' : 'Open map in full screen'"
          @click="toggleFullscreen()"
        >
          {{ isFullscreen ? 'Minimize' : 'Full Screen' }}
        </v-btn>
      </div>
    </div>

    <v-alert
      v-if="searchError"
      type="warning"
      variant="tonal"
      density="compact"
      closable
      class="text-body-2"
      @click:close="searchError = null"
    >
      {{ searchError }}
    </v-alert>

    <!-- Search Results Dropdown List -->
    <v-list
      v-if="searchResults.length > 1"
      density="compact"
      rounded="lg"
      class="search-results-list pa-1"
    >
      <div class="px-3 py-1 text-caption font-weight-semibold text-medium-emphasis">
        Select matching location ({{ searchResults.length }} results)
      </div>
      <v-list-item
        v-for="item in searchResults"
        :key="item.place_id"
        prepend-icon="mdi-map-marker-outline"
        rounded="md"
        @click="selectSearchResult(item)"
      >
        <v-list-item-title class="text-body-2">
          {{ item.display_name }}
        </v-list-item-title>
      </v-list-item>
    </v-list>

    <!-- Interactive Leaflet Map Container -->
    <div class="map-frame-wrapper position-relative" :class="{ 'flex-grow-1 d-flex flex-column': isFullscreen }">
      <div
        ref="mapContainer"
        class="map-canvas"
        :class="{ 'map-canvas--fullscreen flex-grow-1': isFullscreen }"
        role="application"
        aria-label="Interactive location picker map"
      />

      <!-- Top-Left Hint Pill -->
      <div class="map-instruction-pill text-caption px-3 py-1 d-flex align-center ga-1">
        <span class="hub-dot mr-1" />
        <span class="font-weight-semibold">Click map or drag pin to choose location</span>
      </div>

      <!-- Top-Right Floating Fullscreen Toggle inside Map -->
      <v-btn
        size="small"
        variant="flat"
        color="surface"
        class="map-fullscreen-fab"
        :icon="isFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'"
        :title="isFullscreen ? 'Exit full screen (Esc)' : 'Expand map to full screen'"
        :aria-label="isFullscreen ? 'Exit full screen' : 'Expand map to full screen'"
        @click="toggleFullscreen()"
      />
    </div>

    <!-- Bottom Editable Address & Coordinate Readout -->
    <div>
      <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-1">
        <label class="field-label mb-0">{{ label }}</label>
        <span class="font-mono text-caption" :class="hasCoordinates ? 'text-primary font-weight-semibold' : 'text-medium-emphasis'">
          {{ formattedCoords }}
        </span>
      </div>
      <v-text-field
        :model-value="localAddress"
        placeholder="Click the map to place a pin, then confirm or edit the address"
        prepend-inner-icon="mdi-map-marker-outline"
        :loading="isReversing"
        :disabled="disabled"
        :error="Boolean(errorMessage)"
        :error-messages="errorMessage"
        @update:model-value="handleAddressInput"
      />
    </div>
  </div>
</template>

<style scoped>
.location-picker--fullscreen {
  position: fixed;
  inset: 0;
  z-index: 2400;
  background-color: rgb(var(--v-theme-background));
  overflow-y: auto;
}

.fullscreen-header {
  border-bottom: 1px solid var(--border-subtle);
}

.map-frame-wrapper {
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  background-color: rgb(var(--v-theme-surface-variant));
}

.map-canvas {
  width: 100%;
  height: 270px;
  z-index: 1;
}

.map-canvas--fullscreen {
  height: calc(100vh - 230px);
  min-height: 360px;
}

.map-instruction-pill {
  position: absolute;
  top: 10px;
  left: 52px;
  z-index: 400;
  background-color: rgba(var(--v-theme-surface), 0.94);
  color: rgb(var(--v-theme-on-surface));
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  pointer-events: none;
  box-shadow: var(--shadow-xs);
}

.map-fullscreen-fab {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 400;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
}

.hub-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background-color: rgb(var(--v-theme-primary));
}

.search-results-list {
  border: 1px solid var(--border-subtle);
  background-color: rgb(var(--v-theme-surface));
  max-height: 210px;
  overflow-y: auto;
}
</style>
