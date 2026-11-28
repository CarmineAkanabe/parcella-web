<script setup lang="ts">
import { ref } from 'vue'
import { ErrorBanner, UserAvatar } from '@/components/common'
import {
  lookupCustomerApi,
  receiverEmailLookupSchema,
  receiverPhoneLookupSchema,
  type UserLookupResponse,
} from '@/features/delivery'
import { ApiError } from '@/shared/api'
import { useFormErrors } from '@/shared/composables/useFormErrors'
import { useAuthStore } from '@/shared/stores/auth'

interface Props {
  modelValue: UserLookupResponse | null
  errorMessage?: string
}

defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [user: UserLookupResponse | null]
}>()

const authStore = useAuthStore()

const searchMode = ref<'email' | 'phone'>('email')
const emailInput = ref('')
const phoneInput = ref('237')
const isSearching = ref(false)
const lookupNotice = ref<{ type: 'warning' | 'error' | 'info'; text: string } | null>(null)

const emailValidator = useFormErrors(receiverEmailLookupSchema)
const phoneValidator = useFormErrors(receiverPhoneLookupSchema)

function switchMode(mode: 'email' | 'phone'): void {
  searchMode.value = mode
  lookupNotice.value = null
  emailValidator.clearAll()
  phoneValidator.clearAll()
}

async function handleLookup(): Promise<void> {
  lookupNotice.value = null

  if (searchMode.value === 'email') {
    const payload = { email: emailInput.value.trim() }
    if (!emailValidator.validate(payload)) return
  } else {
    const payload = { phone: phoneInput.value.trim() }
    if (!phoneValidator.validate(payload)) return
  }

  isSearching.value = true
  try {
    const found = await lookupCustomerApi(
      searchMode.value === 'email'
        ? { email: emailInput.value.trim() }
        : { phone: phoneInput.value.trim() },
    )

    if (found.id === authStore.user?.id) {
      emit('update:modelValue', null)
      lookupNotice.value = {
        type: 'warning',
        text: 'You cannot send a delivery to your own account. Please look up another registered customer.',
      }
      return
    }

    emit('update:modelValue', found)
  } catch (err: unknown) {
    emit('update:modelValue', null)
    if (err instanceof ApiError) {
      if (err.status === 404) {
        lookupNotice.value = {
          type: 'warning',
          text: 'No registered customer account matches that search. Make sure the recipient has registered as a Customer on Parcella.',
        }
        return
      }
      if (err.status === 409) {
        searchMode.value = 'email'
        lookupNotice.value = {
          type: 'info',
          text: 'Multiple customer accounts share that phone number. Please look up the recipient by their email address instead.',
        }
        return
      }
      if (err.status === 422) {
        if (searchMode.value === 'email') {
          emailValidator.setServerErrors(err)
        } else {
          phoneValidator.setServerErrors(err)
        }
        return
      }
    }
    lookupNotice.value = {
      type: 'error',
      text: err instanceof Error ? err.message : 'Could not complete recipient lookup.',
    }
  } finally {
    isSearching.value = false
  }
}

function clearRecipient(): void {
  emit('update:modelValue', null)
  lookupNotice.value = null
}
</script>

