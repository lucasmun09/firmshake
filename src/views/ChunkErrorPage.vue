<template>
  <ion-page>
    <ion-header>
      <AppTopToolbar title="Error" />
    </ion-header>
    <ion-content>
      <AppContentFrame>
        <EmptyState
          title="Couldn’t load this screen"
          body="A JavaScript chunk failed to download (common on flaky mobile networks or after a Hosting deploy). The shell can still show while the route stays blank."
          primary-label="Reload app"
          secondary-label="Try Browse again"
          @primary="reload"
          @secondary="goHome"
        />
      </AppContentFrame>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonPage } from '@ionic/vue';
import { useRouter } from 'vue-router';

import AppContentFrame from '@/components/AppContentFrame.vue';
import AppTopToolbar from '@/components/AppTopToolbar.vue';
import EmptyState from '@/components/EmptyState.vue';
import { clearChunkReloadState } from '@/utils/chunkLoadError';

const router = useRouter();

function reload(): void {
  clearChunkReloadState();
  window.location.assign('/');
}

async function goHome(): Promise<void> {
  clearChunkReloadState();
  await router.replace('/tabs/home');
  window.location.reload();
}
</script>
