<template>
  <div>
    <div style="text-align: center; margin-bottom: 24px">
      <h1 style="margin-bottom: 8px">选择适合的套餐</h1>
      <p class="dim">当前套餐：<b>{{ currentPlan }}</b></p>
      <el-radio-group v-model="period" size="large" style="margin-top: 12px">
        <el-radio-button value="MONTHLY">月付</el-radio-button>
        <el-radio-button value="YEARLY">年付（省 2 个月）</el-radio-button>
      </el-radio-group>
    </div>

    <el-row :gutter="16">
      <el-col v-for="p in plans" :key="p.planCode" :span="6">
        <div class="plan-card" :class="{ featured: p.planCode === 'PRO' }">
          <div class="plan-name">{{ p.planName }}</div>
          <div class="plan-price">
            ¥{{ period === 'YEARLY' ? p.priceYearly : p.priceMonthly }}
            <span class="unit">/ {{ period === 'YEARLY' ? '年' : '月' }}</span>
          </div>
          <div class="dim">{{ p.description }}</div>
          <ul class="plan-features">
            <li>用户数：{{ p.maxUsers || '不限' }}</li>
            <li>任务数：{{ p.maxMissions || '不限' }}</li>
            <li>存储空间：{{ p.maxStorageMb ? (p.maxStorageMb / 1024).toFixed(1) + ' GB' : '不限' }}</li>
            <li>日 API：{{ p.maxApiPerDay || '不限' }}</li>
          </ul>
          <div style="margin-top: auto">
            <el-button v-if="p.planCode === currentPlan" disabled style="width:100%">当前套餐</el-button>
            <el-button v-else-if="p.planCode === 'FREE'" disabled style="width:100%">免费版</el-button>
            <el-button v-else type="primary" style="width:100%" @click="onPurchase(p)">
              立即升级
            </el-button>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 支付渠道选择对话框 -->
    <el-dialog v-model="payDlg.show" :title="`支付 - ${payDlg.plan?.planName}`" width="520px">
      <div style="margin-bottom: 16px">
        金额：<b style="font-size: 24px; color: var(--dcs-primary)">
          ¥{{ period === 'YEARLY' ? payDlg.plan?.priceYearly : payDlg.plan?.priceMonthly }}
        </b>
        <span class="dim">/ {{ period === 'YEARLY' ? '年付' : '月付' }}</span>
      </div>
      <div style="margin-bottom: 16px">选择支付方式：</div>
      <el-radio-group v-model="payDlg.channel" style="width: 100%">
        <el-radio-button value="ALIPAY" style="width: 50%">
          💰 支付宝
        </el-radio-button>
        <el-radio-button value="WECHAT" style="width: 50%">
          💚 微信支付
        </el-radio-button>
      </el-radio-group>
      <template #footer>
        <el-button @click="payDlg.show = false">取消</el-button>
        <el-button type="primary" :loading="payDlg.loading" @click="doPay">确认支付</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { listPlans, createOrder } from '@/api/payment'

const router = useRouter()
const auth = useAuthStore()

const plans = ref([])
const period = ref('YEARLY')
const currentPlan = ref(auth.user?.planCode || 'FREE')

const payDlg = reactive({ show: false, plan: null, channel: 'ALIPAY', loading: false })

async function load() {
  plans.value = await listPlans() || []
}

function onPurchase(plan) {
  payDlg.plan = plan
  payDlg.channel = 'ALIPAY'
  payDlg.show = true
}

async function doPay() {
  payDlg.loading = true
  try {
    const vo = await createOrder({
      planCode: payDlg.plan.planCode,
      periodType: period.value,
      payChannel: payDlg.channel
    })
    payDlg.show = false

    if (vo.payloadType === 'ALIPAY_FORM') {
      // 支付宝：注入 form 自动提交
      const w = window.open('', '_blank')
      w.document.write(vo.payPayload)
      w.document.close()
      // 同时本窗口跳转到结果页轮询
      router.push(`/payment/result/${vo.orderNo}`)
    } else if (vo.payloadType === 'WECHAT_QR') {
      // 携带 codeUrl 到结果页显示二维码
      router.push({
        path: `/payment/result/${vo.orderNo}`,
        query: { qr: vo.payPayload }
      })
    } else {
      ElMessage.warning('暂不支持的支付渠道')
    }
  } finally {
    payDlg.loading = false
  }
}

onMounted(load)
</script>
