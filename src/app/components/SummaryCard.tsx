import { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  iconColor?: string;
}

export function SummaryCard({ title, value, icon: Icon, iconColor = 'text-primary' }: SummaryCardProps) {
  return (
    <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm mb-1">{title}</p>
          <h3 className="text-3xl font-semibold text-card-foreground">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-lg bg-secondary flex items-center justify-center ${iconColor}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
