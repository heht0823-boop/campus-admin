<script setup lang="ts">
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ToastStack from '@/components/common/ToastStack.vue'
</script>

<template>
  <RouterView />
  <ToastStack />
  <ConfirmDialog />
</template>
