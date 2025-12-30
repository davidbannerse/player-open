<script setup>
import { PlayerModule } from 'smucio-stream-entities';
import {defineProps, computed} from 'vue';
import {usePostHog} from "@/composables/posthog";

const props = defineProps({
  playerModule: {
    type: PlayerModule,
    required: true,
  }
})

const {posthog} = usePostHog()

const ad = computed(() => {
  return props.playerModule ? props.playerModule.ad : null;
})

const wrapperClasses = computed(() => {
  let classes = { 'ad-component': true };
  if (ad.value.rounded) {
    classes['rounded'] = true;
    classes['rounded--tl'] = true;
  }

  return classes;
})

const track = () => {
  posthog.capture('ad', {to: ad.value.link})
}
</script>

<template>
  <a :class="wrapperClasses" :href="ad.link" target="_blank" v-on:click="track">
    <img :src="ad.media.url" class="cover-image" alt="ad" />
  </a>
</template>