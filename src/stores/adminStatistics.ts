import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  getCardStatistics,
  getClassStatistics,
  getCourseStatistics,
  getScoreStatistics,
  getUserStatistics,
} from '@/apis/adminStatistics'
import usersIcon from '@/assets/icons/用户名.png'
import classesIcon from '@/assets/icons/班级管理.png'
import coursesIcon from '@/assets/icons/课程管理.png'
import gradeIcon from '@/assets/icons/成绩.png'
import {
  normalizeCardStatistics,
  normalizeClassStatistics,
  normalizeCourseStatistics,
  normalizeScoreStatistics,
  normalizeUserStatistics,
} from '@/utils/adminMappers'

export const useAdminStatisticsStore = defineStore('admin-statistics', () => {
  const user = ref<Awaited<ReturnType<typeof getUserStatistics>> | null>(null)
  const classStats = ref<Awaited<ReturnType<typeof getClassStatistics>> | null>(null)
  const course = ref<Awaited<ReturnType<typeof getCourseStatistics>> | null>(null)
  const score = ref<Awaited<ReturnType<typeof getScoreStatistics>> | null>(null)
  const card = ref<Awaited<ReturnType<typeof getCardStatistics>> | null>(null)
  const isLoading = ref(false)
  const error = ref<unknown>(null)

  const overviewCards = computed(() => [
    {
      label: '总用户数',
      value: user.value?.totalUsers ?? 0,
      hint: `已实名 ${user.value?.authenticatedCount ?? 0}`,
      tone: 'blue' as const,
      icon: usersIcon,
    },
    {
      label: '班级总数',
      value: classStats.value?.totalClasses ?? 0,
      hint: '覆盖教学组织',
      tone: 'green' as const,
      icon: classesIcon,
    },
    {
      label: '课程总数',
      value: course.value?.totalCourses ?? 0,
      hint: `必修 ${course.value?.requiredCourses ?? 0} / 选修 ${course.value?.electiveCourses ?? 0}`,
      tone: 'orange' as const,
      icon: coursesIcon,
    },
    {
      label: '平均成绩',
      value: score.value?.avgScore ?? 0,
      hint: `总成绩记录 ${score.value?.totalScores ?? 0}`,
      tone: 'purple' as const,
      icon: gradeIcon,
    },
  ])

  async function fetchOverview(options: { force?: boolean } = {}) {
    if (
      !options.force &&
      user.value &&
      classStats.value &&
      course.value &&
      score.value &&
      card.value
    ) {
      return {
        user: user.value,
        classStats: classStats.value,
        course: course.value,
        score: score.value,
        card: card.value,
      }
    }

    isLoading.value = true
    error.value = null
    try {
      const [userResult, classResult, courseResult, scoreResult, cardResult] = await Promise.all([
        getUserStatistics(),
        getClassStatistics(),
        getCourseStatistics(),
        getScoreStatistics(),
        getCardStatistics(),
      ])

      user.value = normalizeUserStatistics(userResult)
      classStats.value = normalizeClassStatistics(classResult)
      course.value = normalizeCourseStatistics(courseResult)
      score.value = normalizeScoreStatistics(scoreResult)
      card.value = normalizeCardStatistics(cardResult)
      return {
        user: user.value,
        classStats: classStats.value,
        course: course.value,
        score: score.value,
        card: card.value,
      }
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return { user, classStats, course, score, card, overviewCards, isLoading, error, fetchOverview }
})
