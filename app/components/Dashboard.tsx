"use client";

import { useEffect, useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area,
} from "recharts";
import { useApp } from "../contexts/AppContext";

type Country = {
  name: { common: string };
  region: string;
  area: number;
  population: number;
};

const REGION_COLORS: Record<string, string> = {
  Africa: "#f59e0b",
  Americas: "#3b82f6",
  Asia: "#10b981",
  Europe: "#8b5cf6",
  Oceania: "#ec4899",
  Antarctic: "#64748b",
};

const fmt = (n: number) =>
  n >= 1_000_000_000
    ? (n / 1_000_000_000).toFixed(1) + "B"
    : n >= 1_000_000
    ? (n / 1_000_000).toFixed(1) + "M"
    : n >= 1_000
    ? (n / 1_000).toFixed(1) + "K"
    : n.toLocaleString();

type TooltipPayloadItem = { name: string; value: number; color: string };
type TooltipProps = { active?: boolean; payload?: TooltipPayloadItem[]; label?: string; isDark: boolean };

function CustomTooltip({ active, payload, label, isDark }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      dir="ltr"
      style={{
        background: isDark ? "rgba(15,17,23,0.95)" : "rgba(255,255,255,0.97)",
        border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "#e5e7eb"}`,
        color: isDark ? "white" : "#111827",
      }}
      className="rounded-xl px-4 py-3 shadow-2xl backdrop-blur"
    >
      <p className="text-sm font-semibold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-xs" style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{fmt(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

// insetInlineEnd = right في LTR, left في RTL — تلقائياً بدون شرط
function StatCard({ label, value, sub, gradient, icon }: {
  label: string; value: string; sub?: string; gradient: string; icon: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-xl ${gradient}`}>
      <div
        className="absolute text-7xl opacity-20 select-none"
        style={{ top: "-1rem", insetInlineEnd: "-1rem" }}
      >
        {icon}
      </div>
      <p style={{ textAlign: "start" }} className="text-sm font-medium opacity-80">{label}</p>
      <p style={{ textAlign: "start" }} className="mt-1 text-3xl font-extrabold tracking-tight">{value}</p>
      {sub && <p style={{ textAlign: "start" }} className="mt-1 text-xs opacity-70">{sub}</p>}
    </div>
  );
}

function ChartCard({ title, sub, children, isDark }: {
  title: string; sub: string; children: React.ReactNode; isDark: boolean;
}) {
  return (
    <div className={`rounded-2xl p-6 border shadow-xl transition-colors ${
      isDark ? "bg-[#1a1d2e] border-white/5" : "bg-white border-gray-200 shadow-md"
    }`}>
      <h2 style={{ textAlign: "start" }} className={`text-lg font-bold mb-1 ${isDark ? "text-white" : "text-gray-900"}`}>
        {title}
      </h2>
      <p style={{ textAlign: "start" }} className={`text-xs mb-5 ${isDark ? "text-gray-500" : "text-gray-400"}`}>{sub}</p>
      {/* الرسوم البيانية تبقى LTR دائماً */}
      <div dir="ltr">{children}</div>
    </div>
  );
}

