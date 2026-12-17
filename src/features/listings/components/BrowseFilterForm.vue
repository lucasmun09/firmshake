<template>
  <div class="browse-filter-form" :class="{ 'browse-filter-form--mobile': mobile }">
    <header class="browse-filter-form__header">
      <div class="browse-filter-form__title-row">
        <h2 class="browse-filter-form__title">Filters</h2>
        <button
          v-if="showClear"
          type="button"
          class="browse-filter-form__clear"
          data-testid="browse-sidebar-clear-filters"
          @click="emit('clear')"
        >
          Clear
        </button>
      </div>
      <p v-if="pending" class="browse-filter-form__pending" role="status">
        Unapplied changes
      </p>
      <p v-else-if="showClear" class="browse-filter-form__applied" role="status">
        Filters applied to results
      </p>
    </header>

    <div class="browse-filter-form__body">
      <section class="filter-group" aria-labelledby="browse-filter-view">
        <h3 id="browse-filter-view" class="filter-group__heading">View</h3>
        <BrowseViewSelector
          :model-value="viewMode"
          :show-map="showMap"
          class="filter-control"
          @update:model-value="emit('update:viewMode', $event)"
        />
      </section>

      <section class="filter-group" aria-labelledby="browse-filter-distance">
        <h3 id="browse-filter-distance" class="filter-group__heading">Distance</h3>
        <BrowseGeoFilter
          :model-value="geoFilter"
          @update:model-value="emit('update:geoFilter', $event)"
          @apply="emit('geoApply')"
        />
      </section>

      <section class="filter-group" aria-labelledby="browse-filter-category">
        <h3 id="browse-filter-category" class="filter-group__heading">Category</h3>
        <slot name="category" />
      </section>

      <section class="filter-group" aria-labelledby="browse-filter-price">
        <h3 id="browse-filter-price" class="filter-group__heading">Price</h3>
        <div class="price-filter-row">
          <label class="price-field">
            <span class="price-field__label">Min</span>
            <ion-input
              :model-value="priceMin"
              type="number"
              inputmode="decimal"
              placeholder="Min"
              aria-label="Minimum price"
              class="price-field__input filter-control"
              @update:model-value="onPriceMin"
            />
          </label>
          <span class="price-filter-sep" aria-hidden="true">–</span>
          <label class="price-field">
            <span class="price-field__label">Max</span>
            <ion-input
              :model-value="priceMax"
              type="number"
              inputmode="decimal"
              placeholder="Max"
              aria-label="Maximum price"
              class="price-field__input filter-control"
              @update:model-value="onPriceMax"
            />
          </label>
        </div>
        <p
          v-if="priceError"
          class="filter-field-error"
          role="alert"
          data-testid="browse-price-range-error"
        >
          {{ priceError }}
        </p>
      </section>

      <section class="filter-group" aria-labelledby="browse-filter-sort">
        <h3 id="browse-filter-sort" class="filter-group__heading">Sort</h3>
        <ion-select
          :value="sort"
          :interface="selectInterface"
          class="sidebar-select filter-control"
          aria-label="Sort listings"
          @ionChange="onSortChange"
        >
          <ion-select-option value="newest">Newest</ion-select-option>
          <ion-select-option value="price_asc">Price: low to high</ion-select-option>
          <ion-select-option value="price_desc">Price: high to low</ion-select-option>
          <ion-select-option
            v-if="geoFilter.lat != null"
            value="distance"
          >
            Distance
          </ion-select-option>
        </ion-select>
      </section>
    </div>

    <footer class="browse-filter-form__footer">
      <ion-button
        expand="block"
        class="apply-filters-btn"
        :class="{ 'apply-filters-btn--ready': canApply }"
        :disabled="!canApply"
        :aria-busy="applying"
        @click="emit('apply')"
      >
        <ion-spinner v-if="applying" name="crescent" class="apply-filters-btn__spinner" />
        <span>{{ applying ? 'Applying…' : 'Apply filters' }}</span>
      </ion-button>
      <p v-if="!pending && !applying" class="browse-filter-form__footer-hint">
        Adjust filters, then apply to update results.
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonButton, IonInput, IonSelect, IonSelectOption, IonSpinner } from '@ionic/vue';

import { useIonSelectInterface } from '@/common/composables/useIonSelectInterface';
import BrowseGeoFilter from '@/features/listings/components/BrowseGeoFilter.vue';
import BrowseViewSelector from '@/features/listings/components/BrowseViewSelector.vue';
import type { GeoFilterState } from '@/features/listings/services/geoFilterStorage';
import type { BrowseViewMode } from '@/features/listings/types/browseViewMode';
import { validateBrowsePriceRange } from '@/features/listings/utils/browsePriceRange';
import type { BrowseSort } from '@/features/listings/services/browseSearchRequest';

const props = withDefaults(
  defineProps<{
    viewMode: BrowseViewMode;
    showMap?: boolean;
    geoFilter: GeoFilterState & { locating?: boolean };
    priceMin: string;
    priceMax: string;
    sort: BrowseSort;
    pending?: boolean;
    showClear?: boolean;
    applying?: boolean;
    mobile?: boolean;
  }>(),
  {
    showMap: false,
    pending: false,
    showClear: false,
    applying: false,
    mobile: false,
  },
);

