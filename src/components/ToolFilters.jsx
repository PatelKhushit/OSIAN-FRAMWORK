import Select from './ui/Select.jsx';
import Checkbox from './ui/Checkbox.jsx';
import ToggleGroup, { ToggleGroupItem } from './ui/ToggleGroup.jsx';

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

  return (
    <div className="space-y-6 rounded-2xl border border-border bg-surface p-6">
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
        <p className="text-sm text-foreground-secondary">Pricing</p>
        <ToggleGroup
          type="multiple"
          value={selectedPricing}
          onValueChange={(next) => onChange({ ...filters, pricingType: next.join(',') })}
          className="mt-2"
        >
          {PRICING_OPTIONS.map((option) => (
            <ToggleGroupItem key={option} value={option}>
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div>
        <p className="text-sm text-foreground-secondary">Source</p>
        <ToggleGroup
          type="multiple"
          value={selectedSource}
          onValueChange={(next) => onChange({ ...filters, sourceType: next.join(',') })}
          className="mt-2"
        >
          {SOURCE_OPTIONS.map((option) => (
            <ToggleGroupItem key={option} value={option}>
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <Checkbox
        id="premium-only"
        label="Premium listings only"
        checked={filters.premium === 'true'}
        onCheckedChange={(checked) => onChange({ ...filters, premium: checked ? 'true' : '' })}
      />

      <button type="button" onClick={() => onChange({})} className="focus-glow rounded text-xs font-semibold text-foreground-muted underline-offset-2 transition hover:text-foreground hover:underline">
        Clear all filters
      </button>
    </div>
  );
}
