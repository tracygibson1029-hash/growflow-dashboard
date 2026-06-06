import { useState, useCallback } from 'react';
import { useAllProspects, useMarkProspectSent } from '../hooks/useProspects';
import { useCampaigns } from '../hooks/useCampaigns';
import ProspectCard from '../components/ProspectCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';

const TODAYS_TARGET = 15;

export default function ProspectQueue() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading, isError, error } = useAllProspects({
    status: statusFilter || undefined,
    search: searchQuery || undefined,
    page,
  });
  const { data: campaigns } = useCampaigns();
  const markSentMutation = useMarkProspectSent();

  const prospects = data?.data || [];
  const totalPages = data?.total_pages || 1;

  const todaySent = prospects.filter(p => p.status === 'sent').length;
  const dailyProgress = Math.min((todaySent / TODAYS_TARGET) * 100, 100);

  const handleSearch = useCallback(() => {
    setSearchQuery(searchInput);
    setPage(1);
  }, [searchInput]);

  const handleMarkSent = useCallback((id: string) => {
    markSentMutation.mutate(id);
  }, [markSentMutation]);

  const handleOpenLinkedIn = useCallback((url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  }, []);

  const totalCount = data?.total || 0;
  const leadCount = prospects.filter(p => p.status === 'lead').length;
  const sentCount = prospects.filter(p => p.status === 'sent').length;
  const repliedCount = prospects.filter(p => p.status === 'replied').length;
  const acceptedCount = prospects.filter(p => p.status === 'accepted').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Prospect Queue</h1>
        <p className="text-gray-500 mt-1">Your mission control — review personalized messages, send connections, track results</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎯</span>
            <span className="text-sm font-medium text-gray-700">Today's Progress</span>
          </div>
          <span className="text-sm font-bold text-gray-900">{todaySent} / {TODAYS_TARGET} sent</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${dailyProgress}%`,
              background: dailyProgress >= 100
                ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                : 'linear-gradient(90deg, #86efac, #22c55e)',
            }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {dailyProgress >= 100
            ? '🎉 Daily target reached! Great work!'
            : `${TODAYS_TARGET - todaySent} more connections to go today`}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <StatCard title="Total" value={totalCount} icon="📋" />
        <StatCard title="To Send" value={leadCount} icon="🆕" />
        <StatCard title="Sent" value={sentCount} icon="✅" />
        <StatCard title="Accepted" value={acceptedCount} icon="🔗" />
        <StatCard title="Replied" value={repliedCount} icon="💬" />
      </div>

      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <span className="text-2xl">⚠️</span>
          <p className="text-red-700 text-sm mt-1">Failed to load prospects</p>
          <p className="text-red-500 text-xs mt-1">{(error as any)?.message || 'Check backend connection'}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none bg-white"
          >
            <option value="">All Statuses</option>
            <option value="lead">Lead — To Send</option>
            <option value="sent">Sent</option>
            <option value="accepted">Accepted</option>
            <option value="replied">Replied</option>
            <option value="meeting">Meeting Booked</option>
          </select>
        </div>
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search by name or company..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
          />
          <button onClick={handleSearch} className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors">🔍 Search</button>
          {searchQuery && (
            <button onClick={() => { setSearchQuery(''); setSearchInput(''); setPage(1); }} className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700">Clear</button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        {isLoading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
        ) : prospects.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-5xl">🎯</span>
            <p className="text-gray-500 mt-3 text-lg font-medium">No prospects found</p>
            <p className="text-sm text-gray-400 mt-1 max-w-md mx-auto">
              {searchQuery ? `No prospects matching "${searchQuery}"` : statusFilter
                ? `No prospects with status "${statusFilter}"`
                : 'Your prospect queue is empty. The Researcher AI agent will add targets here.'}
            </p>
            {!searchQuery && !statusFilter && campaigns && campaigns.length === 0 && (
              <p className="text-xs text-gray-400 mt-2">First, create a campaign via the Operations Manager.</p>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {prospects.map((prospect) => (
                <ProspectCard key={prospect.id} prospect={prospect}
                  onMarkSent={handleMarkSent} onOpenLinkedIn={handleOpenLinkedIn}
                  message={prospect.notes || undefined} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  ← Previous
                </button>
                <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}