<template>
  <div class="kline-chart">
    <div class="chart-header">
      <div class="chart-info">
        <span class="chart-symbol">BTC/USDT</span>
        <span v-if="lastPrice" class="chart-price" :class="{ up: priceChange >= 0, down: priceChange < 0 }">{{ lastPrice }}</span>
      </div>
      <div class="chart-intervals">
        <button v-for="interval in intervals" :key="interval" :class="{ active: currentInterval === interval }" @click="changeInterval(interval)">{{ interval }}</button>
      </div>
      <div class="chart-indicators">
        <button v-for="(indicator, key) in indicators" :key="key" :class="{ active: indicator.visible }" :style="{ borderColor: indicator.color }" @click="toggleIndicator(key)">
          {{ indicator.name }}
        </button>
      </div>
    </div>
    <div class="chart-container">
      <div v-if="loading" class="chart-loading">加载中...</div>
      <div v-else ref="chartContainer" class="chart-wrapper" :style="{ display: hasData ? 'block' : 'none' }">
        <div v-if="currentCandle" class="candle-info">
          <div><span></span><span>{{ currentCandle.time }}</span></div>
          <div><span>开盘：</span><span>{{ currentCandle.open }}</span></div>
          <div><span>收盘：</span><span>{{ currentCandle.close }}</span></div>
          <div><span>最高：</span><span>{{ currentCandle.high }}</span></div>
          <div><span>最低：</span><span>{{ currentCandle.low }}</span></div>
          <div><span>成交：</span><span>{{ currentCandle.volume }}</span></div>
        </div>
      </div>
      <div v-if="!loading && !hasData" class="chart-loading">暂无数据</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, onBeforeUnmount, nextTick } from 'vue'
import type { KLine } from '@/types'
import { useWeexApi } from '@/composables/useWeexApi'
import { tradeApi } from '@/api/trade'
import { createChart, CandlestickSeries, LineSeries, HistogramSeries, createSeriesMarkers, IChartApi, ISeriesApi, CandlestickData, Time, LineData, HistogramData, DeepPartial, LineStyleOptions, SeriesOptionsCommon, SeriesMarker, ISeriesMarkersPluginApi } from 'lightweight-charts'

const { getKlines } = useWeexApi()
const chartContainer = ref<HTMLElement | null>(null)
const hasData = ref(false)
const lastPrice = ref('')
const priceChange = ref(0)
const currentCandle = ref<{ time: string; open: string; close: string; high: string; low: string; volume: string } | null>(null)

const intervals = ['1m', '5m', '15m', '1h', '4h', '1d']
const currentInterval = ref('1h')
const loading = ref(false)

interface Indicator {
  name: string
  color: string
  visible: boolean
  series: ISeriesApi<'Line'> | null
}

const indicators = ref<Record<string, Indicator>>({
  ma5: { name: 'MA5', color: '#f0b90b', visible: true, series: null },
  ma10: { name: 'MA10', color: '#7e57c2', visible: true, series: null },
  ma20: { name: 'MA20', color: '#26a69a', visible: true, series: null }
})

const toggleIndicator = (key: string) => {
  const indicator = indicators.value[key]
  if (indicator && indicator.series) {
    indicator.visible = !indicator.visible
    indicator.series.applyOptions({ visible: indicator.visible })
  }
}

let chart: IChartApi | null = null
let candlestickSeries: ISeriesApi<'Candlestick'> | null = null
let volumeSeries: ISeriesApi<'Histogram'> | null = null
let seriesMarkers: ISeriesMarkersPluginApi<Time> | null = null
let chartData: CandlestickData[] | null = null
let volumeData: HistogramData<Time>[] | null = null
let refreshInterval: number | null = null

