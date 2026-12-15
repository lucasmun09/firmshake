<template>
  <div class="fs-empty-state" role="status">
    <div v-if="$slots.icon" class="fs-empty-state__icon">
      <slot name="icon" />
    </div>
    <h2 class="fs-empty-state__title">{{ title }}</h2>
    <p v-if="body" class="fs-empty-state__body">{{ body }}</p>
    <div v-if="$slots.actions || primaryLabel" class="fs-empty-state__actions">
      <slot name="actions">
        <ion-button
          v-if="primaryLabel"
          fill="outline"
          class="fs-empty-state__cta"
          @click="$emit('primary')"
        >
          {{ primaryLabel }}
        </ion-button>
        <ion-button
          v-if="secondaryLabel"
          fill="clear"
          class="fs-empty-state__secondary"
          @click="$emit('secondary')"
        >
          {{ secondaryLabel }}
        </ion-button>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonButton } from '@ionic/vue';

/**
 * Saved-empty pattern: centered title + hint + outlined primary CTA.
 */
defineProps<{
  title: string;
  body?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
}>();

defineEmits<{
  primary: [];
  secondary: [];
}>();
</script>

<style scoped>
.fs-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--fs-space-12) var(--fs-gutter);
  min-height: 12rem;
}

.fs-empty-state__icon {
  margin-bottom: var(--fs-space-4);
  color: var(--fs-color-medium);
}

.fs-empty-state__title {
  margin: 0;
  font-size: var(--fs-text-lg);
  font-weight: var(--fs-weight-semibold);
  line-height: var(--fs-leading-tight);
  color: var(--fs-color-dark);
}

.fs-empty-state__body {
  margin: var(--fs-space-3) 0 0;
  max-width: 22rem;
  font-size: var(--fs-text-sm);
  line-height: var(--fs-leading-normal);
  color: var(--fs-color-medium-shade);
}

.fs-empty-state__actions {
  margin-top: var(--fs-space-6);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--fs-space-2);
}

.fs-empty-state__cta {
  --border-radius: var(--fs-control-radius);
  min-height: 2.75rem;
  margin: 0;
}
</style>
