import { createTheme } from '@mantine/core';

const rust = [
  '#fdf0e9',
  '#f8dccf',
  '#f0b69c',
  '#e78e66',
  '#df6f3f',
  '#C2410C',
  '#a93609',
  '#8c2c07',
  '#6f2306',
  '#521a04',
] as const;

const brand = [
  '#fffaf0',
  '#fdf3d7',
  '#fae6a9',
  '#FAC94A',
  '#f2be2f',
  '#d9a61c',
  '#b58512',
  '#8f670d',
  '#694b08',
  '#443003',
] as const;

const ink = [
  '#f5f4f1',
  '#e6e4df',
  '#cbc7bf',
  '#aca69a',
  '#8C8676',
  '#6f695c',
  '#57544E',
  '#3d3a35',
  '#2a2824',
  '#1C1C1C',
] as const;

const blue = [
  '#eef4f8',
  '#d6e4ee',
  '#afc9db',
  '#84abc6',
  '#5f90b1',
  '#3E6B8F',
  '#345a78',
  '#29495f',
  '#1f3747',
  '#16262f',
] as const;

export const layerPalette: Record<string, string> = {
  frontend: '#C2410C',
  api: '#9A3010',
  modules: '#3E6B8F',
  infrastructure: '#8A6A2F',
  execution: '#57544E',
  ungrouped: '#8C8676',
};

export const layerWash: Record<string, string> = {
  frontend: '#FBE6C7',
  api: '#F7DDD0',
  modules: '#E3EDF4',
  infrastructure: '#F1E9D2',
  execution: '#ECE9E1',
  ungrouped: '#F5EDDB',
};

export const theme = createTheme({
  primaryColor: 'rust',
  colors: { rust, brand, ink, blue },
  primaryShade: 5,
  fontFamily:
    '"Noto Sans SC", -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
  fontFamilyMonospace: '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace',
  headings: {
    fontFamily: '"AlimamaShuHeiTi", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    fontWeight: '900',
  },
  defaultRadius: 10,
  cursorType: 'pointer',
  components: {
    Button: {
      defaultProps: { radius: 'xl' },
    },
    Badge: {
      defaultProps: { radius: 'sm', variant: 'light' },
    },
    Paper: {
      defaultProps: { withBorder: false },
    },
  },
});

export const chartTheme = {
  text: '#1C1C1C',
  subText: '#57544E',
  axis: '#D8CEB6',
  tooltipBg: '#FFFFFF',
  tooltipBorder: '#1C1C1C',
  palette: ['#C2410C', '#3E6B8F', '#FAC94A', '#57544E', '#E0561F', '#8C8676'],
};
