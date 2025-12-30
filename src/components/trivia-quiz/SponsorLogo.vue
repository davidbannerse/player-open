<script setup>
import {useTriviaQuizStore} from "@/Stores/TriviaQuizStore";
import {usePostHog} from "@/composables/posthog";
import {inject} from "vue";

const gameId = inject("trivia-game-id")

const gameStore = useTriviaQuizStore(gameId);
const {posthog} = usePostHog()

const handleClick = () => {
  posthog.capture('ad', {to: gameStore.sponsor().link})
}

const wrapper = gameStore.sponsor().link ? "a" : "div"
const wrapperBinds = {
  "a": {href: gameStore.sponsor().link, target: "_blank"},
  "div": {}
}
const wrapperOns = {
  "a": {click: handleClick},
  "div": {}
}
</script>

<template>
  <component v-if="gameStore.sponsor().logo"
             :is="wrapper"
             v-bind="wrapperBinds[wrapper]"
             v-on="wrapperOns[wrapper]"
             class="sponsor module module--box-4x1 rounded rounded--tl">
    <img :src="gameStore.sponsor().logo" alt="Sponsor logo"/>
  </component>
</template>

<style scoped>
.sponsor {
  padding-block: 0.5rem;
  margin-block: 2rem;

  & img {
    height: 100%;
    margin-inline: auto;
  }
}
</style>
