<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useUserStore } from '@/stores/user'
import * as userApi from '@/api/user'
import { toastSuccess } from '@/utils/message'

const user = useUserStore()
const saving = ref(false)
const form = reactive({
  nickName: user.user?.nickName || '',
  city: user.user?.city || '',
  job: user.user?.job || '',
  intro: user.user?.intro || '',
  picture: user.user?.picture || '',
})

async function save() {
  saving.value = true
  try {
    if (form.nickName) await userApi.updateUsername(form.nickName)
    if (form.city) await userApi.updateCity(form.city)
    if (form.job) await userApi.updateJob(form.job)
    if (form.intro !== undefined) await userApi.updateDesc(form.intro)
    if (form.picture) await userApi.updateAvatar(form.picture)
    await user.refreshUser()
    toastSuccess('资料已更新')
  } finally {
    saving.value = false
  }
}

async function onUpload(file: File) {
  const res: any = await userApi.uploadFile(file, 'avatar')
  const url = res?.url || res?.link || res?.path || res?.data?.url || res
  if (typeof url === 'string') {
    form.picture = url
    toastSuccess('头像上传成功，请保存')
  }
  return false
}
</script>

<template>
  <div>
    <a-page-header title="编辑资料" @back="$router.back()" />
    <a-card>
      <a-form layout="vertical" @finish="save">
        <a-form-item label="头像">
          <div class="avatar-row">
            <a-avatar :size="64" :src="form.picture">{{ form.nickName.slice(0, 1) || 'U' }}</a-avatar>
            <a-upload :before-upload="onUpload" :show-upload-list="false" accept="image/*">
              <a-button>上传头像</a-button>
            </a-upload>
          </div>
        </a-form-item>
        <a-form-item label="昵称"><a-input v-model:value="form.nickName" /></a-form-item>
        <a-form-item label="城市"><a-input v-model:value="form.city" /></a-form-item>
        <a-form-item label="职业"><a-input v-model:value="form.job" /></a-form-item>
        <a-form-item label="简介"><a-textarea v-model:value="form.intro" :rows="4" /></a-form-item>
        <a-button type="primary" html-type="submit" :loading="saving" block>保存</a-button>
      </a-form>
    </a-card>
  </div>
</template>

<style scoped>
.avatar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
