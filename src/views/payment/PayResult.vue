<template>
  <el-card style="border-radius: 12px; max-width: 560px; margin: 40px auto; text-align: center">
    <div v-if="order?.payStatus === 'PAID'">
      <el-icon style="font-size: 64px; color: #67c23a"><CircleCheckFilled/></el-icon>
      <h2 style="margin-top: 12px">支付成功 🎉</h2>
      <p class="dim">订单号：{{ orderNo }}</p>
      <p class="dim">金额：¥{{ order.amount }}</p>
      <p class="dim">您的套餐已升级为：<b>{{ order.planCode }}</b></p>
      <div style="margin-top: 20px">
        <el-button type="primary" @click="goHome">返回工作台</el-button>
      </div>
    </div>

    <div v-else-if="order?.payStatus === 'PENDING'">
      <h2>等待支付</h2>
      <div v-if="qrUrl" style="margin: 20px 0">
        <canvas ref="qrCanvas"></canvas>
        <p class="dim">请使用微信扫码支付</p>
      </div>
      <div v-else>
        <el-icon class="is-loading" style="font-size: 48px; color: var(--dcs-primary)"><Loading/></el-icon>
        <p class="dim">等待支付宝支付结果...</p>
      </div>
      <p class="dim" style="margin-top: 16px">
        订单号：{{ orderNo }} <br>
        金额：¥{{ order.amount }}<br>
        请在 30 分钟内完成支付
      </p>
      <div style="margin-top: 20px">
        <el-button @click="refreshOrder">手动刷新状态</el-button>
        <el-button type="danger" plain @click="goHome">放弃支付</el-button>
      </div>
    </div>

    <div v-else-if="order">
      <el-icon style="font-size: 64px; color: #f56c6c"><CircleCloseFilled/></el-icon>
      <h2 style="margin-top: 12px">支付未完成</h2>
      <p class="dim">当前状态：{{ order.payStatus }}</p>
      <el-button type="primary" @click="goHome">返回工作台</el-button>
    </div>

    <div v-else>
      <el-icon class="is-loading" style="font-size: 48px"><Loading/></el-icon>
      <p class="dim">加载中...</p>
    </div>
  </el-card>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import QRCode from 'qrcode'
import { queryOrder } from '@/api/payment'
import { me } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const orderNo = route.params.orderNo
const qrUrl = route.query.qr
const order = ref(null)
const qrCanvas = ref(null)

let timer = null

async function refreshOrder() {
  try {
    order.value = await queryOrder(orderNo)
    if (order.value?.payStatus === 'PAID') {
      stop()
      ElMessage.success('支付成功！')
      // 刷新用户信息（拿到新的 planCode）
      try {
        const info = await me()
        if (info && auth.user) {
          auth.user.planCode = info.planCode
          localStorage.setItem('dcs-auth', JSON.stringify({
            accessToken: auth.accessToken,
            refreshToken: auth.refreshToken,
            user: auth.user
          }))
        }
      } catch {}
    }
  } catch (e) {
    // 轮询失败不打扰用户
  }
}

function stop() {
  if (timer) { clearInterval(timer); timer = null }
}

function goHome() {
  router.push('/dashboard')
}

onMounted(async () => {
  await refreshOrder()

  // 绘制微信二维码
  if (qrUrl && qrCanvas.value) {
    await nextTick()
    try {
      await QRCode.toCanvas(qrCanvas.value, qrUrl, { width: 220 })
    } catch (e) {
      console.error('qrcode render failed', e)
    }
  }

  // 如果是 PENDING，每 3 秒轮询
  if (order.value?.payStatus === 'PENDING') {
    timer = setInterval(refreshOrder, 3000)
  }
})

onUnmounted(stop)
</script>
