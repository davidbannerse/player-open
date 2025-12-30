<script setup>
import {Media, Page, PlayerModule, RewardPage, RewardPageLayout,} from 'smucio-stream-entities';
import AdComponent from '@/components/AdComponent.vue';
import ButtonGlossy from '@/components/ButtonGlossy.vue'
import {defineProps, h, onMounted, render, getCurrentInstance, computed, ref} from 'vue';
import { useStore } from 'vuex'

const instance = getCurrentInstance();
const root = instance?.proxy?.$root;

const props = defineProps({
  module: {
    type: Object,
    required: true,
    validator: (value) => {
      value instanceof PlayerModule ||
      value instanceof Page ||
      value instanceof RewardPage
    }
  },
});
const store = useStore()

const emailAddress = ref('');
const isUserConsent = ref(false);
const isFormSending = ref(false);
const isSent = ref(false);
const contentTopPadding = ref(0);
const safeAreaBottomPadding = 50;
const redeemForm = ref(null);

onMounted(() => {
  if (redeemForm.value) {
    contentTopPadding.value = redeemForm.value.offsetParent.offsetHeight - redeemForm.value.offsetTop - redeemForm.value.offsetHeight - safeAreaBottomPadding;
  }

  if(isClaimPage.value) {
    store.dispatch('reward/setIsRedeemed', 2)
  }
});

//   computed: {
//     showPrivacy() {
//       return this.$root.playerId === 'e7ca59ecfdf181e542d25ccc50df0fcc' // TODO
//     },
const isRedeemed = computed(() => window.localStorage.getItem('isRedeemed') ?? false);
const isRedeemPage = computed(() => props.module.layout === RewardPageLayout.RedeemPage);
const isClaimPage = computed(() => props.module.layout === RewardPageLayout.ClaimPage);
const page = computed(() => props.module.page ? props.module.page : props.module);
const pageCssClasses = computed(() => {
  const classes = {
    page: true,
    'page--reward': true,
  };

  if (props.module.layout === RewardPageLayout.RedeemPage) {
    classes['layout--redeem'] = true;
  } else if (props.module.layout ===  RewardPageLayout.ClaimPage) {
    classes['layout--claim'] = true;
  }

  return classes;
});
const pageHasBackgroundImage = computed(() => typeof props.module.background_image === 'string' && props.module.background_image.length > 0);
const computeContent = computed(() => {
  // Take out shorttag for Ad [ad src="" link="" rounded=""]
  const adShortTag =
    /\[ad\s+img="([^"]+)"\s+link="([^"]+)"(\s+rounded="(true|false)")?\]/g;

  return page.value.content.replace(
    adShortTag, 
    (match, src, link, _roundedWrapper, rounded) => {
      const playerModule = new PlayerModule({ 
        ad: { 
          media: new Media({ url: src }),
          link ,
          rounded: rounded === 'true',
        } 
      });
      const adComponent = h(AdComponent, { class: 'in-page', playerModule });
      const adElement = document.createElement('div');
      render(adComponent, adElement);
      return adElement.innerHTML;
  });
});

const customAd = computed(() => {
  if (props.module.ad === null) return '';

  const playerModule = new PlayerModule({ 
    ad: props.module.ad 
  });
  const adComponent = h(AdComponent, { class: 'in-page', playerModule });
  const adElement = document.createElement('div');
  render(adComponent, adElement);
  return adElement.innerHTML;
});
const title = computed(() => props.module.title);
const terms_and_conditions_url = computed(() => props.module.terms_and_conditions_url);
const game_rules_url = computed(() => props.module.game_rules_url);
const formIsValid = computed(() => emailAddress.value.length > 0 && isValidEmail(emailAddress.value) && isUserConsent.value);
const computedSponsorLogo = computed(() => {
      if (props.module.sponsor_logo === '') {
        return false;
      }
      return props.module.sponsor_logo ? props.module.sponsor_logo : root?.defaultSponsorLogo;
})

const getInstantReward = () => {
  if (!formIsValid.value && isFormSending.value) return;

  if (isRedeemed.value) {
    return;
  }

  isFormSending.value = true;
  console.log("sending")
  root?.wsClient.redeemReward({ email: emailAddress.value, playerId: root?.playerId });
  setIsRedeemed();
  isSent.value = true;
  isFormSending.value = false;
};

const setIsRedeemed = () => {
  window.localStorage.setItem('isRedeemed', true);
};

const isValidEmail = (email) => {
  var re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  return re.test(email);
};
</script>

<template>
  <div :class="pageCssClasses">
    <div v-if="pageHasBackgroundImage" class="page--bg">
      <span>
        <img :src="module.background_image"/>
      </span>
    </div>
    <div class="page--content">
      <img v-if="computedSponsorLogo" class="sponsor-logo" :src="computedSponsorLogo" alt="sponsor-logo"/>

      <div class="page--topper" :style="{'flex': `0 0 ${contentTopPadding}px`}"></div>

      <img
        v-if="typeof module.icon === 'string' && module.icon.length > 0"
        :src="module.icon"
        class="reward-icon"
      />
      <div class="title" v-html="title"/>
      <div
        v-if="module.content && module.content.length > 0"
        class="content"
        v-html="computeContent"
      />

      <br>

      <div
        v-if="isRedeemPage"
        ref="redeemForm"
        class="redeem-form"
      >
        <input
          v-model="emailAddress"
          type="text"
          :placeholder="tr('Your email')"
        >
        <label class="redeem-form--consent">
          <input
            v-model="isUserConsent"
            type="checkbox"
            :placeholder="tr('Your email')"
          >
          <p v-if="game_rules_url && terms_and_conditions_url" style="color: #ffffff; font-size: 10px;">
            <a :href="terms_and_conditions_url" 
              target="blank" style="color: #ffffff; font-size: 10px;">
              {{ tr('I consent to the processing of my given data') }}
            </a>
            {{  tr('and declare that I have read the') }}
            <a :href="game_rules_url" 
              target="blank" style="color: #ffffff; font-size: 10px;">
              {{ tr('game rules') }}
            </a>
          </p>

          <p v-else style="color: #ffffff; font-size: 10px;">
            <a :href="terms_and_conditions_url" 
              target="blank" style="color: #ffffff; font-size: 10px;">
              {{ tr('I consent to the processing of my given data') }}
            </a>
          </p>
        </label>
        <button-glossy
          v-if="!isRedeemed"
          :label="isFormSending ? tr('Redeeming..') : tr('Instant reward')"
          :disabled="isFormSending || !formIsValid || isRedeemed"
          @click="getInstantReward"
        />
        <span style="text-align: center; color: #ffffff" v-if="isRedeemed || isSent">{{
            root?.player.appearance_settings.language == "en" ? "Submitted successfully!" : "Sikeresen beküldve!"
          }}</span>
      </div>

      <div
        v-if="module.ad !== null"
        class="reward--ad-wrapper"
        v-html="customAd"
      />
    </div>
  </div>
</template>