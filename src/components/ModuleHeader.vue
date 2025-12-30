<script setup>
import {PlayerModule} from 'smucio-stream-entities'
import {defineProps, getCurrentInstance, computed} from 'vue'

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true,
  },
  divider: {
    type: Boolean,
    default: false,
  },
  customTitle: {
    type: String,
  },
  customDescription: {
    type: String,
  },
})

const root = getCurrentInstance()?.proxy?.$root

const title = computed(() => props.customTitle ?? props.module.title)
const description = computed(() => props.customDescription ?? props.module.description)
const icon = computed(() => props.module.icon)
const headerImage = computed(() => props.module.header_image)
const showHeader = computed(() => props.module.title || props.module.description || props.module.icon)
const computedSponsorLogo = computed(() => props.module.sponsor_logo || root.defaultSponsorLogo || false)
</script>

<template>
  <div v-if="showHeader" class="module-header" :class="{ divider: props.divider }">
    <div class="module-header--main">
      <img v-if="icon && !headerImage" class="icon" :src="icon" alt="folder-icon"/>
      <div class="textual">
        <div v-if="title && !headerImage" class="title" v-html="title"/>
        <div v-if="description && !headerImage" class="description" v-html="description"/>
        <div v-if="headerImage">
          <img :src="headerImage.url" class="header-image" alt="Header image"/>
        </div>
      </div>
    </div>
    <div v-if="computedSponsorLogo" class="sponsor-div">
      <p v-if="props.module.sponsor_title">{{ props.module.sponsor_title }}</p>
      <img class="sponsor-logo" :src="computedSponsorLogo" alt="sponsor-logo" />
    </div>
  </div>
</template>
