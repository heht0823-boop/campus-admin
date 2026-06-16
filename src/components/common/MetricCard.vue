<script setup lang="ts">
import { computed } from 'vue'

// 统计指标卡片，支持图标、语义色和辅助说明。
const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    value: string | number
    hint?: string
    iconSrc?: string
    tone?: 'blue' | 'green' | 'orange' | 'purple' | 'red'
  }>(),
  {
    subtitle: '',
    hint: '',
    iconSrc: 'https:///default.png',
    tone: 'blue',
  },
)

const toneClass = computed(() => `metric-card--${props.tone}`)
</script>

<template>
  <article class="metric-card surface-card" :class="toneClass">
    <div class="metric-card__badge admin-icon">
      <img :src="iconSrc" alt="" />
    </div>
    <div class="metric-card__body">
      <p>{{ title }}</p>
      <strong>{{ value }}</strong>
      <span v-if="subtitle">{{ subtitle }}</span>
    </div>
    <small v-if="hint">{{ hint }}</small>
  </article>
</template>

<style scoped lang="scss">
.metric-card {
  position: relative;
  min-height: 136px;
  padding: 20px;
  display: grid;
  gap: 18px;

  &__badge {
    width: 44px;
    height: 44px;
    border-radius: var(--radius-lg);
    background: rgba(0, 32, 69, 0.08);
  }

  &__body {
    display: grid;
    gap: 4px;
  }

  p,
  small,
  span {
    margin: 0;
    color: var(--color-on-surface-variant);
  }

  strong {
    font: var(--font-display);
    letter-spacing: var(--letter-spacing-display);
    font-size: 18px;
    line-height: 1.2;
    color: var(--color-on-surface);
  }
}

.metric-card--blue .metric-card__badge {
  background: rgba(29, 103, 255, 0.12);
}

.metric-card--green .metric-card__badge {
  background: rgba(18, 158, 108, 0.12);
}

.metric-card--orange .metric-card__badge {
  background: rgba(255, 146, 28, 0.14);
}

.metric-card--purple .metric-card__badge {
  background: rgba(118, 72, 221, 0.12);
}

.metric-card--red .metric-card__badge {
  background: rgba(186, 26, 26, 0.12);
}
</style>
