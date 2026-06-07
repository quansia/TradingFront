<template>
  <div class="opinion-form">
    <div class="card-title">提交交易意见</div>
    <form @submit.prevent="handleSubmit">
      <div class="form-row">
        <div class="form-group">
          <label>开始时间</label>
          <input type="datetime-local" v-model="form.startTime" required />
        </div>
        <div class="form-group">
          <label>结束时间</label>
          <input type="datetime-local" v-model="form.endTime" placeholder="选填" />
        </div>
      </div>
      <div class="form-group">
        <label>意见内容</label>
        <textarea v-model="form.content" placeholder="请输入您对后续走势的意见..." maxlength="500" required></textarea>
        <span class="char-count">{{ form.content.length }}/500</span>
      </div>
      <div class="form-group">
        <label>权重等级</label>
        <div class="star-rating">
          <svg v-for="i in 5" :key="i" class="star" :class="{ active: i <= form.weight }" viewBox="0 0 24 24" fill="currentColor" @click="form.weight = i">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>
      </div>
      <button type="submit" class="btn-submit">提交意见</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useOpinionStore } from '@/stores/opinion'

const opinionStore = useOpinionStore()

const form = reactive({
  startTime: '',
  endTime: '',
  content: '',
  weight: 3
})

const handleSubmit = () => {
  opinionStore.addOpinion({
    startTime: form.startTime,
    endTime: form.endTime || undefined,
    content: form.content,
    weight: form.weight as 1 | 2 | 3 | 4 | 5
  })
  form.startTime = ''
  form.endTime = ''
  form.content = ''
  form.weight = 3
}
</script>

<style scoped>
.opinion-form {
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

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.form-group {
  margin-bottom: 12px;
  position: relative;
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
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #f0b90b;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.char-count {
  position: absolute;
  right: 8px;
  bottom: 18px;
  font-size: 11px;
  color: #484f5e;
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

.btn-submit {
  width: 100%;
  padding: 12px;
  background: #f0b90b;
  color: #000;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 8px;
}

.btn-submit:hover {
  background: #ddb00a;
}
</style>