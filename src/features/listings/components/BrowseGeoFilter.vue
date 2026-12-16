<template>
  <div class="browse-geo-filter">
    <div
      class="geo-status"
      :class="{
        'geo-status--active': Boolean(centerLabel) && !geoError && !isLocating,
        'geo-status--error': Boolean(geoError),
        'geo-status--empty': !centerLabel && !geoError && !isLocating,
      }"
      role="status"
    >
      <p v-if="isLocating" class="geo-status__text">Finding your location…</p>
      <template v-else-if="geoError">
        <p class="geo-status__text">{{ geoError }}</p>
        <p class="geo-status__recovery">Check location permission, then try again.</p>
      </template>
      <p v-else-if="centerLabel" class="geo-status__text">Near {{ centerLabel }}</p>
      <p v-else class="geo-status__text">No location set — search nearby once you pick one.</p>
    </div>

    <div class="radius-block">
      <ion-select
        :value="modelValue.radiusMiles"
        :interface="selectInterface"
        class="radius-select filter-control"
        aria-label="Search radius in miles"
        @ionChange="onRadiusChange"
      >
        <ion-select-option
          v-for="option in RADIUS_OPTIONS_MILES"
          :key="option"
          :value="option"
        >
          Within {{ option }} mi
        </ion-select-option>
      </ion-select>
    </div>

    <div class="location-actions">
      <ion-button
        expand="block"
        fill="outline"
        size="small"
        class="location-btn"
        :disabled="isLocating"
        @click="useMyLocation"
      >
        {{ isLocating ? 'Locating…' : 'Use my location' }}
      </ion-button>
    </div>

    <div class="address-block">
      <AddressAutocomplete
        :model-value="addressLocation"
        label="Address"
        placeholder="Search an address"
        :show-current-location="false"
        dense
        @update:model-value="onAddressSelected"
      />
    </div>

    <ion-note v-if="!apiConfigured" class="api-hint">
      Distance search uses cached listings when the API is unavailable; results may be incomplete.
    </ion-note>

    <button
      v-if="hasActiveCenter"
      type="button"
      class="clear-distance"
      @click="clearFilter"
    >
      Clear distance
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonButton,
  IonNote,
  IonSelect,
  IonSelectOption,
} from '@ionic/vue';

import { useIonSelectInterface } from '@/common/composables/useIonSelectInterface';
import AddressAutocomplete from '@/components/AddressAutocomplete.vue';

const { selectInterface } = useIonSelectInterface();
import {
  getCurrentCoordinates,
  getGeolocationErrorMessage,
} from '@/common/services/locationTracking';
import {
  parseCityRegionFromAddress,
  type GeoFilterState,
} from '@/features/listings/services/geoFilterStorage';
import {
  normalizeRadiusMiles,
  RADIUS_OPTIONS_MILES,
} from '@/features/listings/utils/geoDistance';
import { logGeoFilterInputChanged } from '@/features/listings/utils/geoDebugLog';
import type { MeetupLocation } from '@/features/meetups/types/meetupLocation';
import { isApiConfigured } from '@/utils/apiBaseUrl';
import { reverseGeocodeCoordinates, reverseGeocodeCityRegion, isGoogleMapsConfigured } from '@/utils/googleMaps';

const props = defineProps<{
  modelValue: GeoFilterState & { locating?: boolean };
  /** When set, location/address picks use this radius (e.g. map view default 5 mi). */
  defaultLocationRadiusMiles?: number | null;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: GeoFilterState & { locating?: boolean }];
  apply: [];
}>();

const geoError = ref('');
const locatingLocally = ref(false);
const apiConfigured = isApiConfigured();
let radiusDebounceTimer: ReturnType<typeof setTimeout> | undefined;

const isLocating = computed(
  () => locatingLocally.value || Boolean(props.modelValue.locating),
);

const centerLabel = computed(() => {
  if (props.modelValue.label) {
    return props.modelValue.label;
  }
  if (props.modelValue.lat != null && props.modelValue.lng != null) {
    return 'your location';
  }
  return '';
});

const hasActiveCenter = computed(
  () => props.modelValue.lat != null && props.modelValue.lng != null,
);

const addressLocation = computed<MeetupLocation | null>(() => {
  if (props.modelValue.lat == null || props.modelValue.lng == null) {
    return null;
  }

  return {
    address: props.modelValue.label || 'Selected location',
    lat: props.modelValue.lat,
    lng: props.modelValue.lng,
  };
});

function emitState(patch: Partial<GeoFilterState & { locating?: boolean }>) {
  const next = { ...props.modelValue, enabled: true, ...patch };
  emit('update:modelValue', next);
}

function onRadiusChange(event: CustomEvent) {
  const radiusMiles = normalizeRadiusMiles(Number(event.detail.value));
  const next = { ...props.modelValue, enabled: true, radiusMiles };
  logGeoFilterInputChanged(next, 'radius');
  emitState({ radiusMiles });

  if (radiusDebounceTimer) {
    clearTimeout(radiusDebounceTimer);
  }
  radiusDebounceTimer = setTimeout(() => {
    if (hasActiveCenter.value) {
      emit('apply');
    }
  }, 300);
}

function resolveLocationRadiusMiles(): number {
  if (props.defaultLocationRadiusMiles != null) {
    return normalizeRadiusMiles(props.defaultLocationRadiusMiles);
  }

  return props.modelValue.radiusMiles;
}

