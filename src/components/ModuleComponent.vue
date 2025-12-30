<script setup>
import ProductPrice from '@/components/ProductPrice.vue';

import {PlayerModule, PlayerModuleSkin, PlayerModuleType} from 'smucio-stream-entities';
import {computed, defineProps, ref} from 'vue'
import {usePostHog} from "@/composables/posthog";
import {useStore} from 'vuex';

const props = defineProps({
  playerModule: {
    type: PlayerModule,
    required: true,
  }
})

const wrapperRef = ref(null)

const {posthog} = usePostHog()
const store = useStore()

const wrapperTag = computed(() => {
  return props.playerModule.type === PlayerModuleType.Link ? 'a' : 'div';
})

const wrapperElementProperties = computed(() => {
  if (wrapperTag.value === 'a') {
    return {
      'href': props.playerModule.link,
      'target': '_blank',
      'referrerpolicy': 'origin',
    };
  }

  return {};
})

const type = computed(() => {
  return props.playerModule.type;
})

const skin = computed(() => {
  return props.playerModule.skin;
})

const wrapperClasses = computed(() => ({
  'module': true,
  'paddingless': type.value === PlayerModuleType.ExternalAd,
  'd-block': type.value === PlayerModuleType.ExternalAd,
  ['module--' + skin.value.replaceAll('_', '-')]: true,
  ['module--' + type.value.replaceAll('_', '-')]: type.value !== PlayerModuleType.ExternalAd,
  'gloss-effect': skin.value === PlayerModuleSkin.Box2x2 || skin.value === PlayerModuleSkin.Box4x1,
  'gloss-effect--small': skin.value === PlayerModuleSkin.Box2x2,
  'gloss-effect--large': skin.value === PlayerModuleSkin.Box4x1,
}))

const moduleStyle = computed(() => {
  if (!props.playerModule.background) {
    return null;
  }
  return {
    background: props.playerModule.background,
  };
})

const coverImageClasses = computed(() => {
  return {
    'cover-image': true,
    'rounded rounded--tl': props.playerModule.skin === PlayerModuleSkin.ListItem,
  };
})

const isProduct = computed(() => {
  return type.value === PlayerModuleType.Product;
})

const showIcon = computed(() => {
  return props.playerModule.skin !== PlayerModuleSkin.ListItem && props.playerModule.icon;
})

const showExtraText = computed(() => {
  return props.playerModule.skin === PlayerModuleSkin.ListItem && props.playerModule.extra_text;
})

const imageUrl = computed(() => {
  if (isProduct.value && props.playerModule.product.image) {
    return props.playerModule.product.image.url;
  }

  if (!props.playerModule.background_image) {
    return null;
  }

  return props.playerModule.background_image.url;
})

const title = computed(() => {
  if (
    type.value === PlayerModuleType.Product
    && props.playerModule.product
    && props.playerModule.product.name
  ) {
    return props.playerModule.product.name;
  }

  return props.playerModule.title;
})


const onClick = () => {
  if (type.value === PlayerModuleType.ExternalAd) return;
  if (
    props.playerModule.type === PlayerModuleType.Ad
    || props.playerModule.type === PlayerModuleType.Link
    || props.playerModule.type === PlayerModuleType.Static
  ) {
    posthog.capture('ad', {to: props.playerModule.link})
    return;
  }
  posthog.capture('module', {name: props.playerModule.title})

  store.dispatch('navigation/setCurrentModule', props.playerModule);
}
</script>

<template>
  <component
    :is="wrapperTag"
    :class="wrapperClasses"
    :style="moduleStyle"
    v-bind="wrapperElementProperties"
    @click="() => onClick()"
    ref="wrapperRef"
  >
    <div v-if="props.playerModule.html_content" v-html="props.playerModule.html_content"/>
    <img
      v-if="imageUrl"
      :src="imageUrl"
      :class="coverImageClasses"
    />

    <img v-if="showIcon" :src="playerModule.icon" class="icon"/>
    <div v-if="props.playerModule.show_title_description" class="textual">
      <div
        v-if="title"
        v-html="title"
        class="module-title"
      />

      <product-price
        v-if="isProduct && playerModule.product"
        class="module-description"
        :product="playerModule.product"
      />
      <div
        v-else-if="playerModule.description"
        class="module-description"
        v-html="playerModule.description"
      />

      <div
        v-if="playerModule.description_2"
        class="module-description"
        v-html="playerModule.description_2"
      />

      <div
        v-if="showExtraText"
        v-html="playerModule.extra_text"
        class="module-extra-text"
      />
    </div>
  </component>
</template>


