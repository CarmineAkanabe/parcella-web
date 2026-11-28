<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ErrorBanner, StatusPill, UserAvatar } from '@/components/common'
import {
  fetchDeliveryQuoteApi,
  type DeliveryQuoteResponse,
  type DriverCandidate,
  type Location,
  type PackageSize,
  type UserLookupResponse,
} from '@/features/delivery'
import { formatDistance, formatXaf } from '@/shared/utils'

interface Props {
  pickup: Location
  destination: Location
  packageSize: PackageSize
  packageDescription: string
  receiver: UserLookupResponse
  driver: DriverCandidate
  isSubmitting?: boolean
  submitError?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  isSubmitting: false,
  submitError: null,
})

const emit = defineEmits<{
  confirm: []
  back: []
  'edit-step': [step: 1 | 2 | 3 | 4]
}>()

const quote = ref<DeliveryQuoteResponse | null>(null)
const isQuoting = ref(false)
const quoteError = ref<unknown>(null)

async function loadQuote(): Promise<void> {
  isQuoting.value = true
  quoteError.value = null
  try {
    quote.value = await fetchDeliveryQuoteApi({
      pickup: props.pickup,
      destination: props.destination,
      packageSize: props.packageSize,
    })
  } catch (err: unknown) {
    quoteError.value = err
  } finally {
    isQuoting.value = false
  }
}

watch(
  [() => props.pickup, () => props.destination, () => props.packageSize],
  () => {
    loadQuote()
  },
  { deep: true },
)

onMounted(() => {
  loadQuote()
})
</script>

