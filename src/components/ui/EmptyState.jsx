import Card from './Card.jsx';

export default function EmptyState({ icon = '🗂️', title, description, action }) {
  return (
    <Card className="flex flex-col items-center gap-3 border-dashed py-12 text-center">
      <span className="text-4xl">{icon}</span>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description && <p className="max-w-md text-sm text-slate-400">{description}</p>}
      {action}
    </Card>
  );
}
