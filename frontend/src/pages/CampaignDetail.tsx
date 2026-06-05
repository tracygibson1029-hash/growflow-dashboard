import { useParams } from 'react-router-dom';
import { useCampaign } from '../hooks/useCampaigns';
import { useProspects } from '../hooks/useProspects';
import { useMarkProspectSent } from '../hooks/useProspects';
import ProspectCard from '../components/ProspectCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';

export default function CampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: campaign, isLoading: campaignLoading } = useCampaign(id!);
  const { data: prospectsData, isLoading: prospectsLoading } = useProspects(id!);
  const markSentMutation = useMarkProspectSent();

  if (campaignLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Campaign not found</p>
      </div>
    );
  }

  const prospects = prospectsData?.data || [];
  const pendingCount = prospects.filter((p) => p.status === 'lead').length;
  const sentCount = prospects.filter((p) => p.status === 'sent').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{campaign.title}</h1>
        <p className="text-gray-500 mt-1">{campaign.target_audience || 'No target defined'}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Prospects" value={prospects.length} icon="👥" />
        <StatCard title="Pending" value={pendingCount} icon="⏳" />
        <StatCard title="Sent" value={sentCount} icon="✅" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Prospect Queue</h2>
        {prospectsLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : prospects.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl">🔍</span>
            <p className="text-gray-500 mt-2">No prospects in this campaign yet</p>
            <p className="text-sm text-gray-400 mt-1">
              The Researcher AI agent will add prospects here
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prospects.map((prospect) => (
              <ProspectCard
                key={prospect.id}
                prospect={prospect}
                onMarkSent={(id) => markSentMutation.mutate(id)}
                onOpenLinkedIn={(url) => {
                  window.open(url, '_blank', 'noopener,noreferrer');
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}