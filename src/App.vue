<script setup lang="ts">
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ToastStack from '@/components/common/ToastStack.vue'
</script>

<template>
  <!-- 全局只保留路由出口和跨页面共用的反馈组件。 -->
  <RouterView />
  <ToastStack />
  <ConfirmDialog />
</template>
