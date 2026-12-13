import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Globe2, MapPin } from "lucide-react";
import { TRANSLATIONS } from "../i18n";
import type { CountryVisitItem, Lang } from "../types";
import { countryCodeToFlag, getCountryDisplayName } from "../utils/country";
import { MascotImage } from "./BrandMark";

interface CountriesCardProps {
  lang: Lang;
  countries: CountryVisitItem[];
  visitorCountry: string | null;
  loading: boolean;
}

const DEFAULT_VISIBLE_COUNT = 10;

export function CountriesCard({
  lang,
  countries,
  visitorCountry,
  loading,
}: CountriesCardProps) {
  const [expanded, setExpanded] = useState(false);
  const t = TRANSLATIONS[lang].countries;

  // Merge backend records with local visitor country so even before GAS v1.3.0
  // is deployed (or on first ever visit), the visitor sees their country cleanly.
  const displayList = useMemo<CountryVisitItem[]>(() => {
    const clean = countries
      .filter((item) => /^[A-Z]{2}$/.test(item.code) && item.visits > 0)
      .map((item) => ({ ...item }));

    if (visitorCountry && !clean.some((item) => item.code === visitorCountry)) {
      clean.push({ code: visitorCountry, visits: 1 });
    }

    clean.sort((a, b) => {
      if (b.visits !== a.visits) return b.visits - a.visits;
      return a.code.localeCompare(b.code);
    });

    return clean;
  }, [countries, visitorCountry]);

  if (!loading && displayList.length === 0 && !visitorCountry) {
    return null;
  }

  const hasMore = displayList.length > DEFAULT_VISIBLE_COUNT;
  const visibleItems = expanded
    ? displayList
    : displayList.slice(0, DEFAULT_VISIBLE_COUNT);

  const visitorName = visitorCountry
    ? getCountryDisplayName(visitorCountry, lang)
    : null;
  const visitorFlag = visitorCountry ? countryCodeToFlag(visitorCountry) : null;

  return (
    <section
      aria-label={t.sectionAria}
      className="clay-card px-4 py-4 sm:px-6 sm:py-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <MascotImage
            src="/assets/aistudio/mascot_expedia_cutout.png"
            alt={t.kicker}
            transparentBg
            className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-[0_6px_12px_rgba(133,98,138,0.16)]"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5 text-[#2C7FD9] shrink-0" />
              <p className="text-[11px] font-extrabold tracking-wider text-[#2C7FD9] uppercase">
                {t.kicker}
              </p>
            </div>
            <h2 className="mt-0.5 text-sm sm:text-base font-extrabold text-[#352B42] leading-snug">
              {loading && displayList.length === 0
                ? t.titleEmpty
                : displayList.length > 0
                  ? t.title(displayList.length)
                  : t.emptyHint}
            </h2>
          </div>
        </div>

        {visitorCountry && visitorName && visitorFlag && (
          <div className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-[#FFF4F8] border border-[#FAD6E3] text-xs font-bold text-[#9E3559] shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#E0527B] shrink-0" />
            <span className="text-[#8E7B96] font-semibold">
              {t.connectedFrom}:
            </span>
            <span aria-hidden="true" className="text-sm leading-none">
              {visitorFlag}
            </span>
            <span>{visitorName}</span>
          </div>
        )}
      </div>

      {loading && displayList.length === 0 ? (
        <div className="mt-3.5 flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-8 w-24 rounded-xl bg-[#F4EDF8] animate-pulse"
            />
          ))}
        </div>
      ) : (
        displayList.length > 0 && (
          <div className="mt-3.5">
            <div className="flex flex-wrap gap-2">
              {visibleItems.map((item) => {
                const isVisitor = item.code === visitorCountry;
                const flag = countryCodeToFlag(item.code);
                const name = getCountryDisplayName(item.code, lang);
                return (
                  <div
                    key={item.code}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs transition-colors ${
                      isVisitor
                        ? "bg-gradient-to-b from-[#FFF3F7] to-[#FFE7F0] border border-[#F7BED1] text-[#8E2B4E] shadow-[0_4px_10px_-6px_rgba(240,126,162,0.5),inset_0_1px_2px_rgba(255,255,255,0.9)]"
                        : "bg-[#FAF7FD] border border-[#ECE2F5] text-[#4B3F5C]"
                    }`}
                  >
                    <span aria-hidden="true" className="text-sm leading-none">
                      {flag}
                    </span>
                    <span className="font-bold">{name}</span>
                    <span
                      className={`tabular-nums font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                        isVisitor
                          ? "bg-white/85 text-[#D84A74]"
                          : "bg-white text-[#7A6B91]"
                      }`}
                    >
                      {item.visits.toLocaleString()}
                      {t.visitUnit ? ` ${t.visitUnit}` : ""}
                    </span>
                  </div>
                );
              })}
            </div>

            {hasMore && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#6B54A8] hover:text-[#4F3B89] transition-colors cursor-pointer"
              >
                <span>
                  {expanded ? t.collapse : t.showAll(displayList.length)}
                </span>
                {expanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        )
      )}
    </section>
  );
}
