<script setup>
import RewardMixin from '@/mixins/Reward.js';
import ModuleHeader from '@/components//ModuleHeader.vue';
import { PlayerModule } from 'smucio-stream-entities';
import { WsClientEvents } from 'smucio-ws-client';
import { useStore } from 'vuex';

import { counterLabelNormal } from '@/utils/formatters.js';
import { computed, watch, getCurrentInstance, onBeforeUnmount, ref, defineProps } from 'vue';

const store = useStore()
const { proxy } = getCurrentInstance()
const creditReward = RewardMixin.methods.creditReward

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true, 
  }
})

const animatedItems = ref({})
const lastAnimation = ref(null)

const cheer = computed(() => {
  return props.module.cheer;
})

const results = computed(() => {
  return cheer.value.id in allResults.value ? allResults.value[cheer.value.id] : {};
});

const allResults = computed(() => {
  return store.state.cheer.results;
})

watch(
  () => proxy.$root.wsClient,
  (wsClient) => {
    if (!wsClient) return

    wsClient.addEventListener(WsClientEvents.CHEER, onReceiveCheer);
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (proxy.$root.wsClient) {
    proxy.$root.wsClient.removeEventListener(WsClientEvents.CHEER, onReceiveCheer);
  }
})

function onReceiveCheer({ data }) {
  if (data.id === cheer.value.id) {
    trigger(data.team_id);
  }
}

function onClick(team) {
  if (proxy.$root.wsClient) {
    proxy.$root.wsClient.cheer({
      cheerId: props.module.cheer.id,
      teamId: team.id,
    });
  }

  const newValue = team.id in results.value ? (results.value[team.id] + 1) : 1;
  store.commit('cheer/increase', { id: cheer.value.id, optionId: team.id, value: newValue });
  trigger(team.id);

  creditReward(props.module, store);
}

function trigger(teamId) {
  const now = Date.now();
  if (lastAnimation.value + 100 >= now) {
    return;
  }

  if (!(teamId in animatedItems.value)) {
    animatedItems.value[teamId] = [];
  }

  lastAnimation.value = now;
  const itemId = generateItemId();
  const randomX = Math.floor(Math.random() * 3 + 1);
  const randomY = Math.floor(Math.random() * 3 + 1);
  const randomXDelay = Math.floor(Math.random() * 3 + 1);
  const randomYDelay = Math.floor(Math.random() * 3 + 1);

  animatedItems.value[teamId].push({
    id: itemId,
    classes: [
      'item',
      'shake-y-' + randomY,
      'shake-x-' + randomX,
      'shake-x-delay-' + randomXDelay,
      'shake-y-delay-' + randomYDelay,
    ]
  });
  setTimeout(() => {
    animatedItems.value[teamId] = animatedItems.value[teamId].filter(e => e.id !== itemId);
  }, 5000);
}

function generateItemId() {
  return (Math.random() + 1).toString(36).substring(7);
}

function teamClasses(index) {
  const classes = {
    'team': true,
    'gloss-effect': true,
    'gloss-effect--small': true,
    'rounded': true,
  };

  const radiusType = index % 4 === 0 || index % 4 === 1 ? 'tl' : 'tr';
  classes['rounded--' + radiusType] = radiusType;

  return classes;
}
</script>

<template>
  <div class="cheer">
    <ModuleHeader
      :module="module"
      divider
    />
    <div class="teams">
      <div
        v-for="(team, index) in cheer.teams"
        :key="'cheer-' + team.id + '--team-' + team.id + '--' + index"
        class="team-wrapper"
        @click="() => onClick(team)"
      >
        <div
          :class="teamClasses(index)"
          :style="{ '--bgColor': team.color || '#999' }"
        >
          <div v-if="team.logo && team.logo.url" class="logo-wrapper">
            <img :src="team.logo.url" class="logo" :class="{'circle-logo': team.is_circle_logo}"/>
          </div>

          <div class="text">
            {{ team.name }}
          </div>

          <div class="count">
            {{ team.id in results ? counterLabelNormal(results[team.id]) : 0 }}
          </div>
        </div>

        <div v-if="team.id in animatedItems" class="animation-start-wrapper">
          <div
            v-for="item in animatedItems[team.id]"
            :key="'item--' + item.id"
            :class="item.classes"
          >
            <img
              v-if="team.logo && team.logo.url"
              :src="team.logo.url"
              class="logo"
            />
            <div v-else class="icon-wrapper">
              <i class="icon clap white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

