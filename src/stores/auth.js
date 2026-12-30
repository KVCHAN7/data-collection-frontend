import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

const LS_KEY = 'dcs-auth'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref('')
  const refreshToken = ref('')
  const user = ref(null)

  // 初始化
  const raw = localStorage.getItem(LS_KEY)
  if (raw) {
    try {
      const d = JSON.parse(raw)
      accessToken.value = d.accessToken || ''
      refreshToken.value = d.refreshToken || ''
      user.value = d.user || null
    } catch {}
  }

  const isLoggedIn = computed(() => !!accessToken.value)

  function persist() {
    localStorage.setItem(LS_KEY, JSON.stringify({
      accessToken: accessToken.value,
      refreshToken: refreshToken.value,
      user: user.value
    }))
  }

  function setLogin(vo) {
    accessToken.value = vo.accessToken
    refreshToken.value = vo.refreshToken
    user.value = {
      userId: vo.userId,
      tenantId: vo.tenantId,
      tenantCode: vo.tenantCode,
      tenantName: vo.tenantName,
      planCode: vo.planCode,
      loginName: vo.loginName,
      realName: vo.realName,
      tenantAdmin: vo.tenantAdmin,
      roles: vo.roles || []
    }
    persist()
  }

  function clear() {
    accessToken.value = ''
    refreshToken.value = ''
    user.value = null
    localStorage.removeItem(LS_KEY)
  }

  async function doRefresh() {
    if (!refreshToken.value) throw new Error('no refresh token')
    const { data } = await axios.post('/api/auth/refresh',
      { refreshToken: refreshToken.value })
    if (data.code === 200) {
      setLogin(data.data)
    } else {
      throw new Error(data.message || 'refresh failed')
    }
  }

  return { accessToken, refreshToken, user, isLoggedIn, setLogin, clear, doRefresh }
})
