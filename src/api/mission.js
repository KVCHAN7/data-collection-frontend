import request from '@/utils/request'

export const createMission = (data) => request.post('/mission', data)
export const publishMission = (id) => request.post(`/mission/${id}/publish`)
export const closeMission = (id) => request.post(`/mission/${id}/close`)
export const getMission = (id) => request.get(`/mission/${id}`)
export const getMissionFields = (id) => request.get(`/mission/${id}/fields`)
export const getMissionDetails = (id) => request.get(`/mission/${id}/details`)
export const pageMyCreated = (params) => request.get('/mission/my-created', { params })

export const forwardTask = (data) => request.post('/mission/trace/forward', data)
export const submitTrace = (id) => request.post(`/mission/trace/${id}/submit`)
export const auditTrace = (data) => request.post('/mission/trace/audit', data)
export const myTodos = () => request.get('/mission/trace/my-todos')
export const tracePath = (id) => request.get(`/mission/trace/${id}/path`)

export const fillDetail = (data) => request.post('/mission/detail/fill', data)
export const appendDetail = (data) => request.post('/mission/detail/append', data)
export const deleteDetail = (id) => request.delete(`/mission/detail/${id}`)
