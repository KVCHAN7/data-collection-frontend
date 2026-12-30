import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const request = axios.create({
  baseURL: '/api',
  timeout: 30000
})

request.interceptors.request.use(config => {
  const auth = useAuthStore()
  if (auth.accessToken) {
    config.headers.Authorization = `Bearer ${auth.accessToken}`
  }
  return config
})

let refreshing = null

request.interceptors.response.use(
  res => {
    const body = res.data
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 200) return body.data
      if (body.code === 401) {
        const auth = useAuthStore()
        auth.clear()
        // window.location.href = '/login'
        return Promise.reject(new Error(body.message))
      }
      ElMessage.error(body.message || '请求失败')
      return Promise.reject(new Error(body.message))
    }
    return body
  },
  async err => {
    const status = err.response?.status
    if (status === 401) {
      const auth = useAuthStore()
      // 尝试刷新一次
      if (auth.refreshToken && !refreshing) {
        refreshing = auth.doRefresh().finally(() => { refreshing = null })
        try {
          await refreshing
          err.config.headers.Authorization = `Bearer ${auth.accessToken}`
          return request(err.config)
        } catch (e) {
          auth.clear()
          //window.location.href = '/login'
        }
      } else {
        auth.clear()
        //window.location.href = '/login'
      }
    } else {
      ElMessage.error(err.response?.data?.message || err.message || '网络错误')
    }
    return Promise.reject(err)
  }
)

export default request
