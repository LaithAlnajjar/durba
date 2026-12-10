import { type ListId, listNames } from '@lt/content/lists';

const groups: [string, ListId[]][] = [
  ['Our own list', ['durbaCore', 'durbaMain', 'durbaFull']],
  ['Known lists', ['neetcode150', 'neetcode250', 'blind75']],
];

/** Chooses the problem list to work through. `sizes` fills in the number where the name lacks it. */
export function ListSelect<L extends ListId | 'all'>({
  value,
  onChange,
  sizes,
  extra = [],
}: {
  value: L;
  onChange: (list: L) => void;
  sizes: (list: L) => number;
  /** More choices, for pages where they make sense. */
  extra?: [L, string][];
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
        {groups.map(([group, lists]) => (
          <optgroup key={group} label={group}>
            {lists.map((id) => option(id as L, listNames[id]))}
          </optgroup>
        ))}
        {extra.map(([id, name]) => option(id, name))}
      </select>
    </label>
  );
}