<template>
  <div class="d-flex flex-column ga-4">
    <div>
      <h3 class="text-subtitle-1 font-weight-bold mb-1">Find Registered Recipient</h3>
      <p class="text-body-2 text-medium-emphasis mb-0">
        For escrow security, the receiver must have a registered Customer account so they can receive the 6-digit delivery verification code.
      </p>
    </div>

    <ErrorBanner
      v-if="errorMessage"
      title="Recipient selection error"
      :detail="errorMessage"
      :retryable="false"
    />

    <!-- Selected Receiver Card -->
    <div
      v-if="modelValue"
      class="selected-receiver-card pa-4 rounded-lg d-flex flex-wrap align-center justify-space-between ga-3"
    >
      <div class="d-flex align-center ga-3">
        <UserAvatar :full-name="modelValue.fullName" :size="48" rounded="lg" color="success" />
        <div>
          <div class="d-flex align-center ga-2">
            <span class="text-subtitle-1 font-weight-bold">{{ modelValue.fullName }}</span>
            <v-chip size="x-small" color="success" variant="flat" class="font-weight-bold">
              VERIFIED RECIPIENT
            </v-chip>
          </div>
          <span class="font-mono text-caption text-medium-emphasis">
            Customer ID: CMR-CST-{{ modelValue.id.slice(0, 8).toUpperCase() }}
          </span>
        </div>
      </div>

      <v-btn
        variant="tonal"
        color="secondary"
        size="small"
        prepend-icon="mdi-account-switch-outline"
        @click="clearRecipient"
      >
        Change Recipient
      </v-btn>
    </div>

    <!-- Search Form -->
    <div v-else class="lookup-box pa-4 rounded-lg d-flex flex-column ga-4">
      <div class="d-flex align-center ga-2">
        <v-btn
          :variant="searchMode === 'email' ? 'flat' : 'tonal'"
          :color="searchMode === 'email' ? 'primary' : 'secondary'"
          size="small"
          prepend-icon="mdi-email-search-outline"
          @click="switchMode('email')"
        >
          Search by Email
        </v-btn>
        <v-btn
          :variant="searchMode === 'phone' ? 'flat' : 'tonal'"
          :color="searchMode === 'phone' ? 'primary' : 'secondary'"
          size="small"
          prepend-icon="mdi-phone-outline"
          @click="switchMode('phone')"
        >
          Search by Phone
        </v-btn>
      </div>

      <v-form novalidate @submit.prevent="handleLookup">
        <div v-if="searchMode === 'email'" class="d-flex flex-column flex-sm-row align-stretch align-sm-start ga-2">
          <div class="flex-grow-1">
            <label class="field-label">Recipient Email Address</label>
            <v-text-field
              v-model="emailInput"
              type="email"
              placeholder="alice.ngong@example.cm"
              prepend-inner-icon="mdi-email-outline"
              :disabled="isSearching"
              :error="Boolean(emailValidator.firstError('email'))"
              :error-messages="emailValidator.firstError('email')"
              @update:model-value="emailValidator.clearField('email')"
            />
          </div>
          <v-btn
            type="submit"
            color="primary"
            variant="flat"
            height="44"
            prepend-icon="mdi-magnify"
            :loading="isSearching"
            class="mt-sm-6 font-weight-bold px-5"
          >
            Find Customer
          </v-btn>
        </div>

        <div v-else class="d-flex flex-column flex-sm-row align-stretch align-sm-start ga-2">
          <div class="flex-grow-1">
            <label class="field-label">Recipient Preferred Contact Number (237...)</label>
            <v-text-field
              v-model="phoneInput"
              placeholder="237677894210"
              prepend-inner-icon="mdi-cellphone"
              class="font-mono"
              :disabled="isSearching"
              :error="Boolean(phoneValidator.firstError('phone'))"
              :error-messages="phoneValidator.firstError('phone')"
              @update:model-value="phoneValidator.clearField('phone')"
            />
          </div>
          <v-btn
            type="submit"
            color="primary"
            variant="flat"
            height="44"
            prepend-icon="mdi-magnify"
            :loading="isSearching"
            class="mt-sm-6 font-weight-bold px-5"
          >
            Find Customer
          </v-btn>
        </div>
      </v-form>

      <v-alert
        v-if="lookupNotice"
        :type="lookupNotice.type"
        variant="tonal"
        density="comfortable"
        class="text-body-2"
      >
        {{ lookupNotice.text }}
      </v-alert>
    </div>
  </div>
</template>

<style scoped>
.lookup-box {
  background-color: rgba(var(--v-theme-surface-variant), 0.35);
  border: 1px solid var(--border-subtle);
}

.selected-receiver-card {
  background-color: rgba(var(--v-theme-success), 0.08);
  border: 1.5px solid rgba(var(--v-theme-success), 0.45);
}
</style>
