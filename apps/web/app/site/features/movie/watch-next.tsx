import { ChoiceGroup } from '@shelfspace/ui/choice-group';
import { Shelf } from '@shelfspace/ui/shelf';
import { useState } from 'react';
import type { MovieGroup } from '../catalog/groups.ts';
import { MovieItem } from '../catalog/movie-item.tsx';

export function WatchNext({ groups }: { groups: MovieGroup[] }) {
  const [picked, setPicked] = useState(groups[0]?.name ?? '');
  const shown = groups.find(({ name }) => name === picked)?.movies ?? [];
  if (groups.length === 0) return null;
  return (
    <Shelf
      title="What to watch next"
      listKey={picked}
      controls={
        <div className="min-w-0 basis-full">
          <ChoiceGroup
            label="Suggest movies"
            options={groups.map(({ name }) => name)}
            value={[picked]}
            onChange={([next = picked]) => setPicked(next)}
          />
        </div>
      }
    >
      {shown.map((movie) => (
        <MovieItem key={movie.slug} movie={movie} />
      ))}
    </Shelf>
  );
}
