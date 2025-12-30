<script setup>
import {
  PlayerModule,
  PlayerModuleSkin,
  PlayerModuleType,
} from 'smucio-stream-entities';
import EmojiReactionBar from '@/components/EmojiReactionBar.vue';
import Module from '@/components/ModuleComponent.vue';
import ModuleHeader from '@/components/ModuleHeader.vue';
import AdComponent from '@/components/AdComponent.vue';
import {defineProps, ref, computed, onMounted} from 'vue'
import { useStore } from 'vuex';

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true,
  },
})

const store = useStore();

const isBouncing = ref(false)
const bounceInterval = ref(null)
const modules = ref(null);

const children = computed(() => {
  return props.module.children;
})

const isModulesScrollable = computed(() => {
  if (!modules.value) {
    return false;
  }
  return modules.value.scrollHeight > modules.value.clientHeight;
})

const getComponentType = (playerModule) => {
  switch (playerModule.type) {
    case PlayerModuleType.Ad:
      return AdComponent;

    case PlayerModuleType.EmojiReactionBar:
      return EmojiReactionBar;

    case PlayerModuleType.Cheer:
      if(playerModule.cheer.is_active) {
        return Module;
      }
      return;

    case PlayerModuleType.Poll:
      if(playerModule.poll.is_active) {
        return Module;
      }
      return;

    case PlayerModuleType.Custom:
      if(playerModule.podium_poll) {
        if(playerModule.podium_poll.is_active) {
          return Module
        }
        return;
      }
      return Module;

    default:
      return Module;
  }
}

const moduleClasses = (module, index) => {
  const classes = {};

  if (
    index !== 0 &&
    module.skin !== PlayerModuleSkin.ListItem &&
    children.value[index - 1].skin === PlayerModuleSkin.ListItem
  ) {
    classes['margin-top'] = true;
  }

  if (module.type === PlayerModuleType.Ad) {
    if (!module.ad.rounded) {
      return classes;
    }
  }

  if (module.skin === PlayerModuleSkin.ListItem) {
    return classes;
  }

  let type = 'tl';
  let renderedCells = 0;

  for (let i = 0; i < index; ++i) {
    if (children.value[i].skin === PlayerModuleSkin.Box2x2) {
      ++renderedCells;
    } else {
      renderedCells += 2;
  }

  if (
    children.value[i].skin === PlayerModuleSkin.Box2x2 &&
    renderedCells % 2 === 1
    ) {
      type = type === 'tl' ? 'tr' : 'tl';
    }
  }

  classes['rounded'] = true;
  classes['rounded--' + type] = true;

  return classes;
}

const startBounce = () => {
  stopBounce();

  bounceInterval.value = setInterval(() => {
    isBouncing.value = true;
    setTimeout(() => {
      isBouncing.value = false;
    }, 1000);
  }, 3000);
}

const stopBounce = () => {
  if (bounceInterval.value) {
    clearInterval(bounceInterval.value);
    bounceInterval.value = null;
  }
  isBouncing.value = false;
}

onMounted(() => {
  setTimeout(() => {
    if(isModulesScrollable.value && !store.getters['navigation/navigatedAway']) {
      startBounce();
    }
  }, 500);
})
</script>

<template>
  <div class="folder" :class="{ bounce: isBouncing }">
    <ModuleHeader
      :module="module"
      :divider="true"
    />

    <div class="folder--wrapper"
      ref="modules"
      @scroll="stopBounce"
      @touchstart="stopBounce"
      @click="stopBounce"
    >
      <div class="folder--wrapper--modules">
        <component
          v-for="(child, index) in children"
          :is="getComponentType(child)"
          :key="index"
          :class="moduleClasses(child, index)"
          :playerModule="child"
        />
      </div>
    </div>
  </div>
</template>


