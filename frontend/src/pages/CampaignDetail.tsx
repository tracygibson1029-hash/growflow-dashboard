import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCampaign } from '../hooks/useCampaigns';
import { useProspects, useMarkProspectSent } from '../hooks/useProspects';
import ProspectCard from '../components/ProspectCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';

export default function CampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState(1);

  const { data: campaign, isLoading: campaignLoading, isError: campaignError } = useCampaign(id!);
  const { data: prospectsData, isLoading: prospectsLoading } = useProspects(id!, { page });
  const markSentMutation = useMarkProspectSent();

  if (campaignLoading) {
    return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>;
  }

  if (campaignError || !campaign) {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">🔍</span>
        <p className="text-gray-500 mt-3 text-lg">Campaign not found</p>
        <Link to="/dashboard" className="text-brand-600 hover:text-brand-700 font-medium mt-2 inline-block">← Back to Dashboard</Link>
      </div>
    );
  }

  const prospects = prospectsData?.data || [];
  const totalProspects = prospectsData?.total || 0;
  const totalPages = prospectsData?.total_pages || 1;
  const pendingCount = prospects.filter(p => p.status === 'lead').length;
  const sentCount = prospects.filter(p => p.status === 'sent').length;
  const acceptedCount = prospects.filter(p => p.status === 'accepted').length;
  const repliedCount = prospects.filter(p => p.status === 'replied').length;

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
  };

  return (
    <div className="space-y-6">
      {/* Campaign Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link to="/dashboard" className="text-sm text-gray-400 hover:text-gray-600 mb-1 inline-block">← Dashboard</Link>
          <h1 className="text-2xl font-bold text-gray-900">{campaign.title}</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[campaign.status] || 'bg-gray-100 text-gray-800'}`}>
              {campaign.status}
            </span>
            {campaign.target_audience && (
              <span className="text-sm text-gray-500">🎯 {campaign.target_audience}</span>
            )}
            {campaign.outreach_volume_target && (
              <span className="text-sm text-gray-500">📊 {campaign.outreach_volume_target}/mo target</span>
            )}
          </div>
        </div>
      </div>

      {/* Campaign Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <StatCard title="Total Prospects" value={totalProspects} icon="👥" />
        <StatCard title="To Send" value={pendingCount} icon="🆕" />
        <StatCard title="Sent" value={sentCount} icon="✅" />
        <StatCard title="Accepted" value={acceptedCount} icon="🔗" />
        <StatCard title="Replied" value={repliedCount} icon="💬" />
      </div>

      {/* Prospect Queue */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Prospect Queue</h2>

        {prospectsLoading ? (
          <div className="flex justify-center py-8"><LoadingSpinner /></div>
        ) : prospects.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-5xl">🔍</span>
            <p className="text-gray-500 mt-3 text-lg font-medium">No prospects yet</p>
            <p className="text-sm text-gray-400 mt-1">The Researcher AI agent will populate this campaign with targets.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {prospects.map((prospect) => (
                <ProspectCard
                  key={prospect.id} prospect={prospect}
                  onMarkSent={(id) => markSentMutation.mutate(id)}
                  onOpenLinkedIn={(url) => window.open(url, '_blank', 'noopener,noreferrer')}
                  message={prospect.notes || undefined}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">← Previous</button>
                <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}