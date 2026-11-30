import {
  siReact, siAngular, siVuedotjs, siJavascript, siTypescript, siRedux, siHtml5, siCss, siMui, siQuasar,
  siJest, siSpringboot, siPostgresql, siMysql, siJunit5, siApachemaven, siGradle, siGithubcopilot,
  siGooglecloud, siDocker, siGit, siGithub,
} from 'simple-icons';

/**
 * Icon registry. 'fill' icons are Simple Icons brand glyphs (CC0, 24×24, filled).
 * 'stroke' icons are hand-drawn 24×24 line glyphs for things with no brand mark
 * (or, for Java, a coffee cup that can be animated).
 * `hex` is the brand colour — may be near-black, so check contrast before using it on dark.
 */
export type IconDef =
  | { kind: 'fill'; path: string; hex: string }
  | { kind: 'stroke'; path: string; hex: string };

const fill = (i: { path: string; hex: string }): IconDef => ({ kind: 'fill', path: i.path, hex: `#${i.hex}` });
const stroke = (path: string, hex: string): IconDef => ({ kind: 'stroke', path, hex });

export const icons: Record<string, IconDef> = {
  react: fill(siReact),
  angular: { ...fill(siAngular), hex: '#DD0031' },
  vue: fill(siVuedotjs),
  javascript: fill(siJavascript),
  typescript: fill(siTypescript),
  redux: fill(siRedux),
  html: fill(siHtml5),
  css: fill(siCss),
  mui: fill(siMui),
  quasar: { ...fill(siQuasar), hex: '#1976D2' },
  jest: fill(siJest),
  java: stroke(
    'M5 10h11v3.5A5.5 5.5 0 0 1 10.5 19A5.5 5.5 0 0 1 5 13.5V10z M16 11.5h1.25a2.25 2.25 0 0 1 0 4.5H15.6 M3.5 21.5h15 M8.5 2.5c-1 1 1 2 0 3.2 M11.5 2.5c-1 1 1 2 0 3.2 M14.5 2.5c-1 1 1 2 0 3.2',
    '#F89820',
  ),
  springboot: fill(siSpringboot),
  rest: stroke(
    'M8 3.5c-2 0-2.5 1-2.5 3v2.2c0 1.6-.9 3.3-2.5 3.3 1.6 0 2.5 1.7 2.5 3.3v2.2c0 2 .5 3 2.5 3 M16 3.5c2 0 2.5 1 2.5 3v2.2c0 1.6.9 3.3 2.5 3.3-1.6 0-2.5 1.7-2.5 3.3v2.2c0 2-.5 3-2.5 3 M10 12h.01 M14 12h.01',
    '#00C2A8',
  ),
  microservices: stroke(
    'M3 3.5h6v6H3z M15 3.5h6v6h-6z M9 14.5h6v6H9z M6 9.5v2.5h12V9.5 M12 12v2.5',
    '#7C8CFF',
  ),
  postgresql: fill(siPostgresql),
  mysql: fill(siMysql),
  junit: fill(siJunit5),
  maven: fill(siApachemaven),
  gradle: { ...fill(siGradle), hex: '#5AB4A6' },
  copilot: { ...fill(siGithubcopilot), hex: '#8957E5' },
  azure: stroke('M6.5 18.5h11a4 4 0 0 0 .7-7.94A6 6 0 0 0 6.6 9.2a4.66 4.66 0 0 0-.1 9.3z', '#0089D6'),
  gcp: fill(siGooglecloud),
  docker: fill(siDocker),
  harness: stroke(
    'M2.5 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M17.5 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M6.5 12H10 M14 12h3.5',
    '#00ADE4',
  ),
  git: fill(siGit),
  cicd: stroke('M7 8a4 4 0 1 0 0 8c3 0 7-8 10-8a4 4 0 1 1 0 8c-3 0-7-8-10-8z', '#2088FF'),
  uiux: stroke('M3 4h18v16H3z M3 9h18 M9 9v11 M5.5 6.5h.01 M8 6.5h.01', '#F24E1E'),
  agile: stroke('M20 12a8 8 0 1 1-2.34-5.66 M20 3.5V8h-4.5', '#36B37E'),
  dsa: stroke(
    'M10 4.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M4 17.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M16 17.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M11 6.3 6.6 15.7 M13 6.3l4.4 9.4',
    '#E5A50A',
  ),
  linkedin: stroke(
    'M5 3.5h14A1.5 1.5 0 0 1 20.5 5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z M8 10.5v6 M8 7.5h.01 M11.5 16.5v-6 M11.5 13.2c0-1.6 1.1-2.7 2.5-2.7s2.5 1.1 2.5 2.7v3.3',
    '#0A66C2',
  ),
  github: fill(siGithub),
};
