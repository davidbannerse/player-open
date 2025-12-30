<template>
  <div class="folder">
    <ModuleHeader
      :module="module"
      :customTitle="title"
      :cutsomDescription="description"
      divider
    />

    <i
      v-if="isLoading"
      class="icon loader white"
      style="position: absolute; top: 30%; left: 50%; transform: translate(-50%, -50%); width: 36px; height: 36px;"
    />

    <div class="folder--wrapper">
      <div class="folder--wrapper--modules" style="margin-bottom: 40px">
        <component
          v-for="(child, index) in children"
          :is="getComponentType(child)"
          :key="index"
          :class="moduleClasses(child, index)"
          :playerModule="child"
        />
      </div>
    </div>
  </div>
</template>

<script>
import OriginalComponent from '@/components/FolderComponent.vue';

import {
  PlayerModuleType,
  PlayerModuleSkin,
  PlayerModule,
  // Media,
} from 'smucio-stream-entities';

import { w3cwebsocket } from 'websocket';

const CustomComponent = Object.assign({}, OriginalComponent);

CustomComponent.name = 'DirtCarLiveLeaderboardComponent';
CustomComponent.watch = CustomComponent.methods ?? {};
CustomComponent.methods = CustomComponent.methods ?? {};

CustomComponent.data = function() {
  return {
    isLoading: false,
    wsClient: null,
    currentState: [],
  };
};
CustomComponent.created = function() {
  this.initWsConnection();
};
CustomComponent.beforeUnmount = function() {
  this.closeWsConnection();
};

CustomComponent.watch.currentState = function() {
  const clonedCurrentState = JSON.parse(JSON.stringify(this.currentState));
  clonedCurrentState.forEach((item) => {
    item.position = parseInt(item.position);
  });
  clonedCurrentState.sort((a, b) => a.position - b.position);

  const newChildren = [];
  clonedCurrentState.forEach((item) => {
    newChildren.push(new PlayerModule({
      type: PlayerModuleType.Static,
      skin: PlayerModuleSkin.ListItem,
      title: `${item.position}. ${item.first_name} ${item.last_name} (${item.number})`,
      description: `Last lap: ${item.last_lap_time ?? '-'}`,
      description_2: `Best lap: ${item.best_laptime ?? '-'}`,
    }));
  });

  this.module.children = newChildren;
};

CustomComponent.methods.initWsConnection = function() {
  this.isLoading = true;

  this.wsClient = new w3cwebsocket('wss://ws-dirtcar-leaderboard.smuc.workers.dev');
  // this.wsClient.onclose = () => this.initWsConnection();
  this.wsClient.onmessage = (message) => {
    this.currentState = JSON.parse(message.data);

    if (this.currentState.length !== 0) {
      this.isLoading = false;
    }
  }
};

CustomComponent.methods.closeWsConnection = function() {
  if (this.wsClient) {
    this.wsClient.close();
  }
};

export default CustomComponent;
</script>
