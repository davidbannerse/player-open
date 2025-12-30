import {PlayerModuleType,} from 'smucio-stream-entities'

export default {
  methods: {
    creditReward(moduleParam = null, storeParam = null) {
      const module = moduleParam || this.module;
      if (!module || module.reward == null || module.type === PlayerModuleType.Folder) {
        console.log('creditReward', 'no reward');
        return;
      }

      const store = storeParam || (this && this.$store);

      if (!store) {
        console.error('Vuex store is not available');
        return;
      }

      store.dispatch('reward/creditPoints', {module});
    }
  }
}
