import posthog from "posthog-js";
import {DEFAULT_POSTHOG_CONFIG} from "@/composables/posthog";

export default {
  install(app) {
    app.config.globalProperties.$posthog = posthog.init(process.env.VUE_APP_POSTHOG_API_KEY, DEFAULT_POSTHOG_CONFIG);
  },
};
