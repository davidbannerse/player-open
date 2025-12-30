<script setup>
import {defineProps, getCurrentInstance, nextTick, ref, computed} from "vue"
import ModuleHeader from "@/components/ModuleHeader.vue"
import { PlayerModule } from "smucio-stream-entities";
import { useStore } from 'vuex'
import {usePostHog} from "@/composables/posthog";
import RewardMixin from '@/mixins/Reward.js'
import { usePodiumPollStore } from "@/Stores/PodiumPollStore";
import { useUserStore } from "@/Stores/UserStore";
import { firstPlace, secondPlace, thirdPlace } from "@/assets/img/placesImageInBase64";

const { v4: uuidv4 } = require('uuid');

const props = defineProps({
    module: {
        type: PlayerModule,
        required: true,
    },
});

const store = useStore()
const {posthog} = usePostHog()
const {creditReward} = RewardMixin.methods

const podiumPollStore = usePodiumPollStore()
const userStore = useUserStore()

const instance = getCurrentInstance()
const root = instance?.proxy?.$root

const wsClient = ref(root.wsClient)
// const email = ref(userStore.getUser().email)
/* TODO: get email_required from descriptor */
const email = ref("")
const emailIsHidden = ref(true)
const tac = ref(0)
// const showEmail = ref(true);

const setPosition = (playerId, position, name) => {
    podiumPollStore.setPosition(
        props.module.podium_poll.id,
        position,
        {id: playerId, name: name},
    )
}

const terms_and_conditions_url = computed(() => props.module.podium_poll.terms_and_conditions_url);
const game_rules_url = computed(() => props.module.podium_poll.game_rules_url);

const send = () => {
  if(!emailIsHidden.value) {
      if(email.value === "" || !tac.value) {
        return;
      }  
  }

  let positions = podiumPollStore.getPodium(props.module.podium_poll.id)

  if (email.value === "") {
    email.value = uuidv4();
    userStore.setUser({email: uuidv4()})
    // return
  } else {
    userStore.setUser({email: email.value})
  }

  // userStore.setUser({email: email.value})

  if (Object.keys(positions).length !== 3) {
    return
  }

  let rawData = {
    podiumPollId: props.module.podium_poll.id,
    placements: podiumPollStore.getPodium(props.module.podium_poll.id),
    email: email.value,
  }

  if (wsClient.value) {
    nextTick(() =>
        wsClient.value.podiumStore(rawData),
      podiumPollStore.storeSentPodium(props.module.podium_poll.id),
    )

    posthog.capture('podium')

    creditReward(props.module, store)
  }
}

</script>

<template>
    <div class="podium-poll">
        <ModuleHeader
            :module="props.module"
            divider
        />
        <div class="podium-poll--content">
            <form v-on:submit.prevent="send" class="lead podium-trio">
                <input type="email"  
                    v-if="!emailIsHidden && !podiumPollStore.isPodiumSent(props.module.podium_poll.id)" 
                    v-model="email"
                    :placeholder="`${tr('Email')}*`"
                    :disabled="podiumPollStore.isPodiumSent(props.module.podium_poll.id)"/>

                <div class="checkboxes" v-if="!emailIsHidden && !podiumPollStore.isPodiumSent(props.module.podium_poll.id)">
                    <label class="checkbox">
                        <input type="checkbox" name="terms-and-conditions" value="1" v-model="tac" required>
                        <span style="color: #ffffff;">
                        {{ tr('I consent to the processing of my given data') }}.
                        <a style="color: #ffffff;" v-if="terms_and_conditions_url"
                        :href="terms_and_conditions_url" 
                            target="_blank"
                        >
                        {{ tr('Terms and conditions') }}
                        </a>
                        <span style="color: #ffffff;" v-if="game_rules_url">{{ tr(' and ') }}</span>
                        <a style="color: #ffffff;" v-if="game_rules_url"
                            :href="game_rules_url"
                            target="_blank"
                        >
                        {{ tr('Game Rules') }}
                        </a>
                        </span>
                    </label>
                </div>

                <button type="submit"
                        class="red-button" v-if="!podiumPollStore.isPodiumSent(props.module.podium_poll.id)">{{
                    root.player.appearance_settings.language == "en" ? "Send" : "Küldés"
                }}
                </button>

                <p v-if="emailIsHidden && game_rules_url" style="text-align: center; margin-top: -25px;">
                    <a :href="game_rules_url" 
                        target="_blank" style="color: #ffffff; font-size: 10px;">
                        {{ tr('Game Rules') }}
                    </a>
                </p>

                <p v-if="emailIsHidden && terms_and_conditions_url" style="text-align: center;" :style="game_rules_url ? 'margin-top: -30px;' : 'margin-top: -25px;'">
                    <a :href="terms_and_conditions_url" 
                        target="_blank" style="color: #ffffff; font-size: 10px;">
                        {{ tr('Terms and Conditions') }}
                    </a>
                </p>


                <span style="color: #ffffff" v-if="podiumPollStore.isPodiumSent(props.module.podium_poll.id)">{{
                    root.player.appearance_settings.language == "en" ? "Submitted successfully!" : "Sikeresen beküldve!"
                }}</span>
                <br>
                <br>
            </form>
            <div v-for="(option, index) in props.module.podium_poll.players"
                :key="'podium_poll-' + props.module.podium_poll.id + '--option-' + option.id + '--' + index"
                class="module--box-4x1  rounded rounded--tl" style="margin-bottom: 30px;"
                :style="{ 'background': option.color }"
                >
                <div class="text">
                    <p style="font-size: 20px; width: 200px; word-wrap: break-word; color: #ffffff; font-weight: bold; ">
                        {{option.name}}
                    </p> <!-- text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5); -->
                </div>
                <div class="podium-select">
                    <button v-on:click="setPosition(option.id, 1, option.name)" type="button"
                        :class="{ 'selected': podiumPollStore.getPodiumPosition(props.module.podium_poll.id, 1).id === option.id }"
                        :disabled="podiumPollStore.isPodiumSent(props.module.podium_poll.id)">
                        <img :src="firstPlace" alt="firstPlace"/>
                    </button>
                    <button v-on:click="setPosition(option.id, 2, option.name)" type="button"
                        :class="{ 'selected': podiumPollStore.getPodiumPosition(props.module.podium_poll.id, 2).id === option.id }"
                        :disabled="podiumPollStore.isPodiumSent(props.module.podium_poll.id)">
                        <img :src="secondPlace" alt="secondPlace"/>
                    </button>
                    <button v-on:click="setPosition(option.id, 3, option.name)" type="button"
                        :class="{ 'selected': podiumPollStore.getPodiumPosition(props.module.podium_poll.id, 3).id === option.id }"
                        :disabled="podiumPollStore.isPodiumSent(props.module.podium_poll.id)">
                        <img :src="thirdPlace" alt="thirdPlace"/>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>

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

      width: 30px;
      height: 30px;
      background-image: url('~@/assets/img/icons/checkbox.svg');
      background-size: contain;
      background-repeat: no-repeat;

      &:checked {
        background-image: url('~@/assets/img/icons/checkbox-checked.svg');
      }
    }
  }
}
</style>