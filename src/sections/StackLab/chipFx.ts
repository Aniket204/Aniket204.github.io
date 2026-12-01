/**
 * Hover animation for each skill's icon (styled in StackLab.css by data-fx),
 * used by the chips and by the inspector's big logo.
 * Circular marks spin; everything else was shuffled once and split evenly
 * between a single flip and a shine sweep. Skills missing here flip.
 */
export type ChipFx = 'spin' | 'flip' | 'shine';

const CHIP_FX: Record<string, ChipFx> = {
  react: 'spin', redux: 'spin', quasar: 'spin', agile: 'spin',
  vue: 'flip', javascript: 'flip', typescript: 'flip', css: 'flip', rest: 'flip', maven: 'flip', gradle: 'flip',
  azure: 'flip', gcp: 'flip', harness: 'flip', git: 'flip', cicd: 'flip', uiux: 'flip',
  angular: 'shine', html: 'shine', mui: 'shine', jest: 'shine', java: 'shine', springboot: 'shine',
  microservices: 'shine', postgresql: 'shine', mysql: 'shine', junit: 'shine', copilot: 'shine', docker: 'shine', dsa: 'shine',
};

export const chipFx = (id: string): ChipFx => CHIP_FX[id] ?? 'flip';
