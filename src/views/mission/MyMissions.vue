<template>
  <div>
    <el-card style="border-radius: 12px">
      <template #header>
        <b>我发布的任务</b>
        <el-input v-model="keyword" size="small" placeholder="搜索任务名称"
                  style="width: 220px; float: right; margin-left: 12px" @change="load"/>
        <el-button type="primary" size="small" style="float: right"
                   @click="$router.push('/mission/create')">+ 新建任务</el-button>
      </template>
      <el-table :data="list">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="missionName" label="任务名称" />
        <el-table-column label="类型" width="120">
          <template #default="{ row }">
            <el-tag>{{ row.missionTypeId === 1 ? '填表类' : '追加类' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="220">
          <template #default="{ row }">
            <el-button size="small" @click="$router.push(`/mission/${row.id}`)">查看</el-button>
            <el-button v-if="row.status === 'DRAFT'" size="small" type="success" @click="doPublish(row)">发布</el-button>
            <el-button v-if="row.status === 'PUBLISHED'" size="small" type="warning" @click="doClose(row)">关闭</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
          style="margin-top: 16px; justify-content: flex-end"
          :page-size="page.size"
          :current-page="page.current"
          :total="page.total"
          @current-change="p => { page.current = p; load() }"
          layout="prev, pager, next, total" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { pageMyCreated, publishMission, closeMission } from '@/api/mission'

const keyword = ref('')
const list = ref([])
const page = reactive({ current: 1, size: 10, total: 0 })

const STATUS = { DRAFT: '待发布', PUBLISHED: '已发布', CLOSED: '已完成', CANCELED: '已取消' }
const statusText = s => STATUS[s] || s
const statusType = s => ({ DRAFT: 'info', PUBLISHED: 'success', CLOSED: '', CANCELED: 'danger' })[s] || ''

async function load() {
  const data = await pageMyCreated({ current: page.current, size: page.size, keyword: keyword.value })
  list.value = data.records || []
  page.total = data.total || 0
}

async function doPublish(row) {
  await ElMessageBox.confirm(`确认发布任务 "${row.missionName}"?`, '发布确认')
  await publishMission(row.id)
  ElMessage.success('发布成功')
  load()
}

async function doClose(row) {
  await ElMessageBox.confirm(`确认关闭任务 "${row.missionName}"?`, '关闭确认')
  await closeMission(row.id)
  ElMessage.success('已关闭')
  load()
}

onMounted(load)
</script>
