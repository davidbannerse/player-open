<script setup>
import { ref, onMounted, onBeforeUnmount, computed, watch, getCurrentInstance, defineProps } from 'vue'
import RewardMixin from '@/mixins/Reward.js'
import { PlayerModule } from 'smucio-stream-entities'
import { WsClientEvents } from 'smucio-ws-client'
import { useStore } from 'vuex';

const store = useStore()

const props = defineProps({
  playerModule: {
    type: PlayerModule,
    required: true,
  }
})

const { proxy } = getCurrentInstance()

const visibilityObserver = ref(null)
const isVisible = ref(true)
const loadedImages = ref([])
const currentClickedEmoji = ref(null)
const emojiComponentRef = ref(null)
const emojiRefs = ref({})

const creditReward = RewardMixin.methods.creditReward

const emojies = computed(() => [
  'smile',
  'star',
  'screaming',
  'angry',
  'clapping-hands',
  'muscle',
])

const setEmojiRef = (el, emoji) => {
  if (el) {
    emojiRefs.value[emoji] = el
  }
}

watch(
  () => proxy.$root.wsClient, 
  (wsClient) => {
    if (!wsClient) return

    wsClient.addEventListener(WsClientEvents.CHEER, onReceiveReaction)
  }, 
  { immediate: true }
)

onMounted(() => {
  initVisibilityObserver()
})

onBeforeUnmount(() => {
  if (proxy.$root.wsClient) {
    proxy.$root.wsClient.removeEventListener(WsClientEvents.CHEER, onReceiveReaction)
  }
  if (visibilityObserver.value) {
    visibilityObserver.value.disconnect()
    visibilityObserver.value = null
  }
})

function initVisibilityObserver() {
  visibilityObserver.value = new IntersectionObserver(
    (entries) => {
      isVisible.value = entries[0].isIntersecting
    },
    {
      root: proxy.$parent?.$el,
      threshold: 0.5,
    }
  )
  if (emojiComponentRef.value) {
    visibilityObserver.value.observe(emojiComponentRef.value)
  }
}

function onReceiveReaction({ data }) {
  if (isVisible.value && data.id === props.playerModule.cheer.id) {
    trigger(data.team_id)
  }
}

function getImageUrl(emoji, forcePng = false) {
  let extension = 'png'
  if (!forcePng && loadedImages.value.includes(emoji)) {
    extension = 'gif'
  }
  return require(`@/assets/img/emojies/${extension}/${emoji}.${extension}`)
}

function onLoadEmoji(emoji) {
  if (!loadedImages.value.includes(emoji)) {
    loadedImages.value.push(emoji)
  }
}

function getIconClasses(emoji) {
  return {
    clicked: currentClickedEmoji.value === emoji,
  }
}

function onClick(emoji) {
  const client = proxy.$root.wsClient
  if (client) {
    client.cheer({
      cheerId: props.playerModule.cheer.id,
      teamId: emoji,
    })
  }

  proxy.$posthog.capture('emoji', { emoji })
  trigger(emoji)
  creditReward(props.playerModule, store)
}

function trigger(emoji) {
  currentClickedEmoji.value = emoji
  setTimeout(() => (currentClickedEmoji.value = null), 100)

  const triggerElement = emojiRefs.value[emoji]
  if (!triggerElement) return

  const rect = triggerElement.getBoundingClientRect()
  const x = rect.left
  const y = rect.top

  const randomX = Math.floor(Math.random() * 3 + 1)
  const randomY = Math.floor(Math.random() * 3 + 1)
  const randomXDelay = Math.floor(Math.random() * 3 + 1)
  const randomYDelay = Math.floor(Math.random() * 3 + 1)

  const img = document.createElement('img')
  img.src = getImageUrl(emoji, true)
  img.classList.add('emoji-reaction-shake-y-' + randomY)
  img.classList.add('emoji-reaction-shake-y-delay-' + randomYDelay)

  const shakeXWrapper = document.createElement('div')
  shakeXWrapper.classList.add('emoji-reaction-shake-x-' + randomX)
  shakeXWrapper.classList.add('emoji-reaction-shake-x-delay-' + randomXDelay)
  shakeXWrapper.appendChild(img)

  const div = document.createElement('div')
  div.classList.add('emoji-reaction--floating-item')
  div.style.left = x + 'px'
  div.style.top = y + 'px'
  div.onclick = () => onClick(emoji)

  div.appendChild(shakeXWrapper)
  document.body.appendChild(div)

  setTimeout(() => document.body.removeChild(div), 5000)
}
</script>

<template>
  <div ref="emojiComponentRef" class="emoji-reaction-bar-component">
    <img
      v-for="emoji in emojies"
      :key="emoji"
      :ref="el => setEmojiRef(el, emoji)"
      :src="getImageUrl(emoji)"
      :class="getIconClasses(emoji)"
      @load="() => onLoadEmoji(emoji)"
      @click="() => onClick(emoji)"
    />
  </div>
</template>
