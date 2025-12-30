import {defineStore} from "pinia"
import {ref} from "vue"

export const usePodiumPollStore = defineStore('podiumPoll', () => {
  const storageEnabled = window.localStorage !== undefined;
  const podiums = ref({})
  const podiumsSent = ref({})

  if (storageEnabled) {
    podiums.value = JSON.parse(window.localStorage.getItem('podiums') ?? '{}');
    podiumsSent.value = JSON.parse(window.localStorage.getItem('podiumsSent') ?? '{}');
  }

  const getPodium = (podiumId) => {
    if (!podiums.value[podiumId]) {
      return {}
    }
    return podiums.value[podiumId]
  }

  const getPodiumPosition = (podiumId, position) => {
    if (!podiums.value[podiumId]) {
      return {}
    }

    if (!podiums.value[podiumId][position]) {
      return {}
    }

    return podiums.value[podiumId][position]
  }

  const setPosition = (podiumId, position, rider) => {
    if (!podiums.value[podiumId]) {
      podiums.value[podiumId] = {}
    }

    for (const pos in podiums.value[podiumId]) {
      if (podiums.value[podiumId][pos] && podiums.value[podiumId][pos].id === rider.id) {
        delete podiums.value[podiumId][pos]
      }
    }

    if (position >= 1 && position <= 3) {
      podiums.value[podiumId][position] = rider
    }

    if (storageEnabled) {
      window.localStorage.setItem('podiums', JSON.stringify(podiums.value));
    }
    // Tartsuk nyilván, hogy melyik gomb van kiválasztva
    // Most a placement alapján állítjuk be a gombok osztályát
    // podiums.value[podiumId].forEach(item => {
    //   console.log(`Value: ${item.value}, Name: ${item.name}`);
    // });
  }

  const storeSentPodium = (podiumId) => {
    podiumsSent.value[podiumId] = true
    if (storageEnabled) {
      window.localStorage.setItem('podiumsSent', JSON.stringify(podiumsSent.value));
    }
  }

  const isPodiumSent = (podiumId) => {
    return podiumsSent.value[podiumId] ?? false;
  }

  return {getPodium, getPodiumPosition, setPosition, storeSentPodium, isPodiumSent}
})
