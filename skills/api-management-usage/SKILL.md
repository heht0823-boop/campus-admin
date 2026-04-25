---
name: api-management-usage
description: Vue3 + TypeScript + Composition API admin-system API development standards. Use when Codex creates, reviews, or refactors frontend API modules, Pinia stores, TypeScript interface types, Vue pages, routing, pagination, loading/error states, request wrappers, or data mapping conventions in a backend/admin management system.
---

# 接口管理使用技能包

## Goal
Apply consistent frontend interface-development constraints for Vue3 + TypeScript + Composition API admin systems. Treat this skill as the default standard when adding or changing API modules, stores, types, pages, or routes.

## Core Structure
Keep API-related code organized by responsibility:

- `apis/`: Split request functions by business module.
- `stores/`: Mirror API modules one-to-one and manage state with Pinia.
- `types/`: Store shared request/response TypeScript types.
- `utils/`: Store reusable helpers such as debounce, formatting, and enum utilities.

When creating a feature, prefer this sequence:

1. Define TypeScript request and response types in `types/`.
2. Add request-only functions in the matching `apis/` module.
3. Add or update the matching Pinia store in `stores/`.
4. Wire the page with Vue3 `<script setup>` and Composition API.
5. Register the page route with lazy loading.
6. Test loading, error, pagination, retry, create, update, delete, empty, and cache scenarios.

## API Module Rules
Implement API modules as thin request wrappers only.

- Import the existing `request` utility; do not create a parallel HTTP client unless the repo already requires it.
- Use camelCase file names.
- Name functions with verb + noun, such as `getList`, `getDetail`, `save`, `update`, and `deleteItem` or an existing project-safe delete name.
- Add concise JSDoc that includes params, required fields, TypeScript types, and return value.
- Do not handle business errors in API functions; rely on interceptors for request/response exceptions.
- Use TypeScript types for the full request/response path.
- Assume response interceptors already unwrap `data`; consume returned payloads directly.

Preferred shape:

```ts
import request from '@/utils/request'
import type { UserListParams, UserListResult, UserPayload } from '@/types/user'

/**
 * 获取用户列表。
 * @param params 查询参数，page/size 必填
 * @returns 分页后的用户列表结果
 */
export function getList(params: UserListParams) {
  return request<UserListResult>({
    url: '/users',
    method: 'get',
    params,
  })
}

/**
 * 保存用户。
 * @param data 用户表单数据，name 必填
 * @returns 保存后的用户详情
 */
export function save(data: UserPayload) {
  return request<UserDetail>({
    url: '/users',
    method: 'post',
    data,
  })
}
```

Adapt import aliases, request signature, and REST paths to the current repository instead of forcing this exact snippet.

## Pinia Store Rules
Use the store as the module boundary for state, loading/error control, pagination, caching, field mapping, and formatting.

Standard state fields:

- `list`
- `detail`
- `isLoading`
- `error`
- `total`
- `page`
- `size`

Method rules:

- Prefix data-fetching methods with `fetch`, such as `fetchList` and `fetchDetail`.
- Use this execution flow: set loading true, clear or update error, request data, assign state, catch error, record error, rethrow error, finally close loading.
- Always rethrow caught errors so page-level handlers can display operation feedback.
- Refresh the list automatically after successful create, update, or delete operations.
- Do field mapping, enum conversion, and data formatting in the store, not in pages.
- Cache data when safe to avoid repeated requests; expose a `force` option when fresh data is required.
- Apply pagination consistently: page 1 replaces `list`; later pages append to `list`.

Preferred shape:

```ts
export const useUserStore = defineStore('user', () => {
  const list = ref<UserListItem[]>([])
  const detail = ref<UserDetail | null>(null)
  const isLoading = ref(false)
  const error = ref<unknown>(null)
  const total = ref(0)
  const page = ref(1)
  const size = ref(20)

  const normalizeItem = (item: UserDTO): UserListItem => ({
    ...item,
    statusText: statusMap[item.status] ?? '未知',
  })

  async function fetchList(params: Partial<UserListParams> = {}, options: { force?: boolean } = {}) {
    if (!options.force && list.value.length > 0 && params.page === page.value) return list.value

    isLoading.value = true
    error.value = null

    try {
      const currentPage = params.page ?? page.value
      const result = await getList({ page: currentPage, size: size.value, ...params })
      const nextList = result.list.map(normalizeItem)

      list.value = currentPage === 1 ? nextList : [...list.value, ...nextList]
      total.value = result.total
      page.value = currentPage
      return list.value
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function saveItem(payload: UserPayload) {
    try {
      const result = await save(payload)
      await fetchList({ page: 1 }, { force: true })
      return result
    } catch (err) {
      error.value = err
      throw err
    }
  }

  return { list, detail, isLoading, error, total, page, size, fetchList, saveItem }
})
```

## Vue Page Rules
Use Vue3 Composition API with `<script setup>` and keep pages focused on rendering and user interaction.

- Import the corresponding store and consume its reactive state directly, using the project’s existing pattern (`storeToRefs`, direct store access, or computed wrappers).
- Call the initial `fetch` method in `onMounted`.
- Render in this priority: loading, error placeholder, then list/content.
- Trigger store methods from events and wrap mutations in `try/catch`.
- Use the project’s component-library message API, normally `ElMessage`, for operation feedback.
- Show page-level errors with an empty/error placeholder and a retry button.
- Do not perform field mapping, enum conversion, or response reshaping in the page.

Preferred interaction pattern:

```ts
const store = useUserStore()
const { list, isLoading, error, total } = storeToRefs(store)

onMounted(() => {
  store.fetchList({ page: 1 }).catch(() => {})
})

async function handleSave(payload: UserPayload) {
  try {
    await store.saveItem(payload)
    ElMessage.success('保存成功')
  } catch {
    ElMessage.error('保存失败')
  }
}

function handleRetry() {
  store.fetchList({ page: 1 }, { force: true }).catch(() => {})
}
```

## Data, Error, And Performance Rules
Keep data and error behavior predictable across modules.

- Treat interceptor-unwrapped responses as the direct return value.
- Keep business notifications in page-level message prompts.
- Keep request/response exception capture in interceptors.
- Record store `error` and rethrow it.
- Use debounce for search queries.
- Use pagination or virtual scrolling for large lists.
- Extract reusable module logic instead of duplicating page code.
- Use loading states deliberately to improve interaction clarity.

## Route Rules
When adding a page route:

- Register all pages in the router.
- Use lazy loading for page components.
- Keep route `path` consistent with the file path where practical.
- Configure `meta` consistently, including fields such as `title`, `keepAlive`, and `requiresAuth` when the project uses them.
- Follow the existing navigation and theme style conventions.

## Review Checklist
Before finishing changes, verify:

- API functions are request-only wrappers with typed params and returns.
- Store and API modules match by business domain.
- Store includes standard state fields or justified equivalents matching existing project style.
- Store methods rethrow errors after recording `error`.
- Create/update/delete refresh the list after success.
- Page handles loading, error placeholder, retry, and success/failure messages.
- Pagination replaces page 1 and appends later pages.
- Field mapping and enum conversion live in the store.
- Routes are lazy-loaded and include consistent `meta`.
