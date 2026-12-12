import { ark } from '@ark-ui/react/factory';
import type { ComponentProps } from 'react';

const variants = {
  primary: 'bg-accent text-background hover:bg-foreground',
  secondary: 'bg-foreground/15 text-foreground hover:bg-foreground/25',
};

export type ButtonProps = ComponentProps<typeof ark.button> & {
  variant?: keyof typeof variants;
};

/** Use `asChild` to give a link the look of a button. */
export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonProps) {
  return (
    <ark.button
      type={props.asChild ? undefined : 'button'}
      className={`inline-flex min-h-13 items-center justify-center gap-2.5 rounded-control px-6 text-[17px] leading-tight font-extrabold no-underline transition-colors disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0 ${variants[variant]} ${className ?? ''}`}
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
