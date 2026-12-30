<template>
  <div v-if="mission">
    <!-- 任务头信息 -->
    <el-card style="border-radius: 12px; margin-bottom: 16px">
      <div style="display: flex; justify-content: space-between; align-items: center">
        <div>
          <h2 style="margin: 0">{{ mission.missionName }}</h2>
          <div style="margin-top: 6px">
            <el-tag>{{ mission.missionTypeId === 1 ? '填表类' : '追加类' }}</el-tag>
            <el-tag style="margin-left: 6px" :type="statusType(mission.status)">
              {{ statusText(mission.status) }}
            </el-tag>
            <span v-if="mission.description" class="dim" style="margin-left: 12px">
              {{ mission.description }}
            </span>
          </div>
        </div>
        <div>
          <el-button @click="loadAll">刷新</el-button>
        </div>
      </div>
    </el-card>

    <!-- 当前节点提示 -->
    <el-alert v-if="currentTrace" type="info" :closable="false" style="margin-bottom: 16px">
      <div>
        <b>您正在处理节点 #{{ currentTrace.id }}</b> —
        当前状态：<el-tag size="small" :type="traceTagType(currentTrace.status)">{{ statusText(currentTrace.status) }}</el-tag>
      </div>
      <div v-if="currentTrace.currentPath" class="dim" style="margin-top: 4px">
        转发路径：{{ currentTrace.currentPath }}
      </div>
      <div v-if="currentTrace.rejectReason" style="color:#e6a23c; margin-top:4px">
        退回原因：{{ currentTrace.rejectReason }}
      </div>
    </el-alert>

    <el-row :gutter="16">
      <!-- 左侧：数据填写 / 追加 -->
      <el-col :span="16">
        <!-- 填表类：填写单条明细 -->
        <el-card v-if="mission.missionTypeId === 1 && currentDetail" style="border-radius: 12px">
          <template #header><b>填写数据</b></template>
          <el-form :model="formValues" label-width="120px">
            <el-form-item v-for="f in fields" :key="f.fieldCode" :label="f.fieldName">
              <component :is="inputComp(f)"
                         v-model="formValues[f.fieldCode]"
                         :disabled="f.isReadonly"
                         v-bind="inputProps(f)" />
              <div v-if="f.isReadonly" class="dim" style="font-size:12px">（只读字段）</div>
            </el-form-item>
          </el-form>
          <div v-if="canEdit">
            <el-button @click="saveDraft">保存草稿</el-button>
            <el-button type="primary" @click="submitFill">提交</el-button>
            <el-button v-if="mission.allowForward" type="warning" @click="openForwardDialog">转发给他人</el-button>
          </div>
        </el-card>

        <!-- 追加类：表格 + 新增 -->
        <el-card v-if="mission.missionTypeId === 2" style="border-radius: 12px">
          <template #header>
            <b>明细记录</b>
            <el-button v-if="canAppend" size="small" type="primary" style="float:right"
                       @click="openAppendDialog">+ 新增一条</el-button>
            <el-button v-if="canForward" size="small" type="warning" style="float:right; margin-right:8px"
                       @click="openForwardDialog">转发</el-button>
          </template>
          <el-table :data="details">
            <el-table-column label="#" width="60" type="index" />
            <el-table-column v-for="f in fields" :key="f.fieldCode" :label="f.fieldName">
              <template #default="{ row }">
                {{ formatValue(row.itemValue?.[f.fieldCode], f.fieldType) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag size="small">{{ detailStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="90">
              <template #default="{ row }">
                <el-button v-if="row.ownerUserId === auth.user.userId && row.status !== 'AUDITED'"
                           size="small" type="danger" link @click="doDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 右侧：审核区 + 子节点列表 -->
      <el-col :span="8">
        <el-card style="border-radius: 12px">
          <template #header><b>已转发 / 子节点</b></template>
          <el-empty v-if="!children.length" description="暂无转发记录" :image-size="60" />
          <div v-else>
            <div v-for="c in children" :key="c.id" style="padding: 10px 0; border-bottom: 1px dashed #eee">
              <div>
                节点 #{{ c.id }}
                <el-tag size="small" :type="traceTagType(c.status)" style="margin-left: 4px">
                  {{ statusText(c.status) }}
                </el-tag>
              </div>
              <div class="dim" style="font-size: 12px">路径：{{ c.currentPath }}</div>
              <div v-if="c.status === 'SUBMITTED' && currentTrace?.status === 'PENDING_AUDIT'"
                   style="margin-top: 8px">
                <el-button size="small" type="success" @click="doAudit([c.id], true)">通过</el-button>
                <el-button size="small" type="danger" @click="openRejectDialog([c.id])">退回</el-button>
              </div>
            </div>
            <el-button v-if="pendingCount > 0 && currentTrace?.status === 'PENDING_AUDIT'"
                       style="margin-top: 10px; width: 100%" type="success"
                       @click="doAudit(pendingIds, true)">一键通过 ({{ pendingCount }})</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 转发对话框 -->
    <el-dialog v-model="forwardDlg.show" title="转发任务" width="480px">
      <el-form label-width="100px">
        <el-form-item label="目标用户ID" required>
          <el-input-number v-model="forwardDlg.targetUserId" :min="1" />
          <div class="dim" style="font-size: 12px">演示期：暂以用户 ID 输入，Priority 5 会接入搜索</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="forwardDlg.show = false">取消</el-button>
        <el-button type="primary" @click="doForward">确认转发</el-button>
      </template>
    </el-dialog>

    <!-- 追加记录对话框 -->
    <el-dialog v-model="appendDlg.show" title="新增记录" width="520px">
      <el-form label-width="120px">
        <el-form-item v-for="f in fields" :key="f.fieldCode" :label="f.fieldName">
          <component :is="inputComp(f)" v-model="appendDlg.values[f.fieldCode]"
                     v-bind="inputProps(f)" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="appendDlg.show = false">取消</el-button>
        <el-button @click="doAppend(false)">保存草稿</el-button>
        <el-button type="primary" @click="doAppend(true)">提交</el-button>
      </template>
    </el-dialog>

    <!-- 退回原因对话框 -->
    <el-dialog v-model="rejectDlg.show" title="退回修改" width="480px">
      <el-input type="textarea" :rows="4" v-model="rejectDlg.reason" placeholder="请填写退回原因" />
      <template #footer>
        <el-button @click="rejectDlg.show = false">取消</el-button>
        <el-button type="danger" @click="doReject">确认退回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ElInput, ElInputNumber, ElDatePicker, ElSwitch, ElSelect, ElOption } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import {
  getMission, getMissionFields, getMissionDetails,
  myTodos, forwardTask, submitTrace, auditTrace,
  fillDetail, appendDetail, deleteDetail
} from '@/api/mission'

const route = useRoute()
const auth = useAuthStore()

const mission = ref(null)
const fields = ref([])
const details = ref([])
const todos = ref([])
const currentTrace = ref(null)
const formValues = ref({})

const STATUS = {
  DRAFT: '待发布', PUBLISHED: '已发布', CLOSED: '已完成', CANCELED: '已取消',
  PENDING: '待完成', FORWARDED: '已转发', SUBMITTED: '已提交',
  PENDING_AUDIT: '待审核', AUDITED: '已审核', REJECTED: '已退修', REVISING: '待修改'
}
const statusText = s => STATUS[s] || s
const statusType = s => ({ DRAFT: 'info', PUBLISHED: 'success', CLOSED: '', CANCELED: 'danger' })[s] || ''
const traceTagType = s => ({
  PENDING: 'warning', DRAFT: 'info', FORWARDED: '',
  SUBMITTED: 'success', PENDING_AUDIT: 'danger',
  AUDITED: 'success', REJECTED: 'danger', REVISING: 'warning'
})[s] || ''
const detailStatusText = s => ({ PENDING: '待填', DRAFT: '草稿', SUBMITTED: '已提交', AUDITED: '已审核' })[s] || s

// 找到当前用户对应的 trace（若 URL 带 ?trace=xxx 优先用它）
const currentDetail = computed(() => {
  if (!currentTrace.value) return null
  const did = currentTrace.value.missionDetailId
  return details.value.find(d => d.id === did)
})

const canEdit = computed(() => {
  if (!currentTrace.value) return false
  return ['PENDING', 'DRAFT', 'REVISING'].includes(currentTrace.value.status)
})
const canAppend = computed(() => canEdit.value && mission.value?.missionTypeId === 2)
const canForward = computed(() => mission.value?.allowForward && canEdit.value)

const children = computed(() => todos.value.filter(t => t.parentTraceId === currentTrace.value?.id))
const pendingIds = computed(() => children.value.filter(c => c.status === 'SUBMITTED').map(c => c.id))
const pendingCount = computed(() => pendingIds.value.length)

// 动态渲染输入组件
function inputComp(f) {
  switch (f.fieldType) {
    case 'NUMBER': return ElInputNumber
    case 'DATE': return ElDatePicker
    case 'DATETIME': return ElDatePicker
    case 'BOOL': return ElSwitch
    case 'SELECT': return ElSelect
    case 'MULTI_SELECT': return ElSelect
    case 'TEXTAREA': return ElInput
    default: return ElInput
  }
}
function inputProps(f) {
  if (f.fieldType === 'DATE') return { type: 'date', valueFormat: 'YYYY-MM-DD', style: 'width:100%' }
  if (f.fieldType === 'DATETIME') return { type: 'datetime', valueFormat: 'YYYY-MM-DD HH:mm:ss', style: 'width:100%' }
  if (f.fieldType === 'TEXTAREA') return { type: 'textarea', rows: 3 }
  if (f.fieldType === 'SELECT' || f.fieldType === 'MULTI_SELECT') {
    const opts = (f.parameters || '').split('|').filter(Boolean).map(v => ({ label: v, value: v }))
    return { multiple: f.fieldType === 'MULTI_SELECT', options: opts, style: 'width:100%' }
  }
  return {}
}
function formatValue(v, type) {
  if (v == null) return ''
  if (type === 'BOOL') return v ? '是' : '否'
  if (Array.isArray(v)) return v.join(', ')
  return String(v)
}

// 对话框状态
const forwardDlg = reactive({ show: false, targetUserId: null })
const appendDlg = reactive({ show: false, values: {} })
const rejectDlg = reactive({ show: false, reason: '', traceIds: [] })

function openForwardDialog() { forwardDlg.show = true; forwardDlg.targetUserId = null }
function openAppendDialog() { appendDlg.values = {}; appendDlg.show = true }
function openRejectDialog(ids) { rejectDlg.traceIds = ids; rejectDlg.reason = ''; rejectDlg.show = true }

// 加载数据
async function loadAll() {
  const missionId = Number(route.params.id)
  mission.value = await getMission(missionId)
  fields.value = await getMissionFields(missionId) || []
  details.value = await getMissionDetails(missionId) || []
  todos.value = await myTodos() || []

  // 找"当前"操作的 trace
  const traceIdFromUrl = route.query.trace ? Number(route.query.trace) : null
  currentTrace.value = traceIdFromUrl
      ? todos.value.find(t => t.id === traceIdFromUrl)
      : todos.value.find(t => t.missionId === missionId && ['PENDING', 'DRAFT', 'REVISING', 'PENDING_AUDIT'].includes(t.status))

  // 初始化表单
  if (currentDetail.value) {
    formValues.value = { ...(currentDetail.value.itemValue || {}) }
  }
}

async function saveDraft() {
  if (!currentTrace.value) return
  await fillDetail({
    traceId: currentTrace.value.id,
    itemValue: formValues.value,
    submit: false
  })
  ElMessage.success('草稿已保存')
  loadAll()
}

async function submitFill() {
  if (!currentTrace.value) return
  await ElMessageBox.confirm('提交后数据将被锁定并提交给上级审核，确认？', '提交确认')
  await fillDetail({
    traceId: currentTrace.value.id,
    itemValue: formValues.value,
    submit: true
  })
  ElMessage.success('已提交')
  loadAll()
}

async function doForward() {
  if (!forwardDlg.targetUserId) { ElMessage.warning('请输入目标用户ID'); return }
  if (mission.value.missionTypeId === 1) {
    await forwardTask({
      traceIds: [currentTrace.value.id],
      targetUserId: forwardDlg.targetUserId
    })
  } else {
    await forwardTask({
      parentTraceId: currentTrace.value.id,
      targetUserId: forwardDlg.targetUserId
    })
  }
  ElMessage.success('转发成功')
  forwardDlg.show = false
  loadAll()
}

async function doAppend(submit) {
  await appendDetail({
    traceId: currentTrace.value.id,
    itemValue: appendDlg.values,
    submit
  })
  ElMessage.success(submit ? '已提交' : '草稿已保存')
  appendDlg.show = false
  loadAll()
}

async function doDelete(row) {
  await ElMessageBox.confirm(`确认删除这条记录？`, '删除确认')
  await deleteDetail(row.id)
  ElMessage.success('已删除')
  loadAll()
}

async function doAudit(traceIds, approved) {
  await auditTrace({ traceIds, approved })
  ElMessage.success('审核已提交')
  loadAll()
}

async function doReject() {
  if (!rejectDlg.reason.trim()) { ElMessage.warning('请填写退回原因'); return }
  await auditTrace({ traceIds: rejectDlg.traceIds, approved: false, rejectReason: rejectDlg.reason })
  ElMessage.success('已退回')
  rejectDlg.show = false
  loadAll()
}

watch(() => route.fullPath, () => {
  if (route.path.startsWith('/mission/')) loadAll()
})
onMounted(loadAll)
</script>
