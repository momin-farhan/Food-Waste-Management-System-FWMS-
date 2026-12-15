import { CheckCircle2, Clock, Truck } from 'lucide-react';

const STATUS_STYLES = {
  Pending: {
    classes: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    icon: Clock,
  },
  Picked: {
    classes: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    icon: Truck,
  },
  Distributed: {
    classes: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    icon: CheckCircle2,
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
