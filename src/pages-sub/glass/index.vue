<script setup lang="ts">
import { computed, ref } from 'vue'
import { computeGlass, tiers } from './calculation'

const width = ref('1200')
const height = ref('2400')
const showRules = ref(false)
const presets = [800, 1200, 1500, 2000, 2400, 2800]
const result = computed(() => computeGlass(Number(width.value), Number(height.value)))
const details = computed(() => {
  const value = result.value
  if (!value) return []
  return [
    ['玻璃面积', value.area.toFixed(3) + ' ㎡'],
    ['玻璃自重', value.weight.toFixed(1) + ' kg'],
    ['形状 / 短长边比', value.shape + ' / ' + value.ratio.toFixed(2)],
    ['最大边长', value.max + ' mm'],
    ['判定方式', value.rule],
    ['本档区间', value.range],
    ['加工尺寸', value.limitOK ? '在尺寸上限内' : '超出加工尺寸'],
    ['钢化尺寸', value.temperOK ? '宽高未同时超限' : '宽高同时超过 3300 mm'],
  ]
})

function applyPreset(size: number) {
  width.value = String(size)
  height.value = '2200'
}

function copyConclusion() {
  if (!result.value) return
  uni.setClipboardData({
    data: result.value.conclusion,
    fail: () => uni.showToast({ title: '复制失败，请长按选择结论', icon: 'none' }),
  })
}
</script>

<template>
  <view class="glass-page">
    <view class="card">
      <text class="heading">玻璃尺寸</text>
      <view class="grid">
        <label for="glass-width" class="field">
          <text>宽度（mm）</text>
          <input id="glass-width" v-model="width" type="digit" placeholder="输入宽度" />
        </label>
        <label for="glass-height" class="field">
          <text>高度（mm）</text>
          <input id="glass-height" v-model="height" type="digit" placeholder="输入高度" />
        </label>
      </view>
      <view class="presets">
        <button v-for="size in presets" :key="size" class="preset" @click="applyPreset(size)">{{ size }}×2200</button>
      </view>
      <text v-if="!result" class="warning">请输入大于 0 的宽度和高度。</text>
    </view>

    <template v-if="result">
      <view class="card recommendation">
        <text class="accent">推荐玻璃配置</text>
        <text class="configuration">{{ result.cfg.name }}</text>
        <text>{{ result.cfg.type }} · {{ result.range }}</text>
      </view>
      <view class="card">
        <text class="heading">计算明细</text>
        <view class="grid">
          <view v-for="[label, value] in details" :key="label" class="metric">
            <text class="caption">{{ label }}</text>
            <text>{{ value }}</text>
          </view>
        </view>
        <text class="note">玻璃片 {{ result.cfg.gparts }} mm，合计 {{ result.cfg.gt }} mm。自重按每平方米每毫米 2.5 kg 估算，PVB 膜和中空层未计。</text>
        <text v-if="!result.limitOK" class="warning">超出 3300×7000 mm 加工极限，请核对工艺。</text>
        <text v-if="!result.temperOK" class="warning">宽高均超过 3300 mm，请复核钢化条件。</text>
        <text v-if="result.cfg.last" class="warning">已进入兜底档，请转技术专项评审。</text>
        <text v-else class="note">本档余量 {{ result.remaining }} {{ result.squareRule ? 'mm' : '㎡' }}</text>
      </view>
      <view class="card">
        <text class="heading">结论</text>
        <text selectable>{{ result.conclusion }}</text>
        <button class="copy" @click="copyConclusion">复制结论</button>
      </view>
    </template>

    <view class="card">
      <button class="rules-toggle" @click="showRules = !showRules">{{ showRules ? '收起取档规则与分档表' : '查看取档规则与分档表' }}</button>
      <template v-if="showRules">
        <text class="note">短边 ÷ 长边 ≥ 0.9 视为正方形。先按面积取档，高度超过 2300 mm 时用高位板上限。正方形面积达到本档上限的 90% 时，再按极限边长核对是否升档。面积达到上限时仍属本档。</text>
        <view v-for="(tier, index) in tiers" :key="tier.name" class="tier" :class="{ current: result?.index === index }">
          <text class="tier-title">第 {{ index + 1 }} 档 · {{ tier.name }}{{ result?.index === index ? '（当前）' : '' }}</text>
          <text class="caption">玻璃总厚 {{ tier.gt }} mm</text>
          <text v-if="!tier.last" class="caption">方形边长 ≤ {{ tier.side }} mm · 面积上限 {{ tier.al }} / {{ tier.ah }} ㎡（常规 / 高位）</text>
          <text v-else class="caption">兜底档，需技术专项评审</text>
        </view>
      </template>
    </view>
    <text class="footer">数据源：YKKAP 系统门窗《玻璃增配规范表》 · @WindoorsY。结果仅供初步选型，量产前请由技术或工艺人员复核。</text>
  </view>
</template>

<style scoped>
.glass-page { min-height: 100vh; box-sizing: border-box; padding: 24rpx 28rpx calc(32rpx + env(safe-area-inset-bottom)); background: #f4f6f4; color: #173d34; font-size: 28rpx; line-height: 1.5; }
.card { margin-bottom: 20rpx; padding: 24rpx; border-radius: 24rpx; background: #fff; }
.heading, .configuration, .tier-title { display: block; font-weight: 650; }
.heading { margin-bottom: 16rpx; font-size: 32rpx; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14rpx; }
.field input { box-sizing: border-box; width: 100%; height: 88rpx; margin-top: 8rpx; padding: 0 16rpx; border: 1px solid #b5c8bf; border-radius: 14rpx; background: #f4f6f4; font-size: 34rpx; }
.presets { display: flex; flex-wrap: wrap; gap: 12rpx; margin-top: 16rpx; }
button { box-sizing: border-box; min-height: max(88rpx, 44px); margin: 0; padding: 12rpx 20rpx; font-size: 26rpx; line-height: 1.5; }
button::after { border: 0; }
.preset { display: flex; align-items: center; border-radius: 999rpx; background: #e7f1ed; color: #173d34; }
.recommendation, .copy { background: #173d34; color: #fff; }
.accent { color: #f0d096; }
.configuration { margin: 8rpx 0; font-size: 44rpx; overflow-wrap: anywhere; }
.metric, .tier { padding: 14rpx; border-radius: 14rpx; background: #f4f6f4; }
.caption, .note, .warning, .footer { display: block; font-size: 26rpx; }
.caption, .note, .footer { color: #52635b; }
.note, .warning, .copy, .tier { margin-top: 14rpx; }
.warning { color: #9b321d; }
.copy { display: flex; align-items: center; justify-content: center; width: 100%; border-radius: 16rpx; }
.rules-toggle { display: flex; align-items: center; width: 100%; padding-inline: 0; background: transparent; color: #173d34; font-weight: 650; }
.current { background: #f7eddb; }
</style>
