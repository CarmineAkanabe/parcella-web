<script setup lang="ts">
import { AppCard } from '@/components/common'

const termsSections = [
  {
    icon: 'mdi-shield-check-outline',
    title: '1. Guaranteed Delivery & Secure Payments',
    points: [
      'When you book a delivery on Parcella, your Mobile Money payment is held securely by the platform until the delivery is completed.',
      'Couriers can see that the delivery fee is secured before they travel to pick up your package.',
      'Once the package is delivered and confirmed, the payment is released to the courier’s wallet.',
    ],
  },
  {
    icon: 'mdi-dialpad',
    title: '2. 6-Digit Pickup & Delivery Codes',
    points: [
      'Every delivery generates two separate 6-digit verification codes: a Pickup Code (shown only to the sender) and a Delivery Code (shown only to the receiver).',
      'The sender shares the Pickup Code with the courier only when handing over the package.',
      'The receiver shares the Delivery Code with the courier only when receiving the package at the destination.',
      'Never share your code over the phone before the courier is physically present.',
    ],
  },
  {
    icon: 'mdi-cash-refund',
    title: '3. Cancellations & Refunds Granted',
    points: [
      'Refunds are granted if a delivery is cancelled before pickup, if the chosen courier rejects the request, or if the request expires without a response.',
      'Because Mobile Money operators charge a small network processing fee on transactions, refunds are returned minus a small processing deduction (typically 5%).',
      'Once a package has been picked up and the Pickup Code has been verified, the delivery cannot be cancelled unilaterally. Any issue after pickup is handled through Dispute Support.',
    ],
  },
  {
    icon: 'mdi-motorbike',
    title: '4. Courier Verification, Vehicles & Wallet Payouts',
    points: [
      'All couriers must upload a valid driver’s license and receive administrator approval before going online or appearing in customer searches.',
      'Couriers must keep their active vehicle category (Bike, Motorbike, Car, or Van) accurate so they only receive parcels that fit their capacity.',
      'Completed delivery earnings accumulate in the courier’s wallet (minus a small platform service commission) and can be withdrawn to Mobile Money from 100 XAF upwards.',
    ],
  },
  {
    icon: 'mdi-scale-balance',
    title: '5. Dispute Support & Fair Resolution',
    points: [
      'If a package arrives damaged or a handover cannot be completed, either the sender or the courier may open a dispute before final completion.',
      'While a dispute is open, the delivery funds remain safely paused.',
      'Platform administrators review the pickup and delivery code history alongside both parties’ notes to issue a fair refund to the customer or payout to the courier.',
    ],
  },
]
</script>

<template>
  <v-container class="py-8 py-md-12 px-4 px-md-8 max-w-terms">
    <div class="mb-8">
      <v-chip size="small" color="primary" variant="tonal" class="font-weight-bold mb-3">
        Platform Policies
      </v-chip>
      <h1 class="text-h3 font-weight-extrabold text-high-emphasis mb-2">
        Terms &amp; Conditions
      </h1>
      <p class="text-body-1 text-medium-emphasis mb-0 max-w-sub">
        Clear rules on how Parcella protects your payments, verifies package handovers, and handles refunds.
      </p>
    </div>

    <div class="d-flex flex-column ga-5">
      <AppCard v-for="section in termsSections" :key="section.title">
        <div class="d-flex align-center ga-3 mb-3">
          <v-avatar color="primary" variant="tonal" rounded="lg" size="40">
            <v-icon :icon="section.icon" size="20" />
          </v-avatar>
          <h2 class="text-h6 font-weight-bold mb-0">{{ section.title }}</h2>
        </div>

        <div class="d-flex flex-column ga-2 pl-1">
          <div
            v-for="point in section.points"
            :key="point"
            class="d-flex align-start ga-2 text-body-2 text-medium-emphasis lh-relaxed"
          >
            <v-icon icon="mdi-check-circle-outline" color="success" size="18" class="mt-1 flex-shrink-0" />
            <span>{{ point }}</span>
          </div>
        </div>
      </AppCard>
    </div>

    <div class="mt-8 pa-5 rounded-lg terms-cta d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-4">
      <div>
        <div class="text-subtitle-1 font-weight-bold">Ready to send or deliver a package?</div>
        <div class="text-body-2 text-medium-emphasis">
          Create your account in under a minute.
        </div>
      </div>
      <div class="d-flex align-center ga-3">
        <v-btn variant="tonal" color="secondary" to="/about">
          About Us
        </v-btn>
        <v-btn color="primary" variant="flat" to="/register" class="font-weight-bold">
          Get Started
        </v-btn>
      </div>
    </div>
  </v-container>
</template>

<style scoped>
.max-w-terms {
  max-width: 960px;
}

.max-w-sub {
  max-width: 640px;
}

.lh-relaxed {
  line-height: 1.55;
}

.terms-cta {
  background-color: rgba(var(--v-theme-surface-variant), 0.5);
  border: 1px solid var(--border-subtle);
}
</style>
