export const tiers = [
  { name: '5mm', side: 1400, al: 2.5, ah: 2, type: '单片钢化', gt: 10, gparts: '5+5' },
  { name: '6mm', side: 1650, al: 3.5, ah: 3, type: '单片钢化', gt: 12, gparts: '6+6' },
  { name: '8mm', side: 1850, al: 5, ah: 4, type: '单片钢化', gt: 16, gparts: '8+8' },
  { name: '10mm', side: 2200, al: 7, ah: 6, type: '单片钢化', gt: 20, gparts: '10+10' },
  { name: '12mm', side: 2400, al: 10, ah: 8, type: '单片钢化', gt: 24, gparts: '12+12' },
  {name: "8+2.28+8+中空+12", side: 2750, al: 12, ah: 10, type: "夹胶中空", gt: 28, gparts: "8+8+12"},
  {name: "10+2.28+10+中空+12", side: 3100, al: 13, ah: 11, type: "夹胶中空", gt: 32, gparts: "10+10+12"},
  {name: "10+2.28+10+中空+15", side: 3250, al: 15, ah: 14, type: "夹胶中空", gt: 35, gparts: "10+10+15"},
  {name: "12+2.28+12+中空+15", side: Infinity, al: Infinity, ah: Infinity, type: "夹胶中空·兜底档", last: true, gt: 39, gparts: "12+12+15"}
]

function round(value: number, digits: number) {
  const factor = 10 ** digits
  return Math.round(Number((value * factor).toPrecision(12))) / factor
}

export function computeGlass(w: number, h: number) {
  if (![w, h].every(value => Number.isFinite(value) && value > 0)) return null
  const max = Math.max(w, h)
  const min = Math.min(w, h)
  const area = round(w * h / 1e6, 3)
  if (!Number.isFinite(area)) return null
  const ratio = min / max
  const square = ratio >= 0.9
  const column = h > 2300 ? 'ah' : 'al'
  const base = tiers.findIndex(tier => tier[column] >= area)
  const squareRule = square && (tiers[base][column] === Infinity || area >= tiers[base][column] * 0.9)
  const index = squareRule ? tiers.findIndex((tier, i) => i >= base && tier.side >= max) : base
  const cfg = tiers[index]
  const limit = squareRule ? cfg.side : cfg[column]
  const lower = index === 0 ? 0 : tiers[index - 1][column]
  const range = squareRule
    ? (cfg.last ? '第 9 档兜底' : `边长 ≤ ${limit} mm`)
    : (cfg.last ? `> ${lower} ㎡` : `${lower} – ${limit} ㎡`)
  const weight = round(area * cfg.gt * 2.5, 2)
  const shape = square ? '正方形' : '长方形'
  const rule = squareRule ? '正方形极限边长' : (h > 2300 ? '高位板面积' : '常规板面积')
  const remaining = squareRule ? limit - max : round(limit - area, 3)
  const conclusion = `推荐 ${cfg.name}（${cfg.type}）｜${w}×${h} mm，面积 ${area.toFixed(3)} ㎡，自重约 ${weight.toFixed(1)} kg，${shape}，按${rule}取档 ${range}`
  return { cfg, index, area, weight, shape, ratio, max, range, rule, remaining, squareRule, conclusion,
    limitOK: max <= 7000 && min <= 3300, temperOK: min <= 3300 }
}