<template>
  <div class="d-flex flex-column ga-4">
    <ErrorBanner
      v-if="submitError"
      title="Could not create delivery"
      :detail="submitError"
      :retryable="false"
    />

    <v-row dense>
      <!-- Left Column: Manifest Summary -->
      <v-col cols="12" md="7">
        <div class="manifest-box pa-4 rounded-lg d-flex flex-column ga-4 h-100">
          <div class="d-flex align-center justify-space-between">
            <span class="text-subtitle-2 font-weight-bold text-uppercase text-medium-emphasis">
              Waybill Manifest Review
            </span>
            <StatusPill :status="packageSize" size="x-small" />
          </div>

          <!-- Route Summary -->
          <div class="route-summary pa-3 rounded-lg d-flex flex-column ga-3">
            <div class="d-flex align-start justify-space-between ga-2">
              <div class="d-flex align-start ga-2">
                <v-icon icon="mdi-circle-slice-8" color="primary" size="18" class="mt-0-5" />
                <div>
                  <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                    Pickup Location
                  </div>
                  <div class="text-body-2 font-weight-semibold">{{ pickup.address }}</div>
                  <div class="font-mono text-caption text-medium-emphasis">
                    {{ pickup.lat.toFixed(5) }}° N, {{ pickup.lng.toFixed(5) }}° E
                  </div>
                </div>
              </div>
              <v-btn variant="text" size="x-small" color="primary" @click="emit('edit-step', 1)">
                Edit
              </v-btn>
            </div>

            <v-divider />

            <div class="d-flex align-start justify-space-between ga-2">
              <div class="d-flex align-start ga-2">
                <v-icon icon="mdi-map-marker-check" color="success" size="18" class="mt-0-5" />
                <div>
                  <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                    Destination Location
                  </div>
                  <div class="text-body-2 font-weight-semibold">{{ destination.address }}</div>
                  <div class="font-mono text-caption text-medium-emphasis">
                    {{ destination.lat.toFixed(5) }}° N, {{ destination.lng.toFixed(5) }}° E
                  </div>
                </div>
              </div>
              <v-btn variant="text" size="x-small" color="primary" @click="emit('edit-step', 1)">
                Edit
              </v-btn>
            </div>
          </div>

          <!-- Package Description -->
          <div class="d-flex align-start justify-space-between ga-2">
            <div>
              <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                Package Contents ({{ packageSize }})
              </div>
              <div class="text-body-2 mt-0-5">{{ packageDescription }}</div>
            </div>
            <v-btn variant="text" size="x-small" color="primary" @click="emit('edit-step', 2)">
              Edit
            </v-btn>
          </div>

          <v-divider />

          <!-- Receiver & Chosen Courier -->
          <v-row dense>
            <v-col cols="12" sm="6">
              <div class="participant-tile pa-3 rounded-lg h-100">
                <div class="d-flex align-center justify-space-between mb-2">
                  <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                    Recipient
                  </span>
                  <v-btn variant="text" size="x-small" color="primary" @click="emit('edit-step', 3)">
                    Change
                  </v-btn>
                </div>
                <div class="d-flex align-center ga-2">
                  <UserAvatar :full-name="receiver.fullName" :size="34" rounded="lg" color="secondary" />
                  <div class="min-w-0">
                    <div class="text-body-2 font-weight-bold text-truncate">{{ receiver.fullName }}</div>
                    <div class="font-mono text-caption text-medium-emphasis">Verified Customer</div>
                  </div>
                </div>
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="participant-tile pa-3 rounded-lg h-100">
                <div class="d-flex align-center justify-space-between mb-2">
                  <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                    Chosen Courier
                  </span>
                  <v-btn variant="text" size="x-small" color="primary" @click="emit('edit-step', 4)">
                    Change
                  </v-btn>
                </div>
                <div class="d-flex align-center ga-2">
                  <UserAvatar
                    :avatar-url="driver.avatarUrl"
                    :full-name="driver.fullName"
                    :size="34"
                    rounded="lg"
                  />
                  <div class="min-w-0">
                    <div class="text-body-2 font-weight-bold text-truncate">{{ driver.fullName }}</div>
                    <div class="font-mono text-caption text-medium-emphasis">
                      {{ driver.vehicleType }} &bull; ★ {{ driver.averageRating.toFixed(1) }}
                    </div>
                  </div>
                </div>
              </div>
            </v-col>
          </v-row>
        </div>
      </v-col>

      <!-- Right Column: Live Escrow Quote Breakdown -->
      <v-col cols="12" md="5">
        <div class="quote-box pa-4 rounded-lg d-flex flex-column justify-space-between ga-4 h-100">
          <div>
            <div class="d-flex align-center justify-space-between mb-3">
              <div class="d-flex align-center ga-2">
                <v-icon icon="mdi-shield-lock-outline" color="primary" size="20" />
                <span class="text-subtitle-1 font-weight-bold">Escrow Quote Breakdown</span>
              </div>
              <v-chip size="x-small" color="success" variant="tonal" class="font-mono">
                XAF
              </v-chip>
            </div>

            <div v-if="isQuoting" class="py-8 text-center">
              <v-progress-circular indeterminate color="primary" size="28" />
              <div class="text-caption text-medium-emphasis mt-2">
                Calculating straight-line distance &amp; fee...
              </div>
            </div>

            <ErrorBanner
              v-else-if="quoteError"
              title="Could not calculate quote"
              :error="quoteError"
              @retry="loadQuote"
            />

            <div v-else-if="quote" class="d-flex flex-column ga-2 font-mono text-body-2">
              <div class="d-flex justify-space-between py-1">
                <span class="text-medium-emphasis">Straight-Line Distance</span>
                <span class="font-weight-semibold">{{ formatDistance(quote.distanceMeters) }}</span>
              </div>
              <div class="d-flex justify-space-between py-1">
                <span class="text-medium-emphasis">Base Dispatch Fee</span>
                <span>{{ formatXaf(quote.baseFee) }}</span>
              </div>
              <div class="d-flex justify-space-between py-1">
                <span class="text-medium-emphasis">Distance Fee</span>
                <span>{{ formatXaf(quote.distanceFee) }}</span>
              </div>
              <div class="d-flex justify-space-between py-1">
                <span class="text-medium-emphasis">Size Modifier ({{ packageSize }})</span>
                <span>{{ formatXaf(quote.sizeModifier) }}</span>
              </div>

              <v-divider class="my-2" />

              <div class="d-flex align-baseline justify-space-between">
                <span class="text-subtitle-2 font-weight-bold">Total Delivery Fee</span>
                <span class="text-h5 font-weight-bold text-primary">
                  {{ formatXaf(quote.total) }}
                </span>
              </div>
            </div>
          </div>

          <div class="d-flex flex-column ga-3">
            <v-sheet rounded="lg" class="notice-sheet pa-3 text-caption text-medium-emphasis">
              Creating this delivery generates your <strong>6-digit pickup code</strong> and reserves your waybill in <code>REQUESTED</code> status.
            </v-sheet>

            <v-btn
              color="primary"
              variant="flat"
              size="large"
              block
              append-icon="mdi-check-bold"
              :loading="isSubmitting"
              :disabled="isSubmitting || isQuoting || Boolean(quoteError)"
              class="font-weight-bold"
              @click="emit('confirm')"
            >
              Create Delivery Request
            </v-btn>

            <v-btn
              variant="tonal"
              color="secondary"
              block
              prepend-icon="mdi-arrow-left"
              :disabled="isSubmitting"
              @click="emit('back')"
            >
              Back to Courier Selection
            </v-btn>
          </div>
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<style scoped>
.manifest-box,
.quote-box {
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid var(--border-subtle);
}

.route-summary,
.participant-tile,
.notice-sheet {
  background-color: rgba(var(--v-theme-surface-variant), 0.4);
  border: 1px solid var(--border-subtle);
}

.mt-0-5 {
  margin-top: 2px;
}
</style>
