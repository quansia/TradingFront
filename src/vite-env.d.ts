/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module 'trading-vue-js' {
  const TradingVueJs: any
  export default TradingVueJs
}