import { useAuth } from '../hooks/useAuth';
import { useCampaigns } from '../hooks/useCampaigns';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: campaigns, isLoading } = useCampaigns();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const activeCampaigns = campaigns?.filter((c) => c.status === 'active') || [];
  const totalTarget = campaigns?.reduce((sum, c) => sum + (c.outreach_volume_target || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0] || 'User'}
        </h1>
        <p className="text-gray-500 mt-1">Here's your outreach overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Campaigns" value={activeCampaigns.length} icon="📋" />
        <StatCard title="Monthly Target" value={totalTarget.toLocaleString()} subtitle="Total connections" icon="🎯" />
        <StatCard title="Acceptance Rate" value="—" subtitle="Connect soon" icon="📈" />
        <StatCard title="Meetings Booked" value="—" subtitle="This month" icon="📅" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Campaigns</h2>
        {activeCampaigns.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl">🚀</span>
            <p className="text-gray-500 mt-2">No active campaigns yet</p>
            <p className="text-sm text-gray-400 mt-1">Campaigns will appear here once created</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div>
                  <p className="font-medium text-gray-900">{campaign.title}</p>
                  <p className="text-sm text-gray-500">{campaign.target_audience || 'No target defined'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    Target: {campaign.outreach_volume_target || 0}/mo
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}