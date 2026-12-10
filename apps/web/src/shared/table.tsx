import type { ComponentProps } from 'react';

/** Wide tables scroll on their own instead of stretching the page. */
export function Table(props: ComponentProps<'table'>) {
  return (
    <div className="table-scroll">
      <table {...props} />
    </div>
  );
}
