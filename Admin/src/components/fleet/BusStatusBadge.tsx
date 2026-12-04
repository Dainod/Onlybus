import Badge from '@/components/ui/Badge';
import type { Bus } from '@/types';
import { BUS_STATUS, getBusStatus } from './busStatus';

export default function BusStatusBadge({ bus }: { bus: Bus }) {
  const { label, tone, icon: Icon } = BUS_STATUS[getBusStatus(bus)];
  return (
    <Badge tone={tone}>
      <Icon size={12} strokeWidth={2.5} />
      {label}
    </Badge>
  );
}