export default function Dashboard() {
  const { t, isDark, isRTL, toggleLang, toggleTheme, lang } = useApp();
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("All");
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  useEffect(() => {
    fetch("https://restcountries.com/v3.1/all?fields=name,population,area,region")
      .then((r) => r.json())
      .then((data) => { setCountries(data); setLoading(false); });
  }, []);

  const gridColor = isDark ? "#ffffff08" : "#e5e7eb";
  const tickColor = isDark ? "#9ca3af" : "#6b7280";
  const tooltipProps = { content: <CustomTooltip isDark={isDark} /> };

  const regions = useMemo(() => [...new Set(countries.map((c) => c.region))], [countries]);

  const regionStats = useMemo(() =>
    regions.map((r) => {
      const group = countries.filter((c) => c.region === r);
      return {
        region: t.regionNames[r as keyof typeof t.regionNames] ?? r,
        regionKey: r,
        countries: group.length,
        population: group.reduce((s, c) => s + c.population, 0),
        area: group.reduce((s, c) => s + c.area, 0),
      };
    }).sort((a, b) => b.population - a.population),
  [countries, regions, t]);

  const top10Pop = useMemo(() =>
    [...countries].sort((a, b) => b.population - a.population).slice(0, 10)
      .map((c) => ({ name: c.name.common, population: c.population })),
  [countries]);

  const top10Area = useMemo(() =>
    [...countries].sort((a, b) => b.area - a.area).slice(0, 10)
      .map((c) => ({ name: c.name.common, area: c.area })),
  [countries]);

  const filtered = useMemo(() =>
    countries
      .filter((c) =>
        c.name.common.toLowerCase().includes(search.toLowerCase()) &&
        (regionFilter === "All" || c.region === regionFilter)
      )
      .sort((a, b) => b.population - a.population),
  [countries, search, regionFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPopulation = useMemo(() => countries.reduce((s, c) => s + c.population, 0), [countries]);
  const totalArea = useMemo(() => countries.reduce((s, c) => s + c.area, 0), [countries]);

  if (loading) {
    return (
      <main
        dir={isRTL ? "rtl" : "ltr"}
        className={`min-h-screen flex flex-col items-center justify-center gap-4 transition-colors ${
          isDark ? "bg-[#0f1117]" : "bg-slate-50"
        }`}
      >
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className={isDark ? "text-gray-400 text-lg font-medium" : "text-gray-500 text-lg font-medium"}>
          {t.loading}
        </p>
      </main>
    );
  }

  return (
    // dir على الـ main يُورَّث لكل العناصر الداخلية
    <main
      dir={isRTL ? "rtl" : "ltr"}
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? "bg-[#0f1117]" : "bg-slate-100"
      }`}
    >
      {/* Header */}
      <header
        style={{
          position: "relative",
          overflow: "hidden",
          background: isDark
            ? "linear-gradient(135deg, #0a0f1e 0%, #0d1b3e 40%, #0f0a2e 70%, #1a0a2e 100%)"
            : "linear-gradient(135deg, #1e3a8a 0%, #3730a3 40%, #6d28d9 70%, #7c3aed 100%)",
          paddingBottom: "0",
        }}
      >
        {/* Animated glow orbs */}
        <div style={{
          position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none",
        }}>
          <div style={{
            position: "absolute", width: 600, height: 600, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)",
            top: -200, left: -100,
            animation: "pulse 6s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute", width: 500, height: 500, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)",
            top: -150, right: -80,
            animation: "pulse 8s ease-in-out infinite 2s",
          }} />
          <div style={{
            position: "absolute", width: 300, height: 300, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)",
            bottom: 0, left: "40%",
            animation: "pulse 7s ease-in-out infinite 1s",
          }} />
        </div>

        {/* Grid pattern */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.06,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }} />

        {/* Shine line */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 1,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
        }} />

        <div style={{ position: "relative", maxWidth: 1280, margin: "0 auto", padding: "36px 24px 0" }}>
          {/* Top row: badge + controls */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
            {/* Badge */}
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 999, padding: "6px 16px",
              backdropFilter: "blur(12px)",
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: "50%",
                background: "#4ade80",
                boxShadow: "0 0 8px #4ade80",
                display: "inline-block",
                animation: "pulse 2s ease-in-out infinite",
              }} />
              <span style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, fontWeight: 600, letterSpacing: isRTL ? "normal" : "0.08em" }}>
                {t.globalIntelligence}
              </span>
            </div>

            {/* Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button
                onClick={toggleLang}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "8px 18px", borderRadius: 12,
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "white", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", backdropFilter: "blur(12px)",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.15)")}
                onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
              >
                <span style={{ fontSize: 16 }}>{lang === "en" ? "🇸🇦" : "🇺🇸"}</span>
                {lang === "en" ? "عربي" : "English"}
              </button>

              <button
                onClick={toggleTheme}
                style={{
                  width: 40, height: 40, borderRadius: 12, fontSize: 18,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  cursor: "pointer", backdropFilter: "blur(12px)",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.15)")}
                onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
              >
                {isDark ? "☀️" : "🌙"}
              </button>
            </div>
          </div>

          {/* Main title area */}
          <div style={{ textAlign: isRTL ? "right" : "left", paddingBottom: 40 }}>
            {/* Icon + title */}
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 16, flexDirection: isRTL ? "row-reverse" : "row", justifyContent: isRTL ? "flex-end" : "flex-start" }}>
              {/* Globe icon with glow */}
              <div style={{
                width: 72, height: 72, borderRadius: 20, flexShrink: 0,
                background: "linear-gradient(135deg, rgba(99,102,241,0.4), rgba(139,92,246,0.4))",
                border: "1px solid rgba(255,255,255,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 34, backdropFilter: "blur(12px)",
                boxShadow: "0 0 40px rgba(99,102,241,0.4), inset 0 1px 0 rgba(255,255,255,0.15)",
              }}>
                🌍
              </div>
              <div>
                <h1 style={{
                  fontSize: "clamp(28px, 5vw, 52px)",
                  fontWeight: 900,
                  lineHeight: 1.1,
                  background: "linear-gradient(135deg, #ffffff 0%, #c7d2fe 50%, #a5b4fc 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  letterSpacing: isRTL ? "normal" : "-0.02em",
                  margin: 0,
                }}>
                  {t.title}
                </h1>
              </div>
            </div>

            {/* Stats row inside header */}
            <div style={{
              display: "flex", gap: 12, flexWrap: "wrap",
              justifyContent: isRTL ? "flex-end" : "flex-start",
            }}>
              {[
                { label: t.totalCountries, value: countries.length, icon: "🌐" },
                { label: t.worldPopulation, value: fmt(totalPopulation), icon: "👥" },
                { label: t.totalArea, value: fmt(totalArea) + " km²", icon: "🗺️" },
                { label: t.regions, value: regions.length, icon: "📍" },
              ].map((s) => (
                <div key={s.label} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 14, padding: "10px 18px",
                  backdropFilter: "blur(12px)",
                  transition: "all 0.2s",
                  cursor: "default",
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
                >
                  <span style={{ fontSize: 18 }}>{s.icon}</span>
                  <div style={{ textAlign: isRTL ? "right" : "left" }}>
                    <div style={{ color: "white", fontWeight: 700, fontSize: 16, lineHeight: 1 }}>{s.value}</div>
                    <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 11, marginTop: 2 }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: 1,
          background: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.2)",
        }} />

        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.7; transform: scale(1.05); }
          }
        `}</style>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label={t.totalCountries} value={countries.length.toString()} sub={t.worldwide} gradient="bg-gradient-to-br from-blue-600 to-blue-800" icon="🌐" />
          <StatCard label={t.worldPopulation} value={fmt(totalPopulation)} sub={t.people} gradient="bg-gradient-to-br from-emerald-500 to-teal-700" icon="👥" />
          <StatCard label={t.totalArea} value={fmt(totalArea) + " km²"} sub={t.landCoverage} gradient="bg-gradient-to-br from-violet-600 to-purple-800" icon="🗺️" />
          <StatCard label={t.regions} value={regions.length.toString()} sub={t.continents} gradient="bg-gradient-to-br from-rose-500 to-pink-700" icon="📍" />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title={t.populationByRegion} sub={t.populationByRegionSub} isDark={isDark}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={regionStats} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="region" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={fmt} tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipProps} cursor={{ fill: isDark ? "#ffffff08" : "#00000008" }} />
                <Bar dataKey="population" name={t.colPopulation} radius={[6, 6, 0, 0]}>
                  {regionStats.map((r) => (
                    <Cell key={r.regionKey} fill={REGION_COLORS[r.regionKey] ?? "#60a5fa"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title={t.countriesDistribution} sub={t.countriesDistributionSub} isDark={isDark}>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={regionStats} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={3} dataKey="countries" nameKey="region">
                  {regionStats.map((r) => (
                    <Cell key={r.regionKey} fill={REGION_COLORS[r.regionKey] ?? "#60a5fa"} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip {...tooltipProps} />
                <Legend formatter={(v) => (
                  <span style={{ color: isDark ? "#d1d5db" : "#374151", fontSize: 12 }}>{v}</span>
                )} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title={t.top10Populated} sub={t.top10PopulatedSub} isDark={isDark}>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={top10Pop} margin={{ top: 0, right: 10, left: 0, bottom: 40 }}>
                <defs>
                  <linearGradient id="popGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" tick={{ fill: tickColor, fontSize: 10 }} angle={-30} textAnchor="end" axisLine={false} tickLine={false} />
                <YAxis tickFormatter={fmt} tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipProps} />
                <Area type="monotone" dataKey="population" name={t.colPopulation} stroke="#3b82f6" strokeWidth={2} fill="url(#popGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title={t.top10Area} sub={t.top10AreaSub} isDark={isDark}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={top10Area} layout="vertical" margin={{ top: 0, right: 30, left: 60, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" tickFormatter={fmt} tick={{ fill: tickColor, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} width={55} />
                <Tooltip {...tooltipProps} cursor={{ fill: isDark ? "#ffffff08" : "#00000008" }} />
                <Bar dataKey="area" name={t.colArea} radius={[0, 6, 6, 0]}>
                  {top10Area.map((_, i) => (
                    <Cell key={i} fill={`hsl(${200 + i * 10}, 70%, ${55 - i * 2}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Region Cards */}
        <div>
          <h2
            style={{ textAlign: "start" }}
            className={`text-lg font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
          >
            {t.regionOverview}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {regionStats.map((r) => (
              <div
                key={r.regionKey}
                onClick={() => { setRegionFilter(r.regionKey); setPage(1); }}
                className={`rounded-xl p-4 cursor-pointer transition-all border ${
                  regionFilter === r.regionKey
                    ? "border-blue-500 ring-2 ring-blue-500/30"
                    : isDark
                    ? "bg-[#1a1d2e] border-white/5 hover:border-white/20"
                    : "bg-white border-gray-200 hover:border-gray-300 shadow-sm"
                }`}
              >
                {/* النقطة الملونة تتبع بداية السطر */}
                <div
                  className="w-3 h-3 rounded-full mb-2"
                  style={{ background: REGION_COLORS[r.regionKey], marginInlineEnd: "auto" }}
                />
                <p style={{ textAlign: "start" }} className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>{r.region}</p>
                <p style={{ textAlign: "start" }} className={`text-xl font-bold mt-1 ${isDark ? "text-white" : "text-gray-900"}`}>{r.countries}</p>
                <p style={{ textAlign: "start" }} className={`text-xs mt-0.5 ${isDark ? "text-gray-600" : "text-gray-400"}`}>{t.countriesCount}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className={`rounded-2xl border shadow-xl overflow-hidden transition-colors ${
          isDark ? "bg-[#1a1d2e] border-white/5" : "bg-white border-gray-200 shadow-md"
        }`}>
          <div className={`p-6 border-b ${isDark ? "border-white/5" : "border-gray-100"}`}>
            <h2
              style={{ textAlign: "start" }}
              className={`text-lg font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              {t.allCountries}
            </h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                style={{ textAlign: "start" }}
                className={`flex-1 rounded-xl px-4 py-2.5 text-sm outline-none transition-colors border ${
                  isDark
                    ? "bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-blue-500"
                    : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500"
                }`}
              />
              <select
                value={regionFilter}
                onChange={(e) => { setRegionFilter(e.target.value); setPage(1); }}
                style={{ textAlign: "start" }}
                className={`rounded-xl px-4 py-2.5 text-sm outline-none transition-colors border ${
                  isDark
                    ? "bg-white/5 border-white/10 text-white focus:border-blue-500"
                    : "bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500"
                }`}
              >
                <option value="All">{t.allRegions}</option>
                {regions.sort().map((r) => (
                  <option key={r} value={r}>{t.regionNames[r as keyof typeof t.regionNames] ?? r}</option>
                ))}
              </select>
              <span className={`self-center text-xs whitespace-nowrap ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                {filtered.length} {t.results}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`text-xs uppercase tracking-wider border-b ${isDark ? "text-gray-500 border-white/5" : "text-gray-400 border-gray-100 bg-gray-50"}`}>
                  {/* textAlign: start = يسار في LTR, يمين في RTL */}
                  <th style={{ textAlign: "start", padding: "12px 24px", fontWeight: 500 }}>{t.colRank}</th>
                  <th style={{ textAlign: "start", padding: "12px 24px", fontWeight: 500 }}>{t.colCountry}</th>
                  <th style={{ textAlign: "start", padding: "12px 24px", fontWeight: 500 }}>{t.colRegion}</th>
                  {/* textAlign: end = يمين في LTR, يسار في RTL */}
                  <th style={{ textAlign: "end", padding: "12px 24px", fontWeight: 500 }}>{t.colPopulation}</th>
                  <th style={{ textAlign: "end", padding: "12px 24px", fontWeight: 500 }}>{t.colArea}</th>
                  <th style={{ textAlign: "end", padding: "12px 24px", fontWeight: 500 }}>{t.colDensity}</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? "divide-white/5" : "divide-gray-100"}`}>
                {paginated.map((c, i) => {
                  const rank = (page - 1) * PER_PAGE + i + 1;
                  const density = c.area > 0 ? Math.round(c.population / c.area) : 0;
                  return (
                    <tr key={c.name.common} className={`transition-colors group ${isDark ? "hover:bg-white/3" : "hover:bg-blue-50/50"}`}>
                      <td style={{ textAlign: "start", padding: "16px 24px" }} className={`font-mono text-xs ${isDark ? "text-gray-600" : "text-gray-400"}`}>
                        {rank}
                      </td>
                      <td style={{ textAlign: "start", padding: "16px 24px" }} className={`font-semibold transition-colors ${isDark ? "text-white group-hover:text-blue-300" : "text-gray-900 group-hover:text-blue-600"}`}>
                        {c.name.common}
                      </td>
                      <td style={{ textAlign: "start", padding: "16px 24px" }}>
                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-medium"
                          style={{
                            background: (REGION_COLORS[c.region] ?? "#60a5fa") + "22",
                            color: REGION_COLORS[c.region] ?? "#60a5fa",
                          }}
                        >
                          {t.regionNames[c.region as keyof typeof t.regionNames] ?? c.region}
                        </span>
                      </td>
                      <td style={{ textAlign: "end", padding: "16px 24px" }} className={`font-mono ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                        {fmt(c.population)}
                      </td>
                      <td style={{ textAlign: "end", padding: "16px 24px" }} className={`font-mono ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                        {fmt(c.area)}
                      </td>
                      <td style={{ textAlign: "end", padding: "16px 24px" }} className={`font-mono text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                        {density > 0 ? fmt(density) + "/km²" : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className={`px-6 py-4 border-t flex items-center justify-between ${isDark ? "border-white/5" : "border-gray-100"}`}>
            <p className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>
              {t.pageof(page, totalPages)}
            </p>
            {/* flex يعكس ترتيب الأزرار تلقائياً حسب dir */}
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={`px-4 py-1.5 rounded-lg text-sm transition-colors border disabled:opacity-30 ${
                  isDark ? "bg-white/5 border-white/10 text-white hover:bg-white/10" : "bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {t.prev}
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className={`px-4 py-1.5 rounded-lg text-sm transition-colors border disabled:opacity-30 ${
                  isDark ? "bg-white/5 border-white/10 text-white hover:bg-white/10" : "bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {t.next}
              </button>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
