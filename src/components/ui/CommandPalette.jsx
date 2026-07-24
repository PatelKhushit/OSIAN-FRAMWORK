import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { Dialog as RadixDialog } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { Search } from 'lucide-react';
import { useToolSearch } from '../../hooks/useToolSearch.js';

export default function CommandPalette({ open, onOpenChange }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { results, loading } = useToolSearch(query);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const goTo = (path) => {
    onOpenChange(false);
    navigate(path);
  };

  const hasResults = results && (results.tools?.length > 0 || results.categories?.length > 0);

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter' && !hasResults && query.trim()) {
      goTo(`/tools?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <RadixDialog.Portal forceMount>
            <RadixDialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              />
            </RadixDialog.Overlay>
            <RadixDialog.Content asChild aria-describedby={undefined}>
              <motion.div
                className="fixed left-1/2 top-24 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-background-secondary shadow-2xl shadow-black/60"
                initial={{ opacity: 0, scale: 0.96, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <RadixDialog.Title className="sr-only">Search BlackVault</RadixDialog.Title>
                <Command shouldFilter={false} className="flex flex-col">
                  <div className="flex items-center gap-3 border-b border-border px-4">
                    <Search className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden="true" />
                    <Command.Input
                      autoFocus
                      value={query}
                      onValueChange={setQuery}
                      onKeyDown={handleInputKeyDown}
                      placeholder="Search tools, categories…"
                      className="focus-glow w-full bg-transparent py-4 text-sm text-foreground outline-none placeholder:text-foreground-muted"
                    />
                    <kbd aria-hidden="true" className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[10px] text-foreground-muted sm:block">
                      ESC
                    </kbd>
                  </div>
                  <Command.List className="max-h-80 overflow-y-auto p-2">
                    {loading && <div className="px-3 py-6 text-center text-sm text-foreground-muted">Searching…</div>}
                    {!loading && query.trim() && !hasResults && (
                      <Command.Empty className="px-3 py-6 text-center text-sm text-foreground-muted">No results for &ldquo;{query}&rdquo;</Command.Empty>
                    )}
                    {!loading && results?.tools?.length > 0 && (
                      <Command.Group
                        heading="Tools"
                        className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-foreground-muted"
                      >
                        {results.tools.map((tool) => (
                          <Command.Item
                            key={tool._id}
                            value={`tool-${tool._id}`}
                            onSelect={() => goTo(`/tools/${tool.slug}`)}
                            className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-foreground-secondary data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-foreground"
                          >
                            <span className="font-medium text-foreground">{tool.name}</span>
                            {tool.category?.name && <span className="text-xs text-foreground-muted">{tool.category.name}</span>}
                          </Command.Item>
                        ))}
                      </Command.Group>
                    )}
                    {!loading && results?.categories?.length > 0 && (
                      <Command.Group
                        heading="Categories"
                        className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-foreground-muted"
                      >
                        {results.categories.map((category) => (
                          <Command.Item
                            key={category._id}
                            value={`category-${category._id}`}
                            onSelect={() => goTo(`/categories/${category.slug}`)}
                            className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-foreground-secondary data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-foreground"
                          >
                            <span aria-hidden="true">{category.icon}</span>
                            {category.name}
                          </Command.Item>
                        ))}
                      </Command.Group>
                    )}
                    {!query.trim() && !loading && (
                      <div className="px-3 py-6 text-center text-sm text-foreground-muted">Start typing to search the directory…</div>
                    )}
                  </Command.List>
                </Command>
              </motion.div>
            </RadixDialog.Content>
          </RadixDialog.Portal>
        )}
      </AnimatePresence>
    </RadixDialog.Root>
  );
}
