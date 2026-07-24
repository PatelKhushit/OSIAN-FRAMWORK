import { Dialog as RadixDialog } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export default function Sheet({ open, onClose, title, side = 'right', children }) {
  const isRight = side === 'right';
  const isLeft = side === 'left';
  const isBottom = side === 'bottom';

  const initialX = isRight ? '100%' : isLeft ? '-100%' : 0;
  const initialY = isBottom ? '100%' : 0;

  return (
    <RadixDialog.Root open={open} onOpenChange={(next) => !next && onClose?.()}>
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
                className={cn(
                  'fixed z-50 flex flex-col border-border bg-background-secondary shadow-2xl shadow-black/60 focus:outline-none',
                  isBottom ? 'inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl border-t' : 'inset-y-0 w-full max-w-sm',
                  isRight && 'right-0 border-l',
                  isLeft && 'left-0 border-r'
                )}
                initial={{ x: initialX, y: initialY }}
                animate={{ x: 0, y: 0 }}
                exit={{ x: initialX, y: initialY }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between border-b border-border p-4">
                  {title ? (
                    <RadixDialog.Title className="text-base font-semibold text-foreground">{title}</RadixDialog.Title>
                  ) : (
                    <RadixDialog.Title className="sr-only">Menu</RadixDialog.Title>
                  )}
                  <RadixDialog.Close className="focus-glow rounded text-foreground-muted transition hover:text-foreground" aria-label="Close">
                    <X className="h-4 w-4" />
                  </RadixDialog.Close>
                </div>
                <div className="flex-1 overflow-y-auto p-4">{children}</div>
              </motion.div>
            </RadixDialog.Content>
          </RadixDialog.Portal>
        )}
      </AnimatePresence>
    </RadixDialog.Root>
  );
}
