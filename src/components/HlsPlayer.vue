<script setup>
import Dsp from '@/dsp.js';
import Hls from 'hls.js';
import {computed, defineEmits, defineProps, getCurrentInstance, nextTick, onMounted, reactive, ref} from 'vue';

import {PlayerVideoSettings} from 'smucio-stream-entities';

const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
const lowQualityMode = true;

const emit = defineEmits(['loadeddata', 'loadstart', 'loadedmetadata', 'play', 'pause', 'ended'])

const instance = getCurrentInstance();
const root = instance?.proxy?.$root;

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
  settings: {
    type: PlayerVideoSettings,
    required: false,
    default: () => new PlayerVideoSettings({
      autoplay: false,
      muted: false,
      loop: true,
    }),
  },
  isLive: {
    type: Boolean,
    required: false,
    default: () => false,
  },
  likeButtonPlaceholder: {
    type: Boolean,
    required: false,
    default: () => false,
  },
  rounded: {
    type: Boolean,
    required: false,
    default: () => false,
  },
  isYoutube: {
    type: Boolean,
    required: false,
    default: () => false,
  },
})

const isLoading = ref(true);
const hls = ref(null);
const player = ref(null);
const dspOptions = reactive({
  autoplay: props.settings.autoplay,
  loop: {active: props.settings.loop},
  volume: 1,
  muted: props.settings.muted,
  clickToPlay: !props.settings.autoplay,
  // i18n: { qualityLabel: { 0: 'Auto' } },
  // settings: [ 'quality' ],
  // fullscreen: !adMode ? { enabled: true, fallback: true, iosNative: true, container: null } : false,
  controls: [
    'play-large',
    'play',
    'mute',
    // 'volume',
    'fullscreen',
  ],
  invertTime: false,
  resetOnEnd: !props.settings.loop,
  poster: null,
})
const video = ref(null);

const youtubeUrl = computed(() => {
  if (!props.isYoutube) return props.src;

  // Convert YouTube URL to embed format if needed
  let url = props.src;
  if (url.includes('youtube.com/live/')) {
    const videoId = url.split('youtube.com/live/')[1].split('?')[0];
    url = `https://www.youtube.com/embed/${videoId}`;
  }

  const embedUrl = new URL(url);

  // Add autoplay parameter for live streams
  if (props.isLive || props.settings.autoplay) {
    embedUrl.searchParams.set('autoplay', '1');
  }

  // Add mute parameter if muted
  if (props.settings.muted) {
    embedUrl.searchParams.set('mute', '1');
  }

  // Add live stream parameters
  if (props.isLive) {
    embedUrl.searchParams.set('enablejsapi', '1');
    embedUrl.searchParams.set('origin', window.location.origin);
  }

  return embedUrl.toString();
});

onMounted(() => {
  init()
})

const init = async () => {
  initEventListeners();
  hls.value = await initHls();
  player.value = await initPlyr();
}
const initEventListeners = () => {
  if (props.isYoutube) return;
  video.value.addEventListener('loadstart', () => emit('loadstart'));
  video.value.addEventListener('loadeddata', () => emit('loadeddata'));
  video.value.addEventListener('loadedmetadata', () => emit('loadedmetadata'));
  video.value.addEventListener('play', () => emit('play'));
  video.value.addEventListener('pause', () => emit('pause'));
  video.value.addEventListener('ended', () => emit('ended'));
}

const initHls = () => {
  return new Promise(resolve => {
    if (!Hls.isSupported()) {
      video.value.src = props.src;
      return resolve(null);
    }

    const hls = new Hls({
      maxMaxBufferLength: lowQualityMode ? 10 : 20,
    });
    if (lowQualityMode) {
      hls.currentLevel = 1;
    }

    hls.loadSource(props.src);
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      const availableQualities = hls.levels.map((l) => l.height);
      availableQualities.unshift(0);

      dspOptions.quality = {
        options: availableQualities,
        default: 0,
        forced: true,
        onChange: (newQuality) => {
          if (newQuality === 0) {
            hls.currentLevel = -1;
          } else {
            hls.levels.forEach((level, levelIndex) => {
              if (level.height === newQuality) {
                hls.currentLevel = levelIndex;
              }
            });
          }
        }
      };
    });

    let resolved = false;
    hls.on(Hls.Events.FRAG_BUFFERED, () => {
      if (!resolved) {
        resolved = true;
        resolve(hls);
      }
    });

    hls.attachMedia(video.value);
  });
}

const initPlyr = async () => {
  if (!props.isLive) {
    dspOptions.controls.push('progress');
    dspOptions.controls.push('current-time');
  }

  const player = new Dsp(video.value, dspOptions);
  player.volume = 1;
  player.muted = props.settings.muted;

  player.on('ready', () => {
    initCustomControls();

    if (props.rounded) {
      player.elements.container.classList.add('rounded');
      player.elements.container.classList.add('rounded--tl');
    }

    if (props.settings.autoplay) {
      player.muted = true;
      player.play();
    }

    nextTick(() => isLoading.value = false);
  });

  player.on('play', () => {
    if (root?.$refs.mainPlayer) {
      // mainplayer found but mainplayer.player is undefined
      root?.$refs.mainPlayer.player?.pause();
    }
  });

  if (isSafari) {
    player.on('play', () => {
      let nextCurrentTime = player.currentTime - 0.00001;
      if (nextCurrentTime < 0) {
        nextCurrentTime = 0;
      }
      player.currentTime = nextCurrentTime;
    });

    const check = () => {
      if (
        !(
          Object.prototype.toString.call(video.value) == '[object Object]'
          && typeof video.value.videoWidth !== 'undefined'
          && video.value.videoWidth > 0
        )
      ) {
        return setTimeout(() => check(), 50);
      }

      emit('loadeddata');
    };
    check();
  }

  return player;
}

const initCustomControls = () => {
  if (props.likeButtonPlaceholder) {
    const likeButtonPlaceholder = document.createElement('div');
    likeButtonPlaceholder.classList.add('dsp__controls__item', 'dsp__control', 'dsp__like-button-placeholder');
    player.value.elements.controls.appendChild(likeButtonPlaceholder);
  }
}

</script>

<template>
  <div class="hls-player">
    <template v-if="isYoutube">
      <iframe
        :src="youtubeUrl"
        title="YouTube video player"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
        @load="isLoading = false"
      ></iframe>
    </template>
    <template v-else>
      <video
        ref="video"
        preload="metadata"
        :autoplay="settings.autoplay"
        :muted="settings.muted"
        :loop="settings.loop"
        playsinline
        crossorigin
      />
    </template>

    <transition name="fade">
      <i v-show="isLoading" class="icon loader white"/>
    </transition>

    <slot/>
  </div>
</template>

<style scoped>
.hls-player {
  position: relative;
  width: 100%;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
}

.hls-player iframe {
  position: relative;
  width: 100%;
  height: auto;
  aspect-ratio: 16/9;
  max-width: 100%;
}
</style>
