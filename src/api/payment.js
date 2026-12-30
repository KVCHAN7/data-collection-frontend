import request from '@/utils/request'

export const listPlans = () => request.get('/payment/plans')
export const createOrder = (data) => request.post('/payment/order', data)
export const queryOrder = (orderNo) => request.get(`/payment/order/${orderNo}`)
