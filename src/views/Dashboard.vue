<template>
  <div>
    <el-row :gutter="16">
      <el-col :span="6" v-for="s in stats" :key="s.label">
        <el-card shadow="hover" style="border-radius: 12px">
          <div style="color:#888">{{ s.label }}</div>
          <div style="font-size: 32px; font-weight: 600; margin-top: 6px;">{{ s.value }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px; border-radius: 12px">
      <template #header>
        <b>待办任务</b>
        <el-button size="small" type="primary" link @click="$router.push('/todos')" style="float:right">查看全部</el-button>
      </template>
      <el-empty v-if="!todos.length" description="当前没有待办任务" />
      <el-table v-else :data="todos.slice(0, 5)">
        <el-table-column prop="id" label="编号" width="100" />
        <el-table-column prop="missionId" label="任务" width="120" />
        <el-table-column prop="currentPath" label="转发路径" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }"><el-tag>{{ statusText(row.status) }}</el-tag></template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { myTodos, pageMyCreated } from '@/api/mission'

const todos = ref([])
const createdCount = ref(0)

const stats = computed(() => [
  { label: '待办任务', value: todos.value.length },
  { label: '我发布的任务', value: createdCount.value },
  { label: '已完成', value: todos.value.filter(t => t.status === 'AUDITED').length },
  { label: '待审核', value: todos.value.filter(t => t.status === 'PENDING_AUDIT').length }
])

const STATUS_MAP = {
  PENDING: '待完成', DRAFT: '草稿', FORWARDED: '已转发',
  SUBMITTED: '已提交', PENDING_AUDIT: '待审核',
  AUDITED: '已审核', REJECTED: '已退修', REVISING: '待修改'
}
const statusText = s => STATUS_MAP[s] || s

onMounted(async () => {
  try {
    todos.value = await myTodos() || []
    const p = await pageMyCreated({ current: 1, size: 1 })
    createdCount.value = p?.total || 0
  } catch {}
})
</script>
