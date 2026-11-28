<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useThemeStore } from '@/shared/stores/theme'
import { useAuthStore } from '@/shared/stores/auth'
import { useToast } from '@/shared/composables/useToast'
import { StatusPill, UserAvatar } from '@/components/common'

const emit = defineEmits<{
  'toggle-mobile': []
}>()

const route = useRoute()
const router = useRouter()
const { mdAndUp } = useDisplay()
const themeStore = useThemeStore()
const authStore = useAuthStore()
const toast = useToast()

const pageTitle = computed(() => {
  return (route.meta.title as string | undefined) ?? 'Dashboard'
})

const activeRole = computed(() => authStore.role ?? 'CUSTOMER')
const driverSummary = computed(() => authStore.user?.driver ?? null)

const roleLabel = computed(() => {
  switch (activeRole.value) {
    case 'DRIVER':
      return 'Courier'
    case 'ADMIN':
      return 'Administrator'
    default:
      return 'Customer'
  }
})

async function handleLogout(): Promise<void> {
  authStore.clearSession()
  toast.info('You have been signed out.')
  await router.push({ name: 'login' })
}
</script>

<template>
  <v-app-bar flat height="64" class="header-shell">
    <div class="header-inner w-100 h-100 px-3 px-md-6 d-flex align-center justify-space-between ga-3">
      <!-- Left: Hamburger + Page Title + Role Pill -->
      <div class="d-flex align-center ga-3 min-w-0">
        <v-btn
          v-if="!mdAndUp"
          icon="mdi-menu"
          variant="text"
          size="small"
          aria-label="Open navigation menu"
          class="flex-shrink-0"
          @click="emit('toggle-mobile')"
        />

        <span class="text-subtitle-1 font-weight-bold text-high-emphasis text-truncate">
          {{ pageTitle }}
        </span>

        <div class="header-sep d-none d-md-block flex-shrink-0" />

        <div class="d-none d-md-flex align-center ga-2 flex-shrink-0 whitespace-nowrap">
          <StatusPill :status="activeRole" size="x-small" />
          <StatusPill
            v-if="driverSummary"
            :status="driverSummary.verificationStatus"
            size="x-small"
          />
        </div>
      </div>

      <!-- Right: Theme Toggle + Notifications + User Menu -->
      <div class="d-flex align-center ga-2 flex-shrink-0 whitespace-nowrap">
        <v-btn
          variant="text"
          size="small"
          :icon="themeStore.isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
          aria-label="Toggle color theme"
          @click="themeStore.toggleTheme()"
        />

        <v-btn
          variant="text"
          size="small"
          icon="mdi-bell-outline"
          to="/notifications"
          aria-label="Notifications"
        />

        <div class="header-sep d-none d-sm-block flex-shrink-0" />

        <v-menu location="bottom end" offset="8">
          <template #activator="{ props }">
            <button
              v-bind="props"
              type="button"
              class="user-menu-trigger d-flex align-center ga-2 px-2 py-1 rounded-lg flex-shrink-0"
              aria-label="Account menu"
            >
              <UserAvatar
                :avatar-url="authStore.user?.avatarUrl"
                :full-name="authStore.user?.fullName"
                :size="32"
                rounded="lg"
                class="flex-shrink-0"
              />
              <div class="d-none d-sm-flex flex-column text-left">
                <div class="d-flex align-center ga-1">
                  <span class="text-caption font-weight-bold text-high-emphasis text-truncate max-w-name">
                    {{ authStore.user?.fullName ?? 'Account' }}
                  </span>
                  <span v-if="driverSummary" class="text-caption font-mono text-primary font-weight-bold">
                    ★ {{ driverSummary.averageRating.toFixed(1) }}
                  </span>
                </div>
                <span class="text-medium-emphasis user-role-sub">
                  {{ roleLabel }}
                </span>
              </div>
              <v-icon icon="mdi-chevron-down" size="16" class="text-medium-emphasis d-none d-sm-inline" />
            </button>
          </template>

          <v-list density="compact" min-width="210" rounded="lg" class="pa-2">
            <div class="px-3 py-2">
              <div class="text-body-2 font-weight-bold">
                {{ authStore.user?.fullName ?? 'Parcella User' }}
              </div>
              <div class="text-caption text-medium-emphasis text-truncate">
                {{ authStore.user?.email ?? '' }}
              </div>
            </div>
            <v-divider class="my-1" />
            <v-list-item
              prepend-icon="mdi-account-circle-outline"
              title="Profile & Settings"
              to="/profile"
              rounded="md"
            />
            <v-list-item
              prepend-icon="mdi-bell-outline"
              title="Notifications"
              to="/notifications"
              rounded="md"
            />
            <v-list-item
              prepend-icon="mdi-file-document-outline"
              title="Terms & Conditions"
              to="/terms"
              rounded="md"
            />
            <v-divider class="my-1" />
            <v-list-item
              prepend-icon="mdi-logout"
              title="Sign Out"
              rounded="md"
              base-color="error"
              @click="handleLogout"
            />
          </v-list>
        </v-menu>
      </div>
    </div>
  </v-app-bar>
</template>

<style scoped>
.header-shell {
  background-color: rgb(var(--v-theme-surface));
  border-bottom: 1px solid var(--border-subtle);
}

.whitespace-nowrap {
  white-space: nowrap;
}

.header-sep {
  width: 1px;
  height: 18px;
  background-color: var(--border-subtle);
}

.user-menu-trigger {
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}

.user-menu-trigger:hover {
  background-color: rgb(var(--v-theme-surface-variant));
  border-color: var(--border-subtle);
}

.user-role-sub {
  font-size: 11px;
  line-height: 1.2;
}

.max-w-name {
  max-width: 150px;
}
</style>
