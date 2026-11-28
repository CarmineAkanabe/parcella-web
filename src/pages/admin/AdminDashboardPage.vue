<script setup lang="ts">
import { formatXaf } from '@/shared/utils'
import { PageHeader, AppCard, StatusPill, EmptyState } from '@/components/common'
</script>

<template>
  <div>
    <PageHeader
      title="Admin Dashboard"
      subtitle="Review driver applications, monitor deliveries, and resolve disputes."
    >
      <template #status>
        <StatusPill status="APPROVED" />
      </template>
      <template #actions>
        <v-btn
          color="primary"
          variant="flat"
          prepend-icon="mdi-scale-balance"
          to="/admin/disputes"
        >
          Review Disputes
        </v-btn>
      </template>
    </PageHeader>

    <v-row class="mt-2">
      <v-col cols="12" md="4">
        <AppCard title="Pending Driver Reviews">
          <div class="d-flex align-center justify-space-between">
            <span class="text-h4 font-mono font-weight-bold text-primary">0</span>
            <StatusPill status="PENDING" size="small" />
          </div>
          <div class="text-caption text-medium-emphasis mt-1">
            Awaiting license verification
          </div>
        </AppCard>
      </v-col>
      <v-col cols="12" md="4">
        <AppCard title="Active Delivery Volume">
          <div class="text-h4 font-mono font-weight-bold">
            {{ formatXaf(0) }}
          </div>
          <div class="text-caption text-medium-emphasis mt-1">
            Across active deliveries in transit
          </div>
        </AppCard>
      </v-col>
      <v-col cols="12" md="4">
        <AppCard title="Open Disputes">
          <div class="d-flex align-center justify-space-between">
            <span class="text-h4 font-mono font-weight-bold">0</span>
            <StatusPill status="OPEN" size="small" />
          </div>
          <div class="text-caption text-medium-emphasis mt-1">
            Awaiting refund or payout decision
          </div>
        </AppCard>
      </v-col>
    </v-row>

    <AppCard
      class="mt-4"
      title="Recent Activity"
      subtitle="Driver verification decisions and dispute resolutions."
    >
      <EmptyState
        icon="mdi-shield-crown-outline"
        title="All operational queues clear"
        description="Driver verification dossiers and disputed waybills requiring adjudication will surface here."
        action-label="Inspect Driver Queue"
        @action="$router.push('/admin/drivers')"
      />
    </AppCard>
  </div>
</template>
