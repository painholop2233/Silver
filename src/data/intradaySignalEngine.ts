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
    technicals: number;
    vwap: number;
    fairValueBasis: number;
    macroPulse: number;
  };
  description: string;
}

export interface OrderBookMicrostructure {
  obiTop3Pct: number; // -100 to +100
  obiTop10Pct: number; // -100 to +100
  microprice: number;
  midPrice: number;
  micropriceSkewBps: number;
  spreadBps: number;
  bidWallPrice: number | null;
  bidWallQty: number;
  askWallPrice: number | null;
  askWallQty: number;
  score: number; // -100 to +100
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
}

export interface IntradayTechnicalState {
  vwap: number;
  vwapUpper1Sigma: number;
  vwapLower1Sigma: number;
  vwapDeviationPct: number;
  vwapZScore: number;
  rsi15m: number;
  rsi1h: number;
  ema9_1h: number;
  ema21_1h: number;
  emaTrend15m: 'UP' | 'DOWN' | 'FLAT';
  emaTrend1h: 'UP' | 'DOWN' | 'FLAT';
  rvol: number;
  atr1h: number;
  atr1hPct: number;
  techMomentumScore: number; // -100 to +100
  vwapMeanRevScore: number; // -100 to +100
  techSignal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
  vwapSignal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
}

export interface FairValueBasisState {
  fairValueNative: number;
  marketPriceNative: number;
  basisAbs: number;
  basisPct: number; // (market - fairValue) / fairValue * 100
  benchmarkLabel: string;
  score: number; // negative basis (discount) -> bullish catch-up score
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
  alignedCount: number; // 0..3
  score: number;
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
}

export interface IntradayBacktestStats {
  testedBars: number;
  hitRate1hPct: number;
  hitRate2hPct: number;
  avgMoveBps: number;
  calibratedConfidencePct: number;
}

export interface IntradaySignalFactorRow {
  id: 'domObi' | 'technicals' | 'vwap' | 'fairValueBasis' | 'macroPulse';
  label: string;
  weightPct: number;
  score: number;
  signal: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
  detail: string;
}

export interface IntradaySignalReport {
  compositeScore: number; // 0..100 (50 neutral)
  rawComposite: number; // -100..+100
  verdict: 'STRONG_BUY' | 'BUY' | 'NO_TRADE_CHOP' | 'SELL' | 'STRONG_SELL';
  verdictLabel: string;
  isNoTradeZone: boolean;
  confluenceAligned: number;
  confluenceTotal: number;
  confluenceDirection: 'BULLISH' | 'BEARISH' | 'MIXED';
  session: TradingSessionRegime;
  dom: OrderBookMicrostructure;
  technicals: IntradayTechnicalState;
  fairValue: FairValueBasisState;
  macro: MacroImpulseState;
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
      label: 'Выходные / Низкая ликвидность',
      modeLabel: 'Режим возврата к VWAP (Mean-Reversion)',
      liquidityLevel: 'LOW',
      volatilityMultiplier: 0.78,
      weights: { domObi: 25, technicals: 20, vwap: 30, fairValueBasis: 15, macroPulse: 10 },
      description: 'Основные западные площадки закрыты. Повышенный вес возврата к VWAP и лимитных стен в стакане.',
    };
  }

  if (hour >= 13 && hour < 17.5) {
    return {
      id: 'NY_COMEX_OVERLAP',
      label: 'Нью-Йорк COMEX & Лондон (Пик)',
      modeLabel: 'Импульсно-макро режим (Breakout + DXY/TNX)',
      liquidityLevel: 'HIGH',
      volatilityMultiplier: 1.18,
      weights: { domObi: 18, technicals: 24, vwap: 16, fairValueBasis: 16, macroPulse: 26 },
      description: 'Пересечение COMEX и MOEX: максимальная ликвидность и мгновенная реакция на DXY и ставки US 10Y.',
    };
  }

  if (hour >= 7 && hour < 13) {
    return {
      id: 'LONDON_MORNING',
      label: 'Лондон Fix & Европа',
      modeLabel: 'Сбалансированный тренд + стакан',
      liquidityLevel: 'HIGH',
      volatilityMultiplier: 1.0,
      weights: { domObi: 22, technicals: 25, vwap: 20, fairValueBasis: 15, macroPulse: 18 },
      description: 'Активная утренняя сессия MOEX и европейский поток заявок по споту XAG/USD.',
    };
  }

  if (hour >= 17.5 && hour < 21) {
    return {
      id: 'MOEX_EVENING',
      label: 'Вечерняя сессия MOEX FORTS',
      modeLabel: 'Арбитраж базиса + VWAP баланс',
      liquidityLevel: 'MEDIUM',
      volatilityMultiplier: 0.92,
      weights: { domObi: 24, technicals: 20, vwap: 24, fairValueBasis: 20, macroPulse: 12 },
      description: 'После клиринга MOEX ликвидность снижается; хорошо работают сдвиги базиса против COMEX и VWAP.',
    };
  }

  return {
    id: 'ASIA_LOW_LIQ',
    label: 'Азия / Раннее утро',
    modeLabel: 'Осторожный канальный режим',
    liquidityLevel: 'LOW',
    volatilityMultiplier: 0.85,
    weights: { domObi: 22, technicals: 22, vwap: 28, fairValueBasis: 16, macroPulse: 12 },
    description: 'Умеренные объемы Шанхая/Токио: ложные пробои отсеиваются через VWAP и дисбаланс стакана.',
  };
}

