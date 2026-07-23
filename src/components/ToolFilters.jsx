import Select from './ui/Select.jsx';
import { cn } from '../lib/utils.js';

const PRICING_OPTIONS = ['Free', 'Freemium', 'Paid', 'Open Source'];
const SOURCE_OPTIONS = ['Website', 'GitHub'];
const SORT_OPTIONS = [
  { value: 'popularity', label: 'Most Popular' },
  { value: 'alphabetical', label: 'A - Z' },
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Top Rated' },
];

export default function ToolFilters({ categories = [], filters, onChange }) {
  const selectedPricing = filters.pricingType ? filters.pricingType.split(',') : [];
  const selectedSource = filters.sourceType ? filters.sourceType.split(',') : [];

  const togglePricing = (value) => {
    const next = selectedPricing.includes(value) ? selectedPricing.filter((v) => v !== value) : [...selectedPricing, value];
    onChange({ ...filters, pricingType: next.join(',') });
  };

  const toggleSource = (value) => {
    const next = selectedSource.includes(value) ? selectedSource.filter((v) => v !== value) : [...selectedSource, value];
    onChange({ ...filters, sourceType: next.join(',') });
  };

  return (
    <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
      <Select label="Category" value={filters.category || ''} onChange={(e) => onChange({ ...filters, category: e.target.value })}>
        <option value="">All categories</option>
        {categories.map((cat) => (
          <option key={cat._id} value={cat.slug}>
            {cat.icon} {cat.name}
          </option>
        ))}
      </Select>

      <Select label="Sort by" value={filters.sort || 'popularity'} onChange={(e) => onChange({ ...filters, sort: e.target.value })}>
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Select>

      <div>
        <p className="text-sm text-slate-300">Pricing</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRICING_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => togglePricing(option)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                selectedPricing.includes(option) ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300' : 'border-slate-700 text-slate-400 hover:border-slate-500'
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm text-slate-300">Source</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SOURCE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => toggleSource(option)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                selectedSource.includes(option) ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300' : 'border-slate-700 text-slate-400 hover:border-slate-500'
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-300">
        <input
          type="checkbox"
          checked={filters.premium === 'true'}
          onChange={(e) => onChange({ ...filters, premium: e.target.checked ? 'true' : '' })}
          className="h-4 w-4 rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-cyan-500"
        />
        Premium listings only
      </label>

      <button type="button" onClick={() => onChange({})} className="text-xs font-medium text-slate-500 underline-offset-2 hover:text-cyan-300 hover:underline">
        Clear all filters
      </button>
    </div>
  );
}
