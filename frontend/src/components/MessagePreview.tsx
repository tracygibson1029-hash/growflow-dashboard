import { truncate } from '../utils/formatters';

interface MessagePreviewProps {
  message: string;
  expanded?: boolean;
}

export default function MessagePreview({ message, expanded = false }: MessagePreviewProps) {
  return (
    <div className="relative">
      <p className="text-sm text-gray-700 italic leading-relaxed">
        "{expanded ? message : truncate(message, 150)}"
      </p>
      <button
        onClick={() => {
          navigator.clipboard.writeText(message);
        }}
        className="mt-1 text-xs text-brand-600 hover:text-brand-700 font-medium cursor-pointer"
        title="Copy to clipboard"
      >
        📋 Copy message
      </button>
    </div>
  );
}