import { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import { useAnalyticsSummary, useTimeline } from '../hooks/useAnalytics';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';

const STATUS_COLORS = {
  '#22c55e': 'Sent',
  '#3b82f6': 'Accepted',
  '#a855f7': 'Replied',
  '#f59e0b': 'Meeting',
};

const PIE_COLORS = ['#22c55e', '#3b82f6', '#a855f7', '#f59e0b'];

export default function Analytics() {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const { data: summary, isLoading: summaryLoading, error: summaryError } = useAnalyticsSummary();

  const now = new Date();
  const fromDate = new Date(now);
  fromDate.setDate(fromDate.getDate() - (dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90));
  const { data: timeline, isLoading: timelineLoading } = useTimeline(
    fromDate.toISOString().split('T')[0],
    now.toISOString().split('T')[0]
  );

  if (summaryLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (summaryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <span className="text-4xl">⚠️</span>
          <p className="text-red-700 mt-2">Failed to load analytics data</p>
          <p className="text-red-500 text-sm mt-1">Please check that the backend is running and database is connected</p>
        </div>
      </div>
    );
  }

  const timelineData = Array.isArray(timeline) ? timeline : [];
  const hasTimeline = timelineData.length > 0;

  // Mock data for empty states — shows "no data" message instead
  const emptyChart = timelineData.length === 0;

  // Calculate status distribution from summary
  const statusData = [
    { name: 'Sent', value: summary?.total_connections_sent || 0 },
    { name: 'Accepted', value: summary?.total_connections_accepted || 0 },
    { name: 'Replies', value: summary?.total_replies || 0 },
    { name: 'Meetings', value: summary?.total_meetings_booked || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">Track your outreach performance and pipeline metrics</p>
        </div>
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                dateRange === range
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Connections Sent"
          value={summary?.total_connections_sent?.toLocaleString() || '0'}
          icon="📨"
        />
        <StatCard
          title="Acceptance Rate"
          value={summary ? `${(summary.acceptance_rate * 100).toFixed(1)}%` : '—'}
          icon="✅"
        />
        <StatCard
          title="Reply Rate"
          value={summary ? `${(summary.reply_rate * 100).toFixed(1)}%` : '—'}
          icon="💬"
        />
        <StatCard
          title="Meeting Conv. Rate"
          value={summary ? `${(summary.meeting_conversion_rate * 100).toFixed(1)}%` : '—'}
          icon="📅"
        />
        <StatCard
          title="Replies Received"
          value={summary?.total_replies?.toLocaleString() || '0'}
          icon="✉️"
        />
        <StatCard
          title="Meetings Booked"
          value={summary?.total_meetings_booked?.toLocaleString() || '0'}
          icon="🎯"
        />
      </div>

      {/* Charts Row 1: Timeline + Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Connections Over Time */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Connections Over Time</h2>
          {emptyChart ? (
            <div className="h-72 flex flex-col items-center justify-center text-gray-400">
              <span className="text-4xl mb-2">📊</span>
              <p className="text-sm">No timeline data yet</p>
              <p className="text-xs mt-1">Start sending connections to see trends</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="connections_sent" stroke="#22c55e" strokeWidth={2} name="Sent" dot={false} />
                <Line type="monotone" dataKey="connections_accepted" stroke="#3b82f6" strokeWidth={2} name="Accepted" dot={false} />
                <Line type="monotone" dataKey="replies" stroke="#a855f7" strokeWidth={2} name="Replies" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pipeline Funnel */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Funnel</h2>
          {statusData.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center text-gray-400">
              <span className="text-4xl mb-2">🔻</span>
              <p className="text-sm">No pipeline data yet</p>
              <p className="text-xs mt-1">Activity will appear here once you start outreach</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={80} />
                <Tooltip />
                <Bar dataKey="value" fill="#22c55e" radius={[0, 4, 4, 0]}>
                  {statusData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Charts Row 2: Pie + Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h2>
          {statusData.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center text-gray-400">
              <span className="text-4xl mb-2">🥧</span>
              <p className="text-sm">No distribution data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {statusData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Cumulative Outreach */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Cumulative Outreach</h2>
          {emptyChart ? (
            <div className="h-72 flex flex-col items-center justify-center text-gray-400">
              <span className="text-4xl mb-2">📈</span>
              <p className="text-sm">No cumulative data yet</p>
              <p className="text-xs mt-1">Data accumulates as you send more connections</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="connections_sent" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} name="Sent" />
                <Area type="monotone" dataKey="meetings_booked" stackId="2" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} name="Meetings" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}