import type { TimelineView } from '@lt/viz';
import type { CSSProperties } from 'react';

/** Ranges drawn over one ruler. `lines` is the most lines any step uses. */
export function Timeline({ view, lines }: { view: TimelineView; lines: number }) {
  const { label, scale, spans, moment } = view;
  const length = Math.max(1, scale.to - scale.from);
  const share = (time: number) => `${((time - scale.from) / length) * 100}%`;
  const every = Math.ceil(length / 14);
  const ticks = Array.from({ length: Math.floor(length / every) + 1 }, (_, i) => i * every);

  return (
    <figure className="viz-panel viz-map-view">
      {label && <figcaption>{label}</figcaption>}
      <div
        className="viz-ground viz-timeline"
        style={{ '--lines': Math.max(1, lines), '--ticks': ticks.length } as CSSProperties}
      >
        <div className="viz-lanes">
          {spans.map((span) => (
            <span
              key={`${span.line}-${span.from}`}
              className="viz-span"
              data-tone={span.tone}
              style={{
                left: share(span.from),
                width: `${((span.to - span.from) / length) * 100}%`,
                top: `${span.line * 2.25}rem`,
              }}
            >
              {span.label ?? `${span.from}–${span.to}`}
            </span>
          ))}
          {moment && (
            <div className="viz-moment" style={{ left: share(moment.at) }}>
              <span>{moment.name}</span>
            </div>
          )}
        </div>
        <div className="viz-ruler" aria-hidden>
          {ticks.map((tick) => (
            <span key={tick} style={{ left: share(scale.from + tick) }}>
              {scale.from + tick}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
