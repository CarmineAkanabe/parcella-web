<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { AppCard, PageHeader } from '@/components/common'
import DeliveryPackageStep from '@/components/complex/delivery/DeliveryPackageStep.vue'
import DeliveryQuoteStep from '@/components/complex/delivery/DeliveryQuoteStep.vue'
import DriverCandidateStep from '@/components/complex/delivery/DriverCandidateStep.vue'
import ReceiverLookupStep from '@/components/complex/delivery/ReceiverLookupStep.vue'
import LocationPicker from '@/components/complex/map/LocationPicker.vue'
import {
  createDeliveryApi,
  createDeliverySchema,
  step1LocationsSchema,
  step2PackageSchema,
  type DriverCandidate,
  type Location,
  type PackageSize,
  type UserLookupResponse,
} from '@/features/delivery'
import { ApiError } from '@/shared/api'
import { useFormErrors } from '@/shared/composables/useFormErrors'
import { useToast } from '@/shared/composables/useToast'
import { useAuthStore } from '@/shared/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

type WizardStep = 1 | 2 | 3 | 4 | 5
const step = ref<WizardStep>(1)

const pickup = ref<Location | null>(null)
const destination = ref<Location | null>(null)
const packageSize = ref<PackageSize>('SMALL')
const packageDescription = ref('')
const receiver = ref<UserLookupResponse | null>(null)
const selectedDriver = ref<DriverCandidate | null>(null)
const candidateRefreshKey = ref(0)
const isSubmitting = ref(false)

const pickupMapRef = ref<InstanceType<typeof LocationPicker> | null>(null)
const destMapRef = ref<InstanceType<typeof LocationPicker> | null>(null)

const fullValidator = useFormErrors(createDeliverySchema)
const step1Validator = useFormErrors(step1LocationsSchema)
const step2Validator = useFormErrors(step2PackageSchema)

const stepLabels: { num: WizardStep; title: string }[] = [
  { num: 1, title: 'Pickup & Destination' },
  { num: 2, title: 'Package Details' },
  { num: 3, title: 'Receiver Lookup' },
  { num: 4, title: 'Choose Driver' },
  { num: 5, title: 'Quote & Confirm' },
]

const hasRegisteredLocation = computed(() => Boolean(authStore.user?.registeredLocation))

watch(packageSize, () => {
  selectedDriver.value = null
})

function useMyRegisteredPickup(): void {
  const reg = authStore.user?.registeredLocation
  if (!reg) return
  pickup.value = { lat: reg.lat, lng: reg.lng, address: reg.address.slice(0, 255) }
  fullValidator.clearPrefix('pickup')
}

async function goToStep(target: WizardStep): Promise<void> {
  step.value = target
  if (target === 1) {
    await nextTick()
    pickupMapRef.value?.invalidateSize()
    destMapRef.value?.invalidateSize()
  }
}

function handleNextFromStep1(): void {
  const payload = { pickup: pickup.value, destination: destination.value }
  if (!step1Validator.validate(payload)) {
    fullValidator.errors.value = { ...step1Validator.errors.value }
    if (!pickup.value) fullValidator.errors.value['pickup.address'] = ['Click the pickup map to pin the origin location']
    if (!destination.value) fullValidator.errors.value['destination.address'] = ['Click the destination map to pin the drop-off location']
    return
  }
  fullValidator.clearPrefix('pickup')
  fullValidator.clearPrefix('destination')
  step.value = 2
}

function handleNextFromStep2(): void {
  const payload = { packageSize: packageSize.value, packageDescription: packageDescription.value.trim() }
  if (!step2Validator.validate(payload)) {
    fullValidator.errors.value = { ...step2Validator.errors.value }
    return
  }
  fullValidator.clearField('packageSize')
  fullValidator.clearField('packageDescription')
  step.value = 3
}

function handleNextFromStep3(): void {
  if (!receiver.value) {
    fullValidator.errors.value = { ...fullValidator.errors.value, receiverId: ['Please look up and confirm a registered customer as the recipient'] }
    return
  }
  fullValidator.clearField('receiverId')
  step.value = 4
}

