import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { EquityStatus, NeighborhoodMetrics } from '../types/planning';

interface DirectoryTableProps {
  neighborhoods: NeighborhoodMetrics[];
  onSelectWard: (id: string) => void;
}

type SortKey =
  | 'name'
  | 'population'
  | 'density'
  | 'projectedCapacity'
  | 'projectedUtilization'
  | 'projectedScore'
  | 'scoreDelta'
  | 'projectedExtendedShare'
  | 'projectedDropOffs';

const STATUS_FILTERS: ('All' | EquityStatus)[] = [
  'All',
  'Underserved',
  'Moderate',
  'Equitable',
];

export function DirectoryTable({
  neighborhoods,
  onSelectWard,
}: DirectoryTableProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EquityStatus>('All');
  const [sortKey, setSortKey] = useState<SortKey>('projectedScore');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = neighborhoods.filter((n) => {
      const matchQuery =
        !q ||
        n.base.name.toLowerCase().includes(q) ||
        n.base.district.toLowerCase().includes(q) ||
        n.base.code.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'All' || n.projectedStatus === statusFilter;
      return matchQuery && matchStatus;
    });

    return filtered.sort((a, b) => {
      const getVal = (m: NeighborhoodMetrics): string | number => {
        switch (sortKey) {
          case 'name':
            return m.base.name;
          case 'population':
            return m.base.population;
          case 'density':
            return m.density;
          case 'projectedCapacity':
            return m.projectedCapacity;
          case 'projectedUtilization':
            return m.projectedUtilization;
          case 'projectedScore':
            return m.projectedScore;
          case 'scoreDelta':
            return m.scoreDelta;
          case 'projectedExtendedShare':
            return m.projectedExtendedShare;
          case 'projectedDropOffs':
            return m.projectedDropOffs;
        }
      };
      const av = getVal(a);
      const bv = getVal(b);
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === 'asc'
        ? (av as number) - (bv as number)
        : (bv as number) - (av as number);
    });
  }, [neighborhoods, query, statusFilter, sortKey, sortDir]);

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 inline ml-0.5" />
    ) : (
      <ArrowDown className="w-3 h-3 inline ml-0.5" />
    );
  };

  return (
    <div className="bg-surface border border-line rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="px-5 py-4 border-b border-line flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-xs">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search neighborhood or district..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-canvas border border-line rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-surface-subtle rounded-lg overflow-x-auto">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === st
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Data Grid */}
      {rows.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="text-sm font-semibold text-ink">
            No neighborhoods match your filters
          </div>
          <p className="text-xs text-ink-muted mt-1">
            Adjust your search query or reset the equity status filter to view all wards.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('All');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-ink bg-canvas border border-line hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-line text-[11px] font-medium text-ink-muted bg-canvas/50">
                <th className="py-2.5 px-5">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Neighborhood {renderSortIcon('name')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('population')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Population {renderSortIcon('population')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('density')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Density {renderSortIcon('density')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('projectedCapacity')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Capacity {renderSortIcon('projectedCapacity')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('projectedUtilization')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Load % {renderSortIcon('projectedUtilization')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('projectedDropOffs')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Hubs {renderSortIcon('projectedDropOffs')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('projectedExtendedShare')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Ext. Hrs {renderSortIcon('projectedExtendedShare')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('projectedScore')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Access Score {renderSortIcon('projectedScore')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('scoreDelta')}
                    className="hover:text-ink whitespace-nowrap cursor-pointer"
                  >
                    Lift {renderSortIcon('scoreDelta')}
                  </button>
                </th>
                <th className="py-2.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13px]">
              {rows.map((m) => (
                <tr
                  key={m.base.id}
                  onClick={() => onSelectWard(m.base.id)}
                  className="hover:bg-surface-subtle/70 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-5">
                    <div className="font-semibold text-ink whitespace-nowrap">
                      {m.base.name}
                    </div>
                    <div className="text-[11px] text-ink-muted whitespace-nowrap">
                      {m.base.code} · {m.base.district}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    {m.base.population.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink-secondary">
                    {m.density.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    {m.projectedCapacity.toLocaleString()}
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                      m.projectedUtilization > 110
                        ? 'text-rose-700 dark:text-rose-400 font-semibold'
                        : m.projectedUtilization > 90
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-ink-secondary'
                    }`}
                  >
                    {Math.round(m.projectedUtilization)}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    {m.projectedDropOffs}
                    {m.addedDropOffs > 0 && (
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-400 ml-1">
                        (+{m.addedDropOffs})
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink-secondary">
                    {Math.round(m.projectedExtendedShare)}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-ink">
                    {m.projectedScore.toFixed(1)}
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                      m.scoreDelta > 0
                        ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                        : 'text-ink-muted'
                    }`}
                  >
                    {m.scoreDelta > 0 ? `+${m.scoreDelta.toFixed(1)}` : '—'}
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <span
                      className={`text-xs font-medium ${
                        m.projectedStatus === 'Equitable'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : m.projectedStatus === 'Moderate'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {m.projectedStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
