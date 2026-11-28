<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { DataTable, PageHeader, StatusPill, UserAvatar } from '@/components/common'
import {
  listDeliveriesApi,
  type DeliveryResponse,
  type DeliveryRoleView,
  type DeliveryStatus,
} from '@/features/delivery'
import { formatDateTime, formatXaf } from '@/shared/utils'

type StatusFilter = 'ALL' | DeliveryStatus

const activeTab = ref<DeliveryRoleView>('sender')
const activeStatus = ref<StatusFilter>('ALL')
const tablePage = ref(1)
const itemsPerPage = ref(20)

const deliveries = ref<DeliveryResponse[]>([])
const totalItems = ref(0)
const isLoading = ref(false)
const loadError = ref<unknown>(null)

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'REQUESTED', label: 'Requested' },
  { value: 'AWAITING_DRIVER_RESPONSE', label: 'Awaiting Courier' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'IN_TRANSIT', label: 'In Transit' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const headers = [
  { title: 'Waybill ID', key: 'waybillId', sortable: false },
  { title: 'Route (Pickup → Destination)', key: 'route', sortable: false },
  { title: 'Counterparty', key: 'counterparty', sortable: false },
  { title: 'Assigned Courier', key: 'driver', sortable: false },
  { title: 'Size', key: 'packageSize', sortable: false },
  { title: 'Fee', key: 'deliveryFee', sortable: false },
  { title: 'Status', key: 'status', sortable: false },
  { title: 'Created', key: 'createdAt', sortable: false },
  { title: 'Actions', key: 'actions', sortable: false, align: 'end' as const },
]

async function fetchDeliveries(): Promise<void> {
  isLoading.value = true
  loadError.value = null
  try {
    const response = await listDeliveriesApi({
      as: activeTab.value,
      status: activeStatus.value === 'ALL' ? undefined : activeStatus.value,
      page: tablePage.value - 1,
      size: itemsPerPage.value,
    })
    deliveries.value = response.items
    totalItems.value = response.totalItems
  } catch (err: unknown) {
    loadError.value = err
  } finally {
    isLoading.value = false
  }
}

watch([activeTab, activeStatus, tablePage, itemsPerPage], () => {
  fetchDeliveries()
})

onMounted(() => {
  fetchDeliveries()
})

function switchTab(tab: DeliveryRoleView): void {
  activeTab.value = tab
  activeStatus.value = 'ALL'
  tablePage.value = 1
}

function switchStatus(status: StatusFilter): void {
  activeStatus.value = status
  tablePage.value = 1
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Customer Waybill Registry"
      title="My Deliveries"
      subtitle="Browse your outbound dispatches as sender and inbound parcels as receiver."
    >
      <template #actions>
        <div class="d-flex align-center ga-2">
          <v-btn
            variant="tonal"
            color="secondary"
            size="small"
            prepend-icon="mdi-refresh"
            :loading="isLoading"
            @click="fetchDeliveries"
          >
            Refresh
          </v-btn>
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            prepend-icon="mdi-plus"
            to="/customer/deliveries/new"
          >
            New Delivery
          </v-btn>
        </div>
      </template>
    </PageHeader>

    <!-- Sender / Receiver Segmented Tab Bar -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mt-4 mb-3">
      <div class="d-flex align-center ga-2">
        <v-btn
          :variant="activeTab === 'sender' ? 'flat' : 'tonal'"
          :color="activeTab === 'sender' ? 'primary' : 'secondary'"
          prepend-icon="mdi-package-up"
          class="font-weight-bold"
          @click="switchTab('sender')"
        >
          As Sender (Outbound)
        </v-btn>
        <v-btn
          :variant="activeTab === 'receiver' ? 'flat' : 'tonal'"
          :color="activeTab === 'receiver' ? 'primary' : 'secondary'"
          prepend-icon="mdi-package-down"
          class="font-weight-bold"
          @click="switchTab('receiver')"
        >
          As Receiver (Inbound)
        </v-btn>
      </div>

      <span v-if="activeTab === 'receiver'" class="text-caption text-medium-emphasis">
        <v-icon icon="mdi-information-outline" size="15" class="mr-1" />
        Unpaid deliveries remain private to the sender until escrow payment is completed.
      </span>
    </div>

    <DataTable
      :headers="headers"
      :items="deliveries"
      :total-items="totalItems"
      :page="tablePage"
      :items-per-page="itemsPerPage"
      :loading="isLoading"
      :error="loadError"
      :empty-title="activeTab === 'sender' ? 'No outbound deliveries found' : 'No inbound deliveries yet'"
      :empty-description="
        activeTab === 'sender'
          ? 'Create a new delivery request to match with a nearby verified courier.'
          : 'Deliveries addressed to you will appear here as soon as the sender completes escrow payment.'
      "
      @update:page="tablePage = $event"
      @update:items-per-page="itemsPerPage = $event"
      @retry="fetchDeliveries"
    >
      <template #filters>
        <div class="d-flex align-center flex-wrap ga-2">
          <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis mr-1">
            Status:
          </span>
          <v-chip
            v-for="item in statusFilters"
            :key="item.value"
            size="small"
            :variant="activeStatus === item.value ? 'flat' : 'outlined'"
            :color="activeStatus === item.value ? 'primary' : 'secondary'"
            class="font-weight-semibold cursor-pointer"
            @click="switchStatus(item.value)"
          >
            {{ item.label }}
          </v-chip>
        </div>
      </template>

      <template #item.waybillId="{ item }">
        <RouterLink
          :to="`/deliveries/${(item as DeliveryResponse).id}`"
          class="font-mono text-body-2 font-weight-bold text-primary text-decoration-none"
        >
          #{{ (item as DeliveryResponse).id.slice(0, 8).toUpperCase() }}
        </RouterLink>
      </template>

      <template #item.route="{ item }">
        <div class="py-2 max-w-route">
          <div class="text-body-2 font-weight-semibold text-truncate">
            {{ (item as DeliveryResponse).pickup.address }}
          </div>
          <div class="text-caption text-medium-emphasis text-truncate">
            &rarr; {{ (item as DeliveryResponse).destination.address }}
          </div>
        </div>
      </template>

      <template #item.counterparty="{ item }">
        <div class="text-body-2 font-weight-semibold">
          {{
            activeTab === 'sender'
              ? (item as DeliveryResponse).receiver.fullName
              : (item as DeliveryResponse).sender.fullName
          }}
        </div>
        <div class="text-caption text-medium-emphasis">
          {{ activeTab === 'sender' ? 'Receiver' : 'Sender' }}
        </div>
      </template>

      <template #item.driver="{ item }">
        <div v-if="(item as DeliveryResponse).driver" class="d-flex align-center ga-2 py-1">
          <UserAvatar
            :avatar-url="(item as DeliveryResponse).driver!.avatarUrl"
            :full-name="(item as DeliveryResponse).driver!.fullName"
            :size="30"
            rounded="lg"
          />
          <span class="text-body-2 font-weight-medium">
            {{ (item as DeliveryResponse).driver!.fullName }}
          </span>
        </div>
        <span v-else class="text-medium-emphasis">—</span>
      </template>

      <template #item.packageSize="{ item }">
        <v-chip size="x-small" variant="outlined" class="font-mono">
          {{ (item as DeliveryResponse).packageSize }}
        </v-chip>
      </template>

      <template #item.deliveryFee="{ item }">
        <span class="font-mono text-body-2 font-weight-bold">
          {{ formatXaf((item as DeliveryResponse).deliveryFee) }}
        </span>
      </template>

      <template #item.status="{ item }">
        <StatusPill :status="(item as DeliveryResponse).status" size="small" />
      </template>

      <template #item.createdAt="{ item }">
        <span class="text-caption text-medium-emphasis">
          {{ formatDateTime((item as DeliveryResponse).createdAt) }}
        </span>
      </template>

      <template #item.actions="{ item }">
        <v-btn
          size="small"
          variant="tonal"
          color="primary"
          append-icon="mdi-arrow-right"
          :to="`/deliveries/${(item as DeliveryResponse).id}`"
        >
          View Waybill
        </v-btn>
      </template>
    </DataTable>
  </div>
</template>

<style scoped>
.max-w-route {
  max-width: 240px;
}
</style>
