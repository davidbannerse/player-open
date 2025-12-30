<script setup>
import { counterLabel } from '@/utils/formatters.js';
import {defineProps, computed} from 'vue';

const props = defineProps({
  viewerCount: {
    type: Number,
    required: true
  },
  loading: {
    type: Boolean,
    required: false,
    default: () => false,
  },
})

const customViewerCount = computed(() => {
  return counterLabel(props.viewerCount, 1)
})
</script>

<template>
  <div class="viewer-count">
    <i class="icon viewer white" />

    <i v-if="loading" class="icon loader white" />
    <template v-else>
      {{ customViewerCount }}
    </template>
  </div>
</template>