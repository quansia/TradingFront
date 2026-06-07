<template>
  <div class="opinion-table">
    <div class="card-title">意见列表</div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <input v-model="opinionStore.filter.keyword" placeholder="搜索意见内容" class="filter-input" @keyup.enter="opinionStore.loadOpinions(1)" />
      <select v-model="opinionStore.filter.status" class="filter-select">
        <option :value="undefined">全部状态</option>
        <option value="running">运行中</option>
        <option value="pending">未运行</option>
      </select>
      <select v-model="opinionStore.filter.weight" class="filter-select">
        <option :value="undefined">全部权重</option>
        <option v-for="i in 5" :key="i" :value="i">{{ i }}星</option>
      </select>
      <input type="date" v-model="opinionStore.filter.startDate" class="filter-input" />
      <span class="filter-sep">至</span>
      <input type="date" v-model="opinionStore.filter.endDate" class="filter-input" />
      <button class="btn-filter btn-search" @click="opinionStore.loadOpinions(1)">查询</button>
      <button class="btn-filter btn-reset" @click="opinionStore.resetFilter">重置</button>
    </div>

    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>时间段</th>
            <th>意见内容</th>
            <th>权重</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="opinion in opinionStore.userOpinions" :key="opinion.id">
            <td>{{ formatTime(opinion.startTime) }}<br>~ {{ formatTime(opinion.endTime) }}</td>
            <td class="content-cell">{{ opinion.content }}</td>
            <td>
              <span class="weight-stars">
                <span v-for="i in 5" :key="i" :class="{ active: i <= opinion.weight, empty: i > opinion.weight }">★</span>
              </span>
            </td>
            <td><span class="status-badge" :class="opinion.status">{{ opinion.status === 'running' ? '运行中' : '未运行' }}</span></td>
            <td>
              <div class="action-btns">
                <button v-if="opinion.status === 'pending'" class="btn-action btn-start" @click="opinionStore.toggleStatus(opinion.id)">启动</button>
                <button v-else class="btn-action btn-stop" @click="opinionStore.toggleStatus(opinion.id)">停止</button>
                <button class="btn-action btn-edit" @click="openEditDialog(opinion)">修改</button>
                <button class="btn-action btn-delete" @click="handleDelete(opinion.id)">删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="opinionStore.userOpinions.length === 0">
            <td colspan="5" class="empty-message">暂无意见数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="pagination" v-if="opinionStore.totalCount > 0">
      <span class="pagination-info">共 {{ opinionStore.totalCount }} 条，第 {{ opinionStore.currentPage }}/{{ opinionStore.pageCount }} 页</span>
      <div class="pagination-controls">
        <button class="page-btn" :disabled="opinionStore.currentPage <= 1" @click="changePage(1)">«</button>
        <button class="page-btn" :disabled="opinionStore.currentPage <= 1" @click="changePage(opinionStore.currentPage - 1)">‹</button>
        <button
          v-for="p in visiblePages"
          :key="p"
          class="page-btn page-number"
          :class="{ active: p === opinionStore.currentPage }"
          @click="changePage(p)"
        >{{ p }}</button>
        <button class="page-btn" :disabled="opinionStore.currentPage >= opinionStore.pageCount" @click="changePage(opinionStore.currentPage + 1)">›</button>
        <button class="page-btn" :disabled="opinionStore.currentPage >= opinionStore.pageCount" @click="changePage(opinionStore.pageCount)">»</button>
      </div>
    </div>

    <!-- Edit Dialog -->
    <div v-if="showEditDialog" class="dialog-overlay" @click.self="closeEditDialog">
      <div class="dialog">
        <div class="dialog-header">
          <span>修改意见</span>
          <button class="dialog-close" @click="closeEditDialog">×</button>
        </div>
        <form @submit.prevent="handleEdit">
          <div class="form-row">
            <div class="form-group">
              <label>开始时间</label>
              <input type="datetime-local" v-model="editForm.startTime" required />
            </div>
            <div class="form-group">
              <label>结束时间</label>
              <input type="datetime-local" v-model="editForm.endTime" />
            </div>
          </div>
          <div class="form-group">
            <label>意见内容</label>
            <textarea v-model="editForm.content" maxlength="500" required></textarea>
          </div>
          <div class="form-group">
            <label>权重等级</label>
            <div class="star-rating">
              <svg v-for="i in 5" :key="i" class="star" :class="{ active: i <= editForm.weight }" viewBox="0 0 24 24" fill="currentColor" @click="editForm.weight = i">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
          </div>
          <div class="dialog-footer">
            <button type="button" class="btn-cancel" @click="closeEditDialog">取消</button>
            <button type="submit" class="btn-confirm">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useOpinionStore } from '@/stores/opinion'
import type { Opinion } from '@/types'
import dayjs from 'dayjs'

const opinionStore = useOpinionStore()

const showEditDialog = ref(false)
const editingId = ref('')
const editForm = reactive({
  startTime: '',
  endTime: '',
  content: '',
  weight: 3
})


const formatTime = (time?: string) => {
  if (!time) return '--'
  return dayjs(time).format('MM-DD HH:mm')
}

const changePage = (pageNum: number) => {
  if (pageNum < 1 || pageNum > opinionStore.pageCount) return
  opinionStore.loadOpinions(pageNum)
}

