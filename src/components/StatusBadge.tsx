interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  Running: 'bg-blue-100 text-blue-800',
  Completed: 'bg-green-100 text-green-800',
  Faulted: 'bg-red-100 text-red-800',
  Cancelled: 'bg-gray-100 text-gray-700',
  Paused: 'bg-yellow-100 text-yellow-800',
  Pending: 'bg-purple-100 text-purple-800',
  Retrying: 'bg-orange-100 text-orange-800',
  Resuming: 'bg-cyan-100 text-cyan-800',
  Pausing: 'bg-yellow-100 text-yellow-700',
  Canceling: 'bg-gray-100 text-gray-600',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${style}`}>
      {status}
    </span>
  );
}