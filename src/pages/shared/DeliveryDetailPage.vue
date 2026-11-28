<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { AppCard, ErrorBanner, PageHeader, StatusPill, UserAvatar } from '@/components/common'
import CodeCard from '@/components/complex/delivery/CodeCard.vue'
import { UUID_REGEX, getDeliveryByIdApi, type DeliveryResponse } from '@/features/delivery'
import { useAuthStore } from '@/shared/stores/auth'
import { formatDateTime, formatXaf } from '@/shared/utils'

const route = useRoute()
const authStore = useAuthStore()

const deliveryId = computed(() => String(route.params.id ?? ''))
const isValidUuid = computed(() => UUID_REGEX.test(deliveryId.value))

const delivery = ref<DeliveryResponse | null>(null)
const isLoading = ref(true)
const loadError = ref<unknown>(null)

const backTarget = computed(() => {
  if (authStore.role === 'DRIVER') return '/driver/deliveries'
  if (authStore.role === 'ADMIN') return '/admin'
  return '/customer/deliveries'
})

const shortWaybillId = computed(() =>
  delivery.value ? `#${delivery.value.id.slice(0, 8).toUpperCase()}` : '#WAYBILL',
)

async function fetchDelivery(): Promise<void> {
  if (!isValidUuid.value) {
    isLoading.value = false
    delivery.value = null
    return
  }
  isLoading.value = true
  loadError.value = null
  try {
    delivery.value = await getDeliveryByIdApi(deliveryId.value)
  } catch (err: unknown) {
    loadError.value = err
  } finally {
    isLoading.value = false
  }
}

watch(deliveryId, fetchDelivery)
onMounted(fetchDelivery)
</script>

