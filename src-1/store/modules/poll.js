const storageEnabled = window.localStorage !== undefined;

let answers = '{}';
let polls = '{}';
if (storageEnabled) {
  answers = window.localStorage.getItem('pollAnswers') ?? '{}';
  polls = window.localStorage.getItem('polls') ?? '{}';
}
answers = JSON.parse(answers);
polls = JSON.parse(polls);

const state = {
  answers,
  results: {},
  polls,
};

const getters = {
  getPoll: (state) => (id) => {
    return state.polls[id] || {};
  },
  getPollResults: (state) => (id) => {
    return state.results[id] || {};
  },
  getPollAnswers: (state) => (id) => {
    return state.answers[id] || {};
  },
};

const actions = {};

const mutations = {
  setPoll(state, poll) {
    if (!state.polls[poll.id]) {
      state.polls[poll.id] = poll;
      if (storageEnabled) {
        window.localStorage.setItem('polls', JSON.stringify(state.polls));
      }
    }
  },
  setAnswer(state, { id, answerId }) {
    if (!state.answers[id]) {
      state.answers[id] = {};
    }
    state.answers[id] = answerId;
    if (storageEnabled) {
      window.localStorage.setItem('pollAnswers', JSON.stringify(state.answers));
    }
  },
  setResults(state, { id, results }) {
    state.results[id] = results;
  },
  increase(state, { pollId, optionId, value }) {
    if (!(pollId in state.results)) {
      state.results[pollId] = {};
    }

    if (!(optionId in state.results[pollId])) {
      state.results[pollId][optionId] = 0;
    }

    state.results[pollId][optionId] += value;
  },
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
};
