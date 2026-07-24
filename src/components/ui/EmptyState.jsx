import { Inbox } from 'lucide-react';
import Card from './Card.jsx';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <Card glow={false} className="flex flex-col items-center gap-3 border-dashed py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white/[0.03]">
        <Icon className="h-5 w-5 text-foreground-muted" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      {description && <p className="max-w-md text-sm text-foreground-secondary">{description}</p>}
      {action}
    </Card>
  );
}
