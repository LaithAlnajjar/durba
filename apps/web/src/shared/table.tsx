import type { ComponentProps } from 'react';

/** Wide tables scroll on their own instead of stretching the page. */
export function Table(props: ComponentProps<'table'>) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable table region needs keyboard access
    <div className="table-scroll" tabIndex={0}>
      <table {...props} />
    </div>
  );
}
