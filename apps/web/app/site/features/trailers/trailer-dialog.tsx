import { Button } from '@shelfspace/ui/button';
import { Dialog } from '@shelfspace/ui/dialog';
import { ExternalLink, Play } from '@shelfspace/ui/icons';
import { useCookieChoices } from '../cookies/cookie-provider.tsx';

export type TrailerDialogProps = {
  title: string;
  trailerId: string;
  open: boolean;
  onClose: () => void;
};

/** Nothing loads from YouTube until the visitor has agreed to it. */
export function TrailerDialog({
  title,
  trailerId,
  open,
  onClose,
}: TrailerDialogProps) {
  const { choices, save } = useCookieChoices();
  return (
    <Dialog
      title={`${title} trailer`}
      variant="media"
      open={open}
      onClose={onClose}
    >
      {choices.trailers ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${trailerId}?autoplay=1&rel=0`}
          title={`${title} trailer`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full bg-black"
        />
      ) : (
        <div className="flex flex-col items-center justify-center bg-panel px-5 py-12 text-center md:aspect-video">
          <p className="max-w-md text-lg">
            This trailer plays from YouTube. YouTube can store data on your
            device and see your IP address.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Button onClick={() => save({ trailers: true })}>
              <Play aria-hidden="true" />
              Allow and play
            </Button>
            <Button asChild>
              <a
                href={`https://www.youtube.com/watch?v=${trailerId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink aria-hidden="true" />
                Open on YouTube
              </a>
            </Button>
          </div>
          <p className="mt-5 text-[15px] text-muted">
            We remember your yes for six months. Change it under “Cookie
            choices” at the bottom of any page.
          </p>
        </div>
      )}
    </Dialog>
  );
}
