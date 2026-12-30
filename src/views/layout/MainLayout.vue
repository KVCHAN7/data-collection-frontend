<template>
  <el-container style="height: 100vh">
    <el-aside width="220px" style="background: #1d2438; color: #fff">
      <div style="padding: 22px 20px; font-size: 18px; font-weight: 600; letter-spacing: 1px;">
        📊 数据采集平台
      </div>
      <el-menu
          :default-active="$route.path"
          router
          background-color="#1d2438"
          text-color="#c5ccd9"
          active-text-color="#ffffff">
        <el-menu-item index="/dashboard">
          <el-icon><House/></el-icon>
          <span>工作台</span>
        </el-menu-item>
        <el-menu-item index="/todos">
          <el-icon><Bell/></el-icon>
          <span>我的待办</span>
        </el-menu-item>
        <el-sub-menu index="mission">
          <template #title>
            <el-icon><Document/></el-icon>
            <span>任务管理</span>
          </template>
          <el-menu-item index="/mission/my">我发布的</el-menu-item>
          <el-menu-item index="/mission/create">创建任务</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/plans">
          <el-icon><Trophy/></el-icon>
          <span>套餐升级</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header style="background: #fff; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eee">
        <div>
          <el-tag type="primary">{{ auth.user?.tenantName }}</el-tag>
          <el-tag style="margin-left: 8px" :type="planType">{{ planDisplay }}</el-tag>
        </div>
        <el-dropdown @command="onCommand">
          <span style="cursor: pointer">
            👤 {{ auth.user?.realName || auth.user?.loginName }}
            <el-icon><ArrowDown/></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { logout } from '@/api/auth'

const auth = useAuthStore()
const router = useRouter()

const planDisplay = computed(() => {
  const p = auth.user?.planCode || 'FREE'
  return ({ FREE: '免费版', PRO: 'Pro', PRO_PLUS: 'Pro+', ENTERPRISE: '企业版' })[p] || p
})

const planType = computed(() => {
  const p = auth.user?.planCode || 'FREE'
  return ({ FREE: 'info', PRO: 'success', PRO_PLUS: 'warning', ENTERPRISE: 'danger' })[p] || 'info'
})

async function onCommand(cmd) {
  if (cmd === 'logout') {
    try { await logout() } catch {}
    auth.clear()
    router.push('/login')
  }
}
</script>
