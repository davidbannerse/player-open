<script setup>
import RewardMixin from '@/mixins/Reward.js';
import ModuleHeader from '@/components/ModuleHeader.vue';

import {PlayerModule} from 'smucio-stream-entities';
import {useStore} from 'vuex';
import {computed, defineEmits, defineProps, ref, watch} from 'vue';
import {usePostHog} from "@/composables/posthog";

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true,
  },
})

const {creditReward} = RewardMixin.methods

const store = useStore()
const emit = defineEmits(['setFullWidth']);

const flashingDelay = ref(undefined)
const selectedColor = ref('#000')
const isModalOpened = ref(false)

const lightCheer = computed(() => props.module.light_cheer);
const isInPseudoModule = computed(() => store.state.navigation.isInPseudoModule);

const {posthog} = usePostHog()

watch(isInPseudoModule, (newValue) => {
  if (!newValue) {
    isModalOpened.value = false;
    emit('setFullWidth', false);
    flashingDelay.value = undefined;
  }
});

const selectTeam = ({color, name}) => {
  const now = Date.now();
  const seconds = Math.floor(now / 1000);
  const nextEvenSecond = (seconds % 2 === 0) ? seconds + 2 : seconds + 1;
  const targetTime = nextEvenSecond * 1000;
  const delay = targetTime - now;
  flashingDelay.value = `${delay.toFixed(0)}ms`;
  selectedColor.value = color;
  isModalOpened.value = true;
  emit('setFullWidth', true);
  store.dispatch('navigation/goToPseudoModule');

  posthog.capture('lightcheer', {team: name})

  creditReward(props.module, store);
}
</script>

<template>
  <div class="light-cheer">
    <ModuleHeader
      :module="module"
      divider
    />

    <div class="light-cheer--content">
      <div
        v-for="(team, index) in lightCheer.teams"
        :key="index"
        class="team gloss-effect gloss-effect--large"
        :style="{ '--bg-color': Array.isArray(team.color) ? `linear-gradient(90deg, ${team.color.join(', ')})` : team.color }"
        @click="selectTeam(team)"
      >
        <img
          v-if="team.logo && team.logo.url"
          :src="team.logo.url"
          class="team--logo"
        />
        <div class="team--text">{{ team.name }}</div>
      </div>
    </div>

    <transition name="fade-fast">
      <div v-show="isModalOpened" class="light-cheer-modal-container">
        <div
          v-show="isModalOpened"
          class="light-cheer--modal"
          :style="{
            'background': Array.isArray(selectedColor) ? `linear-gradient(0deg, ${selectedColor.join(', ')})` : selectedColor,
            'animation-delay': flashingDelay,
            'animation-duration': '1s',
            'animation-name': 'flash',
            'animation-iteration-count': 'infinite',
            'animation-direction': 'alternate-reverse',
          }"
        />
      </div>
    </transition>
  </div>
</template>
