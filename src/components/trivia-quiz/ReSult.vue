<script setup>
import {useTriviaQuizStore} from "@/Stores/TriviaQuizStore";
import SponsorLogo from "@/components/trivia-quiz/SponsorLogo.vue";
import {inject} from "vue";
import {useStore} from "vuex";

const gameId = inject("trivia-game-id")

const gameStore = useTriviaQuizStore(gameId);

const alphabet = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K",
  "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]

const store = useStore()  
  
if (gameStore.creditPointsCanBeEarned) {
  store.commit('reward/addPoints', {
    module: {
      reward: {
        machine_name: 'r_trivia_quiz',
        reusability: 1,
        value: gameStore.correctAnswerCount() * gameStore.game.reward_points_per_correct_answer ?? 10
      }
    }
  })

  gameStore.creditPointsCannotBeEarned()
}
</script>

<template>
  <div class="result-top">
    <span class="results">{{ tr('Results') }}</span>
    <span class="right">{{ tr('Right answers') }}: {{ gameStore.correctAnswerCount() }}/{{
        gameStore.questions().length
      }}</span>
  </div>
  <div class="answers">
    <details v-for="answer in gameStore.userAnswers" :key="answer.questionId" name="answers" open>
      <summary :class="answer.isCorrect ? 'correct' : 'incorrect'">
        {{ gameStore.getQuestionText(answer.questionId) }}
      </summary>
      <p v-for="(allAnswer, i) in gameStore.getQuestion(answer.questionId).answers"
         :key="allAnswer.id"
         :class="{
           correct: allAnswer.is_correct,
           incorrect: !answer.isCorrect && answer.answerId === allAnswer.id,
         }"
      >
        {{ alphabet[i] }}) {{ allAnswer.text }}
      </p>
    </details>
  </div>
  <div class="buttons">
    <button class="send module module--box-2x1 rounded rounded--tl"
        :style="{
          background: gameStore.game.default_answer_color || 'linear-gradient(to bottom, #006624, #043A17'
        }"
            v-if="gameStore.game.is_submittable"
            v-on:click="gameStore.stateSend">
      {{ tr('Send the results') }}
    </button>
    <button class="restart module module--box-2x1 rounded rounded--tl"
            v-if="gameStore.game.is_restartable"
            v-on:click="gameStore.stateSend">
      {{ tr('Try again') }}
    </button>
  </div>
  <SponsorLogo/>
</template>

<style scoped>
.result-top {
  display: flex !important;
  align-items: baseline !important;
  justify-content: space-between !important;
  padding-top: 1rem !important;

  & .results {
    font-weight: 900 !important;
    font-size: 36px !important;
    line-height: 115% !important;
  }

  & .right {
    font-weight: 500 !important;
    font-size: 16px !important;
    line-height: 133% !important;
  }
}

.answers {
  margin-top: 3rem;

  & > :not(:last-child) {
    margin-block-start: 1rem !important;
    margin-block-end: 1rem !important;
  }

  & summary {
    display: list-item;
    list-style-position: outside;
    margin-inline-start: 1rem;
    font-weight: 500 !important;
    font-size: 16px !important;
    line-height: 24px !important;

    &::marker {
      font-size: 0.75em;
    }
  }

  & p {
    margin-inline-start: 1rem;
  }

  & .correct {
    &:is(p) {
      color: #0DE535;
    }

    &:is(summary)::marker {
      color: #0DE535;
    }
  }

  & .incorrect {
    &:is(p) {
      color: #DE0B1C;
    }

    &:is(summary)::marker {
      color: #DE0B1C;
    }
  }
}

.buttons {
  margin-top: 6rem;

  & button {
    height: 54px;
    font-weight: 900;
    font-size: 18px;
    line-height: 100%;
    text-align: center;
    margin-top: 2rem;

    &.send {
      font-weight: 900;
      font-size: 18px;
      line-height: 100%;
      text-align: center;
      margin-inline: auto;
      margin-bottom: 2rem;
    }

    &.restart {
      background-color: #A8A8A8;
      margin-top: 1rem;
      margin-inline: auto;
      margin-bottom: 2rem;
    }
  }
}
</style>
