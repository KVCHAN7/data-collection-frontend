<template>
  <div class="auth-page">
    <div class="auth-card" style="width: 480px">
      <div class="auth-title">开通新租户</div>
      <div class="auth-sub">为您的组织创建独立的数据采集空间</div>

      <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
        <el-form-item label="租户代码" prop="tenantCode">
          <el-input v-model="form.tenantCode" placeholder="3-32 位小写字母数字，示例：acme" />
          <div class="dim">登录时需使用此代码；字母开头，仅允许 [a-z0-9_-]</div>
        </el-form-item>
        <el-form-item label="租户名称" prop="tenantName">
          <el-input v-model="form.tenantName" placeholder="如：ACME 科技公司" />
        </el-form-item>

        <el-divider content-position="left">管理员账号</el-divider>

        <el-form-item label="登录名" prop="adminLoginName">
          <el-input v-model="form.adminLoginName" />
        </el-form-item>
        <el-form-item label="密码" prop="adminPassword">
          <el-input v-model="form.adminPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.adminRealName" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.adminEmail" />
        </el-form-item>

        <el-button type="primary" style="width: 100%" :loading="loading" @click="onSubmit">
          注册并进入
        </el-button>
      </el-form>

      <div style="text-align: center; margin-top: 16px; font-size: 14px;">
        已有账号？<router-link to="/login">返回登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { registerTenant } from '@/api/auth'

const router = useRouter()
const auth = useAuthStore()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  tenantCode: '', tenantName: '',
  adminLoginName: '', adminPassword: '',
  adminRealName: '', adminEmail: ''
})

const rules = {
  tenantCode: [
    { required: true, message: '请输入租户代码', trigger: 'blur' },
    { pattern: /^[a-z][a-z0-9_-]{2,31}$/, message: '3-32 位，字母开头，仅允许小写字母数字下划线短横', trigger: 'blur' }
  ],
  tenantName: [{ required: true, message: '请输入租户名称', trigger: 'blur' }],
  adminLoginName: [{ required: true, message: '请输入管理员登录名', trigger: 'blur' }],
  adminPassword: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, message: '密码至少 8 位', trigger: 'blur' }
  ]
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    const data = await registerTenant(form)
    auth.setLogin(data)
    ElMessage.success('注册成功，欢迎使用！')
    router.push('/dashboard')
  } finally {
    loading.value = false
  }
}
</script>