const initChart = () => {
  if (chartContainer.value && !chart) {
    chart = createChart(chartContainer.value, {
      width: chartContainer.value.clientWidth,
      height: 560,
      layout: {
        background: { color: '#141824' },
        textColor: '#848e9c'
      },
      grid: {
        vertLines: { color: '#2a3040' },
        horzLines: { color: '#2a3040' }
      },
      crosshair: {
        mode: 1,
        // vertLine: { visible: false },
        // horzLine: { visible: false }
      },
      timeScale: {
        visible: true
      },
      rightPriceScale: {
        visible: true
      }
    })

    candlestickSeries = chart.addSeries(CandlestickSeries, {
      priceScaleId: 'right'
    })
    seriesMarkers = createSeriesMarkers(candlestickSeries)
    volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: ''
    })
    volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } })

    // 隐藏价格轴标签（最新价格显示在标题）
    // chart.priceScale('right').applyOptions({
    //   visible: false
    // })

    const commonMaStyle: DeepPartial<LineStyleOptions & SeriesOptionsCommon> = {lineWidth: 1, priceLineVisible:false, lastValueVisible:false, crosshairMarkerVisible:false, pointMarkersVisible:false}
    indicators.value.ma5.series = chart.addSeries(LineSeries, { color: '#f0b90b', ...commonMaStyle})
    indicators.value.ma10.series = chart.addSeries(LineSeries, { color: '#7e57c2', ...commonMaStyle })
    indicators.value.ma20.series = chart.addSeries(LineSeries, { color: '#26a69a', ...commonMaStyle })

    // 监听十字光标移动，显示当前蜡烛信息
    chart.subscribeCrosshairMove((param) => {
      if (param.time && param.seriesData && candlestickSeries && volumeSeries) {
        const candleData = param.seriesData.get(candlestickSeries)
        const volData = param.seriesData.get(volumeSeries)
        if (candleData && 'open' in candleData) {
          currentCandle.value = {
            time: new Date(((param.time as number) * 1000)).toLocaleString('zh-CN'),
            open: candleData.open.toFixed(2),
            close: candleData.close.toFixed(2),
            high: candleData.high.toFixed(2),
            low: candleData.low.toFixed(2),
            volume: volData ? (volData as any).value?.toFixed(2) || '-' : '-'
          }
        }
      } else {
        currentCandle.value = null
      }
    })

    candlestickSeries.setData(chartData ?? [])
    volumeSeries.setData(volumeData ?? [])
    initMaSeries()
    fetchOrderHistory()

    // 默认显示最近100根K线
    if (chartData && chartData.length > 100) {
      const lastTime = chartData[chartData.length - 1].time
      const firstTime = chartData[chartData.length - 100].time
      chart.timeScale().setVisibleRange({
        from: firstTime as import('lightweight-charts').Time,
        to: lastTime as import('lightweight-charts').Time
      })
    }
  }
}

const initMaSeries = () => {
  if (!chartData || chartData.length === 0) return
  if (indicators.value.ma5.series) indicators.value.ma5.series.setData(calculateMA(5))
  if (indicators.value.ma10.series) indicators.value.ma10.series.setData(calculateMA(10))
  if (indicators.value.ma20.series) indicators.value.ma20.series.setData(calculateMA(20))
}

const fetchOrderHistory = async () => {
  if (!candlestickSeries || !seriesMarkers) return
  try {
    const orders = await tradeApi.getOrderHistory('BTCUSDT')
    const markers: SeriesMarker<Time>[] = orders
      .filter(order => order.side === 'BUY' || order.side === 'SELL')
      .map(order => ({
        time: (order.createTime / 1000) as Time,
        position: order.side === 'BUY' ? 'belowBar' : 'aboveBar',
        color: order.side === 'BUY' ? '#f0b90b' : '#f0b90b',//'#00c853' : '#f44336',
        shape: order.side === 'BUY' ? 'arrowUp' : 'arrowDown',
        text: order.side === 'BUY' ? 'b' : 's',
        size: 2
      })) as SeriesMarker<Time>[]
    seriesMarkers.setMarkers(markers)
  } catch (error) {
    console.error('Failed to fetch order history:', error)
  }
}

const calculateMA = (period: number): LineData[] => {
  if (!chartData || chartData.length < period) return []
  const result: LineData[] = []
  for (let i = period - 1; i < chartData.length; i++) {
    let sum = 0
    for (let j = 0; j < period; j++) {
      sum += chartData[i - j].close
    }
    result.push({
      time: chartData[i].time,
      value: parseFloat((sum / period).toFixed(2))
    })
  }
  return result
}


