<script setup>
import {useTriviaQuizStore} from "@/Stores/TriviaQuizStore";
import {inject} from "vue"

const gameId = inject("trivia-game-id")

const gameStore = useTriviaQuizStore(gameId);
</script>

<template>
  <div class="first-place-reward" :key="gameStore.rewards().first_place.id">
    <div class="reward-img-wrapper module module--static rounded rounded--tr">
      <img :src="gameStore.rewards().first_place.imageUrl" alt="First place price">
    </div>
    <span class="title"
          v-if="gameStore.rewards().first_place.title"
    >
      {{ gameStore.rewards().first_place.title }}
    </span>
    <span class="description"
          v-if="gameStore.rewards().first_place.description"
    >
      {{ gameStore.rewards().first_place.description }}
    </span>
  </div>
  <div class="second-place-reward" :key="gameStore.rewards().second_place.id" v-if="gameStore.rewards().second_place">
    <div class="reward-img-wrapper module module--static rounded rounded--tl">
      <img :src="gameStore.rewards().second_place.imageUrl" alt="Second place price">
    </div>
    <div>
      <span class="title"
            v-if="gameStore.rewards().second_place.title"
      >
        {{ gameStore.rewards().second_place.title }}
      </span>
      <span class="description"
            v-if="gameStore.rewards().second_place.description"
      >
        {{ gameStore.rewards().second_place.description }}
      </span>
    </div>
  </div>
  <div class="third-place-reward" :key="gameStore.rewards().third_place.id" v-if="gameStore.rewards().third_place">
    <div class="reward-img-wrapper module module--static rounded rounded--tl">
      <img :src="gameStore.rewards().third_place.imageUrl" alt="Third place price">
    </div>
    <div>
      <span class="title"
            v-if="gameStore.rewards().third_place.title"
      >
        {{ gameStore.rewards().third_place.title }}
      </span>
      <span class="description"
            v-if="gameStore.rewards().third_place.description"
      >
        {{ gameStore.rewards().third_place.description }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.first-place-reward {
  aspect-ratio: 16/9;
  width: 100%;
  padding-top: 4rem;

  & .reward-img-wrapper {
    background-color: #FFFFFF;
    width: 50%;
    aspect-ratio: 1;
    margin-inline: auto;
    padding: 0.6rem;

    & img {
      margin-block: auto;
      width: 100%;
    }

    &::before {
      content: "";
      position: absolute;
      background-image: url("@/assets/img/trivia-quiz/firstplace_bg.png");
      background-repeat: no-repeat;
      top: -183px;
      right: -500px;
      bottom: -121px;
      left: -391px;
      z-index: -1;
      scale: 0.45;
    }
  }

  & .title {
    display: block;
    font-weight: 900;
    font-size: 24px;
    line-height: 100%;
    text-align: center;
    margin-block: 2rem;
  }

  & .description {
    font-weight: 300;
    font-size: 14px;
    line-height: 100%;
  }
}

.first-place-reward,
.second-place-reward,
.third-place-reward {
  margin-block: 1.5rem;
}

.second-place-reward,
.third-place-reward {
  & .description {
    font-weight: 300;
    font-size: 10px;
    line-height: 12px;
  }
}

.second-place-reward,
.third-place-reward {
  display: flex;
  column-gap: 1rem;

  & div {
    display: flex;
    flex-direction: column;
    row-gap: .5rem;
  }

  & .title {
    font-weight: 900;
    font-size: 18px;
    line-height: 100%;
  }

  & .reward-img-wrapper {
    background-color: #FFFFFF;
    width: 4rem;
    aspect-ratio: 1;
    padding: 1rem
  }
}

</style>
