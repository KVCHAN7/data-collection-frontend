<template>
  <div>
    <el-card style="border-radius: 12px">
      <template #header><b>我的待办</b></template>
      <el-empty v-if="!todos.length" description="暂无待办" />
      <el-table v-else :data="todos" style="width: 100%">
        <el-table-column prop="id" label="节点ID" width="100" />
        <el-table-column prop="missionId" label="任务ID" width="100" />
        <el-table-column prop="currentPath" label="转发路径" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="tagType(row.status)">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="140">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="open(row)">处理</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { myTodos } from '@/api/mission'

const router = useRouter()
const todos = ref([])

const STATUS_MAP = {
  PENDING: '待完成', DRAFT: '草稿', FORWARDED: '已转发',
  SUBMITTED: '已提交', PENDING_AUDIT: '待审核',
  AUDITED: '已审核', REJECTED: '已退修', REVISING: '待修改'
}
const statusText = s => STATUS_MAP[s] || s
const tagType = s => ({
  PENDING: 'warning', DRAFT: 'info', PENDING_AUDIT: 'danger',
  SUBMITTED: 'success', AUDITED: 'success', REVISING: 'warning'
})[s] || ''

async function load() {
  todos.value = await myTodos() || []
}
function open(row) {
  router.push(`/mission/${row.missionId}?trace=${row.id}`)
}
onMounted(load)
</script>
