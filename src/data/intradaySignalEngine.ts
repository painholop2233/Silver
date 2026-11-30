import { PricePoint } from './silverData';
import { RealtimeQuoteResponse } from '../services/marketApi';
import { TInvestFutureInstrument } from './tinkoffFuturesData';

export type TradingSessionId =
  | 'NY_COMEX_OVERLAP'
  | 'LONDON_MORNING'
  | 'MOEX_EVENING'
  | 'ASIA_LOW_LIQ'
  | 'WEEKEND_THIN';

export interface TradingSessionRegime {
  id: TradingSessionId;
  label: string;
  modeLabel: string;
  liquidityLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  volatilityMultiplier: number;
  weights: {
    domObi: number;
    tradeCvd: number;
    technicals: number;
    vwap: number;
    fairValueBasis: number;
    macroPulse: number;
    moexOi: number;
  };
  description: string;
}

export interface OrderBookMicrostructure {
  obiTop3Pct: number;
  obiTop10Pct: number;
  ofiScore: number;
  ofiRaw: number;
  wallSurvivalPct: number;
  spoofRisk: boolean;
  ofiSamples: number;
  microprice: number;
  midPrice: number;
  micropriceSkewBps: number;
  spreadBps: number;
  spreadPct: number;
  bidWallPrice: number | null;
  bidWallQty: number;
  askWallPrice: number | null;
  askWallQty: number;
  score: number;
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
}

export interface TradeFlowCvdState {
  isLiveTape: boolean;
  tradesCount: number;
  buyVolume: number;
  sellVolume: number;
  cvd: number;
  cvdRatioPct: number;
  absorptionDetected: boolean;
  absorptionLabel: string;
  lastTrades: Array<{
    price: number;
    quantity: number;
    direction: 'BUY' | 'SELL';
    time: string;
  }>;
  score: number;
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
}

export interface IntradayTechnicalState {
  vwap: number;
  vwapUpper1Sigma: number;
  vwapLower1Sigma: number;
  vwapDeviationPct: number;
  vwapZScore: number;
  vwap5mSlopePct: number;
  rsi15m: number;
  rsi1h: number;
  ema9_1h: number;
  ema21_1h: number;
  emaTrend15m: 'UP' | 'DOWN' | 'FLAT';
  emaTrend1h: 'UP' | 'DOWN' | 'FLAT';
  rvol: number;
  atr1h: number;
  atr1hPct: number;
  atr5m: number;
  isSqueeze5m: boolean;
  squeezeLabel: string;
  techMomentumScore: number;
  vwapMeanRevScore: number;
  techSignal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
  vwapSignal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
}

export interface LiquidityPoolLevels {
  pdh: number;
  pdl: number;
  pdc: number;
  settlePrice: number | null;
  distToPdhPct: number;
  distToPdlPct: number;
  nearestMagnetLabel: string;
}

export interface FairValueBasisState {
  fairValueNative: number;
  marketPriceNative: number;
  basisAbs: number;
  basisPct: number;
  benchmarkLabel: string;
  score: number;
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
  interpretation: string;
}

export interface MacroImpulseState {
  dxyPrice: number;
  dxyChange1hPct: number;
  tnxYield: number;
  tnxChange1hPct: number;
  goldPrice: number;
  goldChange1hPct: number;
  comexSiChange1mPct: number;
  comexSiChange3mPct: number;
  eurUsdPrice: number;
  eurUsdChange3mPct: number;
  cnhUsdPrice: number;
  cnhUsdChange3mPct: number;
  leadLagBurstPct: number;
  leadLagAlert: string | null;
  alignedCount: number;
  score: number;
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
}

export interface MoexPositioningState {
  isLiveOi: boolean;
  hasLiveFutoi: boolean;
  openInterest: number;
  oiDeltaPct: number;
  retailNet: number;
  institutionalNet: number;
  retailLongPct: number;
  institutionalLongPct: number;
  regime: 'NEW_LONGS' | 'SHORT_COVERING' | 'NEW_SHORTS' | 'LONG_LIQUIDATION' | 'BALANCED';
  regimeLabel: string;
  score: number;
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
  source: string;
}

export interface EventBlackoutState {
  isLockedOut: boolean;
  statusLabel: string;
  reason: string;
  nextWindowLabel: string;
  minutesToNextWindow: number;
}

export interface ScalpingExecutionPlan {
  action: 'LONG' | 'SHORT' | 'WAIT';
  entryPrice: number;
  stopLossPrice: number;
  takeProfit1Price: number;
  takeProfit2Price: number;
  riskReward1: number;
  expectedMovePct: number;
  spreadPct: number;
  commissionRoundTripPct: number;
  totalFrictionPct: number;
  netEdgePct: number;
  edgeToCostRatio: number;
  passesCostGate: boolean;
  blockReason: string | null;
}

export interface IntradayBacktestStats {
  testedBars: number;
  hitRate1hPct: number;
  hitRate2hPct: number;
  avgMoveBps: number;
  calibratedConfidencePct: number;
}

export interface IntradaySignalFactorRow {
  id: 'domObi' | 'tradeCvd' | 'technicals' | 'vwap' | 'fairValueBasis' | 'macroPulse' | 'moexOi';
  label: string;
  weightPct: number;
  score: number;
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
  detail: string;
}

export interface IntradaySignalReport {
  compositeScore: number;
  rawComposite: number;
  verdict: 'STRONG_BUY' | 'BUY' | 'NO_TRADE_CHOP' | 'SELL' | 'STRONG_SELL';
  verdictLabel: string;
  isNoTradeZone: boolean;
  confluenceAligned: number;
  confluenceTotal: number;
  confluenceDirection: 'BULLISH' | 'BEARISH' | 'MIXED';
  session: TradingSessionRegime;
  dom: OrderBookMicrostructure;
  tradeFlow: TradeFlowCvdState;
  technicals: IntradayTechnicalState;
  levels: LiquidityPoolLevels;
  fairValue: FairValueBasisState;
  macro: MacroImpulseState;
  positioning: MoexPositioningState;
  blackout: EventBlackoutState;
  scalpingPlan: ScalpingExecutionPlan;
  backtest: IntradayBacktestStats;
  factors: IntradaySignalFactorRow[];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function computeEma(values: number[], period: number): number[] {
  if (!values.length) return [];
  const k = 2 / (period + 1);
  const out: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    out.push(values[i] * k + out[i - 1] * (1 - k));
  }
  return out;
}

