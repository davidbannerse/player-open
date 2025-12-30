import {createApp} from 'vue'
import mitt from 'mitt'
import App from '@/App.vue'
import '@/registerServiceWorker'
import {createPinia} from 'pinia'

import router from './router'
import store from '@/store'
import Translator from '@/mixins/Translator'
import Vue3Toastify from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import 'vue-select/dist/vue-select.css'
import vSelect from 'vue-select'
import postHogPlugin from "./plugins/posthog"
import {createGtm} from "@gtm-support/vue-gtm";
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import {VueQueryPlugin} from "@tanstack/vue-query";
import {autoAnimatePlugin} from "@formkit/auto-animate/vue";
import {createHead, VueHeadMixin} from '@unhead/vue'

import('@/assets/css/dsp.css')
import('@/assets/scss/styles.scss')

const app = createApp(App)
app.config.globalProperties.emitter = mitt()

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

const head = createHead()
app.use(head)
app.mixin(VueHeadMixin)

app.use(router)
app.use(store)
app.use(pinia)
app.use(Vue3Toastify, {position: 'top-right', autoClose: 3000})
app.use(postHogPlugin)
app.use(VueQueryPlugin)
app.use(autoAnimatePlugin)
app.use(createGtm({
  /**
   * This property is required, so it is filled with the test GTM ID.
   * When the script loads, we pass the actual GTM ID.
   * @see src/App.vue L172
   */
  id: 'GTM-MP44CCCC',
  enabled: false,
  loadScript: false,
  vueRouter: router,
  debug: process.env.NODE_ENV !== "production",
}))

app.mixin(Translator)

app.component('v-select', vSelect)

app.mount('#app');
