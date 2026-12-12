import { Button } from '@shelfspace/ui/button';
import { Dialog } from '@shelfspace/ui/dialog';
import { Switch } from '@shelfspace/ui/switch';
import { createContext, type ReactNode, use, useState } from 'react';
import { type CookieChoices, writeChoices } from './cookie-choices.ts';

type CookieContext = {
  choices: CookieChoices;
  save: (choices: CookieChoices) => void;
  openDialog: () => void;
};

const Context = createContext<CookieContext | null>(null);

export function useCookieChoices() {
  const context = use(Context);
  if (!context) throw new Error('CookieProvider is missing');
  return context;
}

export function CookieProvider({
  initial,
  children,
}: {
  initial: CookieChoices;
  children: ReactNode;
}) {
  const [choices, setChoices] = useState(initial);
  const [open, setOpen] = useState(false);

  const save = (next: CookieChoices) => {
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API still lacks full browser support.
    document.cookie = writeChoices(next, location.protocol === 'https:');
    setChoices(next);
  };

  return (
    <Context value={{ choices, save, openDialog: () => setOpen(true) }}>
      {children}
      <Dialog title="Cookie choices" open={open} onClose={() => setOpen(false)}>
        <p className="mb-5">
          We use no advertising or tracking cookies. You can change this at any
          time.
        </p>
        <Switch
          className="border-t border-line py-4"
          label="Needed for the site"
          description="Remembers this choice for six months. These stay on."
          checked
          disabled
        />
        <Switch
          className="border-t border-line py-4"
          label="YouTube trailers"
          description="YouTube can store data on your device and see your IP address when a trailer plays."
          checked={choices.trailers}
          onChange={(trailers) => save({ trailers })}
        />
        <Button onClick={() => setOpen(false)} className="mt-4 w-full">
          Done
        </Button>
      </Dialog>
    </Context>
  );
}