function computeRsi(values: number[], period = 14): number {
  if (values.length < period + 2) return 50;
  let gains = 0;
  let losses = 0;
  const start = values.length - period - 1;
  for (let i = start + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return avgGain > 0 ? 78 : 50;
  const rs = avgGain / avgLoss;
  return Number((100 - 100 / (1 + rs)).toFixed(1));
}

function scoreToSignal(score: number): 'BULLISH' | 'NEUTRAL' | 'BEARISH' {
  if (score >= 16) return 'BULLISH';
  if (score <= -16) return 'BEARISH';
  return 'NEUTRAL';
}

export function detectTradingSession(now = new Date()): TradingSessionRegime {
  const day = now.getUTCDay();
  const hour = now.getUTCHours() + now.getUTCMinutes() / 60;

  if (day === 0 || day === 6) {
    return {
      id: 'WEEKEND_THIN',
      label: 'Выходные / Закрытые биржи',
      modeLabel: 'Режим возврата к VWAP + DOM/OI баланс',
      liquidityLevel: 'LOW',
      volatilityMultiplier: 0.78,
      weights: { domObi: 18, tradeCvd: 12, technicals: 18, vwap: 24, fairValueBasis: 12, macroPulse: 8, moexOi: 8 },
      description: 'Основные мировые площадки закрыты. Повышенный вес возврата к VWAP и позиционирования OI.',
    };
  }

  if (hour >= 13 && hour < 17.5) {
    return {
      id: 'NY_COMEX_OVERLAP',
      label: 'Нью-Йорк COMEX & Лондон (Пик)',
      modeLabel: 'Импульсно-скальпинговый режим (CVD + Macro)',
      liquidityLevel: 'HIGH',
      volatilityMultiplier: 1.18,
      weights: { domObi: 14, tradeCvd: 18, technicals: 18, vwap: 12, fairValueBasis: 12, macroPulse: 18, moexOi: 8 },
      description: 'Пересечение COMEX и MOEX: максимальная ликвидность, высокий поток ленты CVD и реакция на DXY/US10Y.',
    };
  }

  if (hour >= 7 && hour < 13) {
    return {
      id: 'LONDON_MORNING',
      label: 'Лондон Fix & Европа / Основная MOEX',
      modeLabel: 'Сбалансированный тренд + OFI/CVD',
      liquidityLevel: 'HIGH',
      volatilityMultiplier: 1.0,
      weights: { domObi: 16, tradeCvd: 16, technicals: 20, vwap: 16, fairValueBasis: 12, macroPulse: 12, moexOi: 8 },
      description: 'Активная дневная сессия MOEX и европейский поток заявок по споту XAG/USD.',
    };
  }

  if (hour >= 17.5 && hour < 21) {
    return {
      id: 'MOEX_EVENING',
      label: 'Вечерняя сессия MOEX FORTS',
      modeLabel: 'Арбитраж базиса + VWAP & OFI',
      liquidityLevel: 'MEDIUM',
      volatilityMultiplier: 0.92,
      weights: { domObi: 18, tradeCvd: 14, technicals: 16, vwap: 18, fairValueBasis: 16, macroPulse: 10, moexOi: 8 },
      description: 'После вечернего клиринга хорошо отрабатывают перекосы базиса к COMEX и возврат к VWAP.',
    };
  }

  return {
    id: 'ASIA_LOW_LIQ',
    label: 'Азия / Раннее утро',
    modeLabel: 'Канальный скальпинг (VWAP + DOM)',
    liquidityLevel: 'LOW',
    volatilityMultiplier: 0.85,
    weights: { domObi: 18, tradeCvd: 12, technicals: 18, vwap: 22, fairValueBasis: 12, macroPulse: 10, moexOi: 8 },
    description: 'Умеренные объемы Шанхая/Токио: ложные пробои отсеиваются через VWAP, CNH и OFI стакана.',
  };
}

export function evaluateEventBlackout(now = new Date()): EventBlackoutState {
  const day = now.getUTCDay();
  const utcMins = now.getUTCHours() * 60 + now.getUTCMinutes();

  if (day === 0 || day === 6) {
    return {
      isLockedOut: false,
      statusLabel: 'Вне окна новостей',
      reason: 'Выходной режим — плановых макропубликаций США и клирингов MOEX нет.',
      nextWindowLabel: 'Открытие Азии (00:00 UTC)',
      minutesToNextWindow: Math.max(1, 24 * 60 - utcMins),
    };
  }

  const windows = [
    { start: 10 * 60 + 57, end: 11 * 60 + 6, label: 'Дневной клиринг MOEX (14:00 MSK)' },
    { start: 13 * 60 + 25, end: 13 * 60 + 42, label: 'Макростатистика США (13:30 UTC: CPI/NFP/Claims)' },
    { start: 14 * 60 + 55, end: 15 * 60 + 8, label: 'Макро США / ISM (15:00 UTC)' },
    { start: 15 * 60 + 47, end: 16 * 60 + 6, label: 'Вечерний клиринг MOEX (18:50 MSK)' },
    { start: 18 * 60 + 55, end: 19 * 60 + 20, label: 'Окно ФРС / FOMC (19:00 UTC)' },
  ];

  for (const w of windows) {
    if (utcMins >= w.start && utcMins <= w.end) {
      return {
        isLockedOut: true,
        statusLabel: 'EVENT LOCKOUT',
        reason: `Активно окно повышенного риска: ${w.label}. Спред и проскальзывание могут резко расшириться.`,
        nextWindowLabel: w.label,
        minutesToNextWindow: 0,
      };
    }
  }

  const upcoming =
    windows.find((w) => w.start > utcMins) || {
      start: windows[0].start + 24 * 60,
      label: windows[0].label,
    };

  return {
    isLockedOut: false,
    statusLabel: 'Штатный режим',
    reason: 'Ближайшие клиринги MOEX и макропубликации США вне зоны блокировки.',
    nextWindowLabel: upcoming.label,
    minutesToNextWindow: Math.max(1, upcoming.start - utcMins),
  };
}

export function analyzeOrderBookMicrostructure(
  realtimeQuote: RealtimeQuoteResponse | null,
  referencePrice: number
): OrderBookMicrostructure {
  const orderBook = realtimeQuote?.orderBook;
  const ofiData = realtimeQuote?.ofi;
  const bids = orderBook?.bids || [];
  const asks = orderBook?.asks || [];

  if (!bids.length || !asks.length) {
    return {
      obiTop3Pct: 0,
      obiTop10Pct: 0,
      ofiScore: ofiData?.ofiScore ?? 0,
      ofiRaw: ofiData?.ofiRaw ?? 0,
      wallSurvivalPct: ofiData?.wallSurvivalPct ?? 82,
      spoofRisk: ofiData?.spoofRisk ?? false,
      ofiSamples: ofiData?.samplesCount ?? 1,
      microprice: referencePrice,
      midPrice: referencePrice,
      micropriceSkewBps: 0,
      spreadBps: 2.5,
      spreadPct: 0.025,
      bidWallPrice: null,
      bidWallQty: 0,
      askWallPrice: null,
      askWallQty: 0,
      score: 0,
      signal: 'NEUTRAL',
    };
  }

  const bidVol3 = bids.slice(0, 3).reduce((s, b) => s + (b.quantity || 0), 0);
  const askVol3 = asks.slice(0, 3).reduce((s, a) => s + (a.quantity || 0), 0);
  const obiTop3 = bidVol3 + askVol3 > 0 ? (bidVol3 - askVol3) / (bidVol3 + askVol3) : 0;

  const bidVol10 = bids.slice(0, 10).reduce((s, b) => s + (b.quantity || 0), 0);
  const askVol10 = asks.slice(0, 10).reduce((s, a) => s + (a.quantity || 0), 0);
  const obiTop10 = bidVol10 + askVol10 > 0 ? (bidVol10 - askVol10) / (bidVol10 + askVol10) : 0;

  const bestBid = bids[0].price || referencePrice;
  const bestAsk = asks[0].price || referencePrice;
  const bestBidQty = Math.max(1, bids[0].quantity || 1);
  const bestAskQty = Math.max(1, asks[0].quantity || 1);

  const midPrice = (bestBid + bestAsk) / 2;
  const microprice = (bestBid * bestAskQty + bestAsk * bestBidQty) / (bestBidQty + bestAskQty);
  const micropriceSkewBps = midPrice > 0 ? ((microprice - midPrice) / midPrice) * 10000 : 0;
  const spreadBps = midPrice > 0 ? ((bestAsk - bestBid) / midPrice) * 10000 : 0;
  const spreadPct = Number((spreadBps / 100).toFixed(3));

  const topBidWall = bids.reduce((best, cur) => (cur.quantity > best.quantity ? cur : best), bids[0]);
  const topAskWall = asks.reduce((best, cur) => (cur.quantity > best.quantity ? cur : best), asks[0]);

  const obiStaticScore = obiTop3 * 65 + obiTop10 * 28 + clamp(micropriceSkewBps * 2.5, -20, 20);
  const ofiScore = ofiData?.ofiScore ?? 0;
  const ofiWeight = (ofiData?.samplesCount ?? 0) >= 2 ? 0.35 : 0;
  const rawScore = obiStaticScore * (1 - ofiWeight) + ofiScore * ofiWeight;
  const spoofDampener = ofiData?.spoofRisk ? 0.65 : 1;
  const score = Math.round(clamp(rawScore * spoofDampener, -95, 95));

  return {
    obiTop3Pct: Number((obiTop3 * 100).toFixed(1)),
    obiTop10Pct: Number((obiTop10 * 100).toFixed(1)),
    ofiScore,
    ofiRaw: ofiData?.ofiRaw ?? 0,
    wallSurvivalPct: ofiData?.wallSurvivalPct ?? 82,
    spoofRisk: ofiData?.spoofRisk ?? false,
    ofiSamples: ofiData?.samplesCount ?? 1,
    microprice: Number(microprice.toFixed(3)),
    midPrice: Number(midPrice.toFixed(3)),
    micropriceSkewBps: Number(micropriceSkewBps.toFixed(1)),
    spreadBps: Number(spreadBps.toFixed(1)),
    spreadPct,
    bidWallPrice: topBidWall?.price ?? null,
    bidWallQty: topBidWall?.quantity ?? 0,
    askWallPrice: topAskWall?.price ?? null,
    askWallQty: topAskWall?.quantity ?? 0,
    score,
    signal: scoreToSignal(score),
  };
}

export function analyzeTradeFlowCvd(
  realtimeQuote: RealtimeQuoteResponse | null,
  candles5m: PricePoint[]
): TradeFlowCvdState {
  const tf = realtimeQuote?.tradeFlow;
  if (tf && tf.isLiveTape && tf.tradesCount > 0) {
    let rawScore = clamp(tf.cvdRatioPct * 1.45, -85, 85);
    if (tf.absorptionDetected && tf.cvdRatioPct <= -18) {
      rawScore = 52; // bullish absorption
    } else if (tf.absorptionDetected && tf.cvdRatioPct >= 18) {
      rawScore = -52; // bearish absorption
    }
    const score = Math.round(rawScore);
    return {
      ...tf,
      score,
      signal: scoreToSignal(score),
    };
  }

  // Fallback bar-level volume delta approximation from latest 5m candles when live tape is empty/weekend
  const tail = candles5m.slice(-12);
  let buyVol = 0;
  let sellVol = 0;
  for (const bar of tail) {
    const vol = Math.max(1, bar.volume || 100);
    const range = Math.max(0.0001, bar.high - bar.low);
    const buyShare = clamp((bar.close - bar.low) / range, 0.15, 0.85);
    buyVol += Math.round(vol * buyShare);
    sellVol += Math.round(vol * (1 - buyShare));
  }
  const total = buyVol + sellVol;
  const cvd = buyVol - sellVol;
  const cvdRatioPct = total > 0 ? Number(((cvd / total) * 100).toFixed(1)) : 0;
  const score = Math.round(clamp(cvdRatioPct * 1.25, -75, 75));

  return {
    isLiveTape: false,
    tradesCount: tail.length,
    buyVolume: buyVol,
    sellVolume: sellVol,
    cvd,
    cvdRatioPct,
    absorptionDetected: false,
    absorptionLabel: 'Расчет по дельте последних 5m свечей (вне ленты тиков)',
    lastTrades: [],
    score,
    signal: scoreToSignal(score),
  };
}

export function analyzeIntradayTechnicals(
  candles5m: PricePoint[],
  candles15m: PricePoint[],
  candles1h: PricePoint[],
  livePrice: number
): IntradayTechnicalState {
  const c1h = candles1h.length >= 15 ? candles1h : candles15m;
  const c15 = candles15m.length >= 15 ? candles15m : c1h;
  const c5 = candles5m.length >= 15 ? candles5m : c15;
  const px = livePrice > 0 ? livePrice : c1h[c1h.length - 1]?.close || 44.0;

  // Session VWAP over last ~24 bars on 15m
  const vwapSlice = c15.slice(-24);
  let pvSum = 0;
  let volSum = 0;
  const tpList: number[] = [];
  for (const bar of vwapSlice) {
    const tp = (bar.high + bar.low + bar.close) / 3;
    const w = bar.volume > 0 ? bar.volume : 1;
    pvSum += tp * w;
    volSum += w;
    tpList.push(tp);
  }
  const vwap = volSum > 0 ? pvSum / volSum : px;
  const vwapVar =
    tpList.length > 1
      ? tpList.reduce((acc, tp) => acc + Math.pow(tp - vwap, 2), 0) / tpList.length
      : Math.pow(px * 0.004, 2);
  const vwapStd = Math.max(px * 0.0015, Math.sqrt(vwapVar));
  const vwapUpper1Sigma = vwap + vwapStd;
  const vwapLower1Sigma = vwap - vwapStd;
  const vwapDeviationPct = vwap > 0 ? ((px - vwap) / vwap) * 100 : 0;
  const vwapZScore = vwapStd > 0 ? (px - vwap) / vwapStd : 0;

  // 5m VWAP/EMA slope + Bollinger Squeeze check
  const closes5 = c5.map((b) => b.close);
  const ema5Short = computeEma(closes5, 8);
  const vwap5mSlopePct =
    ema5Short.length >= 4 && ema5Short[ema5Short.length - 4] > 0
      ? Number(
          (((ema5Short[ema5Short.length - 1] - ema5Short[ema5Short.length - 4]) / ema5Short[ema5Short.length - 4]) * 100).toFixed(3)
        )
      : 0;

  let atr5m = px * 0.0022;
  if (c5.length >= 15) {
    let trSum5 = 0;
    for (let i = c5.length - 14; i < c5.length; i++) {
      const prevC = c5[i - 1]?.close || c5[i].open;
      trSum5 += Math.max(c5[i].high - c5[i].low, Math.abs(c5[i].high - prevC), Math.abs(c5[i].low - prevC));
    }
    atr5m = Math.max(px * 0.0006, trSum5 / 14);
  }

  // Bollinger width vs Keltner channel width on 5m
  let isSqueeze5m = false;
  let squeezeLabel = 'Нормальное расширение 5m';
  if (closes5.length >= 20) {
    const sl20 = closes5.slice(-20);
    const mean20 = sl20.reduce((a, b) => a + b, 0) / 20;
    const std20 = Math.sqrt(sl20.reduce((a, v) => a + Math.pow(v - mean20, 2), 0) / 20);
    const bbWidth = std20 * 4;
    const keltnerWidth = atr5m * 3.0;
    if (bbWidth < keltnerWidth * 0.92) {
      isSqueeze5m = true;
      squeezeLabel = 'Сжатие 5m Squeeze (готовность к импульсу)';
    }
  }

  // EMA 9/21 on 15m and 1h
  const closes15 = c15.map((b) => b.close);
  const closes1h = c1h.map((b) => b.close);
  const ema9_15Arr = computeEma(closes15, 9);
  const ema21_15Arr = computeEma(closes15, 21);
  const ema9_1hArr = computeEma(closes1h, 9);
  const ema21_1hArr = computeEma(closes1h, 21);

  const ema9_15 = ema9_15Arr[ema9_15Arr.length - 1] ?? px;
  const ema21_15 = ema21_15Arr[ema21_15Arr.length - 1] ?? px;
  const ema9_1h = ema9_1hArr[ema9_1hArr.length - 1] ?? px;
  const ema21_1h = ema21_1hArr[ema21_1hArr.length - 1] ?? px;

  const gap15Pct = ema21_15 > 0 ? ((ema9_15 - ema21_15) / ema21_15) * 100 : 0;
  const gap1hPct = ema21_1h > 0 ? ((ema9_1h - ema21_1h) / ema21_1h) * 100 : 0;

  const emaTrend15m: 'UP' | 'DOWN' | 'FLAT' = gap15Pct > 0.04 ? 'UP' : gap15Pct < -0.04 ? 'DOWN' : 'FLAT';
  const emaTrend1h: 'UP' | 'DOWN' | 'FLAT' = gap1hPct > 0.06 ? 'UP' : gap1hPct < -0.06 ? 'DOWN' : 'FLAT';

  const rsi15m = computeRsi(closes15, 14);
  const rsi1h = computeRsi(closes1h, 14);

  const vols = c15.map((b) => b.volume).filter((v) => v > 0);
  let rvol = 1.0;
  if (vols.length >= 12) {
    const recentAvg = vols.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const baseSlice = vols.slice(-23, -3);
    const baseAvg = baseSlice.length ? baseSlice.reduce((a, b) => a + b, 0) / baseSlice.length : recentAvg;
    if (baseAvg > 0) rvol = Number((recentAvg / baseAvg).toFixed(2));
  }

  let atr1h = px * 0.0055;
  if (c1h.length >= 15) {
    const start = c1h.length - 14;
    let sumTr = 0;
    for (let i = start; i < c1h.length; i++) {
      const prevClose = c1h[i - 1]?.close || c1h[i].open;
      const tr = Math.max(
        c1h[i].high - c1h[i].low,
        Math.abs(c1h[i].high - prevClose),
        Math.abs(c1h[i].low - prevClose)
      );
      sumTr += tr;
    }
    atr1h = Math.max(px * 0.0012, sumTr / 14);
  }
  const atr1hPct = px > 0 ? (atr1h / px) * 100 : 0.55;

  let techRaw = 0;
  if (emaTrend1h === 'UP') techRaw += 30;
  else if (emaTrend1h === 'DOWN') techRaw -= 30;

  if (emaTrend15m === 'UP') techRaw += 22;
  else if (emaTrend15m === 'DOWN') techRaw -= 22;

  techRaw += clamp(vwap5mSlopePct * 90, -16, 16);
  techRaw += clamp(((px - ema9_1h) / Math.max(0.01, atr1h)) * 12, -20, 20);

  if (rsi15m > 74 && rsi1h > 68) {
    techRaw -= 24;
  } else if (rsi15m < 26 && rsi1h < 32) {
    techRaw += 24;
  } else {
    techRaw += clamp((rsi1h - 50) * 0.85, -18, 18);
  }

  if (rvol >= 1.35) techRaw *= 1.15;
  else if (rvol < 0.7) techRaw *= 0.85;

  const techMomentumScore = Math.round(clamp(techRaw, -95, 95));

  let vwapRaw = 0;
  if (Math.abs(vwapZScore) >= 1.6 && rvol < 1.5) {
    vwapRaw = -vwapZScore * 34;
  } else if (Math.abs(vwapZScore) >= 0.2) {
    vwapRaw = vwapZScore * 24;
  }
  const vwapMeanRevScore = Math.round(clamp(vwapRaw, -90, 90));

  return {
    vwap: Number(vwap.toFixed(2)),
    vwapUpper1Sigma: Number(vwapUpper1Sigma.toFixed(2)),
    vwapLower1Sigma: Number(vwapLower1Sigma.toFixed(2)),
    vwapDeviationPct: Number(vwapDeviationPct.toFixed(2)),
    vwapZScore: Number(vwapZScore.toFixed(2)),
    vwap5mSlopePct,
    rsi15m,
    rsi1h,
    ema9_1h: Number(ema9_1h.toFixed(2)),
    ema21_1h: Number(ema21_1h.toFixed(2)),
    emaTrend15m,
    emaTrend1h,
    rvol,
    atr1h: Number(atr1h.toFixed(2)),
    atr1hPct: Number(atr1hPct.toFixed(2)),
    atr5m: Number(atr5m.toFixed(3)),
    isSqueeze5m,
    squeezeLabel,
    techMomentumScore,
    vwapMeanRevScore,
    techSignal: scoreToSignal(techMomentumScore),
    vwapSignal: scoreToSignal(vwapMeanRevScore),
  };
}

export function analyzeLiquidityPools(
  dailyPrices: PricePoint[],
  livePrice: number,
  realtimeQuote: RealtimeQuoteResponse | null
): LiquidityPoolLevels {
  const prevBar = dailyPrices.length >= 2 ? dailyPrices[dailyPrices.length - 2] : dailyPrices[0];
  const pdh = Number((prevBar?.high || livePrice * 1.012).toFixed(2));
  const pdl = Number((prevBar?.low || livePrice * 0.988).toFixed(2));
  const pdc = Number((prevBar?.close || livePrice).toFixed(2));
  const settlePrice = realtimeQuote?.moexPositioning?.settlePrice ?? pdc;

  const px = livePrice > 0 ? livePrice : pdc;
  const distToPdhPct = px > 0 ? Number((((pdh - px) / px) * 100).toFixed(2)) : 0;
  const distToPdlPct = px > 0 ? Number((((px - pdl) / px) * 100).toFixed(2)) : 0;

  let nearestMagnetLabel = `Внутри диапазона PDH/PDL (${pdl}–${pdh})`;
  if (Math.abs(distToPdhPct) <= 0.45) {
    nearestMagnetLabel = `Близко к стоп-пулу PDH (${pdh})`;
  } else if (Math.abs(distToPdlPct) <= 0.45) {
    nearestMagnetLabel = `Близко к стоп-пулу PDL (${pdl})`;
  } else if (settlePrice && Math.abs(((px - settlePrice) / settlePrice) * 100) <= 0.25) {
    nearestMagnetLabel = `Около цены клиринга (${settlePrice})`;
  }

  return {
    pdh,
    pdl,
    pdc,
    settlePrice,
    distToPdhPct,
    distToPdlPct,
    nearestMagnetLabel,
  };
}

export function analyzeFairValueBasis(
  selectedInstrument: TInvestFutureInstrument,
  marketPriceNative: number,
  realtimeQuote: RealtimeQuoteResponse | null
): FairValueBasisState {
  const comexSiPrice = realtimeQuote?.macroPulse?.comexSilver?.price || realtimeQuote?.quotes?.['SVZ6']?.price || 44.0;
  const usdRub = realtimeQuote?.macroPulse?.usdRub?.price || 84.0;

  let fairValueNative = comexSiPrice;
  let benchmarkLabel = 'COMEX SI=F (USD/oz)';

  if (selectedInstrument.unit === 'RUB/g') {
    fairValueNative = (comexSiPrice * usdRub) / 31.1035;
    benchmarkLabel = `SI=F × USD/RUB (${usdRub.toFixed(2)})`;
  } else if (selectedInstrument.ticker === 'SVH7' || selectedInstrument.ticker === 'S1H7') {
    fairValueNative = comexSiPrice * 1.018;
    benchmarkLabel = 'COMEX SI=F + 3M Carry';
  } else if (selectedInstrument.ticker === 'SVM7') {
    fairValueNative = comexSiPrice * 1.036;
    benchmarkLabel = 'COMEX SI=F + 6M Carry';
  }

  const safeMarket = marketPriceNative > 0 ? marketPriceNative : fairValueNative;
  const basisAbs = safeMarket - fairValueNative;
  const basisPct = fairValueNative > 0 ? (basisAbs / fairValueNative) * 100 : 0;

  let rawScore = 0;
  if (basisPct < -0.15) {
    rawScore = clamp(-basisPct * 55, 0, 85);
  } else if (basisPct > 0.25) {
    rawScore = clamp(-(basisPct - 0.1) * 48, -85, 0);
  }
  const score = Math.round(rawScore);

  let interpretation = 'Рыночный паритет с COMEX (без перекоса)';
  if (basisPct <= -0.35) interpretation = 'MOEX отстает от COMEX — потенциал догоняющего роста';
  else if (basisPct >= 0.45) interpretation = 'Локальная премия MOEX к COMEX — риск отката к базе';

  return {
    fairValueNative: Number(fairValueNative.toFixed(2)),
    marketPriceNative: Number(safeMarket.toFixed(2)),
    basisAbs: Number(basisAbs.toFixed(2)),
    basisPct: Number(basisPct.toFixed(2)),
    benchmarkLabel,
    score,
    signal: scoreToSignal(score),
    interpretation,
  };
}

export function analyzeMacroPulse(realtimeQuote: RealtimeQuoteResponse | null): MacroImpulseState {
  const dxyPulse = realtimeQuote?.macroPulse?.dxy;
  const tnxPulse = realtimeQuote?.macroPulse?.us10yYield;
  const goldPulse = realtimeQuote?.macroPulse?.gold;
  const comexPulse = realtimeQuote?.macroPulse?.comexSilver;
  const eurPulse = realtimeQuote?.macroPulse?.eurUsd;
  const cnhPulse = realtimeQuote?.macroPulse?.cnhUsd;

  const dxyPrice = dxyPulse?.price || realtimeQuote?.dxyQuote?.price || 103.88;
  const dxyChange1hPct = dxyPulse?.change1hPct ?? 0;
  const tnxYield = tnxPulse?.price || 4.28;
  const tnxChange1hPct = tnxPulse?.change1hPct ?? 0;
  const goldPrice = goldPulse?.price || 3678;
  const goldChange1hPct = goldPulse?.change1hPct ?? 0;

  const comexSiChange1mPct = comexPulse?.change1mPct ?? 0;
  const comexSiChange3mPct = comexPulse?.change3mPct ?? 0;
  const eurUsdPrice = eurPulse?.price || 1.055;
  const eurUsdChange3mPct = eurPulse?.change3mPct ?? 0;
  const cnhUsdPrice = cnhPulse?.price || 7.24;
  const cnhUsdChange3mPct = cnhPulse?.change3mPct ?? 0;

  // Lead-Lag 3m burst combines COMEX SI=F (70%), EUR/USD (20%), and inverse CNH (10%)
  const leadLagBurstPct = Number(
    (comexSiChange3mPct * 0.7 + eurUsdChange3mPct * 0.2 - cnhUsdChange3mPct * 0.1).toFixed(3)
  );
  let leadLagAlert: string | null = null;
  if (leadLagBurstPct >= 0.12) {
    leadLagAlert = `Опережающий бычий импульс COMEX+FX (+${leadLagBurstPct}% за 3 мин)`;
  } else if (leadLagBurstPct <= -0.12) {
    leadLagAlert = `Опережающий медвежий импульс COMEX+FX (${leadLagBurstPct}% за 3 мин)`;
  }

  const dxySignalDir = dxyChange1hPct <= -0.04 ? 1 : dxyChange1hPct >= 0.04 ? -1 : 0;
  const tnxSignalDir = tnxChange1hPct <= -0.15 ? 1 : tnxChange1hPct >= 0.15 ? -1 : 0;
  const goldSignalDir = goldChange1hPct >= 0.06 ? 1 : goldChange1hPct <= -0.06 ? -1 : 0;
  const alignedCount = Math.abs(dxySignalDir + tnxSignalDir + goldSignalDir);

  const dxyComponent = clamp(-dxyChange1hPct * 105, -40, 40);
  const tnxComponent = clamp(-tnxChange1hPct * 35, -25, 25);
  const goldComponent = clamp(goldChange1hPct * 80, -35, 35);
  const leadLagComponent = clamp(leadLagBurstPct * 160, -30, 30);

  const score = Math.round(clamp(dxyComponent + tnxComponent + goldComponent + leadLagComponent, -95, 95));

  return {
    dxyPrice: Number(dxyPrice.toFixed(2)),
    dxyChange1hPct: Number(dxyChange1hPct.toFixed(2)),
    tnxYield: Number(tnxYield.toFixed(2)),
    tnxChange1hPct: Number(tnxChange1hPct.toFixed(2)),
    goldPrice: Number(goldPrice.toFixed(1)),
    goldChange1hPct: Number(goldChange1hPct.toFixed(2)),
    comexSiChange1mPct: Number(comexSiChange1mPct.toFixed(3)),
    comexSiChange3mPct: Number(comexSiChange3mPct.toFixed(3)),
    eurUsdPrice: Number(eurUsdPrice.toFixed(4)),
    eurUsdChange3mPct: Number(eurUsdChange3mPct.toFixed(3)),
    cnhUsdPrice: Number(cnhUsdPrice.toFixed(3)),
    cnhUsdChange3mPct: Number(cnhUsdChange3mPct.toFixed(3)),
    leadLagBurstPct,
    leadLagAlert,
    alignedCount,
    score,
    signal: scoreToSignal(score),
  };
}

export function analyzeMoexPositioning(
  realtimeQuote: RealtimeQuoteResponse | null,
  price1hDir: number
): MoexPositioningState {
  const pos = realtimeQuote?.moexPositioning;
  const openInterest = pos?.openInterest ?? 38400;
  const oiDeltaPct = pos?.oiDeltaPct ?? 0;
  const retailNet = pos?.retailNet ?? 4250;
  const institutionalNet = pos?.institutionalNet ?? -4250;
  const retailLongPct = pos?.retailLongPct ?? 61;
  const institutionalLongPct = pos?.institutionalLongPct ?? 39;

  let regime: MoexPositioningState['regime'] = 'BALANCED';
  let regimeLabel = 'Нейтральный открытый интерес (OI)';
  let score = 0;

  if (price1hDir > 0 && oiDeltaPct >= 0.15) {
    regime = 'NEW_LONGS';
    regimeLabel = 'Цена ↑ + OI ↑: Набор новых лонгов (бычье подтверждение)';
    score = 45;
  } else if (price1hDir > 0 && oiDeltaPct <= -0.15) {
    regime = 'SHORT_COVERING';
    regimeLabel = 'Цена ↑ + OI ↓: Закрытие шортов (риск отката)';
    score = -18;
  } else if (price1hDir < 0 && oiDeltaPct >= 0.15) {
    regime = 'NEW_SHORTS';
    regimeLabel = 'Цена ↓ + OI ↑: Агрессивный набор шортов';
    score = -45;
  } else if (price1hDir < 0 && oiDeltaPct <= -0.15) {
    regime = 'LONG_LIQUIDATION';
    regimeLabel = 'Цена ↓ + OI ↓: Ликвидация лонгов (поиск дна)';
    score = 18;
  }

  // Contrarian retail skew check from FUTOI FIZ vs YUR
  if (retailLongPct >= 72 && institutionalLongPct <= 35) {
    score -= 22;
  } else if (retailLongPct <= 32 && institutionalLongPct >= 65) {
    score += 22;
  }

  score = Math.round(clamp(score, -85, 85));

  return {
    isLiveOi: pos?.isLiveOi ?? false,
    hasLiveFutoi: pos?.hasLiveFutoi ?? false,
    openInterest,
    oiDeltaPct,
    retailNet,
    institutionalNet,
    retailLongPct,
    institutionalLongPct,
    regime,
    regimeLabel,
    score,
    signal: scoreToSignal(score),
    source: pos?.source ?? 'MOEX Baseline Snapshot',
  };
}

export function buildScalpingExecutionPlan(params: {
  livePrice: number;
  rawComposite: number;
  isNoTradeZone: boolean;
  blackout: EventBlackoutState;
  dom: OrderBookMicrostructure;
  technicals: IntradayTechnicalState;
}): ScalpingExecutionPlan {
  const { livePrice, rawComposite, isNoTradeZone, blackout, dom, technicals } = params;
  const px = livePrice > 0 ? livePrice : 44.0;

  const spreadPct = dom.spreadPct > 0 ? dom.spreadPct : 0.025;
  const commissionRoundTripPct = 0.04; // MOEX + T-Bank round-trip fee (~0.04%)
  const totalFrictionPct = Number((spreadPct + commissionRoundTripPct).toFixed(3));
  const expectedMovePct = Number((Math.max(0.08, technicals.atr1hPct * (0.45 + Math.abs(rawComposite) / 100))).toFixed(2));
  const netEdgePct = Number((expectedMovePct - totalFrictionPct).toFixed(2));
  const edgeToCostRatio = totalFrictionPct > 0 ? Number((expectedMovePct / totalFrictionPct).toFixed(2)) : 3.0;
  const passesCostGate = edgeToCostRatio >= 2.0 && netEdgePct > 0.06;

  let action: ScalpingExecutionPlan['action'] = 'WAIT';
  let blockReason: string | null = null;

  if (blackout.isLockedOut) {
    blockReason = blackout.reason;
  } else if (dom.spoofRisk) {
    blockReason = 'Зафиксирован спуфинг / мигание крупных заявок в стакане Т-Банка.';
  } else if (isNoTradeZone) {
    blockReason = 'Фильтр No-Trade Zone: нет уверенного перевеса факторов (< 3/7 или слабый импульс).';
  } else if (!passesCostGate) {
    blockReason = `Ожидаемый ход (${expectedMovePct}%) не перекрывает 2× спред+комиссию (${(totalFrictionPct * 2).toFixed(2)}%).`;
  } else if (rawComposite >= 12) {
    action = 'LONG';
  } else if (rawComposite <= -12) {
    action = 'SHORT';
  }

  const stopDist = Math.max(px * 0.0018, technicals.atr5m * 2.2);
  let stopLossPrice = action === 'SHORT' ? px + stopDist : px - stopDist;

  if (action === 'LONG' && dom.bidWallPrice && dom.bidWallPrice < px && px - dom.bidWallPrice < stopDist * 1.4) {
    stopLossPrice = dom.bidWallPrice * 0.9992;
  } else if (action === 'SHORT' && dom.askWallPrice && dom.askWallPrice > px && dom.askWallPrice - px < stopDist * 1.4) {
    stopLossPrice = dom.askWallPrice * 1.0008;
  }

  const risk = Math.max(px * 0.0012, Math.abs(px - stopLossPrice));
  const takeProfit1Price = action === 'SHORT' ? px - risk * 1.5 : px + risk * 1.5;
  const takeProfit2Price = action === 'SHORT' ? px - risk * 2.5 : px + risk * 2.5;

  return {
    action,
    entryPrice: Number(px.toFixed(2)),
    stopLossPrice: Number(stopLossPrice.toFixed(2)),
    takeProfit1Price: Number(takeProfit1Price.toFixed(2)),
    takeProfit2Price: Number(takeProfit2Price.toFixed(2)),
    riskReward1: 1.5,
    expectedMovePct,
    spreadPct: Number(spreadPct.toFixed(3)),
    commissionRoundTripPct,
    totalFrictionPct,
    netEdgePct,
    edgeToCostRatio,
    passesCostGate,
    blockReason,
  };
}

export function runIntradayWalkForwardBacktest(
  candles1h: PricePoint[],
  confluenceAligned: number
): IntradayBacktestStats {
  if (candles1h.length < 36) {
    return {
      testedBars: 0,
      hitRate1hPct: 58,
      hitRate2hPct: 60,
      avgMoveBps: 18,
      calibratedConfidencePct: Math.min(84, 52 + confluenceAligned * 4.5),
    };
  }

  const closes = candles1h.map((c) => c.close);
  const ema9 = computeEma(closes, 9);
  const ema21 = computeEma(closes, 21);

  let hits1h = 0;
  let hits2h = 0;
  let totalTested = 0;
  let moveBpsSum = 0;

  const startIdx = Math.max(22, closes.length - 120);
  for (let i = startIdx; i < closes.length - 2; i++) {
    const px = closes[i];
    if (px <= 0) continue;

    const localRsi = computeRsi(closes.slice(i - 16, i + 1), 14);
    let predDir = ema9[i] >= ema21[i] ? 1 : -1;
    if (localRsi > 73) predDir = -1;
    else if (localRsi < 27) predDir = 1;

    const next1hRet = (closes[i + 1] - px) / px;
    const next2hRet = (closes[i + 2] - px) / px;

    if (next1hRet !== 0) {
      if ((predDir > 0 && next1hRet > 0) || (predDir < 0 && next1hRet < 0)) hits1h++;
      if ((predDir > 0 && next2hRet > 0) || (predDir < 0 && next2hRet < 0)) hits2h++;
      moveBpsSum += Math.abs(next1hRet) * 10000;
      totalTested++;
    }
  }

  const hitRate1hPct = totalTested > 0 ? Math.round((hits1h / totalTested) * 100) : 56;
  const hitRate2hPct = totalTested > 0 ? Math.round((hits2h / totalTested) * 100) : 58;
  const avgMoveBps = totalTested > 0 ? Math.round(moveBpsSum / totalTested) : 20;

  const calibratedConfidencePct = Math.round(
    clamp(hitRate1hPct * 0.55 + (42 + confluenceAligned * 6.5) * 0.45, 44, 88)
  );

  return {
    testedBars: totalTested,
    hitRate1hPct,
    hitRate2hPct,
    avgMoveBps,
    calibratedConfidencePct,
  };
}

export function computeIntradaySignalReport(params: {
  selectedInstrument: TInvestFutureInstrument;
  livePrice: number;
  realtimeQuote: RealtimeQuoteResponse | null;
  dailyPrices: PricePoint[];
  candles5m: PricePoint[];
  candles15m: PricePoint[];
  candles1h: PricePoint[];
  now?: Date;
}): IntradaySignalReport {
  const { selectedInstrument, livePrice, realtimeQuote, dailyPrices, candles5m, candles15m, candles1h, now } = params;

  const session = detectTradingSession(now);
  const blackout = evaluateEventBlackout(now);
  const dom = analyzeOrderBookMicrostructure(realtimeQuote, livePrice);
  const tradeFlow = analyzeTradeFlowCvd(realtimeQuote, candles5m.length >= 8 ? candles5m : candles15m);
  const technicals = analyzeIntradayTechnicals(candles5m, candles15m, candles1h, livePrice);
  const levels = analyzeLiquidityPools(dailyPrices, livePrice, realtimeQuote);
  const fairValue = analyzeFairValueBasis(selectedInstrument, livePrice, realtimeQuote);
  const macro = analyzeMacroPulse(realtimeQuote);
  const price1hDir = technicals.emaTrend1h === 'UP' ? 1 : technicals.emaTrend1h === 'DOWN' ? -1 : 0;
  const positioning = analyzeMoexPositioning(realtimeQuote, price1hDir);

  const factorRows: IntradaySignalFactorRow[] = [
    {
      id: 'domObi',
      label: 'Стакан DOM (OBI + OFI)',
      weightPct: session.weights.domObi,
      score: dom.score,
      signal: dom.signal,
      detail: `OBI ${dom.obiTop3Pct >= 0 ? '+' : ''}${dom.obiTop3Pct}% · OFI ${dom.ofiScore >= 0 ? '+' : ''}${dom.ofiScore}`,
    },
    {
      id: 'tradeCvd',
      label: 'Лента сделок & CVD',
      weightPct: session.weights.tradeCvd,
      score: tradeFlow.score,
      signal: tradeFlow.signal,
      detail: `CVD ${tradeFlow.cvdRatioPct >= 0 ? '+' : ''}${tradeFlow.cvdRatioPct}% (${tradeFlow.isLiveTape ? 'тиковая лента' : '5m дельта'})`,
    },
    {
      id: 'technicals',
      label: 'Техника 5m/15m/1h',
      weightPct: session.weights.technicals,
      score: technicals.techMomentumScore,
      signal: technicals.techSignal,
      detail: `EMA 15m ${technicals.emaTrend15m} / 1h ${technicals.emaTrend1h} · RSI15 ${technicals.rsi15m}`,
    },
    {
      id: 'vwap',
      label: 'Сессион. VWAP & Squeeze',
      weightPct: session.weights.vwap,
      score: technicals.vwapMeanRevScore,
      signal: technicals.vwapSignal,
      detail: `VWAP ${technicals.vwapDeviationPct >= 0 ? '+' : ''}${technicals.vwapDeviationPct}% (${technicals.vwapZScore}σ)`,
    },
    {
      id: 'fairValueBasis',
      label: 'Базис MOEX ↔ COMEX',
      weightPct: session.weights.fairValueBasis,
      score: fairValue.score,
      signal: fairValue.signal,
      detail: `Базис ${fairValue.basisPct >= 0 ? '+' : ''}${fairValue.basisPct}% (Fair ${fairValue.fairValueNative})`,
    },
    {
      id: 'macroPulse',
      label: '1m/1H Макро & Lead-Lag',
      weightPct: session.weights.macroPulse,
      score: macro.score,
      signal: macro.signal,
      detail: `SI3m ${macro.comexSiChange3mPct >= 0 ? '+' : ''}${macro.comexSiChange3mPct}% · DXY ${macro.dxyChange1hPct >= 0 ? '+' : ''}${macro.dxyChange1hPct}% · US10Y ${macro.tnxYield}%`,
    },
    {
      id: 'moexOi',
      label: 'MOEX OI & FUTOI (FIZ/YUR)',
      weightPct: session.weights.moexOi,
      score: positioning.score,
      signal: positioning.signal,
      detail: `OI ${positioning.openInterest.toLocaleString()} · Юр/Физ: ${positioning.institutionalLongPct}%/${positioning.retailLongPct}%`,
    },
  ];

  const totalW = factorRows.reduce((s, r) => s + r.weightPct, 0) || 100;
  const rawComposite = Number(
    (factorRows.reduce((s, r) => s + r.score * r.weightPct, 0) / totalW).toFixed(1)
  );
  const compositeScore = Math.round(clamp(50 + rawComposite / 2, 0, 100));

  const bullCount = factorRows.filter((r) => r.signal === 'BULLISH').length;
  const bearCount = factorRows.filter((r) => r.signal === 'BEARISH').length;
  const confluenceTotal = factorRows.length;

  let confluenceAligned = Math.max(bullCount, bearCount);
  let confluenceDirection: 'BULLISH' | 'BEARISH' | 'MIXED' = 'MIXED';
  if (bullCount > bearCount && bullCount >= 2) {
    confluenceDirection = 'BULLISH';
    confluenceAligned = bullCount;
  } else if (bearCount > bullCount && bearCount >= 2) {
    confluenceDirection = 'BEARISH';
    confluenceAligned = bearCount;
  }

  const isNoTradeZone =
    blackout.isLockedOut ||
    Math.abs(rawComposite) < 12 ||
    (confluenceAligned < 3 && Math.abs(rawComposite) < 22);

  let verdict: IntradaySignalReport['verdict'] = 'NO_TRADE_CHOP';
  let verdictLabel = blackout.isLockedOut
    ? 'EVENT LOCKOUT (Блокировка входа)'
    : 'Флэт / Шум (Вне рынка)';
  if (!isNoTradeZone) {
    if (rawComposite >= 32 && confluenceAligned >= 4) {
      verdict = 'STRONG_BUY';
      verdictLabel = 'Сильный сигнал BUY';
    } else if (rawComposite >= 12) {
      verdict = 'BUY';
      verdictLabel = 'Умеренный сигнал BUY';
    } else if (rawComposite <= -32 && confluenceAligned >= 4) {
      verdict = 'STRONG_SELL';
      verdictLabel = 'Сильный сигнал SELL';
    } else if (rawComposite <= -12) {
      verdict = 'SELL';
      verdictLabel = 'Умеренный сигнал SELL';
    }
  }

  const scalpingPlan = buildScalpingExecutionPlan({
    livePrice,
    rawComposite,
    isNoTradeZone,
    blackout,
    dom,
    technicals,
  });

  const backtest = runIntradayWalkForwardBacktest(candles1h, confluenceAligned);

  return {
    compositeScore,
    rawComposite,
    verdict,
    verdictLabel,
    isNoTradeZone,
    confluenceAligned,
    confluenceTotal,
    confluenceDirection,
    session,
    dom,
    tradeFlow,
    technicals,
    levels,
    fairValue,
    macro,
    positioning,
    blackout,
    scalpingPlan,
    backtest,
    factors: factorRows,
  };
}
