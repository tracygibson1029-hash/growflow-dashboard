import { useState } from 'react';
import { useAllProspects, useMarkProspectSent } from '../hooks/useProspects';
import ProspectCard from '../components/ProspectCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';

export default function ProspectQueue() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAllProspects({ status: statusFilter || undefined, page });
  const markSentMutation = useMarkProspectSent();

  const prospects = data?.data || [];
  const totalPages = data?.total_pages || 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Prospect Queue</h1>
        <p className="text-gray-500 mt-1">Your mission control — review, send, and track</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard title="Total" value={data?.total || 0} icon="📋" />
        <StatCard title="Lead" value={prospects.filter((p) => p.status === 'lead').length} icon="🆕" />
        <StatCard title="Sent" value={prospects.filter((p) => p.status === 'sent').length} icon="✅" />
        <StatCard title="Replied" value={prospects.filter((p) => p.status === 'replied').length} icon="💬" />
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700">Filter:</label>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
        >
          <option value="">All Statuses</option>
          <option value="lead">Lead</option>
          <option value="sent">Sent</option>
          <option value="accepted">Accepted</option>
          <option value="replied">Replied</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : prospects.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl">🎯</span>
            <p className="text-gray-500 mt-2">No prospects found</p>
            <p className="text-sm text-gray-400 mt-1">
              {statusFilter
                ? `No prospects with status "${statusFilter}"`
                : 'Prospects will appear here once campaigns are created'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prospects.map((prospect) => (
              <ProspectCard
                key={prospect.id}
                prospect={prospect}
                onMarkSent={(id) => markSentMutation.mutate(id)}
                onOpenLinkedIn={(url) => window.open(url, '_blank', 'noopener,noreferrer')}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>
            <span className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}