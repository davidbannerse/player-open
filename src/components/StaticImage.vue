<script setup>
import {defineProps} from 'vue';

const props = defineProps({
  sourceUrl: {
    type: String,
    required: false,
    validator: v => typeof v === 'string' && v.length > 0 && /(^https:\/\/).+/.test(v) === true
  }
})
</script>


<template>
  <div class="static-image">
    <img :src="props.sourceUrl">
  </div>
</template>
