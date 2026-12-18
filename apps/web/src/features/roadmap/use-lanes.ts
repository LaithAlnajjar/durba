'use client';

import { type RefObject, useEffect, useState } from 'react';
import { places } from './places';

export interface Lanes {
  width: number;
  height: number;
  paths: { from: string; to: string; d: string }[];
}

/**
 * Lanes are drawn from where the places really are on screen, so they meet each window exactly
 * whatever the width and however the names wrap. A lane leaves from under the name and arrives at
 * the top of the window; between neighbours on one row it runs from side to side.
 */
export function useLanes(
  map: RefObject<HTMLDivElement | null>,
  topics: { slug: string; needs: string[] }[],
): Lanes | null {
  const [lanes, setLanes] = useState<Lanes | null>(null);
  const links = topics.flatMap((t) => t.needs.map((need) => `${need}>${t.slug}`)).join(' ');

  useEffect(() => {
    const box = map.current;
    if (!box) return;
    const measure = () => {
      if (getComputedStyle(box).getPropertyValue('--laned').trim() !== '1') {
        setLanes(null);
        return;
      }
      const origin = box.getBoundingClientRect();
      const at = (slug: string) => {
        const place = box.querySelector<HTMLElement>(`[data-slug="${slug}"]`);
        const windowEl = place?.querySelector<HTMLElement>('.road-window');
        if (!place || !windowEl) return undefined;
        const w = windowEl.getBoundingClientRect();
        const p = place.querySelector('a')?.getBoundingClientRect() ?? w;
        const x = w.left + w.width / 2 - origin.left;
        return {
          x,
          top: w.top - origin.top,
          bottom: p.bottom - origin.top,
          middle: w.top + w.height / 2 - origin.top,
          left: w.left - origin.left,
          right: w.right - origin.left,
        };
      };
      const r = (n: number) => Math.round(n * 10) / 10;
      const paths = links.split(' ').flatMap((link) => {
        const [need = '', slug = ''] = link.split('>');
        const [a, b] = [at(need), at(slug)];
        if (!a || !b) return [];
        let d: string;
        if (places[need]?.[1] === places[slug]?.[1]) {
          const [x1, x2] = a.x < b.x ? [a.right + 6, b.left - 6] : [a.left - 6, b.right + 6];
          const mid = (x1 + x2) / 2;
          d = `M${r(x1)} ${r(a.middle)}C${r(mid)} ${r(a.middle)} ${r(mid)} ${r(b.middle)} ${r(x2)} ${r(b.middle)}`;
        } else {
          const [y1, y2] = [a.bottom + 4, b.top - 8];
          const bend = (y2 - y1) * 0.5;
          d = `M${r(a.x)} ${r(y1)}C${r(a.x)} ${r(y1 + bend)} ${r(b.x)} ${r(y2 - bend)} ${r(b.x)} ${r(y2)}`;
        }
        return [{ from: need, to: slug, d }];
      });
      setLanes({ width: r(origin.width), height: r(origin.height), paths });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [map, links]);

  return lanes;
}
