import Color from 'color';

import { contrast, decodeColors, encodeColors, textColor } from './colors';

const ENCODE_DECODE_TEST_CASES = [
  { text: '000000', colors: [new Color('#000000')] },
  {
    text: '000000-FFFFFF',
    colors: [new Color('#000000'), new Color('#FFFFFF')],
  },
  {
    text: '000000-A2004F-FFFFFF',
    colors: [new Color('#000000'), new Color('#A2004F'), new Color('#FFFFFF')],
  },
  {
    text: '769252-E1F5D1-9145BD-78DDC9-887969-082B49',
    colors: [
      new Color('#769252'),
      new Color('#E1F5D1'),
      new Color('#9145BD'),
      new Color('#78DDC9'),
      new Color('#887969'),
      new Color('#082B49'),
    ],
  },
];

describe('decodeColors', () => {
  for (const { text, colors } of ENCODE_DECODE_TEST_CASES) {
    it(`should return the correct colors for ${text}`, () => {
      expect(decodeColors(text)).toEqual(colors);
    });
  }
});

describe('encodeColors', () => {
  for (const { text, colors } of ENCODE_DECODE_TEST_CASES) {
    it(`should return the correct colors for ${text}`, () => {
      expect(encodeColors(colors)).toEqual(text);
    });
  }
});

describe('contrast', () => {
  const testCases = [
    {
      c1: new Color('#000000'),
      c2: new Color('#FFFFFF'),
      want: 21,
    },
    {
      c1: new Color('#FFFFFF'),
      c2: new Color('#000000'),
      want: 21,
    },
    {
      c1: new Color('#A2380F'),
      c2: new Color('#AFDB34'),
      want: 4.183,
    },
    {
      c1: new Color('#7E81D3'),
      c2: new Color('#AFDB34'),
      want: 2.179,
    },
    {
      c1: new Color('#1809ED'),
      c2: new Color('#1809ED'),
      want: 1,
    },
  ];
  for (const { c1, c2, want } of testCases) {
    it(`returns the contrast rounded to 3 decimal places for ${c1} and ${c2}`, () => {
      expect(contrast(c1, c2)).toEqual(want);
    });
  }
});

describe('textColor', () => {
  const black = new Color('#000').hex();
  const white = new Color('#FFF').hex();
  const testCases = [
    { color: new Color('#000'), want: white },
    { color: new Color('#FFF'), want: black },
    { color: new Color('#7E81D3'), want: black },
    { color: new Color('#A2380F'), want: white },
  ];
  for (const { color, want } of testCases) {
    it(`returns the correct text color for ${color}`, () => {
      expect(textColor(color)).toEqual(want);
    });
  }
});
