<script setup>
import ShareStreamModal from '@/components/ShareStreamModal.vue';
import { computed } from 'vue';
import { ref } from 'vue';

const showModal = ref(false);

const url = computed(() => {
  return window.location.href;
})

const openModal = () => {
  showModal.value = true;
}

const closeModal = () => {
  showModal.value = false;
}
</script>

<template>
  <div class="share-contanier">
    <button class="header-button" @click="openModal()">
      <i class="icon share white" />
      {{ tr('Share') }}
    </button>
    <ShareStreamModal
      v-if="showModal"
      :title="tr('Share this stream')"
      :url="url"
      :buttonColor="'#000000'"
      :textColor="'#ffffff'"
      @close="closeModal()"
    />
  </div>
</template>


