import { ark } from '@ark-ui/react/factory';
import type { ComponentProps } from 'react';

const variants = {
  primary: 'bg-accent text-background hover:bg-foreground',
  /** It lights up as a pressed toggle, and as the link to the open page. */
  secondary:
    'bg-foreground/15 text-foreground hover:bg-foreground/25 aria-pressed:bg-foreground aria-pressed:text-background aria-[current=page]:bg-foreground aria-[current=page]:text-background',
  /** For the less common action next to another button. */
  quiet: 'text-foreground hover:bg-foreground/15',
};

const sizes = {
  regular: 'min-h-13 px-6 text-[17px] font-extrabold',
  /** For several buttons close together, such as in a table. */
  small: 'min-h-11 px-4 font-bold',
};

export type ButtonProps = ComponentProps<typeof ark.button> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

/** Use `asChild` to give a link the look of a button. */
export function Button({
  variant = 'primary',
  size = 'regular',
  className,
  ...props
}: ButtonProps) {
  return (
    <ark.button
      type={props.asChild ? undefined : 'button'}
      className={`inline-flex items-center justify-center gap-2.5 rounded-control leading-tight no-underline transition-colors disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0 ${variants[variant]} ${sizes[size]} ${className ?? ''}`}
      {...props}
    />
  );
}

export type IconButtonProps = ComponentProps<'button'> & { label: string };

export function IconButton({ label, className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-control bg-control text-foreground transition-colors hover:bg-line disabled:opacity-40 ${className ?? ''}`}
      {...props}
    />
  );
}