export function analyzeOrderBookMicrostructure(
  orderBook: RealtimeQuoteResponse['orderBook'] | undefined,
  referencePrice: number
): OrderBookMicrostructure {
  const bids = orderBook?.bids || [];
  const asks = orderBook?.asks || [];

  if (!bids.length || !asks.length) {
    return {
      obiTop3Pct: 0,
      obiTop10Pct: 0,
      microprice: referencePrice,
      midPrice: referencePrice,
      micropriceSkewBps: 0,
      spreadBps: 2.5,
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

  const topBidWall = bids.reduce((best, cur) => (cur.quantity > best.quantity ? cur : best), bids[0]);
  const topAskWall = asks.reduce((best, cur) => (cur.quantity > best.quantity ? cur : best), asks[0]);

  // Combine top-3 OBI (60%), top-10 OBI (25%), and microprice skew (15%)
  const rawScore = obiTop3 * 65 + obiTop10 * 28 + clamp(micropriceSkewBps * 2.5, -20, 20);
  const score = Math.round(clamp(rawScore, -95, 95));

  return {
    obiTop3Pct: Number((obiTop3 * 100).toFixed(1)),
    obiTop10Pct: Number((obiTop10 * 100).toFixed(1)),
    microprice: Number(microprice.toFixed(3)),
    midPrice: Number(midPrice.toFixed(3)),
    micropriceSkewBps: Number(micropriceSkewBps.toFixed(1)),
    spreadBps: Number(spreadBps.toFixed(1)),
    bidWallPrice: topBidWall?.price ?? null,
    bidWallQty: topBidWall?.quantity ?? 0,
    askWallPrice: topAskWall?.price ?? null,
    askWallQty: topAskWall?.quantity ?? 0,
    score,
    signal: scoreToSignal(score),
  };
}

export function analyzeIntradayTechnicals(
  candles15m: PricePoint[],
  candles1h: PricePoint[],
  livePrice: number
): IntradayTechnicalState {
  const c1h = candles1h.length >= 15 ? candles1h : candles15m;
  const c15 = candles15m.length >= 15 ? candles15m : c1h;
  const px = livePrice > 0 ? livePrice : c1h[c1h.length - 1]?.close || 44.0;

  // Session VWAP over last ~24 bars on 15m (approx last 6 hours / active intraday window)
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

  const emaTrend15m: 'UP' | 'DOWN' | 'FLAT' =
    gap15Pct > 0.04 ? 'UP' : gap15Pct < -0.04 ? 'DOWN' : 'FLAT';
  const emaTrend1h: 'UP' | 'DOWN' | 'FLAT' =
    gap1hPct > 0.06 ? 'UP' : gap1hPct < -0.06 ? 'DOWN' : 'FLAT';

  const rsi15m = computeRsi(closes15, 14);
  const rsi1h = computeRsi(closes1h, 14);

  // Relative Volume (last 3 bars vs prior 20)
  const vols = c15.map((b) => b.volume).filter((v) => v > 0);
  let rvol = 1.0;
  if (vols.length >= 12) {
    const recentAvg = vols.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const baseSlice = vols.slice(-23, -3);
    const baseAvg = baseSlice.length ? baseSlice.reduce((a, b) => a + b, 0) / baseSlice.length : recentAvg;
    if (baseAvg > 0) rvol = Number((recentAvg / baseAvg).toFixed(2));
  }

  // Real Intraday 1h ATR(14)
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

  // Momentum score combining 15m/1h EMA alignment + RSI healthy momentum + RVOL boost
  let techRaw = 0;
  if (emaTrend1h === 'UP') techRaw += 32;
  else if (emaTrend1h === 'DOWN') techRaw -= 32;

  if (emaTrend15m === 'UP') techRaw += 22;
  else if (emaTrend15m === 'DOWN') techRaw -= 22;

  // Price vs EMA9 on 1h
  techRaw += clamp(((px - ema9_1h) / Math.max(0.01, atr1h)) * 14, -22, 22);

  // RSI exhaustion dampening or momentum boost
  if (rsi15m > 74 && rsi1h > 68) {
    techRaw -= 24; // overbought pullback risk
  } else if (rsi15m < 26 && rsi1h < 32) {
    techRaw += 24; // oversold bounce setup
  } else {
    techRaw += clamp((rsi1h - 50) * 0.9, -18, 18);
  }

  if (rvol >= 1.35) {
    techRaw *= 1.15;
  } else if (rvol < 0.7) {
    techRaw *= 0.85;
  }
  const techMomentumScore = Math.round(clamp(techRaw, -95, 95));

  // VWAP Regime Score:
  // Mild extension with volume -> trend continuation; extreme extension (>1.6σ) without RVOL surge -> mean-reversion back toward VWAP
  let vwapRaw = 0;
  if (Math.abs(vwapZScore) >= 1.6 && rvol < 1.5) {
    vwapRaw = -vwapZScore * 34; // stretched -> expect reversion toward VWAP
  } else if (Math.abs(vwapZScore) >= 0.2) {
    vwapRaw = vwapZScore * 24; // holding cleanly above/below VWAP
  }
  const vwapMeanRevScore = Math.round(clamp(vwapRaw, -90, 90));

  return {
    vwap: Number(vwap.toFixed(2)),
    vwapUpper1Sigma: Number(vwapUpper1Sigma.toFixed(2)),
    vwapLower1Sigma: Number(vwapLower1Sigma.toFixed(2)),
    vwapDeviationPct: Number(vwapDeviationPct.toFixed(2)),
    vwapZScore: Number(vwapZScore.toFixed(2)),
    rsi15m,
    rsi1h,
    ema9_1h: Number(ema9_1h.toFixed(2)),
    ema21_1h: Number(ema21_1h.toFixed(2)),
    emaTrend15m,
    emaTrend1h,
    rvol,
    atr1h: Number(atr1h.toFixed(2)),
    atr1hPct: Number(atr1hPct.toFixed(2)),
    techMomentumScore,
    vwapMeanRevScore,
    techSignal: scoreToSignal(techMomentumScore),
    vwapSignal: scoreToSignal(vwapMeanRevScore),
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
    fairValueNative = comexSiPrice * 1.018; // mild forward carry premium
    benchmarkLabel = 'COMEX SI=F + 3M Carry';
  } else if (selectedInstrument.ticker === 'SVM7') {
    fairValueNative = comexSiPrice * 1.036;
    benchmarkLabel = 'COMEX SI=F + 6M Carry';
  }

  const safeMarket = marketPriceNative > 0 ? marketPriceNative : fairValueNative;
  const basisAbs = safeMarket - fairValueNative;
  const basisPct = fairValueNative > 0 ? (basisAbs / fairValueNative) * 100 : 0;

  // If MOEX contract lags below global Fair Value (basisPct < -0.25%), bullish catch-up bias.
  // If MOEX trades at excessive premium (> +0.55%), mild pullback/mean-reversion pressure.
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

export function analyzeMacroPulse(
  realtimeQuote: RealtimeQuoteResponse | null
): MacroImpulseState {
  const dxyPulse = realtimeQuote?.macroPulse?.dxy;
  const tnxPulse = realtimeQuote?.macroPulse?.us10yYield;
  const goldPulse = realtimeQuote?.macroPulse?.gold;

  const dxyPrice = dxyPulse?.price || realtimeQuote?.dxyQuote?.price || 103.88;
  const dxyChange1hPct = dxyPulse?.change1hPct ?? 0;

  const tnxYield = tnxPulse?.price || 4.28;
  const tnxChange1hPct = tnxPulse?.change1hPct ?? 0;

  const goldPrice = goldPulse?.price || 3678;
  const goldChange1hPct = goldPulse?.change1hPct ?? 0;

  // DXY down = bullish silver; TNX down = bullish silver; Gold up = bullish silver
  const dxySignalDir = dxyChange1hPct <= -0.04 ? 1 : dxyChange1hPct >= 0.04 ? -1 : 0;
  const tnxSignalDir = tnxChange1hPct <= -0.15 ? 1 : tnxChange1hPct >= 0.15 ? -1 : 0;
  const goldSignalDir = goldChange1hPct >= 0.06 ? 1 : goldChange1hPct <= -0.06 ? -1 : 0;

  const dirSum = dxySignalDir + tnxSignalDir + goldSignalDir;
  const alignedCount = Math.abs(dirSum);

  const dxyComponent = clamp(-dxyChange1hPct * 110, -45, 45);
  const tnxComponent = clamp(-tnxChange1hPct * 38, -30, 30);
  const goldComponent = clamp(goldChange1hPct * 85, -40, 40);

  const score = Math.round(clamp(dxyComponent + tnxComponent + goldComponent, -95, 95));

  return {
    dxyPrice: Number(dxyPrice.toFixed(2)),
    dxyChange1hPct: Number(dxyChange1hPct.toFixed(2)),
    tnxYield: Number(tnxYield.toFixed(2)),
    tnxChange1hPct: Number(tnxChange1hPct.toFixed(2)),
    goldPrice: Number(goldPrice.toFixed(1)),
    goldChange1hPct: Number(goldChange1hPct.toFixed(2)),
    alignedCount,
    score,
    signal: scoreToSignal(score),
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
      calibratedConfidencePct: Math.min(82, 52 + confluenceAligned * 5),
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

    // Simple causal intraday rule: EMA9/21 direction modulated by short RSI mean-reversion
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

  // Empirical confidence blends backtest hit rate + current multi-factor confluence
  const calibratedConfidencePct = Math.round(
    clamp(hitRate1hPct * 0.55 + (42 + confluenceAligned * 8.5) * 0.45, 44, 88)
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
  candles15m: PricePoint[];
  candles1h: PricePoint[];
  now?: Date;
}): IntradaySignalReport {
  const { selectedInstrument, livePrice, realtimeQuote, candles15m, candles1h, now } = params;

  const session = detectTradingSession(now);
  const dom = analyzeOrderBookMicrostructure(realtimeQuote?.orderBook, livePrice);
  const technicals = analyzeIntradayTechnicals(candles15m, candles1h, livePrice);
  const fairValue = analyzeFairValueBasis(selectedInstrument, livePrice, realtimeQuote);
  const macro = analyzeMacroPulse(realtimeQuote);

  const factorRows: IntradaySignalFactorRow[] = [
    {
      id: 'domObi',
      label: 'Стакан DOM (Т-Банк OBI)',
      weightPct: session.weights.domObi,
      score: dom.score,
      signal: dom.signal,
      detail: `OBI Top-3: ${dom.obiTop3Pct >= 0 ? '+' : ''}${dom.obiTop3Pct}% · Спред: ${dom.spreadBps} б.п.`,
    },
    {
      id: 'technicals',
      label: 'Тренд & Импульс (15m/1h)',
      weightPct: session.weights.technicals,
      score: technicals.techMomentumScore,
      signal: technicals.techSignal,
      detail: `EMA9/21: 15m ${technicals.emaTrend15m} / 1h ${technicals.emaTrend1h} · RSI15: ${technicals.rsi15m}`,
    },
    {
      id: 'vwap',
      label: 'Сессионный VWAP & Объем',
      weightPct: session.weights.vwap,
      score: technicals.vwapMeanRevScore,
      signal: technicals.vwapSignal,
      detail: `Откл. VWAP: ${technicals.vwapDeviationPct >= 0 ? '+' : ''}${technicals.vwapDeviationPct}% (${technicals.vwapZScore}σ) · RVOL ${technicals.rvol}x`,
    },
    {
      id: 'fairValueBasis',
      label: 'Базис MOEX ↔ COMEX',
      weightPct: session.weights.fairValueBasis,
      score: fairValue.score,
      signal: fairValue.signal,
      detail: `Базис: ${fairValue.basisPct >= 0 ? '+' : ''}${fairValue.basisPct}% (Fair: ${fairValue.fairValueNative})`,
    },
    {
      id: 'macroPulse',
      label: 'Макро-импульс (DXY · 10Y · Au)',
      weightPct: session.weights.macroPulse,
      score: macro.score,
      signal: macro.signal,
      detail: `DXY ${macro.dxyChange1hPct >= 0 ? '+' : ''}${macro.dxyChange1hPct}% · US10Y ${macro.tnxYield}% · Au ${macro.goldChange1hPct >= 0 ? '+' : ''}${macro.goldChange1hPct}%`,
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
    Math.abs(rawComposite) < 12 || (confluenceAligned < 3 && Math.abs(rawComposite) < 22);

  let verdict: IntradaySignalReport['verdict'] = 'NO_TRADE_CHOP';
  let verdictLabel = 'Флэт / Шум (Вне рынка)';
  if (!isNoTradeZone) {
    if (rawComposite >= 36 && confluenceAligned >= 4) {
      verdict = 'STRONG_BUY';
      verdictLabel = 'Сильный сигнал BUY';
    } else if (rawComposite >= 12) {
      verdict = 'BUY';
      verdictLabel = 'Умеренный сигнал BUY';
    } else if (rawComposite <= -36 && confluenceAligned >= 4) {
      verdict = 'STRONG_SELL';
      verdictLabel = 'Сильный сигнал SELL';
    } else if (rawComposite <= -12) {
      verdict = 'SELL';
      verdictLabel = 'Умеренный сигнал SELL';
    }
  }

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
    technicals,
    fairValue,
    macro,
    backtest,
    factors: factorRows,
  };
}
