<template>
  <div
    class="main-view"
    :class="{
      'mobile-landscape': isMobileLandscape,
    }"
  >
    <div v-if="isDesktop" ref="clockFrame" class="clock">9:21</div>

    <transition name="fade">
      <div v-show="!isLoading" class="container">
        <template v-if="player">
          <VotePage v-if="player.vote_page" :votePage="player.vote_page"/>
          <div class="header" :class="{ opened: openModuleRenderer }">
            <BackButton :hidden="showBackButton" @click="onBackButtonClick"/>

            <ViewerCount
              v-if="player.appearance_settings.show_viewers && !showReward"
              :viewerCount="viewers"
              :loading="waitingForWsInfo"
            />
            <ShareButton
              v-if="player.appearance_settings.show_share_button && !showReward"
            />

            <reward-bar
              v-if="showReward"
              :about-page="player.fan_about_page"
              :redeem-page="player.fan_redeem_page"
              :reward-page="player.fan_reward_page"
              @click="rewardPageOpened = true"
            />

            <div
              v-if="isMobileLandscape"
              class="fan-hub"
              @click="toggleModuleRenderer"
            >
              <span class="text">Fan hub</span>
              <div class="icon-container">
                <i class="icon fan-hub-icon white"/>
              </div>
            </div>
          </div>

          <div v-if="showVideoImage">
            <hls-player
              v-if="player.cloudflare_video"
              ref="mainPlayer"
              :src="player.cloudflare_video.url"
              :settings="player.video_play_settings"
              :is-live="mainPlayerIsLive"
              :like-button-placeholder="player.appearance_settings.show_like"
            >
              <heart-gun v-if="player.appearance_settings.show_like"/>
            </hls-player>
            <hls-player
              v-else-if="player.embed_video_url"
              ref="mainPlayer"
              :src="player.embed_video_url"
              :settings="player.video_play_settings"
              :is-live="mainPlayerIsLive"
              :is-youtube="true"
              :like-button-placeholder="player.appearance_settings.show_like"
            >
              <heart-gun v-if="player.appearance_settings.show_like"/>
            </hls-player>
            <static-image
              v-else-if="typeof player.static_image === 'string' && player.static_image.length > 0"
              :source-url="player.static_image"
            />
          </div>

          <ModuleRenderer
            :module="currentModule"
            :enableMultipleModules="!isMobileLandscape"
            :class="{
              opened: openModuleRenderer,
              closing: isModuleRendererClosing,
            }"
            @click="wasInRoot = false"
          />

          <WarningBar
            v-if="warningEnabled"
            :title="warningTitle"
            :content="warningContent"
          />
        </template>
        
        <template v-else>
          <!-- Main page header -->
          <div class="main-page-header">
            <img src="@/assets/img/icons/fan-hub.svg" alt="Logo" class="logo">
            <h1 class="header-title">Bannerse Player</h1>
          </div>
          <PlayerList />
          
          <!-- Main page footer -->
          <footer class="main-page-footer">
            <div class="footer-content">
              <div class="footer-section">
                <div class="footer-brand">
                  <h3>bannerse</h3>
                  <p>GAMEDAY FAN COMMUNITY</p>
                </div>
              </div>
              
              <div class="footer-section">
                <h4>Offices</h4>
                <p>Charlotte (USA North Carolina)</p>
                <p>Budapest (Europe Hungary)</p>
              </div>
              
              <div class="footer-section">
                <h4>New business</h4>
                <p>hello@bannerse.com</p>
              </div>
              
              <div class="footer-section">
                <h4>Product</h4>
                <p>Interactive features</p>
                <p>Content options</p>
                <p>Broadcasters</p>
                <p>venue operator???</p>
              </div>
              
              <div class="footer-section">
                <h4>Social</h4>
                <div class="social-icon">in</div>
              </div>
            </div>
            
            <div class="footer-bottom">
              <div class="footer-bottom-left">
                <p>© Bannerse 2025 all rights reserved</p>
              </div>
              <div class="footer-bottom-right">
                <a href="#" class="footer-link">Cookie policy</a>
                <a href="#" class="footer-link">Privacy Policy</a>
              </div>
            </div>
          </footer>
        </template>
      </div>
    </transition>

    <transition name="fade">
      <i v-show="isLoading" class="icon loader white"/>
    </transition>
    <VueQueryDevtools buttonPosition="bottom-left"/>
  </div>
