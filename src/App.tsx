/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';

type JudgmentStatus = '목표 달성' | '목표 근접' | '목표 미달';

interface EvaluationResult {
  targetSales: number;
  currentSales: number;
  additionalSales: number;
  expectedTotal: number;
  judgment: JudgmentStatus;
  shortfall: number;
  achievementRate: number;
}

function roundClean(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function formatAmount(value: number): string {
  return value.toLocaleString('ko-KR', { maximumFractionDigits: 4 });
}

function parseNonNegativeNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

export default function App() {
  const [targetInput, setTargetInput] = useState('');
  const [currentInput, setCurrentInput] = useState('');
  const [additionalInput, setAdditionalInput] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const target = parseNonNegativeNumber(targetInput);
    const current = parseNonNegativeNumber(currentInput);
    const additional = parseNonNegativeNumber(additionalInput);

    if (target === null || current === null || additional === null) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const expectedTotal = roundClean(current + additional);

    let judgment: JudgmentStatus;
    if (expectedTotal >= target) {
      judgment = '목표 달성';
    } else if (roundClean(expectedTotal * 10) >= roundClean(target * 9)) {
      judgment = '목표 근접';
    } else {
      judgment = '목표 미달';
    }

    const shortfall = judgment === '목표 달성' ? 0 : roundClean(target - expectedTotal);
    const achievementRate =
      target === 0 ? (expectedTotal >= 0 ? 100 : 0) : (expectedTotal / target) * 100;

    setErrorMessage(null);
    setResult({
      targetSales: target,
      currentSales: current,
      additionalSales: additional,
      expectedTotal,
      judgment,
      shortfall,
      achievementRate,
    });
  };

  const handleReset = () => {
    setTargetInput('');
    setCurrentInput('');
    setAdditionalInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const statusConfig = result
    ? {
        '목표 달성': {
          surfaceClass: 'bg-emerald-50 border-emerald-200',
          titleClass: 'text-emerald-800',
          accentTextClass: 'text-emerald-700',
          barColorClass: 'bg-emerald-600',
          Icon: CheckCircle2,
          description: '예상 총매출이 월 목표 매출 이상으로 목표를 달성했습니다.',
        },
        '목표 근접': {
          surfaceClass: 'bg-amber-50 border-amber-200',
          titleClass: 'text-amber-800',
          accentTextClass: 'text-amber-700',
          barColorClass: 'bg-amber-500',
          Icon: TrendingUp,
          description: '예상 총매출이 월 목표 매출의 90% 이상에 도달했습니다.',
        },
        '목표 미달': {
          surfaceClass: 'bg-red-50 border-red-200',
          titleClass: 'text-red-800',
          accentTextClass: 'text-red-700',
          barColorClass: 'bg-red-600',
          Icon: AlertTriangle,
          description: '예상 총매출이 월 목표 매출의 90% 미만입니다.',
        },
      }[result.judgment]
    : null;

  const progressCurrentPct =
    result && result.targetSales > 0
      ? Math.min(100, (result.currentSales / result.targetSales) * 100)
      : result && result.expectedTotal >= 0
        ? 100
        : 0;

  const progressAdditionalPct =
    result && result.targetSales > 0
      ? Math.min(
          Math.max(0, 100 - progressCurrentPct),
          (result.additionalSales / result.targetSales) * 100
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Title Row with Required Title & Creator Attribution */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 truncate">
            월 목표 매출 달성 판정기 (C형)
          </h1>
          <span className="text-xs sm:text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자 : 신예지
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Panel: Inputs */}
          <section
            aria-label="매출 입력"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
          >
            <form onSubmit={handleCalculate} noValidate className="flex flex-col h-full">
              <div className="flex items-baseline justify-between pb-4 mb-6 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">매출 실적 입력</h2>
                <span className="text-xs text-slate-500">단위: 만원</span>
              </div>

              <div className="space-y-5 flex-1">
                <div>
                  <label
                    htmlFor="target-sales"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    월 목표 매출
                  </label>
                  <div className="relative">
                    <input
                      id="target-sales"
                      name="targetSales"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      value={targetInput}
                      onChange={(e) => setTargetInput(e.target.value)}
                      placeholder="예: 5000"
                      className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-num text-right text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="current-sales"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    현재 달성 매출
                  </label>
                  <div className="relative">
                    <input
                      id="current-sales"
                      name="currentSales"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      placeholder="예: 3200"
                      className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-num text-right text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="additional-sales"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    추가 계약 매출
                  </label>
                  <div className="relative">
                    <input
                      id="additional-sales"
                      name="additionalSales"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      value={additionalInput}
                      onChange={(e) => setAdditionalInput(e.target.value)}
                      placeholder="예: 1500"
                      className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-num text-right text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500">
                      만원
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-slate-100 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 h-11 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                >
                  <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>계산하기</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-11 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>
            </form>
          </section>

          {/* Right Panel: Evaluation & Summary */}
          <section
            aria-label="판정 결과"
            aria-live="polite"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
          >
            {errorMessage ? (
              <div className="flex-1 flex flex-col justify-center">
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-6 flex items-start gap-3.5"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-base font-semibold text-red-800">{errorMessage}</p>
                    <p className="mt-1 text-sm text-red-700">
                      월 목표 매출, 현재 달성 매출, 추가 계약 매출은 빈칸이나 음수 없이 0 이상의 숫자로 입력해 주세요.
                    </p>
                  </div>
                </div>
              </div>
            ) : result && statusConfig ? (
              <div className="flex flex-col h-full justify-between space-y-6">
                {/* Judgment & Expected Total Header */}
                <div>
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                    <h2 className="text-base font-semibold text-slate-900">판정 결과</h2>
                    <span className="text-xs text-slate-500 font-mono-num">
                      달성률 {result.achievementRate.toFixed(1)}%
                    </span>
                  </div>

                  <div className={`rounded-lg border p-5 ${statusConfig.surfaceClass}`}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-slate-600 mb-1">판정</p>
                        <div className={`flex items-center gap-2 ${statusConfig.titleClass}`}>
                          <statusConfig.Icon className="w-6 h-6 shrink-0" aria-hidden="true" />
                          <span className="text-2xl font-bold tracking-tight">
                            {result.judgment}
                          </span>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xs font-medium text-slate-600 mb-1">예상 총매출</p>
                        <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono-num">
                          {formatAmount(result.expectedTotal)}
                          <span className="text-base font-semibold text-slate-600 ml-1">만원</span>
                        </p>
                      </div>
                    </div>

                    <p className={`mt-3 text-sm ${statusConfig.accentTextClass}`}>
                      {statusConfig.description}
                    </p>

                    {result.judgment !== '목표 달성' && (
                      <div className="mt-4 pt-3.5 border-t border-black/10 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-600">부족분 안내</span>
                        <span className={`text-sm font-bold font-mono-num ${statusConfig.titleClass}`}>
                          목표까지 {formatAmount(result.shortfall)}만원 부족
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar against Target */}
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-slate-800 inline-block" aria-hidden="true" />
                        현재 달성
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" aria-hidden="true" />
                        추가 계약
                      </span>
                    </div>
                    <span className="font-mono-num text-slate-500">90% 근접 기준</span>
                  </div>

                  <div className="relative h-3.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/80">
                    <div className="flex h-full w-full">
                      <div
                        className="h-full bg-slate-800 transition-all duration-200"
                        style={{ width: `${progressCurrentPct}%` }}
                      />
                      <div
                        className="h-full bg-blue-600 transition-all duration-200"
                        style={{ width: `${progressAdditionalPct}%` }}
                      />
                    </div>
                    {/* 90% reference marker */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-500/90"
                      style={{ left: '90%' }}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Numeric Breakdown Ledger */}
                <div className="border-t border-slate-100 pt-4">
                  <dl className="divide-y divide-slate-100 text-sm">
                    <div className="py-2.5 flex items-center justify-between">
                      <dt className="text-slate-600">월 목표 매출</dt>
                      <dd className="font-mono-num font-medium text-slate-900">
                        {formatAmount(result.targetSales)}만원
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between">
                      <dt className="text-slate-600">현재 달성 매출</dt>
                      <dd className="font-mono-num font-medium text-slate-900">
                        {formatAmount(result.currentSales)}만원
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between">
                      <dt className="text-slate-600">추가 계약 매출</dt>
                      <dd className="font-mono-num font-medium text-blue-700">
                        + {formatAmount(result.additionalSales)}만원
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between">
                      <dt className="font-semibold text-slate-900">예상 총매출</dt>
                      <dd className="font-mono-num font-bold text-slate-900">
                        {formatAmount(result.expectedTotal)}만원
                      </dd>
                    </div>
                    {result.judgment !== '목표 달성' && (
                      <div className="py-2.5 flex items-center justify-between">
                        <dt className="font-medium text-slate-600">목표까지 부족액</dt>
                        <dd className={`font-mono-num font-semibold ${statusConfig.accentTextClass}`}>
                          {formatAmount(result.shortfall)}만원
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>
            ) : (
              /* Initial Empty / Reference State */
              <div className="flex flex-col h-full justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                    <h2 className="text-base font-semibold text-slate-900">판정 기준 및 안내</h2>
                    <span className="text-xs text-slate-500">계산 대기 중</span>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    왼쪽 입력칸에 <span className="font-medium text-slate-900">월 목표 매출</span>,{' '}
                    <span className="font-medium text-slate-900">현재 달성 매출</span>,{' '}
                    <span className="font-medium text-slate-900">추가 계약 매출</span>을 입력한 뒤{' '}
                    <span className="font-medium text-slate-900">계산하기</span> 버튼을 눌러 주세요.
                  </p>

                  <div className="mt-5 rounded-lg bg-slate-50 border border-slate-200/80 px-4 py-3 text-sm text-slate-700">
                    <span className="font-medium text-slate-900">계산식</span>
                    <span className="mx-2 text-slate-400">·</span>
                    <span>예상 총매출 = 현재 달성 매출 + 추가 계약 매출</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-semibold text-slate-500 mb-3">달성 판정 기준</h3>
                  <dl className="divide-y divide-slate-100 text-sm">
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="font-semibold text-emerald-700">목표 달성</dt>
                      <dd className="text-slate-600 text-right">
                        예상 총매출 ≥ 월 목표 매출 (100% 이상)
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="font-semibold text-amber-700">목표 근접</dt>
                      <dd className="text-slate-600 text-right">
                        월 목표 매출의 90% 이상 ~ 100% 미만
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="font-semibold text-red-700">목표 미달</dt>
                      <dd className="text-slate-600 text-right">
                        월 목표 매출의 90% 미만
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
