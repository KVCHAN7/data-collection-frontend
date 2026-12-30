<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-title">欢迎登录</div>
      <div class="auth-sub">通用多级转发数据采集管理平台</div>

      <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
        <el-form-item label="租户代码" prop="tenantCode">
          <el-input v-model="form.tenantCode" placeholder="default 或自定义" />
        </el-form-item>
        <el-form-item label="登录名" prop="loginName">
          <el-input v-model="form.loginName" placeholder="请输入登录名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password
                    placeholder="请输入密码" @keyup.enter="onSubmit" />
        </el-form-item>

        <el-button type="primary" style="width: 100%" :loading="loading" @click="onSubmit">
          登录
        </el-button>
      </el-form>

      <div style="text-align: center; margin-top: 20px; font-size: 14px;">
        还没有账号？
        <router-link to="/register">自助注册新租户</router-link>
      </div>
      <div style="text-align:center; margin-top:20px; font-size:12px; color:#bbb">
        默认账号：default / admin / admin123
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { login } from '@/api/auth'

const router = useRouter()
const auth = useAuthStore()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  tenantCode: 'default',
  loginName: 'admin',
  password: ''
})

const rules = {
  tenantCode: [{ required: true, message: '请输入租户代码', trigger: 'blur' }],
  loginName: [{ required: true, message: '请输入登录名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    const data = await login(form)
    auth.setLogin(data)
    ElMessage.success('登录成功')
    router.push('/dashboard')
  } finally {
    loading.value = false
  }
}
</script>