</template>

<script>
import BackButton from '@/components/BackButton.vue';
import HeartGun from '@/components/HeartGun.vue';
import HlsPlayer from '@/components/HlsPlayer.vue';
import ModuleRenderer from '@/components/ModuleRenderer.vue';
import RewardBar from '@/components/RewardBar.vue';
import ShareButton from '@/components/ShareButton.vue';
import ViewerCount from '@/components/ViewerCount.vue';
import VotePage from '@/components/VotePage.vue';
import StaticImage from '@/components/StaticImage.vue';
import WarningBar from '@/components/WarningBar.vue';
import PlayerList from '@/components/PlayerList.vue';

import {isPlainObject} from './utils';

import {Player, PlayerLiveStatus, PlayerModuleType, PlayerType,} from 'smucio-stream-entities';
import {WsClient, WsClientEvents} from 'smucio-ws-client';
import {mapState} from 'vuex';


import {VueQueryDevtools} from "@tanstack/vue-query-devtools";
import {loadScript} from "@gtm-support/vue-gtm";
import {v7 as uuidV7} from 'uuid';
import { useNewPollStore } from './Stores/NewPollStore';

export default {
  name: 'App',
  components: {
    VueQueryDevtools,
    BackButton,
    HeartGun,
    HlsPlayer,
    ModuleRenderer,
    RewardBar,
    ShareButton,
    ViewerCount,
    VotePage,
    StaticImage,
    WarningBar,
    PlayerList,
  },
  data: () => ({
    windowWidth: window.innerWidth,
    isMobileLandscape: false,

    player: null,
    wsClient: null,
    isDataFetched: false,
    isWsConnected: false,
    waitingForWsInfo: true,
    viewers: 0,
    fontFaceMaxRetry: 10,

    isModuleRendererClosing: false,
    wasInRoot: true,
    rewardPageOpened: false,
    warningEnabled: false,
    warningTitle: null,
    warningContent: null,
    newPollStore: useNewPollStore(),
  }),
  created() {
    if (process.env.VUE_APP_NETWORK4) {
      const todayDate = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const script = document.createElement("script");
      script.setAttribute("src", `https://cdn.atmedia.hu/player.network4.hu.js?v=${todayDate}`);
      script.setAttribute("async", "true");
      document.head.appendChild(script);
    } else {
      window.spaHardReset = function () {
      };
    }

    if (this.playerId) {
      this.fetchData().then((details) => {
        this.initPlayer(details);
        this.isDataFetched = true;

        this.$posthog.group('player', this.playerId, {name: this.player.title})
        if (this.player.analytics && "googleTagManager" in this.player.analytics) {
          loadScript(this.player.analytics.googleTagManager.id, {nonce: uuidV7()})
        }

        this.loadCookiebot().then(() => {
          this.$posthog.opt_in_capturing();
          this.$gtm.enable()
        });
      });
    } else {
      // No player ID, show the player list
      this.isDataFetched = true;
    }
  },
  mounted() {
    this.detectOrientation();
    window.addEventListener('popstate', this.goBack);
    window.addEventListener('resize', this.onResize);
    if (this.isDesktop) {
      this.updateClock();
      this.onResize();
      setInterval(() => this.updateClock(), 1000);
    } else {
      // Ensure CSS classes are set even on mobile
      this.onResize();
    }
  },

  head() {
    const heads = {
      link: [
        {
          rel: 'canonical',
          href: window.location.href,
        },
        {
          rel: 'manifest',
          href: '/manifest.json',
        }
      ]
    }

    if (this.playerId) {
      heads.link.push({rel: 'manifest', href: `/manifest.json?start_url=${this.playerId}`});
    }

    return heads;
  },

  beforeUnmount() {
    window.removeEventListener('popstate', this.goBack);
    window.removeEventListener('resize', this.onResize);
  },

  computed: {
    isRootPage() {
      const currentPath = window.location.pathname;
      const isRoot = currentPath === '/' || currentPath === '';
      return isRoot;
    },
    showVideoImage() {
      return this.currentModule.type !== PlayerModuleType.SelfieCam;
    },
    isDesktop() {
      return this.windowWidth > 480 && !this.isMobileDevice;
    },
    isMobileDevice() {
      const userAgent = navigator.userAgent.toLowerCase();
      const mobileKeywords = ['android', 'webos', 'iphone', 'ipad', 'ipod', 'blackberry', 'windows phone'];

      // Kizárjuk a tableteket és a touchscreen laptopokat
      const tabletKeywords = ['ipad', 'tablet'];
      const isTablet = tabletKeywords.some(keyword => userAgent.includes(keyword));

      return mobileKeywords.some(keyword => userAgent.includes(keyword)) && !isTablet;
    },
    playerId() {
      // const idPattern = /^([0-9a-f]{32,40})$/i;
      const pathPart = window.location.pathname.split('/')[1];

      // return idPattern.test(pathPart) ? pathPart : null;

      return pathPart;
    },
    playerFilePathInQuery() {
      const params = new URLSearchParams(window.location.search);
      return params.get('file') ?? null;
    },
    isLoading() {
      if (!this.isDataFetched) {
        return true;
      }

      if (!this.playerId) {
        return false;
      }

      return !this.isWsConnected;
    },
    mainPlayerIsLive() {
      return this.player && this.player.type === PlayerType.Live;
    },
    currentModule() {
      return this.$store.getters['navigation/currentModule'];
    },
    defaultSponsorLogo() {
      return this.player.module.sponsor_logo;
    },
    language() {
      if (
        this.player &&
        this.player.appearance_settings &&
        this.player.appearance_settings.language
      ) {
        return this.player.appearance_settings.language;
      }

      return 'en';
    },
    showReward() {
      if (
        this.player &&
        isPlainObject(this.player.fan_redeem_page) &&
        'layout' in this.player.fan_redeem_page &&
        'title' in this.player.fan_redeem_page &&
        'content' in this.player.fan_redeem_page &&
        isPlainObject(this.player.fan_about_page) &&
        'layout' in this.player.fan_reward_page &&
        'title' in this.player.fan_reward_page &&
        'content' in this.player.fan_reward_page
      ) {
        return true;
      }
      return false;
    },
    currentModuleIsPage() {
      return (
        this.currentModule && this.currentModule.type === PlayerModuleType.Page
      );
    },
    showBackButton() {
      if (this.isMobileLandscape) {
        return !this.openModuleRenderer;
      }
      return this.$store.getters['navigation/isInRoot'];
    },
    ...mapState({
      openModuleRenderer: (state) => state.navigation.openModuleRenderer,
    }),
  },
  watch: {
    currentModuleIsPage(val) {
      if (!val && this.$root.$refs.mainPlayer && this.mainPlayerIsLive) {
        this.$root.$refs.mainPlayer.player.play();
      }
    },
    isDesktop(val) {
      if (val) {
        this.isMobileLandscape = false;
      }
    },
  },
  methods: {
    fetchData() {
      return window
        .fetch(
          `${process.env.VUE_APP_PLAYER_DETAILS_URL}${
            this.playerId
          }.smc?${Date.now()}`
        )
        .then((response) => response.json())
        .catch((e) => {
          console.error('Failed to retrieve Player details.', e);
        });
    },
    initPlayer(details) {
      this.player = new Player(details);
      console.log('Player details:', this.player);
      if (this.player) {
        this.$store.commit('app/setKey', this.player.key);

        this.$store.dispatch('reward/init', {
          id: this.player.key,
          rootModule: this.player.module,
          rewardMaxValue: this.player.fan_reward_max,
        });

        this.storeAllPolls();
        this.storeAllNewPolls();

        document.body.style.setProperty(
          '--primary-color',
          this.player.appearance_settings.button_color
        );
        this.$store.dispatch('navigation/setCurrentModule', this.player.module);

        if (this.player.font) {
          this.addFontFace(this.player.font);
        }

        this.initWsConnection();
        this.loadArcheo();
      }
    },
    initWsConnection() {
      if (this.wsClient !== null) {
        return;
      }

      this.wsClient = new WsClient({
        wsUrl: process.env.VUE_APP_CHAT_WS_URL,
        apiKey: this.player.key,
      });
      this.wsClient.addEventListener(WsClientEvents.INFO, this.onWsInfo);
      this.wsClient.addEventListener(
        WsClientEvents.JOINED,
        () => (this.isWsConnected = true)
      );
      this.wsClient.addEventListener(WsClientEvents.PLAYER_DETAILS, (details) =>
        this.initPlayer(details)
      );
      this.wsClient.addEventListener(
        WsClientEvents.STREAM_STATUS_CHANGED,
        (status) => {
          this.player.live_status = status;

          if (this.player.live_status !== PlayerLiveStatus.Live) {
            this.wsClient.pause();
          }
        }
      );

      this.wsClient.addEventListener(
        WsClientEvents.CHEER_RESULTS,
        ({id, results}) => {
          this.$store.commit('cheer/setResults', {id, results});
        }
      );
      this.wsClient.addEventListener(WsClientEvents.CHEER, ({data}) => {
        this.$store.commit('cheer/increase', {
          id: data.id,
          optionId: data.team_id,
          value: data.value,
        });
      });

      this.wsClient.addEventListener(
        WsClientEvents.POLL_RESULTS,
        ({id, results}) => {
          this.$store.commit('poll/setResults', {id: id, results: results});
        }
      );
      this.wsClient.addEventListener(
        WsClientEvents.POLL_VOTE,
        ({data}) => {
          this.$store.commit('poll/increase', {
            id: data.poll_id,
            optionId: data.answer_id,
            value: data.votes,
          });
        }
      );
      this.wsClient.addEventListener(
        WsClientEvents.NEW_POLL_RESULTS,
        ({id, results}) => {
          console.log('New poll results:', {id, results});
          this.newPollStore.setResults({id: id, results: results});
        }
      );
      this.wsClient.addEventListener(
        WsClientEvents.NEW_POLL_VOTE,
        ({data}) => {
          console.log('New poll vote:', data);
          this.newPollStore.increase({
            pollId: data.poll_id,
            optionId: data.answer_id,
            value: data.votes,
          });
        }
      );

      this.wsClient.addEventListener(
        WsClientEvents.PRODUCT_QUANTITY,
        ({productId, quantity}) =>
          this.player.updateProductQuantity(productId, quantity)
      );

      this.wsClient.addEventListener(
        WsClientEvents.WARNING,
        (warning) => {
          this.warningEnabled = false;
          this.warningTitle = null;
          this.warningContent = null;

          if (!warning.enabled) {
            return;
          }

          this.warningEnabled = true;
          this.warningTitle = warning.title;
          this.warningContent = warning.content;
        }
      );
    },
    loadArcheo() {
      if ('bnnrsajs' in window) {
        return;
      }

      let archeo = {app: process.env.VUE_APP_ARCHEO_APP, queue: []};
      this.emitter.on('aq', function (args) {
        archeo.queue.push(args);
      });

      setTimeout(() => {
        const script = document.createElement('script');
        script.src = process.env.VUE_APP_ARCHEO_SCRIPT_URL + '?vn=bnnrsajs';
        script.defer = true;
        script.onload = () => {
          archeo = window.bnnrsajs(archeo);
          archeo.pageview({content_id: this.apikey});
        };
        document.head.appendChild(script);
      }, 1000);
    },
    loadCookiebot() {
      return new Promise(resolve => {
        const script = document.createElement('script');
        script.id = 'Cookiebot';
        script.src = 'https://consent.cookiebot.com/uc.js';
        script.dataset.cbid = 'fa1220fb-6e9f-4478-a96a-ab0a3e43eccd';
        script.dataset.blockingmode = 'auto';
        script.type = 'text/javascript';
        script.onload = () => resolve();
        document.head.appendChild(script);
      });
    },
    onWsInfo(info) {
      this.viewers = info.activePlayerCount;
      this.waitingForWsInfo = false;
    },
    goBack() {
      this.$store.dispatch('navigation/goBack');
    },
    addFontFace(font) {
      const fontUrl = process.env.VUE_APP_FONT_MANAGER_URL;

      let fontFormat = 'opentype';
      if (font.mime_type.includes('ttf')) {
        fontFormat = 'truetype';
      } else if (font.mime_type.includes('woff2')) {
        fontFormat = 'woff2';
      } else if (font.mime_type.includes('woff')) {
        fontFormat = 'woff';
      } else if (font.mime_type.includes('eot')) {
        fontFormat = 'embedded-opentype';
      }

      let css = `
        @font-face {
          font-family: "${font.name}";
          src: url("${fontUrl}/${font.id}/regular") format("${fontFormat}");
          font-weight: 300;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: "${font.name}";
          src: url("${fontUrl}/${font.id}/bold") format("${fontFormat}");
          font-weight: 900;
          font-style: normal;
          font-display: swap;
        }
        * {
          font-family: "${font.name}", Poppins, Helvetica, Arial, sans-serif !important;
        }
      `;

      const style = document.createElement('style');
      style.id = 'bannerse-custom-font--' + font.id;

      if (style.styleSheet) {
        style.styleSheet.cssText = css;
      } else {
        style.appendChild(document.createTextNode(css));
      }
      this.$el.appendChild(style);
    },
    detectOrientation() {
      if (!this.isDesktop && 'maxTouchPoints' in navigator && navigator.maxTouchPoints > 0) {
        let orientation;
        try {
          // Note: screen.orientation is available only from iOS 16.4
          // https://developer.mozilla.org/en-US/docs/Web/API/Screen/orientation#browser_compatibility
          orientation = screen.orientation.type;
        } catch (e) {
          orientation =
            window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
        }

        if (orientation.includes('landscape')) {
          this.isMobileLandscape = true;
        } else {
          this.isMobileLandscape = false;
        }
      }
    },
    onResize() {
      this.windowWidth = window.innerWidth;
      this.windowHeight = window.innerHeight;
      this.detectOrientation();

      const app = document.getElementById('app');

      // Apply main-page class based on root path
      if (this.isRootPage) {
        app.classList.add('main-page');
        document.body.classList.add('main-page');
      } else {
        app.classList.remove('main-page');
        document.body.classList.remove('main-page');
      }

      // Apply phone frame effect only on non-root pages
      if (this.isDesktop && !this.isRootPage) {
        const scale = window.innerHeight / (this.$el.offsetHeight + 50);
        if (scale < 1) {
          app.style.transform = 'scale(' + scale + ') translate(-50%, -50%)';
        } else {
          app.style.transform = 'translate(-50%, -50%)';
        }
      } else {
        app.style.transform = null;
      }
    },
    updateClock() {
      if (!this.$refs.clockFrame) {
        return;
      }

      const now = new Date();
      const hours = now.getHours();
      const minutes = ('' + now.getMinutes()).padStart(2, '0');
      this.$refs.clockFrame.innerHTML = hours + ':' + minutes;
    },
    onBackButtonClick() {
      if (this.rewardPageOpened) {
        this.closeModuleRenderer();
        return;
      }
      if (!this.$store.getters['navigation/isInRoot']) {
        return;
      } else {
        if (!this.wasInRoot) {
          this.wasInRoot = true;
        } else {
          this.closeModuleRenderer();
          return;
        }
      }
    },
    toggleModuleRenderer() {
      if (this.openModuleRenderer) {
        this.closeModuleRenderer();
        return;
      } else {
        this.wasInRoot = true;
        this.$store.dispatch('navigation/setOpenModuleRenderer', true);
      }
    },
    closeModuleRenderer() {
      this.isModuleRendererClosing = true;
      this.wasInRoot = false;
      this.$store.dispatch('navigation/setPath', [this.player.module]);
      this.rewardPageOpened = false;
      setTimeout(() => {
        this.$store.dispatch('navigation/setOpenModuleRenderer', false);
        this.isModuleRendererClosing = false;
      }, 200);
    },
    extractPolls(modules) {
      let polls = [];
      modules.forEach((module) => {
        if (module.poll) {
          polls.push(module.poll);
        }
        if (module.children) {
          polls = polls.concat(this.extractPolls(module.children));
        }
      });
      return polls;
    },
    storeAllPolls() {
      if (this.player && this.player.module) {
        const polls = this.extractPolls([this.player.module]);
        polls.forEach((poll) => {
          this.$store.commit('poll/setPoll', poll);
        });
      }
    },
    extractNewPolls(modules) {
      let polls = [];
      modules.forEach((module) => {
        if (module.new_poll) {
          console.log('Extracted new poll:', module.new_poll);
          polls.push(module.new_poll);
        }
        if (module.children && module.children.length > 0) {
          polls = polls.concat(this.extractNewPolls(module.children));
        }
      });
      return polls;
    },
    storeAllNewPolls() {
      if (this.player && this.player.module) {
        const polls = this.extractNewPolls([this.player.module]);
        polls.forEach((poll) => {
          this.newPollStore.setPoll(poll);
        });
      }
    }
  },

  provide() {
    return {
      wsClient: () => this.wsClient,
      playerId: () => this.playerId,
    }
  }
};
</script>
