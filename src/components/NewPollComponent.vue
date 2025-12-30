<script setup>
import RewardMixin from '@/mixins/Reward.js';
import { PlayerModule } from 'smucio-stream-entities';
import ModuleHeader from '@/components/ModuleHeader.vue';
import { WsClientEvents } from 'smucio-ws-client';
import { computed, watch, getCurrentInstance, ref, defineProps, nextTick } from 'vue';
import { useNewPollStore } from '../Stores/NewPollStore';
import { useStore } from 'vuex';

const { proxy } = getCurrentInstance()
const store = useStore()
const pollStore = useNewPollStore();
const creditReward = RewardMixin.methods.creditReward

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true,
  },
});

const loadingOption = ref(null);
const renderedResults = ref({});
const renderedResultAnimationCompleted = ref(false);

const poll = computed(() => props.module.new_poll);

const voteNumberVisible = computed(() => {
  return isAnswered.value || poll.value.closed;
});

const resultStyles = computed(() => {
  return (option) => {
    const maxVotes = Math.max(...Object.values(results.value || {}), 1);
    const percentage = (getCount(option) / maxVotes) * 100;
    return {
      '--bgColor': option.color || '#000',
      '--percentage': percentage + '%',
    };
  };
});

const allResults = computed(() => {
  return pollStore.results;
})

const results = computed(() => {
    const rawResults = allResults.value[poll.value.id] || {};
    const filledResults = {};

    poll.value.answers.forEach((option) => {
        filledResults[option.id] = parseInt(rawResults[option.id] || 0, 10);
    });

    return filledResults;
});

const userAnswer = computed(() => {
    const pollAnswers = pollStore.answers;
    if (!(poll.value.id in pollAnswers)) {
        return null;
    }

    return pollAnswers[poll.value.id];
});

const isAnswered = computed(() => {
    return userAnswer.value !== null;
});

watch(
  () => voteNumberVisible.value,
  (val) => {
    if (val) {
      poll.value.answers.forEach((option) => {
        tweenVotes(option);
      });
    }
  },
  { immediate: true }
);

watch(
  () => results.value,
  (val) => {
    if (renderedResultAnimationCompleted.value) {
      renderedResults.value = val;
    }
  },
);

function optionClasses(option, index) {
  const classes = {
    'option': true,
    'active': isActiveOption(option),
    'loading': option.id === loadingOption.value,
    'selectable': !isAnswered.value,
    'gloss-effect': true,
    'gloss-effect--small': true,
    'rounded': true,
  };
  const radiusType = index % 4 === 0 || index % 4 === 3 ? 'tl' : 'tr';
  classes[`rounded--${radiusType}`] = true;
  return classes;
}

function isActiveOption(option) {
  return option.id === userAnswer.value;
}

function getCount(option) {
  return results.value[option.id] || 0;
}

function getRenderedCount(option) {
    return option.id in renderedResults.value ? renderedResults.value[option.id] : 0;
}

const getRenderedPercentage = (option) => {
    const totalVotes = Object.values(renderedResults.value).reduce((a, b) => a + b, 0);
    if (totalVotes === 0) return 0;
    return Math.round((getRenderedCount(option) / totalVotes) * 100);
};

function selectOption(option) {
  if (
    loadingOption.value !== null ||
    isAnswered.value ||
    poll.value.closed
  ) return;

  proxy.$posthog.capture('poll', {
    poll: props.module.title,
    answer: option.text,
  });

  loadingOption.value = option.id;

  const payload = {
    pollId: poll.value.id,
    optionId: option.id
  }

  if (proxy.$root.wsClient) {
    proxy.$root.wsClient.addEventListener(WsClientEvents.NEW_POLL_VOTE_FEEDBACK, onVoteFeedback);
    nextTick(() => {
      proxy.$root.wsClient.newPollVote(payload);
    });
  }
}

function onVoteFeedback(message) {
  if (message.id !== poll.value.id) {
    return;
  }

  creditReward(props.module, store);

  if (proxy.$root.wsClient) {
    proxy.$root.wsClient.removeEventListener(
      WsClientEvents.NEW_POLL_VOTE_FEEDBACK,
      onVoteFeedback
    );
  }

  pollStore.setAnswer({ id: poll.value.id, answerId: loadingOption.value });
  pollStore.setResults({ id: message.id, results: message.results });

  loadingOption.value = null;
}

function tweenVotes(option) {
  const duration = 1000;
  const end = getCount(option);
  renderedResults.value[option.id] = end !== 0 ? 1 : 0;

  const interval = setInterval(() => {
    if (renderedResults.value[option.id] < end) {
      renderedResults.value[option.id] += 1;
    } else {
      clearInterval(interval);
    }
  }, duration / end);

  setTimeout(() => {
    nextTick(() => {
      renderedResults.value = results.value;
      renderedResultAnimationCompleted.value = true;
    });
  }, duration);
}
</script>

<template>
    <div class="poll">
      <ModuleHeader
        :module="module"
        divider
    />
        <div class="poll--content">
            <div class="options" v-if="!voteNumberVisible">
            <div
                v-for="(option, index) in poll.answers"
                :key="'poll-' + poll.id + '--option-' + option.id + '--' + index"
                :class="optionClasses(option, index)"
                :style="{ '--bgColor': option.color || '#000' }"
                @click="() => selectOption(option)"
            >
                <div class="text" v-html=option.text></div>
            </div>
            </div>

            <div class="results" v-else>
            <div
                v-for="(option, index) in poll.answers"
                :key="'poll-' + poll.id + '--option-' + option.id + '--' + index"
                class="result"
                :style="resultStyles(option)"
            >
                <div class="bar gloss-effect gloss-effect--small" />
                <div class="textual">
                <div class="votes">
                    {{ getRenderedPercentage(option) }}%
                </div>
                
                <div class="text" v-html=option.text></div>
                </div>
            </div>
            </div>
        </div>
    
        <div v-if="poll.closed" class="closed-text">
            {{ tr('This poll is closed.') }}
        </div>
    </div>
</template>