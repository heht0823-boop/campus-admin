<template>
  <div class="admin-grid">
    <section class="section-title">
      <h1>数据报表统计</h1>
      <p>围绕文档中的真实统计接口输出业务摘要，方便管理员查看规模、结构和异常点。</p>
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
        loading-text="统计报表加载中..."
        error-text="报表加载失败。"
        @retry="loadData(true)"
      >
        <div class="report-grid">
          <article class="report-panel surface-subcard">
            <div class="report-panel__header">
              <div>
                <h2>用户与校园卡摘要</h2>
                <p>用户规模与校园卡状态总览</p>
              </div>
            </div>
            <ul class="summary-list">
              <li>
                <span>总用户数</span
                ><strong>{{ formatCompactNumber(user?.totalUsers ?? 0) }}</strong>
              </li>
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
              <li>
                <span>活跃校园卡</span
                ><strong>{{ formatCompactNumber(card?.activeCards ?? 0) }}</strong>
              </li>
              <li>
                <span>挂失校园卡</span
                ><strong>{{ formatCompactNumber(card?.lostCards ?? 0) }}</strong>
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

          <article class="report-panel surface-subcard">
            <div class="report-panel__header">
              <div>
                <h2>成绩分布</h2>
                <p>按等级统计成绩数量</p>
              </div>
              <strong>{{ score?.avgScore ?? 0 }} 分</strong>
            </div>
            <div class="score-grid">
              <div v-for="item in scoreRows" :key="item.grade" class="score-card">
                <span>{{ item.grade }}</span>
                <strong>{{ formatCompactNumber(item.count) }}</strong>
              </div>
            </div>
          </article>
        </div>

        <div class="report-grid report-grid--wide">
          <article class="report-panel surface-subcard">
            <div class="report-panel__header">
              <div>
                <h2>班级人数明细</h2>
                <p>班级总数 {{ formatCompactNumber(classStats?.totalClasses ?? 0) }}</p>
              </div>
            </div>
            <div class="progress-list">
              <div v-for="item in classRows" :key="item.id" class="progress-list__row">
                <div>
                  <strong>{{ item.name }}</strong>
                  <span>{{ formatCompactNumber(item.studentCount) }} 人</span>
                </div>
                <div class="progress-list__bar">
                  <div
                    :style="{
                      width: `${classRows.length ? (item.studentCount / Math.max(...classRows.map((entry) => entry.studentCount), 1)) * 100 : 0}%`,
                    }"
                  ></div>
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

          <article class="report-panel surface-subcard">
            <div class="report-panel__header">
              <div>
                <h2>课程选课明细</h2>
                <p>
                  必修 {{ formatCompactNumber(course?.requiredCourses ?? 0) }} / 选修
                  {{ formatCompactNumber(course?.electiveCourses ?? 0) }}
                </p>
              </div>
            </div>
            <div class="progress-list">
              <div v-for="item in courseRows" :key="item.id" class="progress-list__row">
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
                <span class="subtle">占用率 {{ formatPercent(Number(item.enrollmentRate)) }}</span>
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
const { user, classStats, course, score, card, overviewCards, isLoading, error } =
  storeToRefs(statisticsStore)

const classPage = ref(1)
const coursePage = ref(1)

const scoreRows = computed(() => score.value?.scoreDistribution ?? [])
const classRows = computed(() => classStats.value?.classStudentStats ?? [])
const courseRows = computed(() => course.value?.courseEnrollment ?? [])

async function loadData(force = false) {
  try {
    await statisticsStore.fetchOverview({
      force,
      classPage: classPage.value,
      coursePage: coursePage.value,
    })
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '报表加载失败。', 'error')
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
.report-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.report-grid--wide {
  grid-template-columns: 1fr 1.2fr;
}

.surface-subcard {
  border: 1px solid var(--color-surface-container-highest);
  border-radius: var(--radius-lg);
  padding: 24px;
  background: rgba(255, 255, 255, 0.82);
}

.report-panel {
  display: grid;
  gap: 20px;
}

.report-panel__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;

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

.summary-list {
  list-style: none;
  margin: 0;
  padding: 0;

  li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
}

.score-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.score-card {
  padding: 16px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, rgba(47, 103, 231, 0.12), rgba(8, 33, 69, 0.04));
  display: grid;
  gap: 6px;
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

.pagination-wrapper {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--color-surface-container-highest);
}

@media (max-width: 1100px) {
  .report-grid,
  .report-grid--wide,
  .score-grid {
    grid-template-columns: 1fr;
  }
}
</style>
