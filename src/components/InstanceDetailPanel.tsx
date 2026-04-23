import { useCallback, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePolling } from '@/hooks/usePolling';
import { ProcessInstances } from '@uipath/uipath-typescript/maestro-processes';
import type {
  ProcessInstanceGetResponse,
  ProcessInstanceGetVariablesResponse,
  GlobalVariableMetaData,
  ElementMetaData,
  ProcessIncidentGetResponse,
} from '@uipath/uipath-typescript/maestro-processes';
import { StatusBadge } from './StatusBadge';
import { ProcessDataTable, ElementCard } from './ProcessDataRenderers';

interface InstanceDetailPanelProps {
  instance: ProcessInstanceGetResponse;
}

type TabId = 'overview' | 'data' | 'incidents' | 'history';

interface InstanceVariablesData {
  variables: ProcessInstanceGetVariablesResponse;
  incidents: ProcessIncidentGetResponse[];
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

function formatDuration(start: string, end: string | null | undefined): string {
  if (!end) return 'In progress';
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const secs = Math.floor(ms / 1000);
  if (secs < 60) return `${secs}s`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ${secs % 60}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

export function InstanceDetailPanel({ instance }: InstanceDetailPanelProps) {
  const { sdk, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const processInstances = useMemo(() => new ProcessInstances(sdk), [sdk]);

  const fetchData = useCallback(async (): Promise<InstanceVariablesData> => {
    const [variables, incidents] = await Promise.all([
      processInstances.getVariables(instance.instanceId, instance.folderKey),
      processInstances.getIncidents(instance.instanceId, instance.folderKey),
    ]);
    return { variables, incidents };
  }, [processInstances, instance.instanceId, instance.folderKey]);

  const isRunning = instance.latestRunStatus === 'Running' || instance.latestRunStatus === 'Paused';

  const { data, isLoading, isActive, error } = usePolling<InstanceVariablesData>({
    fetchFn: fetchData,
    interval: 7000,
    enabled: isAuthenticated && isRunning,
    immediate: true,
    deps: [instance.instanceId],
  });

  // Flicker-free refs
  const lastDataRef = useRef<InstanceVariablesData | null>(null);
  const lastInstanceIdRef = useRef(instance.instanceId);
  const accumulatedVarsRef = useRef<Map<string, GlobalVariableMetaData>>(new Map());
  const accumulatedElementsRef = useRef<Map<string, ElementMetaData>>(new Map());

  if (instance.instanceId !== lastInstanceIdRef.current) {
    lastInstanceIdRef.current = instance.instanceId;
    lastDataRef.current = null;
    accumulatedVarsRef.current = new Map();
    accumulatedElementsRef.current = new Map();
  }
  if (data) lastDataRef.current = data;
  const displayData = lastDataRef.current;

  if (displayData?.variables) {
    for (const v of displayData.variables.globalVariables) {
      accumulatedVarsRef.current.set(v.id, v);
    }
    for (const e of displayData.variables.elements) {
      if (Object.keys(e.inputs).length > 0 || Object.keys(e.outputs).length > 0) {
        accumulatedElementsRef.current.set(e.elementId, e);
      }
    }
  }

  const displayVars = [...accumulatedVarsRef.current.values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  const displayElements = [...accumulatedElementsRef.current.values()].sort((a, b) =>
    a.elementId.localeCompare(b.elementId)
  );

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'data', label: 'Process Data' },
    { id: 'incidents', label: `Incidents${displayData?.incidents?.length ? ` (${displayData.incidents.length})` : ''}` },
    { id: 'history', label: 'Runs' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900 truncate">{instance.instanceDisplayName || instance.instanceId}</h2>
            <p className="text-xs text-gray-500 mt-0.5 font-mono truncate">{instance.instanceId}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isActive && (
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                Live
              </span>
            )}
            <StatusBadge status={instance.latestRunStatus} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-white">
        <nav className="flex px-6 gap-1" aria-label="Instance tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto bg-white">
        {error && (
          <div className="m-4 px-3 py-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            {error.message}
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="p-6 space-y-4">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</dt>
                <dd className="mt-1"><StatusBadge status={instance.latestRunStatus} /></dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Source</dt>
                <dd className="mt-1 text-sm text-gray-900">{instance.source || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Started By</dt>
                <dd className="mt-1 text-sm text-gray-900">{instance.startedByUser || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Folder</dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono truncate">{instance.folderKey}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Started</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(instance.startedTime)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Completed</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(instance.completedTime)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDuration(instance.startedTime, instance.completedTime)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Package</dt>
                <dd className="mt-1 text-sm text-gray-900">{instance.packageId} v{instance.packageVersion}</dd>
              </div>
            </dl>

            {/* Instance runs summary */}
            {instance.instanceRuns?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Run History ({instance.instanceRuns.length})</h3>
                <div className="space-y-2">
                  {instance.instanceRuns.map((run, i) => (
                    <div key={i} className="flex items-center justify-between text-sm px-3 py-2 bg-gray-50 rounded">
                      <span className="font-mono text-xs text-gray-500">{run.runId ?? `Run ${i + 1}`}</span>
                      <StatusBadge status={run.status ?? 'Unknown'} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'data' && (
          <div className="p-4">
            {isLoading && !displayData ? (
              <div className="flex items-center justify-center py-12 text-sm text-gray-500">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
                Loading process data…
              </div>
            ) : (
              <div className="space-y-6">
                {displayVars.length > 0 ? (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Global Variables</h3>
                    <ProcessDataTable globalVariables={displayVars} />
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 py-4">No process variables available yet.</p>
                )}
                {displayElements.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Activity Details</h3>
                    <div className="space-y-2">
                      {displayElements.map(element => (
                        <ElementCard key={element.elementId} element={element} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'incidents' && (
          <div className="p-4">
            {isLoading && !displayData ? (
              <div className="flex items-center justify-center py-12 text-sm text-gray-500">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
                Loading incidents…
              </div>
            ) : displayData?.incidents?.length ? (
              <div className="space-y-3">
                {displayData.incidents.map(inc => (
                  <div key={inc.incidentId} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${inc.incidentSeverity === 'Error' ? 'bg-red-500' : 'bg-yellow-400'}`} />
                        <span className="text-sm font-medium text-gray-900">{inc.incidentType}</span>
                        <span className="text-xs text-gray-400">{inc.incidentStatus}</span>
                      </div>
                      <span className="text-xs text-gray-400 shrink-0">{formatDate(inc.errorTime)}</span>
                    </div>
                    {inc.errorMessage && (
                      <p className="text-sm text-red-700 bg-red-50 rounded px-3 py-2 font-mono break-all">{inc.errorMessage}</p>
                    )}
                    <div className="mt-2 grid grid-cols-2 gap-x-4 text-xs text-gray-500">
                      <span>Element: <span className="font-mono text-gray-700">{inc.elementId}</span></span>
                      <span>Code: <span className="font-mono text-gray-700">{inc.errorCode || '—'}</span></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 py-4">No incidents for this instance.</p>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="p-4">
            {instance.instanceRuns?.length ? (
              <div className="space-y-3">
                {instance.instanceRuns.map((run, i) => (
                  <div key={i} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900 font-mono">{run.runId ?? `Run ${i + 1}`}</span>
                      <StatusBadge status={run.status ?? 'Unknown'} />
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 text-xs text-gray-500">
                      <span>Started: <span className="text-gray-700">{formatDate(run.startedTime)}</span></span>
                      <span>Completed: <span className="text-gray-700">{formatDate(run.completedTime)}</span></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 py-4">No run history available.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}