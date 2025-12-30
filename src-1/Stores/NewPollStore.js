import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useNewPollStore = defineStore('newPoll', () => {
  const storageEnabled = typeof window !== 'undefined' && window.localStorage !== undefined;

  const answers = ref({});
  const polls = ref({});
  const results = ref({});

  if (storageEnabled) {
    const savedAnswers = window.localStorage.getItem('pollAnswers');
    const savedPolls = window.localStorage.getItem('polls');
    if (savedAnswers) answers.value = JSON.parse(savedAnswers);
    if (savedPolls) polls.value = JSON.parse(savedPolls);
  }

  const getPoll = (id) => {
    return polls.value[id] || {};
  };

  const getPollResults = (id) => {
    return results.value[id] || {};
  };

  const getPollAnswers = (id) => {
    return answers.value[id] || {};
  };

  const setPoll = (poll) => {
    console.log('Setting poll:', poll);
    if (!polls.value[poll.id]) {
      polls.value[poll.id] = poll;
      if (storageEnabled) {
        window.localStorage.setItem('polls', JSON.stringify(polls.value));
      }
    }
  };

  const setAnswer = ({ id, answerId }) => {
    answers.value[id] = answerId;
    if (storageEnabled) {
      window.localStorage.setItem('pollAnswers', JSON.stringify(answers.value));
    }
  };

  const setResults = ({ id, results: resultData }) => {
    results.value[id] = resultData;
    console.log('Setting results for poll:', id, 'Results:', resultData);
  };

  const increase = ({ pollId, optionId, value }) => {
    console.log('New increase:', { pollId, optionId, value });
    if (!results.value[pollId]) {
      results.value[pollId] = {};
    }

    if (!results.value[pollId][optionId]) {
      results.value[pollId][optionId] = 0;
    }

    results.value[pollId][optionId] = value;
  };

  return {
    // State
    answers,
    polls,
    results,

    // Actions
    setPoll,
    setAnswer,
    setResults,
    increase,

    // Utility functions
    getPoll,
    getPollResults,
    getPollAnswers,
  };
});