<script setup>
import { defineProps, defineEmits, ref, computed, onMounted, getCurrentInstance } from 'vue';

const props = defineProps({
  title: { type: String, required: true },
  url: { type: String, required: true },
  buttonColor: { type: String, default: '#000000' },
  textColor: { type: String, default: '#ffffff' },
});

console.log("Called share stream modal")

const instance = getCurrentInstance();
const root = instance?.proxy?.$root;

const emit = defineEmits(['close']);

const shareLinkCopied = ref(false);
const isNavigatorShareSupported = ref(false);
const urlCopy = ref(props.url);

const theTitle = computed(() =>
  isNavigatorShareSupported.value 
    ? root?.tr('Share with others') 
    : root?.tr('Copy link to clipboard')
);

const shareLinkText = computed(() => {
  if (isNavigatorShareSupported.value) {
    return root?.tr('Share');
  }
  return shareLinkCopied.value 
    ? root?.tr('Copied to clipboard') 
    : root?.tr('Copy');
});

onMounted(() => {
  isNavigatorShareSupported.value = typeof navigator.share === 'function';
});

const eventOnShareModal = (e) => {
  const path = e.composedPath ? e.composedPath() : [e.target];
  const inner = document.querySelector('.inner');
  const btn = document.querySelector('.close-button');
  if (!path.includes(inner) || path.includes(btn)) {
    emit('close');
  }
};

const shareLinkCopy = async (e) => {
  e.preventDefault();
  e.stopPropagation();

  // Native share on mobile devices
  if (isNavigatorShareSupported.value) {
    try {
      await navigator.share({
        title: props.title,
        text: props.title,
        url: props.url,
      });
    } catch (err) {
      console.error(err);
    }
    return;
  }

  if (!navigator.clipboard) {
    return;
  }

  try {
    await navigator.clipboard.writeText(props.url);
    shareLinkCopied.value = true;
    setTimeout(() => {
      shareLinkCopied.value = false;
    }, 1500);
  } catch (err) {
    console.error('Failed to copy!', err);
  }
};

</script>

<template>
  <div class="share--modal" @click="eventOnShareModal">
    <div ref="shareModalInner" class="inner">
      <span class="close-button" @click="eventOnShareModal">
        <i class="icon close black" ref="closeButton" />
      </span>
      <div class="title">{{ theTitle }}</div>

      <div @click="shareLinkCopy" class="share--input">
        <input v-model="urlCopy" readonly />
        <span>
          <i class="icon chain light-gray" />
        </span>
      </div>
      <button
        :style="'background-color:' + buttonColor + '; color: ' + textColor"
        @click="shareLinkCopy"
      >
        {{ shareLinkText }}
      </button>
    </div>
  </div>
</template>