const fetchKlines = async () => {
  loading.value = true
  const data = await getKlines('BTCUSDT', currentInterval.value)

  if (data.length > 0) {
    const usefulData = data.map((k: KLine): [number, number, number, number, number, number] => [
      k[0] as number,
      parseFloat(k[1]),
      parseFloat(k[2]),
      parseFloat(k[3]),
      parseFloat(k[4]),
      parseFloat(k[5])
    ])

    // 数据需要升序排列，Weex API返回的是降序（最新在前）
    const sortedData = [...usefulData].sort((a, b) => a[0] - b[0])
    chartData = sortedData.map(k => ({
      time: (k[0] / 1000) as Time,
      open: k[1],
      high: k[2],
      low: k[3],
      close: k[4],
      volume: k[5]
    }))
    volumeData = sortedData.map(k => ({
      time: (k[0] / 1000) as Time,
      value: k[5],
      color: k[4] >= k[1] ? 'rgba(0, 200, 83, 0.5)' : 'rgba(244, 67, 54, 0.5)'
    }))

    // 设置最新价格和涨跌
    if (sortedData.length > 0) {
      const latest = sortedData[sortedData.length - 1]
      lastPrice.value = latest[4].toFixed(2)
      priceChange.value = latest[4] - latest[1]
    }

    if (chart) {
      initMaSeries()
    }

    hasData.value = true
  }
  loading.value = false
}

const updateChartWidth = () => {
  if (chart && chartContainer.value) {
    chart.applyOptions({ width: chartContainer.value.clientWidth })
  }
}

const loadChart = async ()=>{
  await fetchKlines()
  await nextTick()
  initChart()
}

const clearChart = () => {
  if (chart) {
    chart.remove()
    chart = null
    candlestickSeries = null
    seriesMarkers = null
    volumeSeries = null
    indicators.value.ma5.series = null
    indicators.value.ma10.series = null
    indicators.value.ma20.series = null
  }
}

const changeInterval = async (interval: string) => {
  currentInterval.value = interval
  clearChart()
  loadChart()
}

onMounted(async () => {
  loadChart()
  window.addEventListener('resize', updateChartWidth)
  refreshInterval = window.setInterval(()=>{
    clearChart()
    loadChart()
  }, 60000)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateChartWidth)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
  clearChart()
})
</script>

<style scoped>
.kline-chart {
  background: #1a1f2e;
  border-radius: 12px;
  border: 1px solid #2a3040;
  margin-bottom: 20px;
  overflow: hidden;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #2a3040;
  flex-wrap: wrap;
  gap: 12px;
}

.chart-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chart-symbol {
  font-size: 16px;
  color: #fff;
}

.chart-price {
  font-size: 18px;
  font-weight: bold;
  color: #f0b90b;
}

.chart-price.up {
  color: #00c853;
}

.chart-price.down {
  color: #f44336;
}

.chart-intervals {
  display: flex;
  gap: 8px;
}

.chart-intervals button {
  background: transparent;
  border: 1px solid #2a3040;
  color: #848e9c;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.chart-intervals button:hover,
.chart-intervals button.active {
  background: #f0b90b;
  color: #000;
  border-color: #f0b90b;
}

.chart-indicators {
  display: flex;
  gap: 8px;
}

.chart-indicators button {
  background: transparent;
  border: 1px solid;
  color: #848e9c;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s;
}

.chart-indicators button.active {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.chart-container {
  min-height: 560px;
}

.chart-wrapper {
  width: 100%;
  height: 560px;
  background: #141824;
  position: relative;
}

.candle-info {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(26, 31, 46, 0.95);
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12px;
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 10;
  pointer-events: none;
}

.candle-info div {
  color: #848e9c;
  white-space: nowrap;
}

.candle-info div span {
  color: #fff;
  margin-left: 4px;
}

.chart-loading {
  height: 560px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #848e9c;
}
</style>