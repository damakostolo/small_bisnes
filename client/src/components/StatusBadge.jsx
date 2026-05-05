import { labels } from '../api/client.js';

export default function StatusBadge({ type = 'status', value }) {
  const className = `badge badge-${value}`;
  const text = type === 'payment' ? labels.payments[value] : labels.statuses[value];
  return <span className={className}>{text || value}</span>;
}
