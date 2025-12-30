<script setup>
import {defineProps, inject, onMounted, provide} from "vue"
import {PlayerModule} from "smucio-stream-entities";
import Rewards from "@/components/trivia-quiz/ReWards.vue";
import GaMe from "@/components/trivia-quiz/GaMe.vue";
import ReSult from "@/components/trivia-quiz/ReSult.vue";
import {useTriviaQuizStore} from "@/Stores/TriviaQuizStore";
import SendTheResult from "@/components/trivia-quiz/SendTheResult.vue";
import SubMitted from "@/components/trivia-quiz/SubMitted.vue";

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true,
    validator: (value) => value instanceof PlayerModule,
  },
})
provide("trivia-game-id", props.module.trivia_quiz.id)

const sponsorLogo = inject("computedSponsorLogo")

const gameStore = useTriviaQuizStore(props.module.trivia_quiz.id)

onMounted(() => {
  gameStore.setTriviaQuiz(JSON.parse(JSON.stringify(props.module.trivia_quiz)))
})

</script>

<template>
  <div class="trivia-quiz">
    <div class="trivia-quiz--content" v-if="gameStore.game">
      <div class="trivia-quiz--content-of-content">
        <template v-if="gameStore.gameState === 'start'">
          <div class="logos">
            <svg width="37" height="37" viewBox="0 0 37 37" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12.5018 10.7498C12.5018 8.97701 14.0681 7.24976 16.0018 7.24976C17.9356 7.24976 19.5018 8.68476 19.5018 10.4575C19.5018 11.0963 19.2988 11.6913 18.9471 12.1918C17.9006 13.6828 16.0018 15.102 16.0018 16.8748M16.0018 21.2498H16.0176M11.6268 31.7498C13.4643 33.2723 15.6781 34.2418 18.2138 34.408C20.2106 34.5393 22.2966 34.5393 24.2916 34.408C25.0045 34.3587 25.7056 34.2005 26.3706 33.939C27.0881 33.6468 27.4451 33.5015 27.6288 33.5243C27.8108 33.5453 28.0751 33.7378 28.6036 34.1228C29.5363 34.8018 30.7106 35.2883 32.4536 35.248C33.3338 35.227 33.7748 35.2148 33.9708 34.884C34.1686 34.5515 33.9236 34.093 33.4318 33.1743C32.7493 31.9003 32.3188 30.4425 32.9733 29.2735C34.0986 27.604 35.0558 25.6283 35.1958 23.4933C35.2711 22.347 35.2711 21.1588 35.1958 20.0108C35.1046 18.6255 34.768 17.2674 34.2018 15.9998"
                stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path
                d="M19.0416 27.4081C21.8736 27.2209 24.541 26.0105 26.5468 24.0024C28.5526 21.9944 29.76 19.3256 29.9441 16.4933C30.0211 15.3471 30.0211 14.1588 29.9441 13.0108C29.7596 10.1789 28.5521 7.51052 26.5463 5.50282C24.5405 3.49512 21.8733 2.28498 19.0416 2.09782C17.0177 1.96739 14.9876 1.96739 12.9638 2.09782C10.1313 2.28458 7.46322 3.49472 5.45676 5.50279C3.45031 7.51085 2.2423 10.1799 2.05782 13.0126C1.98073 14.1721 1.98073 15.3355 2.05782 16.4951C2.19782 18.6301 3.15507 20.6058 4.28032 22.2736C4.93482 23.4426 4.50256 24.9003 3.82181 26.1761C3.33181 27.0931 3.08682 27.5516 3.28282 27.8841C3.48057 28.2166 3.91981 28.2253 4.80181 28.2481C6.54306 28.2901 7.71731 27.8018 8.65006 27.1228C9.17856 26.7378 9.44281 26.5453 9.62481 26.5243C9.80681 26.5033 10.1673 26.6468 10.8848 26.9391C11.5288 27.2016 12.2761 27.3626 12.9638 27.4081C14.9571 27.5393 17.0413 27.5393 19.0416 27.4081Z"
                stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <img v-if="sponsorLogo" :src="sponsorLogo" alt="Sponsor logo">
          </div>

          <h1 class="title">{{ tr('Start your trivia!') }}</h1>
          <span class="description">
          <span>{{ gameStore.openingText() || tr('Play and win one of our valuable prizes') }}</span>
          <a v-if="gameStore.game.terms_and_conditions_url" :href="gameStore.game.terms_and_conditions_url" target="_blank">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/>
              <path d="M12 8h.01"/>
            </svg>
          </a>
        </span>

          <Rewards/>

          <button class="start module module--box-3x1 rounded rounded--tl"
                  :style="{
                    '--default-bg': gameStore.game.default_answer_color ? gameStore.game.default_answer_color : 'linear-gradient(to bottom, #006624, #043A17)',
                  }"
                  v-on:click="gameStore.stateInProgress"
          >
            {{ tr('Play') }}
          </button>
        </template>
        <GaMe v-else-if="gameStore.gameState === 'inProgress'"/>
        <ReSult v-else-if="gameStore.gameState === 'result'"/>
        <SendTheResult v-else-if="gameStore.gameState === 'send'"/>
        <SubMitted v-else-if="gameStore.gameState === 'submitted'"/>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trivia-quiz--content-of-content {
  height: 100%;
  margin: 11px 11px 5rem 11px;
}

.title {
  font-weight: 900;
  font-size: 45px;
  line-height: 114.99999999999999%;
  padding-block: 0;
}

.description {
  font-weight: 300;
  font-size: 14px;
  line-height: 100%;
  display: inline-flex;
  align-items: center;
  gap: .5rem
}

.start {
  font-weight: 900;
  font-size: 18px;
  line-height: 100%;
  text-align: center;
  height: 53px;
  background: var(--default-bg);
}

.logos {
  height: 34px;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-content: center;
}
</style>