const emit = defineEmits<{
  'update:viewMode': [value: BrowseViewMode];
  'update:geoFilter': [value: GeoFilterState & { locating?: boolean }];
  'update:priceMin': [value: string];
  'update:priceMax': [value: string];
  'update:sort': [value: BrowseSort];
  geoApply: [];
  apply: [];
  clear: [];
}>();

const { selectInterface } = useIonSelectInterface();

const priceError = computed(() =>
  validateBrowsePriceRange(props.priceMin, props.priceMax),
);

const canApply = computed(
  () =>
    !props.applying &&
    !priceError.value &&
    (props.pending || props.mobile),
);

function onPriceMin(value: string | number | null | undefined) {
  emit('update:priceMin', value == null ? '' : String(value));
}

function onPriceMax(value: string | number | null | undefined) {
  emit('update:priceMax', value == null ? '' : String(value));
}

function onSortChange(event: CustomEvent) {
  const value = event.detail?.value as BrowseSort | undefined;
  if (value && value !== props.sort) {
    emit('update:sort', value);
  }
}
</script>

<style scoped>
.browse-filter-form {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  gap: 0;
}

.browse-filter-form__header {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-bottom: var(--fs-space-sm);
  padding-bottom: var(--fs-space-sm);
  border-bottom: 1px solid var(--ion-color-step-150);
}

.browse-filter-form__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--fs-space-xs);
}

.browse-filter-form__title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ion-text-color);
  line-height: 1.2;
}

.browse-filter-form__clear {
  margin: 0;
  padding: 0.25rem 0.35rem;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--ion-color-primary);
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
}

.browse-filter-form__clear:focus-visible {
  outline: 2px solid var(--fs-focus-outline-color);
  outline-offset: 2px;
}

.browse-filter-form__pending,
.browse-filter-form__applied {
  margin: 0;
  font-size: 0.75rem;
  line-height: 1.3;
}

.browse-filter-form__pending {
  color: var(--ion-color-warning-shade, #b36200);
  font-weight: 600;
}

.browse-filter-form__applied {
  color: var(--ion-color-medium);
}

.browse-filter-form__body {
  display: flex;
  flex-direction: column;
  gap: var(--fs-section-gap);
  flex: 1 1 auto;
  min-height: 0;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: var(--fs-space-xs);
}

.filter-group__heading {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ion-color-medium-shade, var(--ion-color-medium));
}

.sidebar-select {
  width: 100%;
  max-width: 100%;
  min-height: 2.35rem;
  padding-inline: 0.45rem;
  border: 1px solid var(--ion-color-step-150);
  border-radius: 10px;
  background: var(--ion-background-color);
  --padding-start: 0.15rem;
  --padding-end: 0.15rem;
  font-size: 0.92rem;
}

.price-filter-row {
  display: flex;
  align-items: flex-end;
  gap: var(--fs-space-xs);
}

.price-field {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.price-field__label {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--ion-color-medium);
}

.price-field__input {
  min-width: 0;
  min-height: 2.35rem;
  padding-inline: var(--fs-space-xs);
  border: 1px solid var(--ion-color-step-150);
  border-radius: 10px;
  background: var(--ion-background-color);
  --padding-start: var(--fs-space-xs);
  --padding-end: var(--fs-space-xs);
  font-size: 0.88rem;
}

.price-filter-sep {
  flex-shrink: 0;
  padding-bottom: 0.55rem;
  color: var(--ion-color-medium);
  font-size: 0.85rem;
}

.filter-field-error {
  margin: 0;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--ion-color-danger-shade);
}

.browse-filter-form__footer {
  position: sticky;
  bottom: 0;
  z-index: 2;
  margin-top: var(--fs-space-md);
  padding-top: var(--fs-space-sm);
  border-top: 1px solid var(--ion-color-step-150);
  background: linear-gradient(
    to bottom,
    rgba(var(--ion-background-color-rgb, 255, 255, 255), 0.72) 0%,
    var(--ion-background-color) 28%
  );
}

.apply-filters-btn {
  margin: 0;
  --border-radius: 12px;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-transform: none;
  opacity: 0.55;
}

.apply-filters-btn--ready {
  opacity: 1;
}

.apply-filters-btn__spinner {
  width: 1rem;
  height: 1rem;
  margin-right: 0.4rem;
}

.browse-filter-form__footer-hint {
  margin: 0.4rem 0 0;
  font-size: 0.72rem;
  line-height: 1.35;
  color: var(--ion-color-medium);
  text-align: center;
}

.browse-filter-form--mobile .browse-filter-form__footer {
  padding-bottom: max(0.35rem, env(safe-area-inset-bottom, 0px));
}

:deep(.view-select) {
  width: 100%;
  max-width: 100%;
  min-height: 2.35rem;
  padding-inline: 0.45rem;
  border: 1px solid var(--ion-color-step-150);
  border-radius: 10px;
  background: var(--ion-background-color);
  --padding-start: 0.15rem;
  --padding-end: 0.15rem;
  font-size: 0.92rem;
}
</style>