const visiblePages = computed(() => {
  const total = opinionStore.pageCount
  const current = opinionStore.currentPage
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: number[] = []
  if (current <= 3) {
    pages.push(1, 2, 3, 4, 5)
  } else if (current >= total - 2) {
    pages.push(total - 4, total - 3, total - 2, total - 1, total)
  } else {
    pages.push(current - 2, current - 1, current, current + 1, current + 2)
  }
  return pages
})

const openEditDialog = (opinion: Opinion) => {
  editingId.value = opinion.id
  editForm.startTime = opinion.startTime
  editForm.endTime = opinion.endTime || ''
  editForm.content = opinion.content
  editForm.weight = opinion.weight
  showEditDialog.value = true
}

const closeEditDialog = () => {
  showEditDialog.value = false
  editingId.value = ''
}

const handleEdit = () => {
  opinionStore.updateOpinion(editingId.value, {
    startTime: editForm.startTime,
    endTime: editForm.endTime || undefined,
    content: editForm.content,
    weight: editForm.weight as 1 | 2 | 3 | 4 | 5
  })
  closeEditDialog()
}

const handleDelete = (id: string) => {
  if (confirm('确定要删除这条意见吗？')) {
    opinionStore.deleteOpinion(id)
  }
}

onMounted(() => {
  opinionStore.loadOpinions()
})
</script>

<style scoped>
.opinion-table {
  background: #1a1f2e;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #2a3040;
}

.card-title {
  font-size: 16px;
  color: #fff;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #2a3040;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  text-align: left;
  padding: 12px;
  color: #848e9c;
  font-size: 12px;
  font-weight: 500;
  border-bottom: 1px solid #2a3040;
}

td {
  padding: 12px;
  font-size: 13px;
  color: #b7bdc6;
  border-bottom: 1px solid #2a3040;
}

.content-cell {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-message {
  text-align: center;
  color: #484f5e;
  padding: 20px;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
}

.status-badge.pending {
  background: #2a3040;
  color: #848e9c;
}

.status-badge.running {
  background: #1a3d2e;
  color: #00c087;
}

.weight-stars {
  color: #f0b90b;
  font-size: 12px;
}

.weight-stars .empty {
  color: #2a3040;
}

.action-btns {
  display: flex;
  gap: 6px;
}

.btn-action {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-start {
  background: #1a3d2e;
  color: #00c087;
}

.btn-stop {
  background: #2a3040;
  color: #848e9c;
}

.btn-edit {
  background: #2a3040;
  color: #b7bdc6;
}

.btn-delete {
  background: #3d1a1a;
  color: #e8433a;
}

.btn-action:hover {
  opacity: 0.8;
}

/* Dialog Styles */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: #1a1f2e;
  border-radius: 12px;
  padding: 28px;
  width: 600px;
  max-width: 90%;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  color: #fff;
  font-size: 16px;
}

.dialog-close {
  background: none;
  border: none;
  color: #848e9c;
  font-size: 24px;
  cursor: pointer;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.form-group {
  margin-bottom: 12px;
}

.form-group label {
  display: block;
  color: #848e9c;
  font-size: 12px;
  margin-bottom: 6px;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  background: #0d1117;
  border: 1px solid #2a3040;
  border-radius: 6px;
  color: #fff;
  font-size: 13px;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #f0b90b;
}

.form-group textarea {
  resize: vertical;
  min-height: 120px;
}

.star-rating {
  display: flex;
  gap: 4px;
}

.star {
  width: 24px;
  height: 24px;
  color: #2a3040;
  cursor: pointer;
  transition: color 0.2s;
}

.star.active {
  color: #f0b90b;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 28px;
}

.btn-cancel,
.btn-confirm {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: #2a3040;
  color: #b7bdc6;
  border: none;
}

.btn-confirm {
  background: #f0b90b;
  color: #000;
  border: none;
}

.btn-cancel:hover,
.btn-confirm:hover {
  opacity: 0.8;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #2a3040;
}

.pagination-info {
  font-size: 12px;
  color: #848e9c;
}

.pagination-controls {
  display: flex;
  gap: 4px;
}

.page-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  background: #2a3040;
  border: 1px solid #2a3040;
  border-radius: 4px;
  color: #b7bdc6;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #3a4050;
  color: #fff;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-btn.active {
  background: #f0b90b;
  color: #000;
  border-color: #f0b90b;
}

/* Filter Bar */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.filter-input {
  padding: 6px 10px;
  background: #0d1117;
  border: 1px solid #2a3040;
  border-radius: 6px;
  color: #fff;
  font-size: 12px;
}

.filter-input:focus {
  outline: none;
  border-color: #f0b90b;
}

.filter-select {
  padding: 6px 10px;
  background: #0d1117;
  border: 1px solid #2a3040;
  border-radius: 6px;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
}

.filter-select:focus {
  outline: none;
  border-color: #f0b90b;
}

.filter-sep {
  color: #848e9c;
  font-size: 12px;
}

.btn-filter {
  padding: 6px 14px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-search {
  background: #f0b90b;
  color: #000;
}

.btn-reset {
  background: #2a3040;
  color: #b7bdc6;
}

.btn-filter:hover {
  opacity: 0.8;
}
</style>