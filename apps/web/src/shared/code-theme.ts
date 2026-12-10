import type { ThemeRegistrationRaw } from 'shiki';

interface Palette {
  text: string;
  keyword: string;
  type: string;
  string: string;
  comment: string;
}

/** Four quiet colours are enough to read by. Both palettes pass 4.5:1 on the `--code` ground. */
const theme = (name: string, type: 'dark' | 'light', c: Palette): ThemeRegistrationRaw => {
  const tokenColors = [
    {
      scope: ['keyword', 'storage', 'keyword.operator.logical.python', 'keyword.operator.new'],
      settings: { foreground: c.keyword },
    },
    { scope: ['keyword.operator'], settings: { foreground: c.text } },
    {
      scope: [
        'constant.language',
        'constant.numeric',
        'support.type',
        'support.class',
        'entity.name.type',
      ],
      settings: { foreground: c.type },
    },
    { scope: ['string'], settings: { foreground: c.string } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.comment } },
  ];
  return { name, type, fg: c.text, bg: 'transparent', settings: tokenColors, tokenColors };
};

export const codeThemes = {
  dark: theme('darb-night', 'dark', {
    text: '#cfdcdd',
    keyword: '#8fc7ea',
    type: '#e9a98c',
    string: '#a9d3a0',
    comment: '#93b0b3',
  }),
  light: theme('darb-day', 'light', {
    text: '#213f45',
    keyword: '#1f57a6',
    type: '#9a3f24',
    string: '#2c6330',
    comment: '#48646a',
  }),
};
