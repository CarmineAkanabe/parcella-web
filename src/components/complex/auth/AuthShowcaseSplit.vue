<script setup lang="ts">
const trustFeatures = [
  {
    icon: 'mdi-shield-check-outline',
    color: 'success',
    title: 'Guaranteed Delivery',
    detail: 'Your payment is held safely until your package is delivered and confirmed.',
  },
  {
    icon: 'mdi-card-account-details-outline',
    color: 'primary',
    title: 'Verified Couriers',
    detail: 'Every driver is license-checked before they can accept deliveries.',
  },
  {
    icon: 'mdi-cash-refund',
    color: 'secondary',
    title: 'Refunds Granted',
    detail: 'Automatic refunds if a request is cancelled or declined before pickup.',
  },
]
</script>

<template>
  <v-container class="my-auto py-6 px-4 px-md-6 max-w-auth-split">
    <v-row class="align-stretch">
      <!-- Left Dark Rounded Showcase Card with Real Photographic Background Overlay (5 cols) -->
      <v-col cols="12" md="5" class="d-none d-md-flex">
        <v-sheet
          theme="dark"
          rounded="xl"
          class="auth-showcase w-100 d-flex flex-column justify-space-between pa-8 position-relative overflow-hidden"
        >
          <div class="auth-showcase__photo" aria-hidden="true" />
          <div class="auth-showcase__overlay" aria-hidden="true" />

          <div class="position-relative z-content">
            <div class="showcase-protocol-pill d-inline-flex align-center ga-2 px-3 py-1 mb-5 text-caption font-weight-bold">
              <v-icon icon="mdi-shield-check-outline" color="primary" size="15" />
              <span>Guaranteed Package Delivery</span>
            </div>

            <h1 class="text-h4 font-weight-bold mb-3 showcase-headline">
              Safe package delivery with secure Mobile Money payments.
            </h1>

            <p class="text-body-2 showcase-muted-text mb-6 lh-relaxed">
              Send and receive parcels with confidence. Your payment stays protected until physical handover is confirmed with a 6-digit code.
            </p>

            <div class="d-flex flex-column ga-3">
              <div
                v-for="item in trustFeatures"
                :key="item.title"
                class="pa-3.5 showcase-spec-card rounded-lg d-flex align-start ga-3"
              >
                <v-avatar :color="item.color" variant="tonal" rounded="lg" size="36" class="flex-shrink-0 mt-0.5">
                  <v-icon :icon="item.icon" size="18" />
                </v-avatar>
                <div>
                  <div class="text-subtitle-2 font-weight-bold text-white mb-0.5">
                    {{ item.title }}
                  </div>
                  <div class="text-caption showcase-muted-text lh-relaxed">
                    {{ item.detail }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-4 mt-6 showcase-footer position-relative z-content d-flex align-center justify-space-between text-caption">
            <span class="showcase-muted-text">Protected by 6-digit handover codes</span>
            <RouterLink to="/terms" class="text-primary font-weight-bold text-decoration-none">
              Terms &amp; Conditions &rarr;
            </RouterLink>
          </div>
        </v-sheet>
      </v-col>

      <!-- Right Auth Form Card Column (7 cols) -->
      <v-col cols="12" md="7" class="d-flex flex-column">
        <slot />
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.max-w-auth-split {
  max-width: 1180px;
}

.auth-showcase {
  background-color: var(--showcase-bg) !important;
  color: var(--showcase-fg) !important;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: var(--shadow-elevated);
}

.auth-showcase__photo {
  position: absolute;
  inset: 0;
  background-image: url('/images/hero-courier-douala.png');
  background-size: cover;
  background-position: center top;
  opacity: 0.22;
  filter: saturate(0.85) contrast(1.08);
  pointer-events: none;
}

.auth-showcase__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(23, 27, 33, 0.84) 0%,
    rgba(23, 27, 33, 0.94) 52%,
    rgba(23, 27, 33, 0.98) 100%
  );
  pointer-events: none;
}

.z-content {
  z-index: 2;
}

.showcase-muted-text {
  color: var(--showcase-muted);
}

.showcase-protocol-pill {
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--radius-sm);
}

.showcase-headline {
  line-height: 1.18;
  letter-spacing: -0.02em;
}

.lh-relaxed {
  line-height: 1.5;
}

.showcase-spec-card {
  background-color: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.showcase-footer {
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}
</style>
