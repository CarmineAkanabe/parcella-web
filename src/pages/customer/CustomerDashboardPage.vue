<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  AppCard,
  EmptyState,
  ErrorBanner,
  PageHeader,
  StatusPill,
  UserAvatar,
} from '@/components/common'
import { listDeliveriesApi, type DeliveryResponse } from '@/features/delivery'
import { formatDateTime, formatXaf } from '@/shared/utils'

const outboundDeliveries = ref<DeliveryResponse[]>([])
const totalOutbound = ref(0)
const totalInbound = ref(0)
const isLoading = ref(true)
const loadError = ref<unknown>(null)

const requestedCount = computed(
  () => outboundDeliveries.value.filter((d) => d.status === 'REQUESTED').length,
)

async function loadDashboard(): Promise<void> {
  isLoading.value = true
  loadError.value = null
  try {
    const [outboundPage, inboundPage] = await Promise.all([
      listDeliveriesApi({ as: 'sender', page: 0, size: 5 }),
      listDeliveriesApi({ as: 'receiver', page: 0, size: 5 }),
    ])
    outboundDeliveries.value = outboundPage.items
    totalOutbound.value = outboundPage.totalItems
    totalInbound.value = inboundPage.totalItems
  } catch (err: unknown) {
    loadError.value = err
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadDashboard()
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Customer Workspace"
      title="Shipper Operations Overview"
      subtitle="Dispatch parcels across Douala and Yaoundé, monitor waybills, and view your pickup handshake codes."
    >
      <template #actions>
        <div class="d-flex align-center ga-2">
          <v-btn
            variant="tonal"
            color="secondary"
            prepend-icon="mdi-format-list-bulleted"
            to="/customer/deliveries"
          >
            My Deliveries
          </v-btn>
          <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-plus-box-outline"
            to="/customer/deliveries/new"
          >
            New Delivery
          </v-btn>
        </div>
      </template>
    </PageHeader>

    <v-row class="mt-2" dense>
      <v-col cols="12" md="4">
        <AppCard class="fill-height" eyebrow="OUTBOUND WAYBILLS" title="Sent as Sender">
          <div class="d-flex align-center justify-space-between">
            <span class="text-h4 font-mono font-weight-bold text-primary">
              {{ totalOutbound }}
            </span>
            <StatusPill status="REQUESTED" size="small" />
          </div>
          <div class="text-caption text-medium-emphasis mt-1">
            {{ requestedCount }} recent waybill(s) awaiting escrow payment
          </div>
        </AppCard>
      </v-col>

      <v-col cols="12" md="4">
        <AppCard class="fill-height" eyebrow="INBOUND PARCELS" title="Receiving as Recipient">
          <div class="d-flex align-center justify-space-between">
            <span class="text-h4 font-mono font-weight-bold">
              {{ totalInbound }}
            </span>
            <StatusPill status="IN_TRANSIT" size="small" />
          </div>
          <div class="text-caption text-medium-emphasis mt-1">
            Paid dispatches where you hold the 6-digit delivery code
          </div>
        </AppCard>
      </v-col>

      <v-col cols="12" md="4">
        <AppCard class="fill-height" eyebrow="HANDSHAKE SECURITY" title="2-Step Code Protection">
          <div class="d-flex align-center justify-space-between">
            <span class="text-h6 font-weight-bold text-success">6-Digit PINs</span>
            <v-icon icon="mdi-shield-key-outline" color="success" size="28" />
          </div>
          <div class="text-caption text-medium-emphasis mt-1">
            Separate pickup and drop-off codes protect sender, receiver, and courier
          </div>
        </AppCard>
      </v-col>
    </v-row>

    <AppCard
      class="mt-4"
      eyebrow="RECENT DISPATCHES"
      title="Recent Outbound Deliveries"
      subtitle="Your 5 most recent delivery requests created as sender."
    >
      <template #actions>
        <v-btn
          variant="text"
          color="primary"
          size="small"
          append-icon="mdi-arrow-right"
          to="/customer/deliveries"
        >
          View All
        </v-btn>
      </template>

      <div v-if="isLoading" class="py-8 text-center">
        <v-progress-circular indeterminate color="primary" />
        <div class="text-caption text-medium-emphasis mt-2">Loading recent deliveries...</div>
      </div>

      <ErrorBanner
        v-else-if="loadError"
        title="Could not load recent deliveries"
        :error="loadError"
        @retry="loadDashboard"
      />

      <EmptyState
        v-else-if="outboundDeliveries.length === 0"
        icon="mdi-package-variant-closed"
        title="No deliveries created yet"
        description="Book your first delivery across Douala or Yaoundé and choose your verified courier."
        action-label="Create Delivery Request"
        @action="$router.push('/customer/deliveries/new')"
      />

      <div v-else class="d-flex flex-column ga-3">
        <div
          v-for="item in outboundDeliveries"
          :key="item.id"
          class="waybill-row pa-4 rounded-lg d-flex flex-wrap align-center justify-space-between ga-3"
        >
          <div class="d-flex flex-column ga-1 min-w-0">
            <div class="d-flex align-center ga-2 flex-wrap">
              <span class="font-mono text-subtitle-2 font-weight-bold text-primary">
                #{{ item.id.slice(0, 8).toUpperCase() }}
              </span>
              <StatusPill :status="item.status" size="x-small" />
              <v-chip size="x-small" variant="outlined" class="font-mono">
                {{ item.packageSize }}
              </v-chip>
              <span class="font-mono text-body-2 font-weight-bold">
                {{ formatXaf(item.deliveryFee) }}
              </span>
            </div>

            <div class="text-body-2 font-weight-medium text-truncate">
              {{ item.pickup.address }} &rarr; {{ item.destination.address }}
            </div>

            <div class="text-caption text-medium-emphasis d-flex align-center ga-3 flex-wrap">
              <span>To: <strong>{{ item.receiver.fullName }}</strong></span>
              <span v-if="item.driver" class="d-inline-flex align-center ga-1">
                &bull; Courier:
                <UserAvatar
                  :avatar-url="item.driver.avatarUrl"
                  :full-name="item.driver.fullName"
                  :size="18"
                  rounded="circle"
                />
                <strong>{{ item.driver.fullName }}</strong>
              </span>
              <span>&bull; {{ formatDateTime(item.createdAt) }}</span>
            </div>
          </div>

          <v-btn
            variant="tonal"
            color="primary"
            size="small"
            append-icon="mdi-arrow-right"
            :to="`/deliveries/${item.id}`"
          >
            Open Waybill
          </v-btn>
        </div>
      </div>
    </AppCard>
  </div>
</template>

<style scoped>
.waybill-row {
  background-color: rgba(var(--v-theme-surface-variant), 0.35);
  border: 1px solid var(--border-subtle);
}
</style>
