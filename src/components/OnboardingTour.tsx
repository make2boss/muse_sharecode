import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import { TRANSLATIONS } from "../i18n";
import type { Lang } from "../types";
import { MascotFaceIcon } from "./BrandMark";

export const ONBOARDING_TOUR_STORAGE_KEY = "muse_relay_tour_seen_v1";

interface OnboardingTourProps {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const STEP_SELECTORS = [
  "#claim",
  '[data-tour="report-btn"], #claim',
  '[data-tour="join-muse"]',
  "#submit",
  "#queue",
] as const;

function findTargetElement(selector: string): HTMLElement | null {
  const candidates = selector.split(",").map((s) => s.trim());
  for (const sel of candidates) {
    const el = document.querySelector<HTMLElement>(sel);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return el;
      }
    }
  }
  return null;
}

export function OnboardingTour({ lang, open, onClose }: OnboardingTourProps) {
  const t = TRANSLATIONS[lang].tour;
  const steps = t.steps;
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1024,
    height: typeof window !== "undefined" ? window.innerHeight : 768,
  }));
  const cardRef = useRef<HTMLDivElement | null>(null);

  const currentStep = steps[stepIndex] ?? steps[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  const updateMeasurement = useCallback(() => {
    if (!open) return;
    setViewport({
      width: window.innerWidth,
      height: window.innerHeight,
    });
    const selector = STEP_SELECTORS[stepIndex] ?? STEP_SELECTORS[0];
    const el = findTargetElement(selector);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    const pad = 8;
    setTargetRect({
      top: Math.max(8, rect.top - pad),
      left: Math.max(8, rect.left - pad),
      width: Math.min(window.innerWidth - 16, rect.width + pad * 2),
      height: Math.min(window.innerHeight - 16, rect.height + pad * 2),
    });
  }, [open, stepIndex]);

  useEffect(() => {
    if (!open) {
      setStepIndex(0);
      return;
    }

    const selector = STEP_SELECTORS[stepIndex] ?? STEP_SELECTORS[0];
    const el = findTargetElement(selector);
    if (el) {
      const rect = el.getBoundingClientRect();
      const needsScroll =
        rect.top < 76 || rect.bottom > window.innerHeight - 140;
      if (needsScroll) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    const rafId = window.requestAnimationFrame(updateMeasurement);
    const settleTimer = window.setTimeout(updateMeasurement, 360);

    window.addEventListener("resize", updateMeasurement);
    window.addEventListener("scroll", updateMeasurement, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("resize", updateMeasurement);
      window.removeEventListener("scroll", updateMeasurement);
    };
  }, [open, stepIndex, updateMeasurement]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight" && !isLast) {
        setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === "ArrowLeft" && !isFirst) {
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isFirst, isLast, steps.length, onClose]);

  const [desktopCardTop, setDesktopCardTop] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!open || viewport.width < 640 || !targetRect) {
      setDesktopCardTop(null);
      return;
    }
    const estimatedCardHeight = cardRef.current?.offsetHeight || 240;
    const spaceBelow =
      viewport.height - (targetRect.top + targetRect.height) - 20;
    const spaceAbove = targetRect.top - 20;

    if (spaceBelow >= estimatedCardHeight) {
      setDesktopCardTop(targetRect.top + targetRect.height + 14);
    } else if (spaceAbove >= estimatedCardHeight) {
      setDesktopCardTop(
        Math.max(16, targetRect.top - estimatedCardHeight - 14)
      );
    } else {
      setDesktopCardTop(
        Math.max(16, viewport.height - estimatedCardHeight - 20)
      );
    }
  }, [open, targetRect, viewport.width, viewport.height, stepIndex]);

  if (!open) return null;

  const isMobile = viewport.width < 640;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-tour-title"
      className="fixed inset-0 z-50"
    >
      {/* 背景點擊可略過；若有聚焦區塊則以聚光燈陰影挖空高亮 */}
      {targetRect ? (
        <>
          <div
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-transparent cursor-pointer"
          />
          <div
            aria-hidden="true"
            style={{
              top: `${targetRect.top}px`,
              left: `${targetRect.left}px`,
              width: `${targetRect.width}px`,
              height: `${targetRect.height}px`,
              boxShadow: "0 0 0 9999px rgba(42, 31, 58, 0.56)",
            }}
            className="fixed rounded-3xl ring-3 ring-[#FF85A1] ring-offset-2 ring-offset-white/80 pointer-events-none transition-all duration-300 ease-out"
          />
        </>
      ) : (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 bg-[#2A1F3A]/56 backdrop-blur-[1px]"
        />
      )}

      {/* 導覽氣泡小卡：手機固定底部好單手點擊；桌機依目標位置智慧上下避讓 */}
      <div
        ref={cardRef}
        style={
          !isMobile && desktopCardTop !== null
            ? {
                top: `${desktopCardTop}px`,
                left: "50%",
                transform: "translateX(-50%)",
              }
            : undefined
        }
        className={`fixed z-10 bg-white border-2 border-[#F5DCE8] rounded-[1.75rem] p-5 shadow-[0_22px_48px_-12px_rgba(53,43,66,0.38),inset_0_2px_4px_rgba(255,255,255,0.95)] transition-all duration-200 ${
          isMobile
            ? "bottom-3 left-3 right-3 max-h-[75vh] overflow-y-auto"
            : "w-[min(92vw,440px)]"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <MascotFaceIcon className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 text-[11px] font-extrabold tracking-wider text-[#E0527B] uppercase">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>
                  {t.badge} · {stepIndex + 1} / {steps.length}
                </span>
              </div>
              <h3
                id="onboarding-tour-title"
                className="mt-0.5 text-base sm:text-lg font-extrabold text-[#352B42] leading-snug"
              >
                {currentStep.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            title={t.skip}
            className="p-1.5 rounded-xl text-[#8D7F9E] hover:text-[#352B42] hover:bg-[#F7EEF5] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#574C66]">
          {currentStep.description}
        </p>

        {/* 步驟進度點 */}
        <div className="mt-4 flex items-center justify-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`${idx + 1} / ${steps.length}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === stepIndex
                  ? "w-6 bg-[#FF7E9D]"
                  : "w-2 bg-[#EADCE8] hover:bg-[#D8C3D6]"
              }`}
            />
          ))}
        </div>

        {/* 操作按鈕列 */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-[#827494] hover:text-[#352B42] px-2 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.skip}
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="clay-btn clay-btn-lavender min-h-[40px] inline-flex items-center gap-1 px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>{t.prev}</span>
              </button>
            )}

            {isLast ? (
              <button
                type="button"
                onClick={onClose}
                className="clay-btn clay-btn-primary min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>{t.finish}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setStepIndex((i) => Math.min(steps.length - 1, i + 1))
                }
                className="clay-btn clay-btn-primary min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <span>{t.next}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
