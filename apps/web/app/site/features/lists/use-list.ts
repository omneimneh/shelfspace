import { useFetcher } from 'react-router';
import { paths } from '../../paths.ts';
import type { action } from '../../pages/lists.tsx';
import { type ListName, toListName } from './list-name.ts';

/** Shows a change at once, and goes back when it fails. */
export function useList(saved: ListName | null) {
  const { Form, data, formData } = useFetcher<typeof action>();
  return {
    Form,
    form: { method: 'post', action: paths.lists } as const,
    list: formData ? toListName(formData.get('list')) : saved,
    isSaved: data?.problem === null,
    problem: formData ? null : data?.problem,
  };
}
