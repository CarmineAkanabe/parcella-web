<script setup lang="ts">
import { AppCard } from '@/components/common'
import LandingHeroSection from '@/components/complex/marketing/LandingHeroSection.vue'
import LandingDualValueSection from '@/components/complex/marketing/LandingDualValueSection.vue'
import LandingMobileAppBanner from '@/components/complex/marketing/LandingMobileAppBanner.vue'

const deliverySteps = [
  {
    step: 'Step 1',
    icon: 'mdi-shield-check-outline',
    title: 'Book & Pay Securely',
    detail: 'Choose your pickup and drop-off points, pick a verified courier, and pay with Mobile Money.',
  },
  {
    step: 'Step 2',
    icon: 'mdi-dialpad',
    title: 'Share Pickup Code',
    detail: 'Give the courier your 6-digit pickup code when they arrive to collect your package.',
  },
  {
    step: 'Step 3',
    icon: 'mdi-check-decagram-outline',
    title: 'Guaranteed Delivery',
    detail: 'The receiver shares their 6-digit delivery code at drop-off and the courier gets paid.',
  },
]
</script>

<template>
  <div class="landing-page">
    <!-- SECTION 1: Hero with Real Photography & Sample Delivery Card -->
    <LandingHeroSection />

    <!-- SECTION 2: Simple 3-Step How It Works -->
    <div class="section-stone py-10 py-md-12">
      <v-container class="px-4 px-md-8 max-w-landing">
        <div class="mb-6">
          <div class="text-caption text-primary font-weight-bold text-uppercase mb-1">
            Simple 3-Step Delivery
          </div>
          <h2 class="text-h4 font-weight-extrabold text-high-emphasis mb-1">
            How Parcella Works
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            No complicated paperwork — just three clear steps from pickup to payment.
          </p>
        </div>

        <v-row>
          <v-col v-for="item in deliverySteps" :key="item.step" cols="12" md="4">
            <AppCard class="fill-height">
              <div class="d-flex align-center justify-space-between mb-3">
                <v-chip size="x-small" color="primary" variant="tonal" class="font-weight-bold">
                  {{ item.step }}
                </v-chip>
                <v-icon :icon="item.icon" color="primary" size="22" />
              </div>
              <h3 class="text-subtitle-1 font-weight-bold mb-2">{{ item.title }}</h3>
              <p class="text-body-2 text-medium-emphasis lh-relaxed mb-0">{{ item.detail }}</p>
            </AppCard>
          </v-col>
        </v-row>
      </v-container>
    </div>

    <!-- SECTION 3: Senders vs Couriers -->
    <LandingDualValueSection />

    <!-- SECTION 4: Android & iOS Mobile App Download Section (v2 Preview) -->
    <LandingMobileAppBanner />
  </div>
</template>

<style scoped>
.max-w-landing {
  max-width: 1200px;
}

.lh-relaxed {
  line-height: 1.55;
}

.section-stone {
  background-color: rgba(var(--v-theme-surface-variant), 0.5);
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
</style>