function resolveCenterFromGeolocation() {
  locatingLocally.value = true;
  emitState({ locating: true });
  geoError.value = '';

  const coordsPromise = getCurrentCoordinates();

  void coordsPromise
    .then(async (coords) => {
      let label = 'Your location';
      let city = '';
      let region = '';

      if (isGoogleMapsConfigured()) {
        try {
          label = await reverseGeocodeCoordinates(coords.lat, coords.lng);
          const cityRegion = await reverseGeocodeCityRegion(coords.lat, coords.lng);
          city = cityRegion.city ?? '';
          region = cityRegion.region ?? '';
        } catch {
          // Keep generic label when reverse geocode fails.
        }
      }

      const next = {
        ...props.modelValue,
        enabled: true,
        lat: coords.lat,
        lng: coords.lng,
        label,
        city,
        region,
        radiusMiles: resolveLocationRadiusMiles(),
        locating: false,
      };
      logGeoFilterInputChanged(next, 'geolocation');
      emitState({
        lat: coords.lat,
        lng: coords.lng,
        label,
        city,
        region,
        radiusMiles: resolveLocationRadiusMiles(),
        locating: false,
      });
      emit('apply');
    })
    .catch((error: unknown) => {
      geoError.value = getGeolocationErrorMessage(error);
      emitState({ locating: false });
    })
    .finally(() => {
      locatingLocally.value = false;
    });
}

function useMyLocation() {
  resolveCenterFromGeolocation();
}

function onAddressSelected(location: MeetupLocation | null) {
  geoError.value = '';

  if (!location) {
    const cleared = {
      ...props.modelValue,
      enabled: true,
      lat: null,
      lng: null,
      label: '',
      city: '',
      region: '',
    };
    logGeoFilterInputChanged(cleared, 'address', { addressCleared: true });
    emitState({ lat: null, lng: null, label: '', city: '', region: '' });
    return;
  }

  const shortLabel = shortenAddressLabel(location.address);
  const { city, region } = parseCityRegionFromAddress(location.address);
  const radiusMiles = resolveLocationRadiusMiles();
  const next = {
    ...props.modelValue,
    enabled: true,
    lat: location.lat,
    lng: location.lng,
    label: shortLabel,
    city,
    region,
    radiusMiles,
    locating: false,
  };
  logGeoFilterInputChanged(next, 'address', {
    fullAddress: location.address,
  });
  emitState({
    lat: location.lat,
    lng: location.lng,
    label: shortLabel,
    city,
    region,
    radiusMiles,
    locating: false,
  });
  emit('apply');
}

function shortenAddressLabel(address: string): string {
  const parts = address.split(',').map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]}, ${parts[1]}`;
  }
  return address;
}

function clearFilter() {
  geoError.value = '';
  const next = {
    ...props.modelValue,
    enabled: true,
    lat: null,
    lng: null,
    label: '',
    city: '',
    region: '',
    locating: false,
  };
  logGeoFilterInputChanged(next, 'clear');
  emitState({
    lat: null,
    lng: null,
    label: '',
    city: '',
    region: '',
    locating: false,
  });
  emit('apply');
}

</script>

<style scoped>
.browse-geo-filter {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--fs-space-xs);
}

.geo-status {
  margin: 0;
  padding: 0.45rem 0.55rem;
  border-radius: 10px;
  border: 1px solid var(--ion-color-step-150);
  background: var(--ion-color-step-50, rgba(0, 0, 0, 0.03));
}

.geo-status--active {
  border-color: rgba(var(--ion-color-success-rgb, 45, 211, 111), 0.35);
  background: rgba(var(--ion-color-success-rgb, 45, 211, 111), 0.1);
}

.geo-status--error {
  border-color: rgba(var(--ion-color-danger-rgb, 235, 68, 90), 0.4);
  background: rgba(var(--ion-color-danger-rgb, 235, 68, 90), 0.08);
}

.geo-status--empty {
  border-style: dashed;
}

.geo-status__text,
.geo-status__recovery {
  margin: 0;
  font-size: 0.78rem;
  line-height: 1.35;
  color: var(--ion-text-color);
}

.geo-status--active .geo-status__text {
  color: var(--ion-color-success-shade);
  font-weight: 600;
}

.geo-status--error .geo-status__text {
  color: var(--ion-color-danger-shade);
  font-weight: 600;
}

.geo-status--empty .geo-status__text {
  color: var(--ion-color-medium-shade, var(--ion-color-medium));
}

.geo-status__recovery {
  margin-top: 0.2rem;
  color: var(--ion-color-medium-shade, var(--ion-color-medium));
}

.radius-select {
  width: 100%;
  max-width: 100%;
  min-height: 2.35rem;
  padding-inline: 0.45rem;
  border: 1px solid var(--ion-color-step-150);
  border-radius: 10px;
  background: var(--ion-background-color);
  --padding-start: 0.15rem;
  --padding-end: 0.15rem;
  font-size: 0.88rem;
}

.location-actions {
  margin: 0;
}

.location-btn {
  margin: 0;
  --border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  text-transform: none;
}

.address-block :deep(.field-label) {
  margin-bottom: 0.25rem;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--ion-color-medium);
}

.api-hint {
  display: block;
  margin-top: 0.15rem;
  font-size: 0.72rem;
  line-height: 1.35;
  color: var(--ion-color-medium);
}

.clear-distance {
  align-self: flex-start;
  margin: 0;
  padding: 0.2rem 0;
  border: none;
  background: transparent;
  color: var(--ion-color-primary);
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;
}

.clear-distance:focus-visible {
  outline: 2px solid var(--fs-focus-outline-color);
  outline-offset: 2px;
}
</style>
