"use client";

import { useState, useMemo } from "react";

type Country = {
  name: { common: string };
  region: string;
  area: number;
  population: number;
};

type SortKey = "name" | "population" | "area" | "region";

export default function CountriesTable({ countries }: { countries: Country[] }) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("population");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const regions = useMemo(
    () => ["All", ...Array.from(new Set(countries.map((c) => c.region))).sort()],
    [countries]
  );

  const filtered = useMemo(() => {
    const data = countries.filter((c) => {
      const matchSearch = c.name.common
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchRegion = region === "All" || c.region === region;
      return matchSearch && matchRegion;
    });

    data.sort((a, b) => {
      const av: string | number =
        sortKey === "name" ? a.name.common : sortKey === "region" ? a.region : a[sortKey];
      const bv: string | number =
        sortKey === "name" ? b.name.common : sortKey === "region" ? b.region : b[sortKey];

      if (typeof av === "string") {
        return sortDir === "asc"
          ? av.localeCompare(bv as string)
          : (bv as string).localeCompare(av);
      }
      return sortDir === "asc" ? av - (bv as number) : (bv as number) - av;
    });

    return data;
  }, [countries, search, region, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const arrow = (key: SortKey) =>
    sortKey === key ? (sortDir === "asc" ? " ↑" : " ↓") : "";

  const fmt = (n: number) => n.toLocaleString();

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-gray-100">
        <input
          type="text"
          placeholder="Search country..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        >
          {regions.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <span className="text-sm text-gray-400 self-center">
          {filtered.length} countries
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">#</th>
              {(
                [
                  ["name", "Country"],
                  ["region", "Region"],
                  ["population", "Population"],
                  ["area", "Area (km²)"],
                ] as [SortKey, string][]
              ).map(([key, label]) => (
                <th
                  key={key}
                  className="px-4 py-3 font-medium cursor-pointer hover:text-gray-900 select-none"
                  onClick={() => toggleSort(key)}
                >
                  {label}
                  {arrow(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((c, i) => (
              <tr key={c.name.common} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {c.name.common}
                </td>
                <td className="px-4 py-3">
                  <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                    {c.region}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-700">{fmt(c.population)}</td>
                <td className="px-4 py-3 text-gray-700">{fmt(c.area)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
