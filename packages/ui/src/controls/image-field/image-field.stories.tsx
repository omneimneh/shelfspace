import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, waitFor } from 'storybook/test';
import { posters } from '../../../.storybook/pictures.ts';
import { ImageField } from './image-field.tsx';

const prepare = fn(async (file: File) => {
  if (!file.type.startsWith('image/')) throw new Error('Not an image');
  return new File([file], 'ready.webp');
});

/** The upload of `userEvent` makes the list of files read-only. Browsers do not. */
function pick(input: HTMLInputElement, file: File) {
  const files = new DataTransfer();
  files.items.add(file);
  input.files = files.files;
  fireEvent.change(input);
}

const meta = {
  component: ImageField,
  args: { label: 'Photo', name: 'photo', prepare },
} satisfies Meta<typeof ImageField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShowsThePickedImage: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('No image yet')).toBeVisible();
    const input = canvas.getByLabelText<HTMLInputElement>('Photo');
    const photo = new File(['x'], 'photo.png', { type: 'image/png' });
    pick(input, photo);
    await waitFor(() =>
      expect(canvasElement.querySelector('img')?.src).toContain('blob:'),
    );
    await expect(input.files?.[0]?.name).toBe('ready.webp');
  },
};

export const RefusesOtherFiles: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Photo');
    const text = new File(['x'], 'notes.txt', { type: 'text/plain' });
    await userEvent.upload(input, text, { applyAccept: false });
    await waitFor(() => expect(input).toBeInvalid());
    await expect(input).toHaveValue('');
  },
};

export const WithCurrentImage: Story = {
  args: { current: posters[0]?.src, hint: 'Pick a file to replace it.' },
};
