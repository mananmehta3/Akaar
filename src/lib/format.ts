export const formatINR = (n: number): string =>
  `₹${Math.round(n).toLocaleString('en-IN')}`;

export const formatKm = (km: number): string =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

export const etaLabelFromHours = (hours: number): string => {
  if (hours <= 15) return 'Today';
  if (hours <= 38) return 'Tomorrow';
  const days = Math.ceil(hours / 24);
  return `In ${days} days`;
};

export const etaDetailFromHours = (hours: number): string => {
  if (hours <= 15) return 'Today by 8 PM';
  if (hours <= 38) return 'Tomorrow by 6 PM';
  const days = Math.ceil(hours / 24);
  return `In ${days} days`;
};

/** e.g. 3.583 hours -> "3h 35m"; under an hour -> "45m" */
export const formatDuration = (hours: number): string => {
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

export const formatDateTime = (ts: number): string =>
  new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export const timeAgo = (mins: number): string => {
  if (mins < 60) return `${mins}m ago`;
  const h = Math.floor(mins / 60);
  return `${h}h ago`;
};

/** e.g. a timestamp from 30s ago -> "Just now"; 40 min ago -> "40m ago"; 2 days ago -> "2d ago" */
export const relativeTime = (ts: number): string => {
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export const availabilityLabel: Record<string, string> = {
  available_now: 'Available now',
  today: 'Available today',
  tomorrow: 'Available tomorrow',
  busy: 'Currently busy',
};