<template>
  <div>
    <!-- Loading State -->
    <div v-if="isLoading" class="py-16 text-center">
      <v-progress-circular indeterminate color="primary" size="44" />
      <div class="text-caption text-medium-emphasis mt-3">Loading delivery waybill...</div>
    </div>

    <!-- Invalid UUID or Error / 404 Not Found State -->
    <div v-else-if="!isValidUuid || loadError || !delivery" class="py-6">
      <PageHeader
        eyebrow="Delivery Waybill"
        title="Delivery Waybill Not Available"
        subtitle="This waybill does not exist or is an unpaid request private to its sender."
        :back-to="backTarget"
      />
      <ErrorBanner
        class="mt-4"
        title="Could not load delivery record"
        :detail="
          !isValidUuid
            ? 'The delivery ID in the URL is not a valid UUID identifier.'
            : 'The requested delivery could not be found or you do not have permission to view it.'
        "
        :error="isValidUuid ? loadError : undefined"
        :retryable="isValidUuid"
        @retry="fetchDelivery"
      />
    </div>

    <!-- Populated Waybill Content -->
    <div v-else>
      <PageHeader
        eyebrow="Delivery Waybill"
        :title="`Waybill ${shortWaybillId}`"
        :subtitle="`Created ${formatDateTime(delivery.createdAt)}`"
        :back-to="backTarget"
      >
        <template #status>
          <StatusPill :status="delivery.status" />
        </template>
        <template #actions>
          <div class="d-flex align-center ga-2">
            <StatusPill v-if="delivery.paymentStatus" :status="delivery.paymentStatus" size="small" />
            <v-chip v-else size="small" variant="tonal" color="warning" prepend-icon="mdi-clock-outline" class="font-mono">
              Unpaid Request
            </v-chip>
            <v-btn variant="tonal" color="secondary" size="small" prepend-icon="mdi-refresh" @click="fetchDelivery">
              Refresh
            </v-btn>
          </div>
        </template>
      </PageHeader>

      <v-row class="mt-2" dense>
        <!-- Column 1: Route & Package Specification -->
        <v-col cols="12" md="5" :lg="delivery.pickupCode || delivery.deliveryCode ? 4 : 6">
          <AppCard class="fill-height" eyebrow="01 / ROUTE &amp; PARCEL" title="Waybill Specification">
            <div class="d-flex flex-column ga-4">
              <div class="route-box pa-3 rounded-lg d-flex flex-column ga-3">
                <div class="d-flex align-start ga-2">
                  <v-icon icon="mdi-circle-slice-8" color="primary" size="18" class="mt-0-5" />
                  <div>
                    <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">Pickup Origin</div>
                    <div class="text-body-2 font-weight-bold">{{ delivery.pickup.address }}</div>
                    <div class="font-mono text-caption text-medium-emphasis">
                      {{ delivery.pickup.lat.toFixed(5) }}° N, {{ delivery.pickup.lng.toFixed(5) }}° E
                    </div>
                  </div>
                </div>
                <v-divider />
                <div class="d-flex align-start ga-2">
                  <v-icon icon="mdi-map-marker-check" color="success" size="18" class="mt-0-5" />
                  <div>
                    <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">Drop-Off Destination</div>
                    <div class="text-body-2 font-weight-bold">{{ delivery.destination.address }}</div>
                    <div class="font-mono text-caption text-medium-emphasis">
                      {{ delivery.destination.lat.toFixed(5) }}° N, {{ delivery.destination.lng.toFixed(5) }}° E
                    </div>
                  </div>
                </div>
              </div>

              <div class="meta-box pa-3 rounded-lg">
                <div class="d-flex align-center justify-space-between mb-1">
                  <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis">Package Contents</span>
                  <v-chip size="x-small" variant="outlined" class="font-mono">{{ delivery.packageSize }}</v-chip>
                </div>
                <div class="text-body-2">{{ delivery.packageDescription }}</div>
              </div>

              <div class="fee-box pa-3 rounded-lg d-flex align-center justify-space-between">
                <div>
                  <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">Total Delivery Fee</div>
                  <div class="text-caption text-medium-emphasis">
                    {{ delivery.paymentStatus ? `Payment: ${delivery.paymentStatus}` : 'Escrow payment unlocks in Slice F5' }}
                  </div>
                </div>
                <span class="font-mono text-h5 font-weight-bold text-primary">
                  {{ formatXaf(delivery.deliveryFee) }}
                </span>
              </div>
            </div>
          </AppCard>
        </v-col>

        <!-- Column 2: Participants & Assigned Courier -->
        <v-col cols="12" md="7" :lg="delivery.pickupCode || delivery.deliveryCode ? 4 : 6">
          <AppCard class="fill-height" eyebrow="02 / PARTICIPANTS &amp; COURIER" title="Custody Chain">
            <div class="d-flex flex-column ga-3">
              <v-row dense>
                <v-col cols="12" sm="6">
                  <div class="party-tile pa-3 rounded-lg h-100">
                    <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis d-block mb-2">Sender</span>
                    <div class="d-flex align-center ga-2">
                      <UserAvatar :full-name="delivery.sender.fullName" :size="34" rounded="lg" />
                      <div class="min-w-0">
                        <div class="text-body-2 font-weight-bold text-truncate">{{ delivery.sender.fullName }}</div>
                        <div class="font-mono text-caption text-medium-emphasis">#{{ delivery.sender.id.slice(0, 6).toUpperCase() }}</div>
                      </div>
                    </div>
                  </div>
                </v-col>
                <v-col cols="12" sm="6">
                  <div class="party-tile pa-3 rounded-lg h-100">
                    <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis d-block mb-2">Receiver</span>
                    <div class="d-flex align-center ga-2">
                      <UserAvatar :full-name="delivery.receiver.fullName" :size="34" rounded="lg" color="secondary" />
                      <div class="min-w-0">
                        <div class="text-body-2 font-weight-bold text-truncate">{{ delivery.receiver.fullName }}</div>
                        <div class="font-mono text-caption text-medium-emphasis">#{{ delivery.receiver.id.slice(0, 6).toUpperCase() }}</div>
                      </div>
                    </div>
                  </div>
                </v-col>
              </v-row>

              <div v-if="delivery.driver" class="driver-tile pa-4 rounded-lg">
                <div class="d-flex align-center justify-space-between mb-2">
                  <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis">Assigned Courier</span>
                  <v-chip size="x-small" color="success" variant="tonal" class="font-mono font-weight-bold">
                    Trust: {{ delivery.driver.trustScore.toFixed(0) }} pts
                  </v-chip>
                </div>
                <div class="d-flex align-center ga-3">
                  <UserAvatar :avatar-url="delivery.driver.avatarUrl" :full-name="delivery.driver.fullName" :size="48" rounded="lg" />
                  <div>
                    <div class="text-subtitle-1 font-weight-bold">{{ delivery.driver.fullName }}</div>
                    <div class="font-mono text-caption text-medium-emphasis">
                      <v-icon icon="mdi-star" color="warning" size="15" />
                      {{ delivery.driver.averageRating.toFixed(1) }} / 5.0 Courier Rating
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </AppCard>
        </v-col>

        <!-- Column 3: 6-Digit Handshake CodeCard -->
        <v-col v-if="delivery.pickupCode || delivery.deliveryCode" cols="12" lg="4">
          <CodeCard v-if="delivery.pickupCode" type="pickup" :code="delivery.pickupCode" />
          <CodeCard v-else-if="delivery.deliveryCode" type="delivery" :code="delivery.deliveryCode" />
        </v-col>
      </v-row>
    </div>
  </div>
</template>

<style scoped>
.route-box,
.meta-box,
.fee-box,
.party-tile,
.driver-tile {
  background-color: rgba(var(--v-theme-surface-variant), 0.35);
  border: 1px solid var(--border-subtle);
}

.mt-0-5 {
  margin-top: 2px;
}
</style>
