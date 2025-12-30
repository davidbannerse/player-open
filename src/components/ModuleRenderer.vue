<script setup>
import {CallbackPage, Page, PlayerModule, PlayerModuleType, RewardPage} from 'smucio-stream-entities';
import CheerComponent from '@/components/CheerComponent.vue';
import FolderComponent from '@/components/FolderComponent.vue';
import PageComponent from '@/components/PageComponent.vue';
import CallbackPageComponent from '@/components/CallbackPage.vue';
import RewardPageComponent from '@/components/RewardPage.vue';
import ProductComponent from '@/components/ProductComponent.vue';
import PollComponent from '@/components/PollComponent.vue';
import Form from '@/components/FormComponent.vue';
import LightCheer from '@/components/LightCheer.vue';
// import DirtCarLiveLeaderboard from '@/components/CustomModules/DirtCarLiveLeaderboard.vue';
// import DirtCarNewsFeed from '@/components/CustomModules/DirtCarNewsFeed.vue';
// import DirtCarStatus from '@/components/CustomModules/DirtCarStatus.vue';
import SelfieCam from "@/components/SelfieCam.vue";
import NewsletterForm from "@/components/NewsletterForm.vue";
import PodiumPoll from './PodiumPoll.vue';
import TriviaQuiz from "@/components/trivia-quiz/TriviaQuiz.vue";
import {computed, defineProps, onUpdated, ref} from 'vue';
import {useStore} from 'vuex';
import LiveTiming from "@/components/LiveTiming.vue";
import NewPollComponent from './NewPollComponent.vue';

// Props
const props = defineProps({
  module: {
    type: Object,
    required: true,
    validator: (value) => {
      return (
        value instanceof PlayerModule ||
        value instanceof Page ||
        value instanceof RewardPage ||
        value instanceof CallbackPage
      );
    },
  },
  enableMultipleModules: {
    type: Boolean,
    default: true,
  },
});

onUpdated(() => {
  if ("__adsConfig" in window) window.__adsConfig?.spaHardReset();
})

const store = useStore();
const landscapeFullWidth = ref(false);

// Computed
const previousModule = computed(() => store.getters['navigation/previousModule']);

const currentModuleIsForm = computed(() => props.module.type === PlayerModuleType.Form);
const currentModuleIsTriviaQuiz = computed(() => props.module.type === PlayerModuleType.TriviaQuiz);
const currentModuleIsPage = computed(() =>
  props.module.type === PlayerModuleType.Page || props.module instanceof Page
);
const currentModuleIsCallbackPage = computed(() =>
  props.module.type === PlayerModuleType.CallbackPage || props.module instanceof CallbackPage
);
const currentModuleIsRewardPage = computed(() => props.module instanceof RewardPage);
const currentModuleIsProduct = computed(() => props.module.type === PlayerModuleType.Product);
const currentModuleIsCustom = computed(() => props.module.type === PlayerModuleType.Custom);

const renderMultipleModules = computed(() => {
  if (!props.enableMultipleModules) return false;
  return (
    currentModuleIsForm.value ||
    currentModuleIsPage.value ||
    currentModuleIsRewardPage.value ||
    currentModuleIsCallbackPage.value ||
    currentModuleIsProduct.value ||
    currentModuleIsCustom.value
  );
});

const renderedMainModule = computed(() =>
  renderMultipleModules.value ? previousModule.value : props.module
);

// Methods
function getComponent(module) {
  switch (module.type) {
    case PlayerModuleType.Cheer:
      return CheerComponent;
    case PlayerModuleType.Folder:
      return FolderComponent;
    case PlayerModuleType.Poll:
      return PollComponent;
    case PlayerModuleType.LightCheer:
      return LightCheer;
    case PlayerModuleType.SelfieCam:
      return SelfieCam;
    case PlayerModuleType.Newsletter:
      return NewsletterForm;
    case PlayerModuleType.PodiumPoll:
      return PodiumPoll;
    case PlayerModuleType.LiveTiming:
      return LiveTiming;
    case PlayerModuleType.NewPoll:
      return NewPollComponent;

    default:
      return null;
  }
}

function generateKey() {
  const object = renderedMainModule.value.toObject();
  delete object.children;
  return JSON.stringify(object);
}

function setLandscapeFullWidth(data) {
  landscapeFullWidth.value = data;
}
</script>

<template>
  <div
    class="module-renderer"
    :class="{
      'landscape-full-width': landscapeFullWidth,
      'no-animation': props.module.with_animation === false,
    }"
  >
    <transition name="rendered-module-fade" mode="out-in">
      <div
        class="module-renderer--content"
        :key="`${generateKey(renderedMainModule)}`"
      >
        <component
          :is="getComponent(renderedMainModule)"
          :module="renderedMainModule"
          @setFullWidth="setLandscapeFullWidth($event)"
        />

        <transition name="scroll" mode="out-in">
          <CallbackPageComponent
            v-if="currentModuleIsCallbackPage"
            :module="module"
            class="fullsize"
          />
          <PageComponent
            v-else-if="currentModuleIsPage"
            :module="module"
            class="fullsize"
          />
        </transition>
        <transition name="scroll" mode="out-in">
          <RewardPageComponent
            v-if="currentModuleIsRewardPage"
            :module="module"
            class="fullsize"
          />
        </transition>
        <transition name="scroll" mode="out-in">
          <ProductComponent v-if="currentModuleIsProduct" :module="module" class="fullsize"/>
        </transition>
        <transition name="scroll" mode="out-in">
          <TriviaQuiz v-if="currentModuleIsTriviaQuiz" :module="module" class="fullsize"/>
        </transition>
        <transition name="scroll" mode="out-in">
          <Form v-if="currentModuleIsForm" :module="module" class="fullsize"/>
        </transition>
        <transition name="scroll" mode="out-in">
          <component v-if="currentModuleIsCustom" :is="module.custom_component" :module="module" class="fullsize"/>
        </transition>
      </div>
    </transition>
  </div>
</template>

