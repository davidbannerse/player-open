<script setup>
import RewardMixin from '@/mixins/Reward.js';
import { PlayerModule, Page } from 'smucio-stream-entities';
import ModuleHeader from '@/components/ModuleHeader.vue';
// import AdComponent from '@/components/AdComponent.vue';
import { defineProps, computed, onMounted, ref } from 'vue';
import { useStore } from 'vuex'

const theContent = ref(null);
const store = useStore()

const props = defineProps({
  module: {
    type: Object,
    required: true,
    validator: (value) => {
      return value instanceof PlayerModule || value instanceof Page;
    },
  },
})

const {creditReward} = RewardMixin.methods

const page = computed(() => {
  return props.module.callback_page ? props.module.callback_page : props.module;
})

const elementId = computed(() => {
  return page.value && typeof page.value.elementId === 'string' && page.value.elementId.length > 0
    ? page.value.elementId
    : null
})

// const showHeader = computed(() => {
//   return props.module.title || props.module.description || props.module.icon;
// })


// const computeContent = computed(() => {
//   // Take out shorttag for Ad [ad src="" link="" rounded=""]
//   const adShortTag =
//     /\[ad\s+img="([^"]+)"\s+link="([^"]+)"(\s+rounded="(true|false)")?\]/g;

//   // Replace shorttag with Ad component
//   let replacedContent = page.value.content.replace(
//     adShortTag,
//     (match, src, link, _roundedWrapper, rounded) => {
//       const playerModule = new PlayerModule({
//         ad: {
//           media: new Media({ url: src }),
//           link,
//           rounded: rounded === 'true',
//         },
//       });
//       const adComponent = h(AdComponent, { class: 'in-page', playerModule });
//       const adElement = document.createElement('div');
//       render(adComponent, adElement);
//       return adElement.innerHTML;
//     }
//   );

//   return replacedContent;
// })

const showContentLead = computed(() => {
  if (!props.module.callback_page) {
    return page.value.lead;
  } else {
    return props.module.callback_page.lead;
  }
})

const contentLead = computed(() => {
  if (!props.module.callback_page) {
    return page.value.lead;
  } else {
    return props.module.callback_page.lead;
  }
})

onMounted(() => {
  creditReward();

  if (typeof page.value.callback === 'function') {
    page.value.callback(theContent.value, store);
  }
})
</script>

<template>
  <div class="page">
    <ModuleHeader
      :module="module"
    />

    <div class="page--content">
      <div v-if="showContentLead" class="lead" v-html="contentLead" />
      <div :id="elementId" class="content" ref="theContent" />
    </div>
  </div>
</template>


