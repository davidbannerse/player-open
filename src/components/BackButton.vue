<script setup>
import {defineProps} from 'vue';
import { useStore } from 'vuex'

const props = defineProps({
  hidden: {
    type: Boolean,
    required: false,
    default: false,
  }
})

const store = useStore()
const goBack = () => {
  store.dispatch('navigation/goBack');
}
</script>


<template>
  <button :class="{ 'back-button': true, 'hidden': props.hidden }" @click="goBack()">
    <i class="icon back white" />
  </button>
</template>