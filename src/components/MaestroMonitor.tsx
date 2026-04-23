import { useCallback, useMemo, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePolling } from '@/hooks/usePolling';
import { MaestroProcesses } from '@uipath/uipath-typescript/maestro-processes';
import type {
  MaestroProcessGetAllResponse,
  ProcessInstanceGetResponse,
} from '@uipath/uipath-typescript/maestro-processes';
import { ProcessCard } from './ProcessCard';
import { InstanceList } from './InstanceList';
import { InstanceDetailPanel } from './InstanceDetailPanel';

export function MaestroMonitor() {
  const { sdk, isAuthenticated, logout } = useAuth();
  const maestroProcesses = useMemo(() => new MaestroProcesses(sdk), [sdk]);

  const [selectedProcess, setSelectedProcess] = useState<MaestroProcessGetAllResponse | null>(null);
  const [selectedInstance, setSelectedInstance] = useState<ProcessInstanceGetResponse | null>(null);
  const [processSearch, setProcessSearch] = useState('');

  const fetchProcesses = useCallback(async (): Promise<MaestroProcessGetAllResponse[]> => {
    return maestroProcesses.getAll();
  }, [maestroProcesses]);

  const { data: processes, isLoading: processesLoading, error: processesError, isActive, lastUpdated } = usePolling<MaestroProcessGetAllResponse[]>({
    fetchFn: fetchProcesses,
    interval: 15000,
    enabled: isAuthenticated,
    immediate: true,
  });

  const filteredProcesses = useMemo(() => {
    if (!processes) return [];
    const q = processSearch.toLowerCase();
    if (!q) return processes;
    return processes.filter(
      p => p.name.toLowerCase().includes(q) || p.folderName?.toLowerCase().includes(q)
    );
  }, [processes, processSearch]);

  // Summary counts across all processes
  const totals = useMemo(() => {
    if (!processes) return null;
    return processes.reduce((acc, p) => ({
      running: acc.running + (p.runningCount ?? 0),
      faulted: acc.faulted + (p.faultedCount ?? 0),
      paused: acc.paused + (p.pausedCount ?? 0),
      completed: acc.completed + (p.completedCount ?? 0),
      pending: acc.pending + (p.pendingCount ?? 0),
    }), { running: 0, faulted: 0, paused: 0, completed: 0, pending: 0 });
  }, [processes]);

  const handleSelectProcess = (process: MaestroProcessGetAllResponse) => {
    setSelectedProcess(process);
    setSelectedInstance(null);
  };

  const handleSelectInstance = (instance: ProcessInstanceGetResponse) => {
    setSelectedInstance(instance);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Top navbar */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-gray-900">Maestro Process Monitor</h1>
            <p className="text-xs text-gray-400">
              {isActive ? (
                <span className="flex items-center gap-1">
                  <span className="w-1 h-1 bg-green-400 rounded-full animate-pulse inline-block" />
                  Live · updated {lastUpdated ? lastUpdated.toLocaleTimeString() : '…'}
                </span>
              ) : (
                'Paused'
              )}
            </p>
          </div>
        </div>

        {/* Summary counts */}
        {totals && (
          <div className="hidden md:flex items-center gap-4 text-sm">
            {totals.running > 0 && (
              <span className="flex items-center gap-1.5 text-blue-700">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                {totals.running} running
              </span>
            )}
            {totals.faulted > 0 && (
              <span className="text-red-700 font-semibold">{totals.faulted} faulted</span>
            )}
            {totals.paused > 0 && (
              <span className="text-yellow-700">{totals.paused} paused</span>
            )}
            {totals.pending > 0 && (
              <span className="text-purple-700">{totals.pending} pending</span>
            )}
            <span className="text-gray-400">|</span>
            <span className="text-gray-500">{processes?.length ?? 0} processes</span>
          </div>
        )}

        <button
          onClick={logout}
          className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded border border-gray-200 hover:border-gray-300 transition-colors"
        >
          Sign out
        </button>
      </header>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Process list */}
        <aside className="w-72 bg-white border-r border-gray-200 flex flex-col shrink-0">
          <div className="p-3 border-b border-gray-100">
            <input
              type="search"
              placeholder="Search processes…"
              value={processSearch}
              onChange={e => setProcessSearch(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex-1 overflow-y-auto">
            {processesLoading ? (
              <div className="flex items-center justify-center py-12 text-sm text-gray-500">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
                Loading…
              </div>
            ) : processesError ? (
              <div className="m-4 px-3 py-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                {processesError.message}
              </div>
            ) : filteredProcesses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400 px-4 text-center">
                <svg className="w-8 h-8 mb-2 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-sm">{processSearch ? 'No matching processes' : 'No processes found'}</p>
              </div>
            ) : (
              filteredProcesses.map(p => (
                <ProcessCard
                  key={p.processKey}
                  process={p}
                  isSelected={selectedProcess?.processKey === p.processKey}
                  onSelect={() => handleSelectProcess(p)}
                />
              ))
            )}
          </div>
        </aside>

        {/* Middle: Instance list */}
        <div className="w-72 bg-white border-r border-gray-200 flex flex-col shrink-0">
          {selectedProcess ? (
            <>
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wider truncate">{selectedProcess.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">Select an instance to inspect</p>
              </div>
              <div className="flex-1 overflow-hidden">
                <InstanceList
                  processKey={selectedProcess.processKey}
                  selectedInstanceId={selectedInstance?.instanceId ?? null}
                  onSelectInstance={handleSelectInstance}
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 px-6 text-center">
              <svg className="w-8 h-8 mb-2 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
              </svg>
              <p className="text-sm">Select a process to view instances</p>
            </div>
          )}
        </div>

        {/* Right: Instance detail */}
        <main className="flex-1 overflow-hidden">
          {selectedInstance ? (
            <InstanceDetailPanel
              key={selectedInstance.instanceId}
              instance={selectedInstance}
            />
          ) : (
            <div className="flex-1 h-full flex flex-col items-center justify-center text-gray-400 px-6 text-center">
              <svg className="w-12 h-12 mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              <p className="text-sm font-medium">No instance selected</p>
              <p className="text-xs mt-1">Choose a process and instance to view details</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}