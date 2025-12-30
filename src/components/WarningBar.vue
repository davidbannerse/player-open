<script setup>

import {Page, PlayerModule, PlayerModuleType,} from 'smucio-stream-entities';
import {computed, defineProps} from 'vue';
import {useStore} from 'vuex'

const props = defineProps({
  title: {
    type: String,
  },
  content: {
    type: String,
  },
});

const store = useStore()

const isWarningPage = computed(() => {
  return store.getters['navigation/currentModuleIsWarning'];
})

const formattedTitle = computed(() => {
  return /[:!.]$/.test(props.title) ? props.title : props.title + ':';
})

const setWarningPage = () => {
  const playerModule = new PlayerModule({
    type: PlayerModuleType.Page,
    title: props.title,
    icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTciIGhlaWdodD0iMTciIHZpZXdCb3g9IjAgMCAxNyAxNyIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTguNTAwNCA2LjM3NDY3VjkuMjA4MDFNOC41MDA0IDEyLjA0MTNIOC41MDc0OE03LjUxOTU4IDIuNzU2MzFMMS42OTM2MiAxMi44MTkzQzEuMzcwNDcgMTMuMzc3NSAxLjIwODkgMTMuNjU2NiAxLjIzMjc4IDEzLjg4NTZDMS4yNTM2MSAxNC4wODU0IDEuMzU4MjggMTQuMjY3IDEuNTIwNzQgMTQuMzg1MUMxLjcwNyAxNC41MjA1IDIuMDI5NDggMTQuNTIwNSAyLjY3NDQ0IDE0LjUyMDVIMTQuMzI2NEMxNC45NzEzIDE0LjUyMDUgMTUuMjkzOCAxNC41MjA1IDE1LjQ4IDE0LjM4NTFDMTUuNjQyNSAxNC4yNjcgMTUuNzQ3MiAxNC4wODU0IDE1Ljc2OCAxMy44ODU2QzE1Ljc5MTkgMTMuNjU2NiAxNS42MzAzIDEzLjM3NzUgMTUuMzA3MiAxMi44MTkzTDkuNDgxMjEgMi43NTYzMUM5LjE1OTIzIDIuMjAwMTUgOC45OTgyMyAxLjkyMjA3IDguNzg4MTkgMS44Mjg2OEM4LjYwNDk4IDEuNzQ3MjEgOC4zOTU4MiAxLjc0NzIxIDguMjEyNiAxLjgyODY4QzguMDAyNTYgMS45MjIwNyA3Ljg0MTU3IDIuMjAwMTUgNy41MTk1OCAyLjc1NjMxWiIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIxLjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K',
    sponsor_logo: '',
    page: new Page({
      content: props.content,
    }),
  });

  store.dispatch('navigation/setCurrentModule', playerModule);
  store.dispatch('navigation/setWarning', true);
}
</script>

<template>
  <div
    @click="() => setWarningPage()"
    class="warning-bar"
    :class="{ 'is-warning-page': isWarningPage }"
  >
    <div class="warning-bar-content">
      <div class="warning-bar-title">
        <i class="icon warning white"/>
        <span>
          {{ formattedTitle }}
        </span>
      </div>
      <div class="warning-bar-content">
        {{ content }}
      </div>
    </div>
    <div class="warning-bar-next">
      <i class="icon next red"/>
    </div>
  </div>
</template>

<style scoped>
.warning-bar {
  display: flex;
  flex-direction: row;
  gap: .5em;
  background: #F00000;
  padding: 10px 15px 10px 70px;
  align-items: center;
  cursor: pointer;
  transition: opacity 200ms ease-in-out;

  & * {
    color: white;
  }

  &.is-warning-page {
    opacity: 0;
    transition: opacity 200ms ease-in-out;
  }

  & .warning-bar-title {
    display: inline-flex;
    align-items: center;
    font-weight: 800;
  }

  & .warning-bar-content {
    flex: 1;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
  }

  & .warning-bar-next {
    & > i {
      width: 30px;
      height: 30px;
    }
  }
}
</style>


