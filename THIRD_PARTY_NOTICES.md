# Third-party notices

## neetcode-gh/leetcode

The problem list data, hints and solution write-ups in `packages/content/problems` (`problems.json`,
`hints.json` and `articles/`) come from [github.com/neetcode-gh/leetcode](https://github.com/neetcode-gh/leetcode).
They were trimmed to Python, TypeScript and Java, and images were removed.

> MIT License
>
> Copyright (c) 2022 neetcode-gh
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
> associated documentation files (the "Software"), to deal in the Software without restriction,
> including without limitation the rights to use, copy, modify, merge, publish, distribute,
> sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or
> substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
> NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
> OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

LeetCode problem statements are not included. Summaries in this repo, the Durba lists in
`packages/content/problems/durba.ts`, and the write-ups in `packages/content/problems/own/` are
written from scratch. `packages/content/problems/lists.json` records public list membership (titles
and slugs only) from `neetcode.io/practice`.

## Bundled fonts (SIL Open Font License 1.1)

The web app bundles and serves four open-source typefaces via `@fontsource`:

- **Barlow Condensed** (`@fontsource/barlow-condensed`) — Copyright 2017 The Barlow Project Authors
  ([github.com/jpt/barlow](https://github.com/jpt/barlow))
- **Atkinson Hyperlegible Next** (`@fontsource-variable/atkinson-hyperlegible-next`) — Copyright
  2020–2024 The Atkinson Hyperlegible Next Project Authors
  ([github.com/googlefonts/atkinson-hyperlegible-next](https://github.com/googlefonts/atkinson-hyperlegible-next))
- **Overpass Mono** (`@fontsource-variable/overpass-mono`) — Copyright 2021 The Overpass Project
  Authors ([github.com/RedHatOfficial/Overpass](https://github.com/RedHatOfficial/Overpass))
- **Cairo** (`@fontsource/cairo`) — Copyright 2009 The Cairo Project Authors
  ([github.com/Gue3bara/Cairo](https://github.com/Gue3bara/Cairo))

Each font is licensed under the [SIL Open Font License, Version 1.1](https://openfontlicense.org/).
Full licence texts are distributed in each package's `LICENSE` file.

## Other runtime libraries

Runtime and build dependencies are installed via pnpm under permissive licences (MIT, Apache-2.0,
ISC, BSD-2/3-Clause, 0BSD, BlueOak-1.0.0, MPL-2.0, CC-BY-4.0), including [KaTeX](https://katex.org)
(MIT, Copyright (c) 2013–2020 Khan Academy and other contributors) and [Lucide](https://lucide.dev)
(ISC). `@img/sharp-libvips-*` (LGPL-3.0-or-later) is an optional dynamically linked transitive
dependency of Next.js for runtime image optimisation and is not redistributed in source form.
