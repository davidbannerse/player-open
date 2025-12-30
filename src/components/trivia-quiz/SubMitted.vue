<script setup>
import SponsorLogo from "@/components/trivia-quiz/SponsorLogo.vue";
import {useTriviaQuizStore} from "@/Stores/TriviaQuizStore";
import {inject} from "vue";

const gameId = inject("trivia-game-id")

const gameStore = useTriviaQuizStore(gameId);
</script>

<template>
  <svg width="73" height="70" viewBox="0 0 73 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clip-path="url(#clip0_46_2884)">
      <path
        d="M62.8877 25.8306C63.8403 28.7094 64.3569 31.7933 64.3569 35C64.3569 51.2928 51.1484 64.5421 34.9058 64.5421C18.6631 64.5421 5.44112 51.2928 5.44112 35C5.44112 18.7072 18.6631 5.45791 34.9058 5.45791C42.8777 5.45791 50.1137 8.65114 55.4189 13.8364L59.1324 9.83882C52.8491 3.75198 44.3053 0 34.9058 0C15.6573 0 0 15.6922 0 35C0 54.3078 15.6573 70 34.9058 70C54.1542 70 69.798 54.2943 69.798 35C69.798 30.1697 68.8185 25.558 67.0371 21.3552L62.8877 25.8306Z"
        fill="#24B874"/>
      <path
        d="M71.4032 6.63216C70.8865 6.1409 70.2205 5.89526 69.5532 5.89526C68.832 5.89526 68.0973 6.18139 67.5672 6.76848L61.9216 12.854L58.1529 16.9069L34.7281 42.1774L21.9003 28.9551C21.3702 28.4098 20.6625 28.1358 19.9548 28.1358C19.2471 28.1358 18.581 28.395 18.0509 28.8997C16.9759 29.9498 16.949 31.6827 17.9971 32.761L32.8108 48.0294C33.3275 48.5612 34.0352 48.8621 34.7698 48.8621H34.7967C35.5448 48.8486 36.2526 48.5342 36.7558 47.9889L61.1735 21.6671L65.0781 17.4508L71.5539 10.4786C72.5737 9.37326 72.5065 7.65383 71.4045 6.63081L71.4032 6.63216Z"
        fill="#24B874"/>
    </g>
    <defs>
      <clipPath id="clip0_46_2884">
        <rect width="72.2764" height="70" fill="white"/>
      </clipPath>
    </defs>
  </svg>

  <h1>

    {{ tr('Submitted successfully') }}
  </h1>
  <span>
    {{ tr('We will notify you if you become one of the winners') }}
  </span>
  <button class="module module--box-2x1 rounded rounded--tl"
          v-if="gameStore.game.is_restartable"
          v-on:click="gameStore.restartQuiz"
  >
    {{ tr('New Trivia') }}
  </button>
  <SponsorLogo/>
</template>

<style scoped>
svg {
  display: block;
  margin-top: 5rem;
  margin-inline: auto;
}

h1 {
  padding-top: 2rem;
  font-weight: 900;
  font-size: 20px;
  line-height: 114.99999999999999%;
  text-align: center;
}

span {
  display: block;
  font-weight: 400;
  font-size: 16px;
  line-height: 114.99999999999999%;
  text-align: center;
  text-wrap: balance;
}

button {
  margin-block: 3rem;
  font-weight: 900;
  font-size: 18px;
  line-height: 100%;
  text-align: center;
  height: 54px;
  margin-inline: auto;
  background-color: #BDC839;
}
</style>
