import { useAuth } from '../hooks/useAuth';
import { useCampaigns } from '../hooks/useCampaigns';
import { useAnalyticsSummary } from '../hooks/useAnalytics';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNavigate } from 'react-router-dom';
import { formatPercent } from '../utils/formatters';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: campaigns, isLoading: campaignsLoading, error: campaignsError } = useCampaigns();
  const { data: analytics, isLoading: analyticsLoading } = useAnalyticsSummary();

  if (campaignsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (campaignsError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <span className="text-4xl">⚠️</span>
          <p className="text-red-700 mt-2">Failed to load dashboard data</p>
          <p className="text-red-500 text-sm mt-1">Please ensure the backend is running and you are logged in</p>
        </div>
      </div>
    );
  }

  const activeCampaigns = campaigns?.filter((c) => c.status === 'active') || [];
  const totalTarget = campaigns?.reduce((sum, c) => sum + (c.outreach_volume_target || 0), 0) || 0;
  const totalSent = analytics?.total_connections_sent || 0;
  const todayProgress = totalTarget > 0 ? Math.min((totalSent / totalTarget) * 100, 100) : 0;

  // Recent activity items derived from analytics
  const activityItems = [
    {
      icon: '📨',
      text: `${totalSent.toLocaleString()} connection requests sent`,
      time: 'All time',
    },
    {
      icon: '✅',
      text: `${(analytics?.total_connections_accepted || 0).toLocaleString()} accepted (${formatPercent(analytics?.acceptance_rate)})`,
      time: '',
    },
    {
      icon: '💬',
      text: `${(analytics?.total_replies || 0).toLocaleString()} replies received (${formatPercent(analytics?.reply_rate)} reply rate)`,
      time: '',
    },
    {
      icon: '📅',
      text: `${(analytics?.total_meetings_booked || 0).toLocaleString()} meetings booked (${formatPercent(analytics?.meeting_conversion_rate)} conversion)`,
      time: '',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0] || 'User'} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's your outreach overview</p>
        </div>
        {/* Daily Progress Ring */}
        <div className="hidden sm:flex items-center gap-3 bg-white rounded-xl border border-gray-200 px-5 py-3 shadow-sm">
          <div className="relative w-14 h-14">
            <svg className="w-14 h-14 transform -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18" cy="18" r="15.5"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="3"
              />
              <circle
                cx="18" cy="18" r="15.5"
                fill="none"
                stroke="#22c55e"
                strokeWidth="3"
                strokeDasharray={`${todayProgress * 0.864} 86.4`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-900">
              {Math.round(todayProgress)}%
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">Monthly Progress</p>
            <p className="text-xs text-gray-500">{totalSent.toLocaleString()} / {totalTarget.toLocaleString()} sent</p>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Campaigns"
          value={activeCampaigns.length}
          subtitle={campaigns ? `${campaigns.length} total` : ''}
          icon="📋"
        />
        <StatCard
          title="Monthly Target"
          value={totalTarget.toLocaleString()}
          subtitle={totalSent > 0 ? `${totalSent.toLocaleString()} sent so far` : 'Set in campaign settings'}
          icon="🎯"
        />
        <StatCard
          title="Acceptance Rate"
          value={analytics ? formatPercent(analytics.acceptance_rate) : '—'}
          change={analytics && analytics.acceptance_rate > 0.25 ? 'Above target' : undefined}
          changeType={analytics && analytics.acceptance_rate > 0.25 ? 'positive' : 'neutral'}
          icon="📈"
        />
        <StatCard
          title="Meetings Booked"
          value={analytics?.total_meetings_booked?.toLocaleString() || '0'}
          subtitle="All time"
          icon="📅"
        />
      </div>

      {/* Active Campaigns Section */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Active Campaigns</h2>
          {activeCampaigns.length === 0 && campaigns && campaigns.length > 0 && (
            <button
              onClick={() => navigate('/campaigns')}
              className="text-sm text-brand-600 hover:text-brand-700 font-medium"
            >
              View all →
            </button>
          )}
        </div>

        {campaigns && campaigns.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl">🚀</span>
            <p className="text-gray-500 mt-2">No campaigns yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Campaigns will appear here once created by the Operations Manager
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {campaigns?.map((campaign) => (
              <div
                key={campaign.id}
                onClick={() => navigate(`/campaigns/${campaign.id}`)}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100 hover:border-brand-200 hover:bg-brand-50/50 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    campaign.status === 'active' ? 'bg-green-500' :
                    campaign.status === 'paused' ? 'bg-yellow-500' :
                    campaign.status === 'completed' ? 'bg-blue-500' : 'bg-gray-300'
                  }`} />
                  <div>
                    <p className="font-medium text-gray-900">{campaign.title}</p>
                    <p className="text-sm text-gray-500">
                      {campaign.target_audience || 'No target defined'} ·{' '}
                      <span className="capitalize">{campaign.status}</span>
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {campaign.outreach_volume_target || 0}/mo
                  </p>
                  <p className="text-xs text-gray-400">volume target</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity Feed */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity Overview</h2>
        {totalSent === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl">📭</span>
            <p className="text-gray-500 mt-2">No activity yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Start sending connection requests to see your activity feed
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activityItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="text-sm text-gray-700">{item.text}</p>
                  {item.time && <p className="text-xs text-gray-400">{item.time}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}