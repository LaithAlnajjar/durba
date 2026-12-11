import { listGroups, listNames } from '@lt/content/lists';
import { ownListId } from './own-lists';

/** Chooses the problem list to work through. `sizes` fills in the number where the name lacks it. */
export function ListSelect<L extends string>({
  value,
  onChange,
  sizes,
  extra = [],
  own = [],
}: {
  value: L;
  onChange: (list: L) => void;
  sizes: (list: L) => number;
  /** More choices, for pages where they make sense. */
  extra?: [L, string][];
  /** Names of your own lists. */
  own?: string[];
}) {
  const option = (id: L, name: string) => (
    <option key={id} value={id}>
      {/\d/.test(name) ? name : `${name} (${sizes(id)})`}
    </option>
  );
  return (
    <label>
      <span className="sr-only">Problem list</span>
      <select value={value} onChange={(event) => onChange(event.target.value as L)}>
        {listGroups.map(({ name, lists }) => (
          <optgroup key={name} label={name}>
            {lists.map((id) => option(id as L, listNames[id]))}
          </optgroup>
        ))}
        {own.length > 0 && (
          <optgroup label="My lists">
            {own.map((name) => (
              <option key={name} value={ownListId(name)}>
                {name} ({sizes(ownListId(name) as L)})
              </option>
            ))}
          </optgroup>
        )}
        {extra.map(([id, name]) => option(id, name))}
      </select>
    </label>
  );
}
