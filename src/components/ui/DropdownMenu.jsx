import { DropdownMenu as RadixDropdownMenu } from 'radix-ui';
import { cn } from '../../lib/utils.js';

export const DropdownMenu = RadixDropdownMenu.Root;
export const DropdownMenuTrigger = RadixDropdownMenu.Trigger;

export function DropdownMenuContent({ className, sideOffset = 8, align = 'end', children, ...props }) {
  return (
    <RadixDropdownMenu.Portal>
      <RadixDropdownMenu.Content
        sideOffset={sideOffset}
        align={align}
        className={cn(
          'z-50 min-w-[10rem] overflow-hidden rounded-2xl border border-border bg-background-secondary p-1 shadow-2xl shadow-black/50 animate-in fade-in-0 zoom-in-95',
          className
        )}
        {...props}
      >
        {children}
      </RadixDropdownMenu.Content>
    </RadixDropdownMenu.Portal>
  );
}

export function DropdownMenuItem({ className, children, ...props }) {
  return (
    <RadixDropdownMenu.Item
      className={cn(
        'focus-glow flex cursor-pointer select-none items-center gap-2 rounded-xl px-3 py-2 text-sm text-foreground-secondary outline-none transition data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-foreground',
        className
      )}
      {...props}
    >
      {children}
    </RadixDropdownMenu.Item>
  );
}

export function DropdownMenuSeparator({ className }) {
  return <RadixDropdownMenu.Separator className={cn('my-1 h-px bg-border', className)} />;
}

export default DropdownMenu;
