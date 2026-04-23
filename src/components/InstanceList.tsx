import { useCallback, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePolling } from '@/hooks/usePolling';
import { ProcessInstances } from '@uipath/uipath-typescript/maestro-processes';
import type { ProcessInstanceGetResponse } from '@uipath/uipath-typescript/maestro-processes';
import type { PaginatedResponse } from '@uipath/uipath-typescript/core';
import { StatusBadge } from './StatusBadge';

interface InstanceListProps {
  processKey: string;
  selectedInstanceId: string | null;
  onSelectInstance: (instance: ProcessInstanceGetResponse) => void;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function InstanceList({ processKey, selectedInstanceId, onSelectInstance }: InstanceListProps) {
  const { sdk, isAuthenticated } = useAuth();
  const processInstances = useMemo(() => new ProcessInstances(sdk), [sdk]);

  const fetchInstances = useCallback(async (): Promise<ProcessInstanceGetResponse[]> => {
    const result = await processInstances.getAll({ processKey, pageSize: 50 });
    return (result as PaginatedResponse<ProcessInstanceGetResponse>).items ?? [];
  }, [processInstances, processKey]);

  const { data: instances, isLoading, error, isActive } = usePolling<ProcessInstanceGetResponse[]>({
    fetchFn: fetchInstances,
    interval: 10000,
    enabled: isAuthenticated && !!processKey,
    immediate: true,
    deps: [processKey],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-gray-500">
        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
        Loading instances…
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-4 px-3 py-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
        {error.message}
      </div>
    );
  }

  const list = instances ?? [];

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
        <span className="text-xs text-gray-500">{list.length} instance{list.length !== 1 ? 's' : ''}</span>
        {isActive && (
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            Live
          </span>
        )}
      </div>

      {list.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-gray-400 p-6 text-center">
          No instances found for this process.
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {list.map(inst => (
            <button
              key={inst.instanceId}
              onClick={() => onSelectInstance(inst)}
              className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                selectedInstanceId === inst.instanceId ? 'bg-blue-50 border-l-2 border-l-blue-600' : 'border-l-2 border-l-transparent'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className={`text-sm font-medium truncate ${selectedInstanceId === inst.instanceId ? 'text-blue-700' : 'text-gray-900'}`}>
                  {inst.instanceDisplayName || inst.instanceId}
                </p>
                <StatusBadge status={inst.latestRunStatus} />
              </div>
              <div className="text-xs text-gray-400 flex gap-3">
                <span>{formatDate(inst.startedTime)}</span>
                {inst.startedByUser && <span>by {inst.startedByUser}</span>}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}