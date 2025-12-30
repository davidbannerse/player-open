<script setup>
import {useTriviaQuizStore} from "@/Stores/TriviaQuizStore";
import {inject, onMounted, ref} from "vue";
import SponsorLogo from "@/components/trivia-quiz/SponsorLogo.vue";

const gameId = inject("trivia-game-id")

const gameStore = useTriviaQuizStore(gameId);

const selectedAnswer = ref("")
const blockingNext = ref(false)
const blockingSelect = ref(false)
const delay = ref(0)
const displayContinueBar = ref(false)
const showNextButton = ref(false)

const alphabet = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K",
  "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]

onMounted(() => {
  delay.value = gameStore.game.flashing_ms + gameStore.game.correct_highlighting_ms;
})

const handleSelect = (id) => selectedAnswer.value = id

const handleSubmit = () => {
  if (showNextButton.value) {
    showNextButton.value = false
    displayContinueBar.value = false
    blockingSelect.value = false
    gameStore.nextQuestion()
    return;
  }

  gameStore.selectAnswer(selectedAnswer.value)

  if (!gameStore.game.instantly_show_correct_answer) {
    gameStore.nextQuestion()
    return;
  }

  blockingNext.value = true
  blockingSelect.value = true
  displayContinueBar.value = true

  const selectedEl = document.getElementById(selectedAnswer.value)
  selectedEl.classList.add("flashing")

  setTimeout(() => {
    selectedEl.classList.remove("flashing")

    if (gameStore.userAnswers[gameStore.currentQuestionIndex].isCorrect) {
      selectedEl.classList.add("correct")
    } else {
      selectedEl.classList.add("incorrect")
      const correctEl = document.getElementById(
        gameStore.currentQuestion.answers.find(answer => answer.is_correct).id
      )
      correctEl.classList.add("correct")
    }
  }, gameStore.game.flashing_ms)
  setTimeout(() => {
    blockingNext.value = false
    selectedAnswer.value = ""
    if (gameStore.game.automatic_continue) {
      displayContinueBar.value = false
      blockingSelect.value = false
      gameStore.nextQuestion()
    } else {
      showNextButton.value = true
    }
  }, delay.value)
}

</script>

<template>
  <span class="step-and-question">
    {{ gameStore.currentQuestionIndex + 1 }} / {{ gameStore.totalQuestions }}
    <br>
    {{ gameStore.currentQuestion.text }}
  </span>

  <div class="answers">
    <button
      v-for="(answer, i) in gameStore.currentQuestion.answers"
      :key="answer.id"
      :id="answer.id"
      :style="{
        '--default-bg': gameStore.game.default_answer_color,
      }"
      class="answer module module--box-4x1 rounded rounded--tl"
      :data-selected="selectedAnswer === answer.id ? 'true' : 'false'"
      v-on:click="() => handleSelect(answer.id)"
      :disabled="blockingSelect"
    >
      {{ alphabet[i] }}) {{ answer.text }}
    </button>
  </div>

  <div id="continue-bar" v-if="displayContinueBar" 
    :style="{
      '--continue-bar-duration': `${delay}ms`,
      }"></div>

  <button class="btn-next module module--box-2x1 rounded rounded--tl"
          :style="{'background': selectedAnswer !== '' || showNextButton ? 
            (gameStore.game.default_answer_color ? gameStore.game.default_answer_color : 'linear-gradient(to bottom, #006624, #043A17)')
            : '#A8A8A8'}"
          :disabled="blockingNext"
          v-on:click.prevent="handleSubmit"
  >
    {{ gameStore.game.automatic_continue ? tr('Next') : showNextButton ? tr('Next') : tr('Check answer') }}
  </button>
  <SponsorLogo/>
</template>

<style scoped>
.step-and-question {
  font-weight: 500;
  font-size: 18px;
  line-height: 133%;
  text-align: center;
  display: block;
}

#continue-bar {
  margin-top: 1.5rem;
  height: 3px;
  width: 100%;
  background: linear-gradient(to bottom, #006624, #043A17);
  position: relative;
  overflow: hidden;
}

#continue-bar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 100%;
  background-color: #1A1A1A;
  animation: fill 3s linear forwards;
}

.btn-next {
  height: 54px;
  margin: 1.5rem auto;
  font-weight: 900;
  font-size: 18px;
  line-height: 100%;
  text-align: center;

}

.answers {
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  row-gap: 1rem;
}

button.answer {
  justify-content: start;
  background-color: var(--default-bg);
  font-weight: 700;
  font-size: 22px;
  line-height: 24px;

  &[data-selected="true"] {
    background-color: #bb6408;
  }

  &.flashing {
    animation-name: flashing;
    animation-duration: 250ms;
    animation-iteration-count: infinite;
    animation-direction: alternate;
    animation-timing-function: steps(2, jump-none);
  }

  &.correct {
    background-color: green;
  }

  &.incorrect {
    background-color: red;
  }
}

@keyframes flashing {
  from {
    background-color: #bb6408;
  }
  to {
    background-color: green;
  }
}

@keyframes fill {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(100%);
  }
}
</style>
