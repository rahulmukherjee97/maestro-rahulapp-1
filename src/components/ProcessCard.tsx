import type { MaestroProcessGetAllResponse } from '@uipath/uipath-typescript/maestro-processes';

interface ProcessCardProps {
  process: MaestroProcessGetAllResponse;
  isSelected: boolean;
  onSelect: () => void;
}

interface CountBadgeProps {
  label: string;
  count: number;
  colorClass: string;
}

function CountBadge({ label, count, colorClass }: CountBadgeProps) {
  if (!count) return null;
  return (
    <div className={`flex flex-col items-center px-2 py-1 rounded ${colorClass}`}>
      <span className="text-base font-bold leading-none">{count}</span>
      <span className="text-xs mt-0.5 leading-none opacity-80">{label}</span>
    </div>
  );
}

export function ProcessCard({ process, isSelected, onSelect }: ProcessCardProps) {
  const hasIssues = (process.faultedCount ?? 0) > 0;

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
        isSelected ? 'bg-blue-50 border-l-2 border-l-blue-600' : 'border-l-2 border-l-transparent'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <p className={`text-sm font-semibold truncate ${isSelected ? 'text-blue-700' : 'text-gray-900'}`}>
            {process.name}
          </p>
          <p className="text-xs text-gray-400 truncate">{process.folderName}</p>
        </div>
        {hasIssues && (
          <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
            Faulted
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-wrap">
        <CountBadge label="Running" count={process.runningCount ?? 0} colorClass="bg-blue-50 text-blue-700" />
        <CountBadge label="Faulted" count={process.faultedCount ?? 0} colorClass="bg-red-50 text-red-700" />
        <CountBadge label="Paused" count={process.pausedCount ?? 0} colorClass="bg-yellow-50 text-yellow-700" />
        <CountBadge label="Pending" count={process.pendingCount ?? 0} colorClass="bg-purple-50 text-purple-700" />
        <CountBadge label="Done" count={process.completedCount ?? 0} colorClass="bg-green-50 text-green-700" />
      </div>
    </button>
  );
}