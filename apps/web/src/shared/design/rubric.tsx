import { type DesignKind, rubric } from '@lt/content';
import { Table } from '../table';

/** What 0, 1 and 2 points look like. Practice pages ask for the same points. */
export function Rubric({ kind }: { kind: DesignKind }) {
  return (
    <Table>
      <thead>
        <tr>
          <th>Judge</th>
          <th>0</th>
          <th>1</th>
          <th>2</th>
        </tr>
      </thead>
      <tbody>
        {rubric[kind].map(({ id, title, levels }) => (
          <tr key={id}>
            <td>
              <strong>{title}</strong>
            </td>
            {levels.map((level) => (
              <td key={level}>{level}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
