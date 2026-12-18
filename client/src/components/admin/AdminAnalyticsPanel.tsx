import React, { useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  Eye,
  TrendingUp,
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { AnalyticsEvent } from '../../types';
import { aggregateAnalytics } from '../../lib/analytics';

interface AdminAnalyticsPanelProps {
  events: AnalyticsEvent[];
  loading: boolean;
  onRefresh: () => void;
}

export const AdminAnalyticsPanel: React.FC<AdminAnalyticsPanelProps> = ({
  events,
  loading,
  onRefresh,
}) => {
  const [rangeDays, setRangeDays] = useState<number>(30);

  const summary = useMemo(
    () => aggregateAnalytics(events, rangeDays === 0 ? undefined : rangeDays),
    [events, rangeDays]
  );

  const maxDailyViews = Math.max(
    1,
    ...summary.visitorsOverTime.map((d) => d.pageViews)
  );
  const maxPageViews = Math.max(1, ...summary.topPages.map((p) => p.views));
  const maxRefCount = Math.max(1, ...summary.referrers.map((r) => r.count));

  const deviceIcon = (device: string) => {
    if (device === 'mobile') return <Smartphone className="w-4 h-4 text-brand-500" />;
    if (device === 'tablet') return <Tablet className="w-4 h-4 text-purple-500" />;
    return <Monitor className="w-4 h-4 text-emerald-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Header & Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            Privacy-conscious analytics: no IP addresses, personal identifiers,
            or unverified geolocation stored.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-1">
            {[
              { label: '7D', value: 7 },
              { label: '30D', value: 30 },
              { label: 'All', value: 0 },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRangeDays(opt.value)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  rangeDays === opt.value
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-brand-500/40 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Visitors</span>
            <Users className="w-4 h-4 text-brand-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {summary.totalVisitors}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">Distinct sessions</p>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Unique Visitors</span>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {summary.uniqueVisitors}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">Distinct browsers</p>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Page Views</span>
            <Eye className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {summary.pageViews}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">Total route views</p>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Top Source</span>
            <TrendingUp className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-2 truncate font-mono">
            {summary.referrers[0]?.source || 'N/A'}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {summary.referrers[0]
              ? `${summary.referrers[0].count} session(s)`
              : 'No traffic yet'}
          </p>
        </div>
      </div>

      {/* Visitors Over Time Chart */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Visitors Over Time
            </h3>
            <p className="text-[11px] text-slate-500">
              Daily page views and visitor sessions
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-brand-500/80" /> Page Views
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Visitors
            </span>
          </div>
        </div>

        {summary.visitorsOverTime.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No visitor events recorded in this period yet.
          </div>
        ) : (
          <div className="flex items-end gap-2 h-44 pt-4 overflow-x-auto pb-2">
            {summary.visitorsOverTime.slice(-21).map((day) => {
              const pvHeight = Math.max(
                6,
                Math.round((day.pageViews / maxDailyViews) * 100)
              );
              const visHeight = Math.max(
                6,
                Math.round((day.visitors / maxDailyViews) * 100)
              );
              return (
                <div
                  key={day.date}
                  className="flex-1 min-w-[28px] flex flex-col items-center gap-1.5 group"
                  title={`${day.date}: ${day.visitors} visitors, ${day.pageViews} page views`}
                >
                  <div className="w-full flex items-end justify-center gap-1 h-32">
                    <div
                      style={{ height: `${pvHeight}%` }}
                      className="w-2.5 rounded-t bg-brand-500/80 group-hover:bg-brand-500 transition-all"
                    />
                    <div
                      style={{ height: `${visHeight}%` }}
                      className="w-2.5 rounded-t bg-emerald-500/80 group-hover:bg-emerald-500 transition-all"
                    />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Breakdown Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Visited Pages */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Most Visited Pages
          </h3>
          {summary.topPages.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No page views yet.</p>
          ) : (
            <div className="space-y-2.5">
              {summary.topPages.slice(0, 8).map((page) => (
                <div key={page.path} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-700 dark:text-slate-200 truncate max-w-[65%]">
                      {page.path}
                    </span>
                    <span className="text-slate-500 font-mono">
                      {page.views} views · {page.uniqueVisitors} unique
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                    <div
                      style={{
                        width: `${Math.round((page.views / maxPageViews) * 100)}%`,
                      }}
                      className="h-full rounded-full bg-brand-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Traffic Sources & Referrers */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Traffic Sources & Referrers
          </h3>
          {summary.referrers.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No referrer data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {summary.referrers.slice(0, 8).map((ref) => (
                <div key={ref.source} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-700 dark:text-slate-200">
                      {ref.source}
                    </span>
                    <span className="text-slate-500 font-mono">
                      {ref.count} visitors
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                    <div
                      style={{
                        width: `${Math.round((ref.count / maxRefCount) * 100)}%`,
                      }}
                      className="h-full rounded-full bg-purple-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Device Categories */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Device Categories
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {summary.devices.map((d) => (
              <div
                key={d.device}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  {deviceIcon(d.device)}
                  <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                    {d.percentage}%
                  </span>
                </div>
                <div className="text-xs font-semibold capitalize text-slate-700 dark:text-slate-300">
                  {d.device}
                </div>
                <div className="text-[11px] text-slate-500">{d.count} sessions</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