function handleNextFromStep4(): void {
  if (!selectedDriver.value) {
    fullValidator.errors.value = { ...fullValidator.errors.value, driverId: ['Please select an available courier from the list'] }
    return
  }
  fullValidator.clearField('driverId')
  step.value = 5
}

async function handleCreateDelivery(): Promise<void> {
  if (!pickup.value || !destination.value || !receiver.value || !selectedDriver.value) return

  const payload = {
    pickup: { ...pickup.value, address: pickup.value.address.trim().slice(0, 255) },
    destination: { ...destination.value, address: destination.value.address.trim().slice(0, 255) },
    packageSize: packageSize.value,
    packageDescription: packageDescription.value.trim(),
    receiverId: receiver.value.id,
    driverId: selectedDriver.value.driverId,
  }

  if (!fullValidator.validate(payload)) return

  isSubmitting.value = true
  try {
    const created = await createDeliveryApi(payload)
    toast.success('Delivery request created! Your 6-digit pickup code is ready.')
    await router.push(`/deliveries/${created.id}`)
  } catch (err: unknown) {
    if (err instanceof ApiError && err.status === 409) {
      toast.warning('That courier is no longer available. Please choose another nearby courier.')
      selectedDriver.value = null
      candidateRefreshKey.value += 1
      step.value = 4
      return
    }
    fullValidator.setServerErrors(err)
    if (fullValidator.firstErrorForPrefix('pickup') || fullValidator.firstErrorForPrefix('destination')) await goToStep(1)
    else if (fullValidator.firstError('packageSize') || fullValidator.firstError('packageDescription')) step.value = 2
    else if (fullValidator.firstError('receiverId')) step.value = 3
    else if (fullValidator.firstError('driverId')) step.value = 4
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Escrow Dispatch Wizard"
      title="Create New Delivery Request"
      subtitle="Pin pickup and drop-off locations, select a verified courier, and lock in your quote."
      back-to="/customer/deliveries"
    />

    <!-- 5-Step Progress Bar -->
    <div class="stepper-bar pa-3 rounded-lg mt-3 mb-4 d-flex align-center justify-space-between flex-wrap ga-2">
      <div v-for="item in stepLabels" :key="item.num" class="d-flex align-center ga-2 step-pill px-3 py-2 rounded-lg" :class="{ 'step-pill--active': step === item.num, 'step-pill--done': step > item.num }">
        <v-avatar size="24" :color="step === item.num ? 'primary' : step > item.num ? 'success' : 'surface-variant'">
          <v-icon v-if="step > item.num" icon="mdi-check" size="14" />
          <span v-else class="font-mono text-caption font-weight-bold">{{ item.num }}</span>
        </v-avatar>
        <span class="text-caption font-weight-bold">{{ item.title }}</span>
      </div>
    </div>

    <AppCard :loading="isSubmitting">
      <!-- STEP 1: Pickup & Destination on Map -->
      <div v-if="step === 1" class="d-flex flex-column ga-5">
        <v-row dense>
          <v-col cols="12" lg="6">
            <div class="location-panel pa-4 rounded-lg h-100">
              <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
                <div class="d-flex align-center ga-2">
                  <v-icon icon="mdi-circle-slice-8" color="primary" size="20" />
                  <h3 class="text-subtitle-1 font-weight-bold">1A. Pickup Location (Origin)</h3>
                </div>
                <v-btn v-if="hasRegisteredLocation" size="x-small" variant="tonal" color="primary" prepend-icon="mdi-home-map-marker" @click="useMyRegisteredPickup">
                  Use My Registered Hub
                </v-btn>
              </div>
              <LocationPicker
                ref="pickupMapRef"
                :model-value="pickup"
                label="Pickup Landmark &amp; Street Address"
                :error-message="fullValidator.firstErrorForPrefix('pickup')"
                @update:model-value="pickup = $event; fullValidator.clearPrefix('pickup')"
              />
            </div>
          </v-col>
          <v-col cols="12" lg="6">
            <div class="location-panel pa-4 rounded-lg h-100">
              <div class="d-flex align-center ga-2 mb-3">
                <v-icon icon="mdi-map-marker-check" color="success" size="20" />
                <h3 class="text-subtitle-1 font-weight-bold">1B. Destination Location (Drop-Off)</h3>
              </div>
              <LocationPicker
                ref="destMapRef"
                :model-value="destination"
                label="Destination Landmark &amp; Street Address"
                :error-message="fullValidator.firstErrorForPrefix('destination')"
                @update:model-value="destination = $event; fullValidator.clearPrefix('destination')"
              />
            </div>
          </v-col>
        </v-row>
        <div class="d-flex justify-end">
          <v-btn color="primary" variant="flat" size="large" append-icon="mdi-arrow-right" class="font-weight-bold" @click="handleNextFromStep1">
            Continue to Package Details
          </v-btn>
        </div>
      </div>

      <!-- STEP 2: Package Size & Description -->
      <DeliveryPackageStep
        v-else-if="step === 2"
        :package-size="packageSize"
        :package-description="packageDescription"
        :description-error="fullValidator.firstError('packageDescription')"
        @update:package-size="packageSize = $event"
        @update:package-description="packageDescription = $event; fullValidator.clearField('packageDescription')"
        @back="goToStep(1)"
        @next="handleNextFromStep2"
      />

      <!-- STEP 3: Receiver Lookup -->
      <div v-else-if="step === 3" class="d-flex flex-column ga-5">
        <ReceiverLookupStep v-model="receiver" :error-message="fullValidator.firstError('receiverId')" @update:model-value="fullValidator.clearField('receiverId')" />
        <div class="d-flex align-center justify-space-between">
          <v-btn variant="tonal" color="secondary" prepend-icon="mdi-arrow-left" @click="step = 2">Back</v-btn>
          <v-btn color="primary" variant="flat" size="large" append-icon="mdi-arrow-right" :disabled="!receiver" class="font-weight-bold" @click="handleNextFromStep3">
            Continue to Courier Selection
          </v-btn>
        </div>
      </div>

      <!-- STEP 4: Choose Driver -->
      <div v-else-if="step === 4 && pickup" class="d-flex flex-column ga-5">
        <DriverCandidateStep
          v-model="selectedDriver"
          :pickup="pickup"
          :package-size="packageSize"
          :refresh-key="candidateRefreshKey"
          :error-message="fullValidator.firstError('driverId')"
          @update:model-value="fullValidator.clearField('driverId')"
        />
        <div class="d-flex align-center justify-space-between">
          <v-btn variant="tonal" color="secondary" prepend-icon="mdi-arrow-left" @click="step = 3">Back</v-btn>
          <v-btn color="primary" variant="flat" size="large" append-icon="mdi-arrow-right" :disabled="!selectedDriver" class="font-weight-bold" @click="handleNextFromStep4">
            Review Quote &amp; Confirm
          </v-btn>
        </div>
      </div>

      <!-- STEP 5: Quote Breakdown & Confirm -->
      <DeliveryQuoteStep
        v-else-if="step === 5 && pickup && destination && receiver && selectedDriver"
        :pickup="pickup"
        :destination="destination"
        :package-size="packageSize"
        :package-description="packageDescription.trim()"
        :receiver="receiver"
        :driver="selectedDriver"
        :is-submitting="isSubmitting"
        :submit-error="fullValidator.formError.value"
        @confirm="handleCreateDelivery"
        @back="step = 4"
        @edit-step="goToStep"
      />
    </AppCard>
  </div>
</template>

<style scoped>
.stepper-bar,
.location-panel {
  background-color: rgba(var(--v-theme-surface-variant), 0.35);
  border: 1px solid var(--border-subtle);
}

.step-pill--active {
  background-color: rgba(var(--v-theme-primary), 0.12);
  border: 1px solid rgba(var(--v-theme-primary), 0.45);
}

.step-pill--done {
  color: rgb(var(--v-theme-success));
}
</style>
