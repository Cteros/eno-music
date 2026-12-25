import { ref } from 'vue'
import { getUserInfo } from '~/api'

export function useBiliCookie() {
  const userInfo = ref<Record<string, any>>({})
  const ready = ref(false)

  function loadUserInfo() {
    return getUserInfo().then((res: any) => {
      userInfo.value = res.data || {}
    }).catch((error) => {
      console.warn('[cookie] getUserInfo failed', error)
    }).finally(() => {
      ready.value = true
    })
  }

  return {
    userInfo,
    ready,
    loadUserInfo,
  }
}
