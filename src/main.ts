import { createApp } from 'vue'
import { createPinia } from 'pinia'
import VChart from 'vue-echarts'
import {use} from 'echarts/core'
import {CanvasRenderer} from 'echarts/renderers'
import { LineChart, BarChart, GaugeChart, CandlestickChart } from 'echarts/charts'
import {
  GridComponent, TooltipComponent, LegendComponent,
  MarkLineComponent, DataZoomComponent,
} from 'echarts/components'
// Register all the ECharts modules
use([
  CanvasRenderer,
  LineChart, BarChart, GaugeChart, CandlestickChart,
  GridComponent, TooltipComponent, LegendComponent,
  MarkLineComponent, DataZoomComponent,
])
import './style.css'
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())           // install Pinia
app.component('VChart', VChart)  // register globally so you can use <VChart /> anywhere
app.mount('#app')
