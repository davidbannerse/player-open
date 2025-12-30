<script setup>
import {inject, ref} from "vue"
import SponsorLogo from "@/components/trivia-quiz/SponsorLogo.vue";
import {useTriviaQuizStore} from "@/Stores/TriviaQuizStore";

const wsClient = inject("wsClient")
const sponsorLogo = inject("computedSponsorLogo")
const playerId = inject("playerId")

const gameId = inject("trivia-game-id")

const gameStore = useTriviaQuizStore(gameId);

const name = ref("")
const email = ref("")
const tac = ref(0)

const handleSubmit = () => {
  if (wsClient()) {
    const payload = {
      playerId: playerId(),
      triviaId: gameStore.game.id,
      fan: {
        name: name.value,
        email: email.value,
      },
      count: {
        total: gameStore.totalQuestions,
        correct: gameStore.correctAnswerCount(),
      },
      results: gameStore.userAnswers.reduce((carry, userAnswer) => {
        carry.push({
          ...userAnswer,
          questionText: gameStore.getQuestionText(userAnswer.questionId),
          answerText: gameStore.getQuestionText(userAnswer.questionId, userAnswer.answerId),
        })

        return carry
      }, []),
    }

    wsClient().triviaQuiz(payload)
  }

  gameStore.stateSubmitted()
}
</script>

<template>
  <div class="wrapper"
       :class="{
          'with-image': gameStore.game.send_the_result_page_background
       }"
       :style="{'background-image': gameStore.game.send_the_result_page_background ? `url(${gameStore.game.send_the_result_page_background})` : undefined}"
  >
    <div class="content">
      <div class="__sponsor">
        <img v-if="sponsorLogo" :src="sponsorLogo" alt="Sponsor Logo">
      </div>
      <form v-on:submit.prevent="handleSubmit">
        <svg width="37" height="37" viewBox="0 0 37 37" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12.5018 10.7498C12.5018 8.97701 14.0681 7.24976 16.0018 7.24976C17.9356 7.24976 19.5018 8.68476 19.5018 10.4575C19.5018 11.0963 19.2988 11.6913 18.9471 12.1918C17.9006 13.6828 16.0018 15.102 16.0018 16.8748M16.0018 21.2498H16.0176M11.6268 31.7498C13.4643 33.2723 15.6781 34.2418 18.2138 34.408C20.2106 34.5393 22.2966 34.5393 24.2916 34.408C25.0045 34.3587 25.7056 34.2005 26.3706 33.939C27.0881 33.6468 27.4451 33.5015 27.6288 33.5243C27.8108 33.5453 28.0751 33.7378 28.6036 34.1228C29.5363 34.8018 30.7106 35.2883 32.4536 35.248C33.3338 35.227 33.7748 35.2148 33.9708 34.884C34.1686 34.5515 33.9236 34.093 33.4318 33.1743C32.7493 31.9003 32.3188 30.4425 32.9733 29.2735C34.0986 27.604 35.0558 25.6283 35.1958 23.4933C35.2711 22.347 35.2711 21.1588 35.1958 20.0108C35.1046 18.6255 34.768 17.2674 34.2018 15.9998"
            stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path
            d="M19.0416 27.4081C21.8736 27.2209 24.541 26.0105 26.5468 24.0024C28.5526 21.9944 29.76 19.3256 29.9441 16.4933C30.0211 15.3471 30.0211 14.1588 29.9441 13.0108C29.7596 10.1789 28.5521 7.51052 26.5463 5.50282C24.5405 3.49512 21.8733 2.28498 19.0416 2.09782C17.0177 1.96739 14.9876 1.96739 12.9638 2.09782C10.1313 2.28458 7.46322 3.49472 5.45676 5.50279C3.45031 7.51085 2.2423 10.1799 2.05782 13.0126C1.98073 14.1721 1.98073 15.3355 2.05782 16.4951C2.19782 18.6301 3.15507 20.6058 4.28032 22.2736C4.93482 23.4426 4.50256 24.9003 3.82181 26.1761C3.33181 27.0931 3.08682 27.5516 3.28282 27.8841C3.48057 28.2166 3.91981 28.2253 4.80181 28.2481C6.54306 28.2901 7.71731 27.8018 8.65006 27.1228C9.17856 26.7378 9.44281 26.5453 9.62481 26.5243C9.80681 26.5033 10.1673 26.6468 10.8848 26.9391C11.5288 27.2016 12.2761 27.3626 12.9638 27.4081C14.9571 27.5393 17.0413 27.5393 19.0416 27.4081Z"
            stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>

        <h1 class="title">{{ tr('Send the results and Win!') }}</h1>

        <input type="text" name="name" :placeholder="`${tr('Name')}*`" v-model="name" required>
        <input type="email" name="email" :placeholder="`${tr('Email')}*`" v-model="email" required>
        <div class="checkboxes">
          <label class="checkbox">
            <input type="checkbox" name="terms-and-conditions" value="1" v-model.number="tac" required>
            <span>
              {{ tr('I consent to the processing of my given data') }}.
              <a v-if="gameStore.game.terms_and_conditions_url"
                 :href="gameStore.game.terms_and_conditions_url"
                 target="_blank"
              >
              {{ tr('Terms and conditions') }}
              </a>
              <span v-if="gameStore.game.game_rules_url">{{ tr(' and ') }}</span>
              <a v-if="gameStore.game.game_rules_url"
                 :href="gameStore.game.game_rules_url"
                 target="_blank"
              >
              {{ tr('Game Rules') }}
              </a>
            </span>
          </label>
        </div>
        <button class="module send module--box-3x1 rounded rounded--tl"
          :style="{
            background: gameStore.game.default_answer_color || 'linear-gradient(to bottom, #006624, #043A17'
          }" 
          type="submit">
          {{ tr('Send') }}
        </button>
        <SponsorLogo/>
      </form>
    </div>
  </div>
</template>

<style scoped>
.wrapper {
  margin-inline: -11px;
  height: 100%;

  & .content {
    padding-inline: 11px;
    padding-top: 2rem;
    height: 100%;
  }

  &.with-image {
    background-repeat: no-repeat;
    background-position: center;
    background-size: cover;

    & .content {
      backdrop-filter: brightness(40%);
    }
  }
}

.__sponsor {
  height: 46px;
  display: flex;
  justify-content: end;
  padding-bottom: 2rem;

  & > img {
    height: 100%;
  }
}

.title {
  font-weight: 900;
  font-size: 45px;
  line-height: 114.99999999999999%;
  padding-top: 0;
  text-wrap: balance;
}

input[type="text"],
input[type="email"] {
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.25);
  margin-bottom: 1rem;

  &::placeholder {
    color: #FFFFFF;
    font-weight: 400;
    font-size: 15px;
    line-height: 114.99999999999999%;
  }
}

.checkboxes {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-left: 1.5rem;

  .checkbox {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    font-weight: 400;
    color: #FFFFFF;
    cursor: pointer;

    input[type='checkbox'] {
      -webkit-appearance: none;
      appearance: none;
      background-color: transparent;
      margin: 0;

      width: 16px;
      height: 16px;
      background-image: url('~@/assets/img/icons/checkbox.svg');
      background-size: contain;
      background-repeat: no-repeat;

      &:checked {
        background-image: url('~@/assets/img/icons/checkbox-checked.svg');
      }
    }
  }
}

button.module {
  height: 54px;
  font-weight: 900;
  font-size: 18px;
  line-height: 100%;
  text-align: center;
  margin-block: 2rem;
}
</style>
