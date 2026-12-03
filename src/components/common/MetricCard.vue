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
    <div class="metric-card__top">
      <p>{{ title }}</p>
      <div class="metric-card__badge admin-icon">
        <img :src="iconSrc" alt="" />
      </div>
    </div>
    <strong>{{ value }}</strong>
    <span v-if="subtitle">{{ subtitle }}</span>
    <small v-if="hint">{{ hint }}</small>
  </article>
</template>

<style scoped lang="scss">
.metric-card {
  position: relative;
  min-height: 142px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: hidden;
  transition:
    transform var(--transition-base),
    box-shadow var(--transition-base),
    border-color var(--transition-base);

  &:hover {
    transform: translateY(-3px);
    border-color: rgba(47, 107, 255, 0.2);
    box-shadow: var(--shadow-card);
  }

  &::after {
    content: '';
    position: absolute;
    right: -40px;
    bottom: -60px;
    width: 150px;
    height: 150px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(47, 107, 255, 0.06), transparent 68%);
    pointer-events: none;
  }

  &__top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  &__badge {
    width: 42px;
    height: 42px;
    border-radius: 12px;
  }

  p,
  small,
  span {
    margin: 0;
    color: var(--color-on-surface-variant);
  }

  p {
    font-size: 13px;
    font-weight: 500;
  }

  strong {
    margin-top: 4px;
    font: var(--font-display);
    letter-spacing: -0.8px;
    font-size: 30px;
    line-height: 1.15;
    color: var(--color-on-surface);
  }

  span {
    font-size: 12px;
  }

  small {
    margin-top: auto;
    padding-top: 8px;
    font-size: 11px;
    color: #8b9ab0;
  }
}

.metric-card--blue .metric-card__badge {
  background: var(--color-primary-soft);
}

.metric-card--green .metric-card__badge {
  background: var(--color-success-soft);
}

.metric-card--orange .metric-card__badge {
  background: var(--color-warning-soft);
}

.metric-card--purple .metric-card__badge {
  background: #f1edff;
}

.metric-card--red .metric-card__badge {
  background: var(--color-error-container);
}
</style>
