import type { Prospect } from '../types';
import { formatDate } from '../utils/formatters';

interface ProspectCardProps {
  prospect: Prospect;
  message?: string;
  onMarkSent?: (id: string) => void;
  onOpenLinkedIn?: (url: string) => void;
}

export default function ProspectCard({ prospect, message, onMarkSent, onOpenLinkedIn }: ProspectCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:border-brand-300 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm flex-shrink-0">
              {prospect.company_name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 truncate">{prospect.company_name}</h3>
              {prospect.contact_person && (
                <p className="text-sm text-gray-600">{prospect.contact_person}</p>
              )}
            </div>
          </div>
        </div>
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            prospect.status === 'sent' ? 'bg-blue-100 text-blue-800' :
            prospect.status === 'accepted' ? 'bg-green-100 text-green-800' :
            prospect.status === 'replied' ? 'bg-purple-100 text-purple-800' :
            'bg-gray-100 text-gray-800'
          }`}
        >
          {prospect.status}
        </span>
      </div>

      {message && (
        <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-700 italic">"{message}"</p>
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        {prospect.linkedin_url && (
          <button
            onClick={() => onOpenLinkedIn?.(prospect.linkedin_url!)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            🔗 Open LinkedIn
          </button>
        )}
        {prospect.status === 'lead' && (
          <button
            onClick={() => onMarkSent?.(prospect.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            ✓ Mark Sent
          </button>
        )}
      </div>

      <div className="mt-2 text-xs text-gray-400">
        Added {formatDate(prospect.created_at)}
      </div>
    </div>
  );
}