"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Lang = "en" | "ar";
type Theme = "dark" | "light";

export const translations = {
  en: {
    globalIntelligence: "Global Intelligence",
    title: "World Countries Dashboard",
    subtitle: "Real-time analytics from REST Countries API",
    totalCountries: "Total Countries",
    worldPopulation: "World Population",
    totalArea: "Total Area",
    regions: "Regions",
    worldwide: "Worldwide",
    people: "8B+ people",
    landCoverage: "Land coverage",
    continents: "Continents",
    populationByRegion: "Population by Region",
    populationByRegionSub: "Total inhabitants per continent",
    countriesDistribution: "Countries Distribution",
    countriesDistributionSub: "Number of countries per region",
    top10Populated: "Top 10 Most Populated",
    top10PopulatedSub: "Countries with highest population",
    top10Area: "Top 10 Largest by Area",
    top10AreaSub: "Countries with biggest land area (km²)",
    regionOverview: "Region Overview",
    countriesCount: "countries",
    allCountries: "All Countries",
    searchPlaceholder: "🔍  Search country...",
    allRegions: "All Regions",
    results: "results",
    pageof: (p: number, t: number) => `Page ${p} of ${t}`,
    prev: "← Prev",
    next: "Next →",
    colRank: "#",
    colCountry: "Country",
    colRegion: "Region",
    colPopulation: "Population",
    colArea: "Area (km²)",
    colDensity: "Density",
    loading: "Loading countries data...",
    regionNames: {
      Africa: "Africa",
      Americas: "Americas",
      Asia: "Asia",
      Europe: "Europe",
      Oceania: "Oceania",
      Antarctic: "Antarctic",
    },
  },
  ar: {
    globalIntelligence: "استخبارات عالمية",
    title: "لوحة تحكم دول العالم",
    subtitle: "تحليلات فورية من REST Countries API",
    totalCountries: "إجمالي الدول",
    worldPopulation: "سكان العالم",
    totalArea: "المساحة الكلية",
    regions: "الأقاليم",
    worldwide: "حول العالم",
    people: "+٨ مليار شخص",
    landCoverage: "مساحة اليابسة",
    continents: "قارات",
    populationByRegion: "السكان حسب الإقليم",
    populationByRegionSub: "إجمالي السكان لكل قارة",
    countriesDistribution: "توزيع الدول",
    countriesDistributionSub: "عدد الدول لكل إقليم",
    top10Populated: "أكثر ١٠ دول سكاناً",
    top10PopulatedSub: "الدول ذات أعلى عدد سكان",
    top10Area: "أكبر ١٠ دول مساحةً",
    top10AreaSub: "الدول ذات أكبر مساحة أرضية (كم²)",
    regionOverview: "نظرة عامة على الأقاليم",
    countriesCount: "دولة",
    allCountries: "جميع الدول",
    searchPlaceholder: "🔍  ابحث عن دولة...",
    allRegions: "جميع الأقاليم",
    results: "نتيجة",
    pageof: (p: number, t: number) => `صفحة ${p} من ${t}`,
    prev: "السابق →",
    next: "← التالي",
    colRank: "#",
    colCountry: "الدولة",
    colRegion: "الإقليم",
    colPopulation: "السكان",
    colArea: "المساحة (كم²)",
    colDensity: "الكثافة",
    loading: "جاري تحميل بيانات الدول...",
    regionNames: {
      Africa: "أفريقيا",
      Americas: "الأمريكتان",
      Asia: "آسيا",
      Europe: "أوروبا",
      Oceania: "أوقيانوسيا",
      Antarctic: "القطب الجنوبي",
    },
  },
} as const;

type Translations = typeof translations.en;

type AppContextType = {
  lang: Lang;
  theme: Theme;
  t: Translations;
  toggleLang: () => void;
  toggleTheme: () => void;
  isDark: boolean;
  isRTL: boolean;
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  const [theme, setTheme] = useState<Theme>("dark");

  const isDark = theme === "dark";
  const isRTL = lang === "ar";

  useEffect(() => {
    const html = document.documentElement;
    html.dir = isRTL ? "rtl" : "ltr";
    html.lang = lang;
  }, [lang, isRTL]);

  const toggleLang = () => setLang((l) => (l === "en" ? "ar" : "en"));
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <AppContext.Provider
      value={{
        lang,
        theme,
        t: translations[lang] as Translations,
        toggleLang,
        toggleTheme,
        isDark,
        isRTL,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
