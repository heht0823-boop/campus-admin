<template>
  <div class="admin-grid">
    <section class="section-title">
      <h1>运行控制台</h1>
      <p>按真实管理端统计接口展示用户、班级、课程、成绩与校园卡的核心运行指标。</p>
    </section>

    <section class="metric-grid">
      <MetricCard
        v-for="cardItem in overviewCards"
        :key="cardItem.label"
        :title="cardItem.label"
        :value="
          typeof cardItem.value === 'number' ? formatCompactNumber(cardItem.value) : cardItem.value
        "
        :hint="cardItem.hint"
        :tone="cardItem.tone"
        :icon-src="cardItem.icon"
      />
    </section>

    <section class="surface-card">
      <DataState
        :loading="isLoading"
        :error="error"
        :empty="false"
        loading-text="统计数据加载中..."
        error-text="统计数据加载失败。"
        @retry="loadData(true)"
      >
        <div class="dashboard-grid">
          <article class="surface-subcard">
            <div class="panel-head">
              <div>
                <h2>身份结构</h2>
                <p>用户角色汇总</p>
              </div>
            </div>
            <div class="role-chart" aria-label="用户角色占比">
              <div class="role-chart__ring" :style="roleChartStyle">
                <span>{{
                  formatPercent(
                    ((user?.authenticatedCount ?? 0) / Math.max(user?.totalUsers ?? 0, 1)) * 100,
                    0,
                  )
                }}</span>
                <small>已实名</small>
              </div>
              <div class="role-chart__legend">
                <div v-for="segment in roleSegments" :key="segment.label">
                  <i :style="{ background: segment.color }"></i>
                  <span>{{ segment.label }}</span>
                  <strong>{{ formatPercent(segment.percent, 0) }}</strong>
                </div>
              </div>
            </div>
            <ul class="summary-list">
              <li>
                <span>学生</span><strong>{{ formatCompactNumber(user?.studentCount ?? 0) }}</strong>
              </li>
              <li>
                <span>老师</span><strong>{{ formatCompactNumber(user?.teacherCount ?? 0) }}</strong>
              </li>
              <li>
                <span>管理员</span><strong>{{ formatCompactNumber(user?.adminCount ?? 0) }}</strong>
              </li>
              <li>
                <span>已实名</span
                ><strong>{{ formatCompactNumber(user?.authenticatedCount ?? 0) }}</strong>
              </li>
            </ul>
          </article>

          <article class="surface-subcard">
            <div class="panel-head">
              <div>
                <h2>校园卡概览</h2>
                <p>卡数量与本月交易汇总</p>
              </div>
            </div>
            <ul class="summary-list">
              <li>
                <span>总卡数</span><strong>{{ formatCompactNumber(card?.totalCards ?? 0) }}</strong>
              </li>
              <li>
                <span>活跃卡</span
                ><strong>{{ formatCompactNumber(card?.activeCards ?? 0) }}</strong>
              </li>
              <li>
                <span>挂失卡</span><strong>{{ formatCompactNumber(card?.lostCards ?? 0) }}</strong>
              </li>
              <li>
                <span>本月交易笔数</span
                ><strong>{{ formatCompactNumber(card?.monthlyTransactions ?? 0) }}</strong>
              </li>
              <li>
                <span>本月交易金额</span
                ><strong>¥ {{ formatCompactNumber(card?.monthlyAmount ?? 0) }}</strong>
              </li>
            </ul>
          </article>
        </div>

        <div class="dashboard-grid dashboard-grid--wide">
          <article class="surface-subcard">
            <div class="panel-head">
              <div>
                <h2>班级人数统计</h2>
                <p>班级学生规模</p>
              </div>
              <strong>{{ formatCompactNumber(classStats?.totalClasses ?? 0) }} 个班级</strong>
            </div>
            <div class="progress-list">
              <div v-for="item in classList" :key="item.id" class="progress-list__row">
                <div>
                  <strong>{{ item.name }}</strong>
                  <span>{{ formatCompactNumber(item.studentCount) }} 人</span>
                </div>
                <div class="progress-list__bar">
                  <div :style="{ width: `${(item.studentCount / maxClassCount) * 100}%` }"></div>
                </div>
              </div>
            </div>
            <div
              v-if="classStats?.total && classStats?.total > CLASS_PAGE_SIZE"
              class="pagination-wrapper"
            >
              <TablePagination
                :total="classStats?.total ?? 0"
                :page="classPage"
                :pageSize="CLASS_PAGE_SIZE"
                @change="handleClassPageChange"
              />
            </div>
          </article>

          <article class="surface-subcard">
            <div class="panel-head">
              <div>
                <h2>课程报名概况</h2>
                <p>课程容量占比</p>
              </div>
              <strong>{{ formatCompactNumber(course?.totalCourses ?? 0) }} 门课程</strong>
            </div>
            <div class="progress-list">
              <div v-for="item in courseList" :key="item.id" class="progress-list__row">
                <div>
                  <strong>{{ item.name }}</strong>
                  <span
                    >{{ formatCompactNumber(item.currentCount) }} /
                    {{ formatCompactNumber(item.capacity) }}</span
                  >
                </div>
                <div class="progress-list__bar">
                  <div :style="{ width: `${Number(item.enrollmentRate)}%` }"></div>
                </div>
                <span class="subtle">{{ formatPercent(Number(item.enrollmentRate)) }}</span>
              </div>
            </div>
            <div
              v-if="course?.total && course?.total > COURSE_PAGE_SIZE"
              class="pagination-wrapper"
            >
              <TablePagination
                :total="course?.total ?? 0"
                :page="coursePage"
                :pageSize="COURSE_PAGE_SIZE"
                @change="handleCoursePageChange"
              />
            </div>
          </article>
        </div>

        <article class="surface-subcard">
          <div class="panel-head">
            <div>
              <h2>成绩分布</h2>
              <p>成绩等级数量</p>
            </div>
            <strong>平均分 {{ score?.avgScore ?? 0 }}</strong>
          </div>
          <div class="score-bars">
            <div v-for="item in scoreDistribution" :key="item.grade" class="score-bars__row">
              <span>{{ item.grade }}</span>
              <div>
                <i :style="{ width: `${(item.count / maxScoreCount) * 100}%` }"></i>
              </div>
              <strong>{{ formatCompactNumber(item.count) }}</strong>
            </div>
          </div>
        </article>
      </DataState>
    </section>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import DataState from '@/components/common/DataState.vue'
