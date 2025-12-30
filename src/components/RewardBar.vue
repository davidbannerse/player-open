<script setup>
import { defineProps, ref, computed, watch, onBeforeMount } from 'vue';
import { useStore } from 'vuex';
import { Page, RewardPage } from 'smucio-stream-entities';
import TextAnimationWave from '@/components/TextAnimationWave.vue';
import ButtonGlossy from '@/components/ButtonGlossy.vue';
import { isPlainObject } from '@/utils';

const props = defineProps({
  redeemPage: { 
    type: RewardPage, 
    required: true 
  },
  rewardPage: { 
    type: RewardPage, 
    required: true 
  },
  aboutPage: { 
    type: Page, 
    required: false, 
    default: null 
  },
});

const store = useStore();
const rewardPhase = ref('collecting');
const textAnimationWaveCompleted = ref(false);

const maxPoints = computed(() => store.getters['reward/max']);
const currentPoints = computed(() => store.getters['reward/points']);
const isTotaled = computed(() => maxPoints.value <= currentPoints.value);
const isRedeemed = computed(() => store.getters['reward/isRedeemed']);
const isClaimed = computed(() => store.getters['reward/isClaimed']);
const shouldDisplayRewardBar = computed(() => {
  const currentModule = store.getters['navigation/currentModule'];
  return !(
    isPlainObject(currentModule) &&
    currentModule.constructor.name === 'RewardPage'
  );
});

const barStyle = computed(() => ({
  '--reward-percentage': (currentPoints.value / maxPoints.value) * 100 + '%',
}));

const updateRewardPhase = () => {
  if (isClaimed.value) {
    rewardPhase.value = 'claimed';
  } else if (isRedeemed.value) {
    rewardPhase.value = 'redeemed';
  } else if (isTotaled.value) {
    rewardPhase.value = 'collected';
  } else {
    rewardPhase.value = 'collecting';
  }
  
  if (rewardPhase.value === 'collected') {
    setTimeout(() => (textAnimationWaveCompleted.value = true), 5000);
  }
};

const navigateToAboutPage = () => {
  store.dispatch('navigation/setOpenModuleRenderer', true);
  store.dispatch('navigation/setCurrentModule', props.aboutPage);
};

const navigateToRedeemPage = () => {
  store.dispatch('navigation/setOpenModuleRenderer', true);
  store.dispatch('navigation/setCurrentModule', props.redeemPage);
};

const navigateToRewardPage = () => {
  store.dispatch('navigation/setOpenModuleRenderer', true);
  store.dispatch('navigation/setCurrentModule', props.rewardPage);
};

watch(isTotaled, (newValue, oldValue) => {
  if (!oldValue && newValue) {
    setTimeout(updateRewardPhase, 750);
  }
});

watch([isRedeemed, isClaimed], updateRewardPhase);

onBeforeMount(updateRewardPhase);
</script>


<template>
  <div v-if="shouldDisplayRewardBar" class="reward-bar-component">
    <div
      v-if="rewardPhase === 'collecting'"
      :class="{
        'reward-bar-component--progress': true,
        'fade-out-up': isTotaled,
      }"
    >
      <i class="icon fan-reward-stars white" />

      <div class="bar" :style="barStyle">
        <div class="bar--fill" />

        <div
          v-if="aboutPage !== null"
          class="bar--text"
          @click="navigateToAboutPage"
        >
          <i class="icon information white" />
          <span>{{ tr('Earn Points and Unlock Rewards!') }}</span>
        </div>
      </div>

      <div class="points">
        <div class="current">{{ currentPoints }}</div>
        /
        <div class="max">{{ maxPoints }}</div>
      </div>
    </div>
    <div
      v-else-if="rewardPhase === 'collected'"
      class="reward-bar-component-body reward-bar-component--completed"
      @click="navigateToRedeemPage"
    >
      <text-animation-wave
        v-if="!textAnimationWaveCompleted"
        :text="tr('Congratulations! Redeem your reward now! 🎉')"
      />
      <button-glossy
        v-else
        :label="tr('Get your reward now!')"
        background-color="#EA0F06"
        icon-classes="icon fan-reward-stars white"
      />
    </div>
    <div
      v-else-if="rewardPhase === 'redeemed'"
      class="reward-bar-component-body reward-bar-component--redeemed"
      @click="navigateToRewardPage"
    >
      <button-glossy
        :label="tr('View your reward now!')"
        background-color="#EA0F06"
        icon-classes="icon fan-reward-stars white"
      />
    </div>
    <div
      v-else-if="rewardPhase === 'claimed'"
      class="reward-bar-component-body reward-bar-component--claimed"
      @click="navigateToRewardPage"
    >
      <button-glossy
        :label="tr('View your reward now!')"
        background-color="#EA0F06"
        icon-classes="icon fan-reward-stars white"
      />
    </div>
  </div>
</template>