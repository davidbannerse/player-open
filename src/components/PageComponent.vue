<script setup>
import RewardMixin from '@/mixins/Reward.js';
import { Media, PlayerModule, Page } from 'smucio-stream-entities';
import ModuleHeader from '@/components/ModuleHeader.vue';
import HlsPlayer from '@/components/HlsPlayer.vue';
import AdComponent from '@/components/AdComponent.vue';

import { defineProps, computed, onMounted, render, h } from 'vue';
import { useStore } from 'vuex';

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
const store = useStore()

const page = computed(() => {
  return props.module.page ? props.module.page : props.module;
})

const hlsVideo = computed(() => {
  return page.value.cloudflare_video;
})

const youtubeVideo = computed(() => {
  return page.value.youtube_video;
})

const embedVideoUrl = computed(() => {
  return page.value.embed_video_url || null;
})

const youtubeVideoUrl = computed(() => {
  if (youtubeVideo.value === null) {
    return '';
  }

  let url = 'https://www.youtube.com/embed/' + youtubeVideo.value.id;
  if (
    typeof youtubeVideo.value.timestamp === 'string'
    || typeof youtubeVideo.value.timestamp === 'number'
  ) {
    // Note: ?t=.. only works with non-embed version!
    url += '?start=' + youtubeVideo.value.timestamp;
  }

  return url;
})

// const showHeader = computed(() => {
//   return props.module.title || props.module.description || props.module.icon;
// })

const computeContent = computed(() => {
  // Take out shorttag for Ad [ad src="" link="" rounded=""]
  const adShortTag =
    /\[ad\s+img="([^"]+)"\s+link="([^"]+)"(\s+rounded="(true|false)")?\]/g;
  // Replace shorttag with Ad component
  let replacedContent = page.value.content.replace(
    adShortTag,
    (match, src, link, _roundedWrapper, rounded) => {
      const playerModule = new PlayerModule({
        ad: {
          media: new Media({ url: src }),
          link,
          rounded: rounded === 'true',
        },
      });
      const adComponent = h(AdComponent, { class: 'in-page', playerModule });
      const adElement = document.createElement('div');
      render(adComponent, adElement);
      return adElement.innerHTML;
    }
  );

  return replacedContent;
})

const showContentLead = computed(() => {
  if (!props.module.page) {
    return page.value.lead;
  } else {
    return props.module.page.lead;
  }
})

const contentLead = computed(() => {
  if (!props.module.page) {
    return page.value.lead;
  } else {
    return props.module.page.lead;
  }
})

onMounted(() => {
  creditReward(props.module, store);
})
</script>

<template>
  <div class="page">
    <ModuleHeader
      :module="module"
    />

    <div class="page--content">
      <hls-player v-if="hlsVideo" :src="hlsVideo.url" rounded />
      <div v-else-if="youtubeVideo !== null" class="youtube-video-embed">
        <iframe width="560" height="315" :src="youtubeVideoUrl" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
      <div v-else-if="embedVideoUrl" class="youtube-video-embed">
        <iframe width="560" height="315" :src="embedVideoUrl" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
      <div v-if="showContentLead" class="lead" v-html="contentLead" />
      <div class="content" v-html="computeContent" />
    </div>
  </div>
</template>


