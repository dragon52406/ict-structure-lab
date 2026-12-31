export const checklistGroups = [
  {
    id: 'setup',
    title: '方向与模型',
    titleEn: 'Bias, Liquidity & Setup',
    color: '#2563a8',
    items: [
      { id: 'cl-01', text: '更高时间框架（HTF）偏向已经写下，并附有明确的失效条件。' },
      { id: 'cl-02', text: '当前处于我计划交易的时段或窗口（如伦敦开盘、纽约早盘或银弹窗口）。' },
      { id: 'cl-03', text: '价格刚刚扫荡了一个明显的流动性池（前高/前低、相对等高/等低、亚洲区间高低点），而不是随机小波动。' },
      { id: 'cl-04', text: '扫荡之后出现了朝我交易方向的位移（大实体、少重叠、快速离开）。' },
      { id: 'cl-05', text: '出现了结构确认：MSS 或 CISD 已经以实体收盘成立。' },
      { id: 'cl-06', text: '存在清晰的 FVG / OB 作为入场区，且该区域尚未被回踩过。' },
      { id: 'cl-07', text: '入场区位于处理区间的正确半边：做多在折价区，做空在溢价区。' },
    ],
  },
  {
    id: 'risk',
    title: '风控与纪律',
    titleEn: 'Risk & Discipline',
    color: '#0f6b4d',
    items: [
      { id: 'cl-08', text: '入场、止损、目标三个价格已经写下，目标指向一处具体的流动性区域。' },
      { id: 'cl-09', text: '盈亏比至少为 2R（已考虑点差与佣金等成本）。' },
      { id: 'cl-10', text: '单笔风险不超过账户权益的 1%，仓位已按公式计算并向下取整。' },
      { id: 'cl-11', text: '止损放在结构失效点之外（扫荡极值/OB 远端），并留有点差与波动缓冲。' },
      { id: 'cl-12', text: '已知悉今日重要数据与事件时间，并决定避开或已把波动计入风险。' },
      { id: 'cl-13', text: '今天尚未达到单日亏损上限，我现在没有报复性交易或急于回本的冲动。' },
      { id: 'cl-14', text: '即使这笔交易亏损，我也不会移动止损、加仓摊平或立刻反手。' },
    ],
  },
];

export const checklistTotal = checklistGroups.reduce((sum, g) => sum + g.items.length, 0);
