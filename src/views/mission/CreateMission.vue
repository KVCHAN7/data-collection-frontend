<template>
  <el-card style="border-radius: 12px">
    <template #header><b>创建新任务</b></template>
    <el-form :model="form" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item label="任务名称" prop="missionName">
        <el-input v-model="form.missionName" />
      </el-form-item>
      <el-form-item label="任务类型" prop="missionTypeId">
        <el-radio-group v-model="form.missionTypeId">
          <el-radio :value="1">填表类（名单固定，按人填写）</el-radio>
          <el-radio :value="2">追加类（名单开放，自由添加）</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="任务说明">
        <el-input type="textarea" v-model="form.description" :rows="2" />
      </el-form-item>
      <el-form-item label="是否允许转发">
        <el-switch v-model="form.allowForward" />
      </el-form-item>

      <el-divider content-position="left">字段定义（架构）</el-divider>
      <el-button size="small" @click="addField">+ 添加字段</el-button>

      <el-table :data="form.fields" style="margin-top: 10px">
        <el-table-column label="#" width="60" type="index" />
        <el-table-column label="字段名" width="160">
          <template #default="{ row }"><el-input v-model="row.fieldName" size="small" /></template>
        </el-table-column>
        <el-table-column label="字段代码" width="160">
          <template #default="{ row }"><el-input v-model="row.fieldCode" size="small" placeholder="英文" /></template>
        </el-table-column>
        <el-table-column label="类型" width="160">
          <template #default="{ row }">
            <el-select v-model="row.fieldType" size="small" style="width: 100%">
              <el-option v-for="t in fieldTypes" :key="t.code" :label="t.name" :value="t.code"/>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="参数（下拉/多选用|分隔）">
          <template #default="{ row }"><el-input v-model="row.parameters" size="small" /></template>
        </el-table-column>
        <el-table-column label="只读" width="70">
          <template #default="{ row }"><el-switch v-model="row.isReadonly" /></template>
        </el-table-column>
        <el-table-column label="必填" width="70">
          <template #default="{ row }"><el-switch v-model="row.isRequired" /></template>
        </el-table-column>
        <el-table-column label="删" width="60">
          <template #default="{ $index }">
            <el-button size="small" type="danger" link @click="form.fields.splice($index, 1)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-form-item style="margin-top: 24px">
        <el-button type="primary" :loading="saving" @click="onSubmit">保存为草稿</el-button>
        <el-button @click="$router.back()">取消</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createMission } from '@/api/mission'

const router = useRouter()
const formRef = ref()
const saving = ref(false)

const fieldTypes = [
  { code: 'TEXT', name: '字符型' },
  { code: 'NUMBER', name: '数值型' },
  { code: 'DATE', name: '日期型' },
  { code: 'DATETIME', name: '日期时间' },
  { code: 'BOOL', name: '布尔型' },
  { code: 'SELECT', name: '下拉单选' },
  { code: 'MULTI_SELECT', name: '下拉多选' },
  { code: 'TEXTAREA', name: '多行文本' },
  { code: 'FILE', name: '附件' }
]

const form = reactive({
  missionName: '',
  description: '',
  missionTypeId: 2,
  allowForward: true,
  fields: [
    { fieldName: '姓名', fieldCode: 'name', fieldType: 'TEXT', parameters: '', isReadonly: false, isRequired: true, fieldOrder: 1 }
  ]
})

const rules = {
  missionName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  missionTypeId: [{ required: true }]
}

function addField() {
  form.fields.push({
    fieldName: '', fieldCode: '', fieldType: 'TEXT',
    parameters: '', isReadonly: false, isRequired: false,
    fieldOrder: form.fields.length + 1
  })
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  if (!form.fields.length) { ElMessage.warning('请至少添加一个字段'); return }
  for (const f of form.fields) {
    if (!f.fieldName || !f.fieldCode) { ElMessage.warning('每个字段都需填写字段名与字段代码'); return }
  }
  saving.value = true
  try {
    form.fields.forEach((f, i) => f.fieldOrder = i + 1)
    const id = await createMission(form)
    ElMessage.success('创建成功')
    router.push(`/mission/${id}`)
  } finally {
    saving.value = false
  }
}
</script>
