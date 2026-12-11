/** Text that isn't part of what you read: drawings that move, and copies of formulas for screen readers. */
const LEFT_OUT = '.viz, .katex-mathml, .term > [role="status"]';
const BLOCK = 'p, li, h2, h3, h4, td, th, pre, summary';

/** The text of a guide as one string, and the pieces of the page it came from. */
export class PageText {
  readonly text: string;
  private readonly pieces: { node: Text; start: number }[] = [];

  constructor(root: Element) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let text = '';
    let block: Element | null = null;
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (node.parentElement?.closest(LEFT_OUT)) continue;
      const around = node.parentElement?.closest(BLOCK) ?? null;
      if (text && around !== block) text += '\n';
      block = around;
      this.pieces.push({ node, start: text.length });
      text += node.data;
    }
    this.text = text;
  }

  /** The positions of a selection in the text. */
  positions(range: Range): [from: number, to: number] | undefined {
    const inside = this.pieces.filter(({ node }) => range.intersectsNode(node));
    const first = inside[0];
    const last = inside.at(-1);
    if (!first || !last) return undefined;
    return [
      first.start + (first.node === range.startContainer ? range.startOffset : 0),
      last.start + (last.node === range.endContainer ? range.endOffset : last.node.length),
    ];
  }

  range(from: number, to: number): Range {
    const range = new Range();
    const first = this.pieces.findLast((p) => p.start <= from);
    const last = this.pieces.findLast((p) => p.start < to);
    if (first) range.setStart(first.node, Math.min(from - first.start, first.node.length));
    if (last) range.setEnd(last.node, Math.min(to - last.start, last.node.length));
    return range;
  }
}
