<script setup lang="ts">
import { AppLogo } from '@/components/common'
</script>

<template>
  <footer class="footer-shell px-4 px-md-8 py-8">
    <div class="max-w-footer mx-auto">
      <v-row class="pb-6">
        <v-col cols="12" md="5" class="d-flex flex-column ga-3">
          <RouterLink to="/" class="text-decoration-none d-inline-flex">
            <AppLogo size="md" subtitle="Guaranteed Package Delivery" />
          </RouterLink>
          <p class="text-body-2 text-medium-emphasis mb-0 max-w-desc">
            Safe, reliable package delivery across Cameroon with secure Mobile Money payments,
            6-digit delivery codes, and guaranteed refunds.
          </p>
        </v-col>

        <v-col cols="6" sm="4" md="3">
          <div class="text-caption font-weight-bold text-uppercase text-high-emphasis mb-3">
            Navigation
          </div>
          <div class="d-flex flex-column ga-2 text-body-2">
            <RouterLink to="/" class="footer-link text-decoration-none">Home</RouterLink>
            <RouterLink to="/about" class="footer-link text-decoration-none">About Us</RouterLink>
            <RouterLink to="/terms" class="footer-link text-decoration-none">Terms &amp; Conditions</RouterLink>
          </div>
        </v-col>

        <v-col cols="6" sm="4" md="4">
          <div class="text-caption font-weight-bold text-uppercase text-high-emphasis mb-3">
            Account
          </div>
          <div class="d-flex flex-column ga-2 text-body-2">
            <RouterLink to="/login" class="footer-link text-decoration-none">Sign In</RouterLink>
            <RouterLink to="/register" class="footer-link text-decoration-none">Create Account</RouterLink>
            <a
              href="https://github.com/CarmineAkanabe"
              target="_blank"
              rel="noopener noreferrer"
              class="footer-link text-decoration-none d-inline-flex align-center ga-1"
            >
              <v-icon icon="mdi-github" size="16" />
              <span>github.com/CarmineAkanabe</span>
            </a>
          </div>
        </v-col>
      </v-row>

      <div class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-2 text-caption text-medium-emphasis pt-3 footer-bottom">
        <div>
          © 2026 Parcella Cameroon. All rights reserved.
        </div>
        <div class="d-flex flex-wrap align-center ga-3">
          <RouterLink to="/terms" class="footer-link text-decoration-none">Terms &amp; Conditions</RouterLink>
          <span>·</span>
          <RouterLink to="/terms" class="footer-link text-decoration-none">Refund Policy</RouterLink>
          <span>·</span>
          <RouterLink to="/about" class="footer-link text-decoration-none">About Parcella</RouterLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-shell {
  background-color: rgb(var(--v-theme-surface));
  border-top: 1px solid var(--border-subtle);
}

.max-w-footer {
  max-width: 1240px;
}

.max-w-desc {
  max-width: 400px;
  line-height: 1.55;
}

.footer-bottom {
  border-top: 1px solid var(--border-subtle);
}

.footer-link {
  color: rgb(var(--v-theme-on-surface-variant));
  transition: color var(--transition-fast);
}

.footer-link:hover {
  color: rgb(var(--v-theme-primary));
}
</style>
