import { Switch as ArkSwitch } from '@ark-ui/react/switch';
import type { ReactNode } from 'react';

export type SwitchProps = {
  /** Text, or text with a part for screen readers only. */
  label: ReactNode;
  description?: string;
  checked?: boolean;
  /** Lets a form keep the state. */
  defaultChecked?: boolean;
  /** Sends the value with a form while the switch is on. */
  name?: string;
  value?: string;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
};

export function Switch({
  label,
  description,
  checked,
  defaultChecked,
  name,
  value,
  disabled = false,
  onChange,
  className,
}: SwitchProps) {
  return (
    <ArkSwitch.Root
      checked={checked}
      defaultChecked={defaultChecked}
      name={name}
      value={value}
      disabled={disabled}
      onCheckedChange={(details) => onChange?.(details.checked)}
      className={`flex cursor-pointer items-start justify-between gap-6 data-disabled:cursor-default ${className ?? ''}`}
    >
      <ArkSwitch.Label>
        <span className="block font-semibold">{label}</span>
        {description ? (
          <span className="block text-[15px] text-muted">{description}</span>
        ) : null}
      </ArkSwitch.Label>
      <ArkSwitch.Control className="mt-1 inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 border-edge p-0.5 transition-colors data-disabled:opacity-60 data-focus-visible:outline-3 data-focus-visible:outline-offset-3 data-focus-visible:outline-accent data-[state=checked]:border-accent data-[state=checked]:bg-accent">
        <ArkSwitch.Thumb className="size-5 rounded-full bg-foreground transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-background" />
      </ArkSwitch.Control>
      <ArkSwitch.HiddenInput />
    </ArkSwitch.Root>
  );
}
