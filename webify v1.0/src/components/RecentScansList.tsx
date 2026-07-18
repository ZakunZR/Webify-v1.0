import { ScanHistoryItem } from "../types";
import { Clock, Globe, ArrowUpRight, Trash2 } from "lucide-react";

interface RecentScansListProps {
  scans: ScanHistoryItem[];
  onSelect: (scan: ScanHistoryItem) => void;
  onDelete: (id: string) => void;
}

export default function RecentScansList({ scans, onSelect, onDelete }: RecentScansListProps) {
  if (scans.length === 0) {
    return (
      <div id="no-scans" className="text-center py-10 border border-white/5 bg-neutral-950/20 backdrop-blur-md rounded-2xl p-6">
        <Globe className="w-10 h-10 text-purple-500/40 mx-auto mb-3" />
        <p className="text-gray-400 text-sm">No recent scans found.</p>
        <p className="text-gray-500 text-xs mt-1">Enter a website URL above to run your first technical scan.</p>
      </div>
    );
  }

  // Format timestamp helper
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + 
             date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    } catch {
      return "Just now";
    }
  };

  return (
    <div id="recent-scans-list" className="space-y-3">
      {scans.map((item) => (
        <div
          key={item.id}
          id={`recent-scan-item-${item.id}`}
          className="flex items-center justify-between gap-4 p-4 rounded-xl bg-neutral-950/30 border border-white/5 hover:border-purple-500/30 hover:bg-neutral-950/50 transition-all group"
        >
          {/* Info Side */}
          <div 
            className="flex-1 min-w-0 cursor-pointer" 
            onClick={() => onSelect(item)}
            title="Click to view full scan"
          >
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-purple-400 shrink-0" />
              <h4 className="font-sans font-semibold text-sm text-gray-200 group-hover:text-purple-300 transition-colors truncate">
                {item.siteName || item.url}
              </h4>
            </div>
            <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-gray-500">
              <span className="truncate max-w-[180px]">{item.url}</span>
              <span className="text-purple-400/70 font-medium">{item.platform}</span>
              <span className="flex items-center gap-1 text-gray-600 shrink-0">
                <Clock className="w-3 h-3" />
                {formatTime(item.timestamp)}
              </span>
            </div>
          </div>

          {/* Actions Side */}
          <div className="flex items-center gap-2">
            <button
              id={`load-recent-btn-${item.id}`}
              onClick={() => onSelect(item)}
              className="p-2 rounded-lg bg-purple-950/30 text-purple-300 hover:bg-purple-900/40 hover:text-purple-100 transition-colors text-xs font-semibold flex items-center gap-1 shrink-0"
              title="Reload analysis"
            >
              <span>View</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              id={`delete-recent-btn-${item.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-950/20 transition-all shrink-0"
              title="Delete scan"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