import MetricCard from '@/components/common/MetricCard.vue'
import TablePagination from '@/components/common/TablePagination.vue'
import { useAdminStatisticsStore } from '@/stores/adminStatistics'
import { useUiStore } from '@/stores/ui'
import { formatCompactNumber, formatPercent } from '@/utils/format'

const CLASS_PAGE_SIZE = 20
const COURSE_PAGE_SIZE = 20

const statisticsStore = useAdminStatisticsStore()
const uiStore = useUiStore()
const { overviewCards, user, classStats, course, score, card, isLoading, error } =
  storeToRefs(statisticsStore)

const classPage = ref(1)
const coursePage = ref(1)

const classList = computed(() => classStats.value?.classStudentStats ?? [])
const courseList = computed(() => course.value?.courseEnrollment ?? [])
const scoreDistribution = computed(() => score.value?.scoreDistribution ?? [])
const maxClassCount = computed(() =>
  Math.max(...classList.value.map((item) => item.studentCount), 1),
)
const maxScoreCount = computed(() =>
  Math.max(...scoreDistribution.value.map((item) => item.count), 1),
)
const roleSegments = computed(() => {
  const total = Math.max(user.value?.totalUsers ?? 0, 1)

  return [
    { label: '学生', value: user.value?.studentCount ?? 0, color: '#2f67e7' },
    { label: '老师', value: user.value?.teacherCount ?? 0, color: '#12a26b' },
    { label: '管理员', value: user.value?.adminCount ?? 0, color: '#ff9f1c' },
  ].map((item) => ({
    ...item,
    percent: (item.value / total) * 100,
  }))
})
const roleChartStyle = computed(() => {
  let cursor = 0
  const stops = roleSegments.value.map((item) => {
    const start = cursor
    cursor += item.percent
    return `${item.color} ${start}% ${cursor}%`
  })

  return {
    background: `radial-gradient(circle, #fff 0 52%, transparent 53%), conic-gradient(${stops.join(', ')})`,
  }
})

async function loadData(force = false) {
  try {
    await statisticsStore.fetchOverview({
      force,
      classPage: classPage.value,
      coursePage: coursePage.value,
    })
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '统计数据加载失败。', 'error')
  }
}

async function handleClassPageChange(page: number) {
  classPage.value = page
  await loadData()
}

async function handleCoursePageChange(page: number) {
  coursePage.value = page
  await loadData()
}

onMounted(() => {
  loadData()
})
</script>
<style scoped lang="scss">
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.dashboard-grid--wide {
  grid-template-columns: 1.1fr 1.4fr;
}

.surface-subcard {
  border: 1px solid var(--color-surface-container-highest);
  border-radius: var(--radius-lg);
  padding: 24px;
  background: rgba(255, 255, 255, 0.8);
}

.panel-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;

  h2,
  p,
  strong {
    margin: 0;
  }

  p {
    color: var(--color-on-surface-variant);
    margin-top: 6px;
  }
}

.summary-list,
.progress-list {
  display: grid;
  gap: 14px;
}

.role-chart {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.role-chart__ring {
  width: 132px;
  aspect-ratio: 1;
  border-radius: 50%;
  display: grid;
  place-items: center;
  box-shadow: inset 0 0 0 1px var(--color-surface-container-highest);

  span,
  small {
    grid-area: 1 / 1;
  }

  span {
    align-self: center;
    font-weight: 800;
    color: var(--color-primary);
  }

  small {
    align-self: end;
    margin-bottom: 34px;
    color: var(--color-on-surface-variant);
    font-size: 11px;
  }
}

.role-chart__legend {
  display: grid;
  gap: 10px;

  div {
    display: grid;
    grid-template-columns: 10px 1fr auto;
    align-items: center;
    gap: 10px;
  }

  i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
}

.summary-list {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
}

.progress-list__row {
  display: grid;
  gap: 8px;
}

.progress-list__row > div:first-child {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.progress-list__bar {
  height: 10px;
  border-radius: var(--radius-full);
  overflow: hidden;
  background: var(--color-surface-container);

  div {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #2f67e7 0%, #082145 100%);
  }
}

.score-bars {
  display: grid;
  gap: 14px;
}

.score-bars__row {
  display: grid;
  grid-template-columns: 92px 1fr 64px;
  align-items: center;
  gap: 12px;

  div {
    height: 12px;
    border-radius: var(--radius-full);
    background: var(--color-surface-container);
    overflow: hidden;
  }

  i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #2f67e7 0%, #082145 100%);
  }

  strong {
    text-align: right;
  }
}

.pagination-wrapper {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--color-surface-container-highest);
}

@media (max-width: 1100px) {
  .dashboard-grid,
  .dashboard-grid--wide {
    grid-template-columns: 1fr;
  }

  .role-chart {
    grid-template-columns: 1fr;
  }
}
</style>
