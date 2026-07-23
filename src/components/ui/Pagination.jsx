import Button from './Button.jsx';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, hasPrevPage, hasNextPage } = pagination;

  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <Button variant="secondary" size="small" disabled={!hasPrevPage} onClick={() => onPageChange(page - 1)}>
        Previous
      </Button>
      <span className="text-sm text-slate-400">
        Page {page} of {totalPages}
      </span>
      <Button variant="secondary" size="small" disabled={!hasNextPage} onClick={() => onPageChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}
