<script setup >
import { useStore } from 'vuex';
import { VotePage as VotePageEntity } from 'smucio-stream-entities';
import { WsClientEvents } from 'smucio-ws-client';
import { reactive, getCurrentInstance, defineProps, nextTick, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';

const props = defineProps({
  votePage: {
    type: VotePageEntity,
    required: true,
  },
})

const instance = getCurrentInstance();
const root = instance?.proxy?.$root;

const store = useStore()
const route = useRoute()

const pollState = reactive({
  poll: {
    answers: [],
    id: null,
    closed: false,
  },
  renderedResults: {},
  renderedResultAnimationCompleted: false,
})

console.log(pollState)

const allResults = computed(() => store.state.poll.results);
const showVotePage = computed(() => route.query.votePage);
const results = computed(() => {
  return pollState.poll.id in allResults.value ? allResults.value[pollState.poll.id] : {};
});

const resultStyles = (option) => {
  const maxVotes = Math.max(...Object.values(results.value));
  const percentage = (getCount(option) / maxVotes) * 100;

  let theBackground = option.color || '#000';
  if (/^(rgba?)/.test(theBackground) || /^(#?[a-fA-F0-9]{6})/.test(theBackground)) {
    const lightenBackgroundColor = shadeColor(option.color, 75);
    theBackground = `linear-gradient(-128deg, ${option.color} 0%, ${lightenBackgroundColor} 100%)`;
  }
  return {
    '--bgColor': theBackground,
    '--percentage': percentage + '%',
  };
};

watch(results, (val) => {
  if (pollState.renderedResultAnimationCompleted) {
    pollState.renderedResults = val;
  }
});

function initializePollData(pollId) {
  pollState.poll = store.getters['poll/getPoll'](pollId);
  tweenVotes();
}

function getCount(option) {
  return option.id in results.value ? results.value[option.id] : 0;
}

function getRenderedCount(option) {
  return option.id in pollState.renderedResults ? pollState.renderedResults[option.id] : 0;
}

function tweenVotes() {
  const duration = 1000;
  pollState.poll.answers.forEach((option) => {
    const end = getCount(option);
    pollState.renderedResults[option.id] = end !== 0 ? 1 : 0;

    const interval = setInterval(() => {
      if (pollState.renderedResults[option.id] < end) {
        pollState.renderedResults[option.id] += 1;
      } else {
        clearInterval(interval);
      }
    }, duration / end);

    setTimeout(() => {
      nextTick(() => {
        pollState.renderedResults = results.value;
        pollState.renderedResultAnimationCompleted = true;
      })
    }, duration);
  });
}

function counterLabel(count) {
  return count.toLocaleString();
}

function onVoteFeedback(message) {
  if (message.id !== pollState.poll.id) return;

  store.commit('poll/setResults', {
    id: message.id,
    results: message.results,
  });
  tweenVotes();
}

function shadeColor(anyColor, percent) {
  let color = anyColor;
  const matches = /^rgba?\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(color);
  if (matches !== null) {
    const componentToHex = (c) => {
      const hex = c.toString(16);
      return hex.length == 1 ? "0" + hex : hex;
    };
    color = '#' + componentToHex(matches[1]) + componentToHex(matches[2]) + componentToHex(matches[3]);
  }

  let R = parseInt(color.substring(1,3),16);
  let G = parseInt(color.substring(3,5),16);
  let B = parseInt(color.substring(5,7),16);

  R = parseInt(R * (100 + percent) / 100);
  G = parseInt(G * (100 + percent) / 100);
  B = parseInt(B * (100 + percent) / 100);

  R = (R<255)?R:255;
  G = (G<255)?G:255;
  B = (B<255)?B:255;

  R = Math.round(R)
  G = Math.round(G)
  B = Math.round(B)

  var RR = ((R.toString(16).length==1)?"0"+R.toString(16):R.toString(16));
  var GG = ((G.toString(16).length==1)?"0"+G.toString(16):G.toString(16));
  var BB = ((B.toString(16).length==1)?"0"+B.toString(16):B.toString(16));

  return "#"+RR+GG+BB;

  // R = Math.min(255, Math.round(R * (100 + percent) / 100));
  // G = Math.min(255, Math.round(G * (100 + percent) / 100));
  // B = Math.min(255, Math.round(B * (100 + percent) / 100));

  // return `#${R.toString(16).padStart(2, '0')}${G.toString(16).padStart(2, '0')}${B.toString(16).padStart(2, '0')}`;
}

onMounted(() => {
  if (root?.wsClient) {
    root?.wsClient.addEventListener(WsClientEvents.POLL_RESULTS, onVoteFeedback);
  }
  initializePollData(props.votePage.poll_id);
});

onBeforeUnmount(() => {
  if (root?.wsClient) {
    root?.wsClient.removeEventListener(WsClientEvents.POLL_RESULTS, onVoteFeedback);
  }
});

</script>


<template>
  <div v-if="showVotePage" class="vote-page">
    <img
      v-if="votePage.sponsor"
      :src="votePage.sponsor"
      class="sponsor"
      alt="sponsor"
    />

    <div class="vote-header">
      <i class="icon vote white" />
      <div class="textual">
        <div class="label">{{ votePage.label }}</div>
        <div class="message">{{ poll.question }}</div>
      </div>
    </div>

    <div class="results">
      <div
        v-for="(option, index) in poll.answers"
        :key="'poll-' + poll.id + '--option-' + option.id + '--' + index"
        class="result"
        :style="resultStyles(option)"
      >
        <div class="bar gloss-effect gloss-effect--small" />
        <div class="textual">
          <div class="votes">
            {{ counterLabel(getRenderedCount(option)) }}
          </div>
          <div class="text">
            {{ option.text }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

