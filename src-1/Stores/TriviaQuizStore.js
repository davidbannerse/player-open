import {defineStore} from "pinia";
import {computed, ref} from "vue";
import {usePostHog} from "@/composables/posthog";

const {posthog} = usePostHog()

/**
 *
 * @param {string} gameId
 * @returns {Store<`trivia-quiz:${string}`, _ExtractStateFromSetupStore<{setTriviaQuiz: function(*): *, game: Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>, sponsor: function(): {logo: *, link: *}, rewards: function(): *, questions: function(): *, gameState: Ref<UnwrapRef<string>, UnwrapRef<string> | string>, currentQuestionIndex: Ref<UnwrapRef<number>, UnwrapRef<number> | number>, userAnswers: Ref<UnwrapRef<[]>, UnwrapRef<[]> | []>, creditPointsCanBeEarned: Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>, currentQuestion: ComputedRef<*>, totalQuestions: ComputedRef<number>, getQuestionText: function(*): *|string, getAnswerText: function(*, *): (string|*|string), correctAnswerCount: function(): number, selectAnswer: function(*): void, nextQuestion: function(): void, restartQuiz: function(): void, stateInProgress: function(): void, stateResult: function(): void, stateSend: function(): void, stateSubmitted: function(): string, creditPointsCannotBeEarned: function(): void}>, _ExtractGettersFromSetupStore<{setTriviaQuiz: function(*): *, game: Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>, sponsor: function(): {logo: *, link: *}, rewards: function(): *, questions: function(): *, gameState: Ref<UnwrapRef<string>, UnwrapRef<string> | string>, currentQuestionIndex: Ref<UnwrapRef<number>, UnwrapRef<number> | number>, userAnswers: Ref<UnwrapRef<[]>, UnwrapRef<[]> | []>, creditPointsCanBeEarned: Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>, currentQuestion: ComputedRef<*>, totalQuestions: ComputedRef<number>, getQuestionText: function(*): *|string, getAnswerText: function(*, *): (string|*|string), correctAnswerCount: function(): number, selectAnswer: function(*): void, nextQuestion: function(): void, restartQuiz: function(): void, stateInProgress: function(): void, stateResult: function(): void, stateSend: function(): void, stateSubmitted: function(): string, creditPointsCannotBeEarned: function(): void}>, _ExtractActionsFromSetupStore<{setTriviaQuiz: function(*): *, game: Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>, sponsor: function(): {logo: *, link: *}, rewards: function(): *, questions: function(): *, gameState: Ref<UnwrapRef<string>, UnwrapRef<string> | string>, currentQuestionIndex: Ref<UnwrapRef<number>, UnwrapRef<number> | number>, userAnswers: Ref<UnwrapRef<[]>, UnwrapRef<[]> | []>, creditPointsCanBeEarned: Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>, currentQuestion: ComputedRef<*>, totalQuestions: ComputedRef<number>, getQuestionText: function(*): *|string, getAnswerText: function(*, *): (string|*|string), correctAnswerCount: function(): number, selectAnswer: function(*): void, nextQuestion: function(): void, restartQuiz: function(): void, stateInProgress: function(): void, stateResult: function(): void, stateSend: function(): void, stateSubmitted: function(): string, creditPointsCannotBeEarned: function(): void}>>}
 */
export function useTriviaQuizStore(gameId) {
  return defineStore(`trivia-quiz-${gameId}`, () => {
    const triviaQuiz = ref(false)
    const currentQuestionIndex = ref(0);
    const userAnswers = ref([]);
    const gameState = ref("start") // "start", "inProgress", "result", "send", "submitted"
    const creditPointsCanBeEarned = ref(true)

    // region Getters
    const sponsor = () => ({
      logo: triviaQuiz.value.sponsor_logo,
      link: triviaQuiz.value.sponsor_link,
    })
    const openingText = () => triviaQuiz.value.opening_text
    const rewards = () => triviaQuiz.value.rewards
    const questions = () => triviaQuiz.value.questions
    const getQuestion = questionId => {
      return questions().find(q => q.id === questionId);
    };
    const getQuestionText = questionId => {
      const question = getQuestion(questionId);
      return question ? question.text : '';
    };
    const getAnswerText = (questionId, answerId) => {
      const question = questions().find(q => q.id === questionId);
      if (!question) return '';

      const answer = question.answers.find(a => a.id === answerId);
      return answer ? answer.text : '';
    };
    const correctAnswerCount = () => userAnswers.value.filter(a => a.isCorrect).length

    // endregion Getters

    // region Computed
    const currentQuestion = computed(() => questions()[currentQuestionIndex.value]);
    const totalQuestions = computed(() => questions().length);
    // endregion Computed

    // region Actions
    const setTriviaQuiz = triviaQuizData => triviaQuiz.value = triviaQuizData;
    const stateInProgress = () => {
      gameState.value = "inProgress"
      posthog.capture('trivia_quiz:start', {id: triviaQuiz.value.id, title: triviaQuiz.value.title})
    };
    const stateResult = () => {
      gameState.value = "result";
      posthog.capture('trivia_quiz:finish', {id: triviaQuiz.value.id, title: triviaQuiz.value.title})
    }
    const stateSend = () => {
      gameState.value = "send";
      posthog.capture('trivia_quiz:submit', {id: triviaQuiz.value.id, title: triviaQuiz.value.title})
    }
    const stateSubmitted = () => gameState.value = "submitted";
    const selectAnswer = answerId => {
      const question = questions()[currentQuestionIndex.value];
      const selectedAnswer = question.answers.find(answer => answer.id === answerId);

      userAnswers.value.push({
        questionId: question.id,
        answerId: answerId,
        isCorrect: selectedAnswer.is_correct
      });
    };

    const nextQuestion = () => {
      if (currentQuestionIndex.value < questions().length - 1) {
        currentQuestionIndex.value++;
      } else {
        stateResult()
      }
    };

    const restartQuiz = () => {
      gameState.value = "start"
      currentQuestionIndex.value = 0;
      userAnswers.value = [];
      posthog.capture('trivia_quiz:restart', {id: triviaQuiz.value.id, title: triviaQuiz.value.title})
    };

    const creditPointsCannotBeEarned = () => {
      creditPointsCanBeEarned.value = false
    }
    // endregion Actions

    return {
      setTriviaQuiz,
      game: triviaQuiz,
      sponsor,
      rewards,
      questions,
      openingText,

      // State
      gameState,
      currentQuestionIndex,
      userAnswers,
      creditPointsCanBeEarned,

      // Getters
      currentQuestion,
      totalQuestions,
      getQuestion,
      getQuestionText,
      getAnswerText,
      correctAnswerCount,

      // Actions
      selectAnswer,
      nextQuestion,
      restartQuiz,
      stateInProgress,
      stateResult,
      stateSend,
      stateSubmitted,
      creditPointsCannotBeEarned
    }
  }, {
    persist: {
      key: `trivia-quiz:${gameId}`
    }
  })()
}
