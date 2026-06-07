<template>
  <div class="dashboard-view">
    <AppHeader />
    <div class="container">
      <MarketAnalysis />
      <AiToggle />
      <KLineChart />
      <div class="bottom-section">
        <OpinionTable />
        <div class="bottom-row">
          <OpinionForm />
          <TradePanel />
        </div>
      </div>
    </div>
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'
import AiToggle from '@/components/business/AiToggle.vue'
import KLineChart from '@/components/business/KLineChart.vue'
import MarketAnalysis from '@/components/business/MarketAnalysis.vue'
import OpinionForm from '@/components/business/OpinionForm.vue'
import OpinionTable from '@/components/business/OpinionTable.vue'
import TradePanel from '@/components/business/TradePanel.vue'
import { useTradeStore } from '@/stores/trade'
import { useOpinionStore } from '@/stores/opinion'

const tradeStore = useTradeStore()
const opinionStore = useOpinionStore()

onMounted(() => {
  tradeStore.init()
  opinionStore.loadOpinions()
})
</script>

<style scoped>
.dashboard-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0a0e17;
  color: #e0e0e0;
}

.container {
  flex: 1;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
}

.bottom-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.bottom-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

@media (max-width: 900px) {
  .bottom-row {
    grid-template-columns: 1fr;
  }
}
</style>