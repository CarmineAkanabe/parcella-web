<script setup lang="ts">
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/shared/stores/auth'
import { StatusPill, AppLogo } from '@/components/common'
import { getPrimaryNavForRole, SECONDARY_NAV_ITEMS } from './navConfig'

const { mdAndUp } = useDisplay()
const authStore = useAuthStore()

const primaryItems = computed(() => getPrimaryNavForRole(authStore.role))
const driverSummary = computed(() => authStore.user?.driver ?? null)
</script>

<template>
  <v-navigation-drawer
    :model-value="mdAndUp"
    :permanent="mdAndUp"
    width="256"
    class="sidebar-shell"
  >
    <div class="pa-4 sidebar-brand">
      <RouterLink to="/" class="text-decoration-none d-inline-flex">
        <AppLogo size="md" subtitle="Guaranteed Delivery" />
      </RouterLink>
    </div>

    <v-divider />

    <div class="px-4 pt-4 pb-1">
      <span class="sidebar-section-label text-uppercase text-medium-emphasis">
        Navigation
      </span>
    </div>

    <v-list nav density="compact" class="px-3">
      <v-list-item
        v-for="item in primaryItems"
        :key="item.routeName"
        :to="item.to"
        :prepend-icon="item.icon"
        :title="item.title"
        :exact="item.to === '/customer' || item.to === '/driver' || item.to === '/admin'"
        color="primary"
        rounded="lg"
        class="mb-1 sidebar-nav-item"
      />
    </v-list>

    <div class="px-4 pt-3 pb-1">
      <span class="sidebar-section-label text-uppercase text-medium-emphasis">
        Account
      </span>
    </div>

    <v-list nav density="compact" class="px-3">
      <v-list-item
        v-for="item in SECONDARY_NAV_ITEMS"
        :key="item.routeName"
        :to="item.to"
        :prepend-icon="item.icon"
        :title="item.title"
        color="primary"
        rounded="lg"
        class="mb-1 sidebar-nav-item"
      />
    </v-list>

    <template #append>
      <v-divider />
      <div class="pa-3">
        <div
          v-if="driverSummary"
          class="px-3 py-2 rounded-lg sidebar-status-box d-flex align-center justify-space-between"
        >
          <span class="text-caption font-weight-semibold text-medium-emphasis">Status</span>
          <StatusPill :status="driverSummary.availabilityStatus" size="x-small" />
        </div>

        <div class="d-flex align-center justify-space-between px-2 pt-2 text-caption text-medium-emphasis">
          <RouterLink to="/terms" class="footer-link text-decoration-none">
            Terms &amp; Conditions
          </RouterLink>
          <span>·</span>
          <RouterLink to="/about" class="footer-link text-decoration-none">
            About
          </RouterLink>
        </div>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<style scoped>
.sidebar-shell {
  background-color: rgb(var(--v-theme-surface));
  border-right: 1px solid var(--border-subtle);
}

.sidebar-section-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.sidebar-nav-item :deep(.v-list-item-title) {
  font-size: 13.5px !important;
  font-weight: 500;
}

.sidebar-status-box {
  background-color: rgba(var(--v-theme-surface-variant), 0.45);
  border: 1px solid var(--border-subtle);
}

.footer-link {
  color: rgb(var(--v-theme-on-surface-variant));
}

.footer-link:hover {
  color: rgb(var(--v-theme-primary));
}
</style>
