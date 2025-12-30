import {defineStore} from "pinia"
import {ref} from "vue"

export const useUserStore = defineStore('user', () => {
  const storageEnabled = window.localStorage !== undefined;
  const user = ref({})

  if (storageEnabled) {
    user.value = JSON.parse(window.localStorage.getItem('user') ?? '{}');
  }

  const getUser = () => {
    return user.value
  }

  const setUser = (userObject) => {
    user.value = userObject

    if (storageEnabled) {
      window.localStorage.setItem('user', JSON.stringify(user.value));
    }
  }

  return {getUser, setUser}
})
