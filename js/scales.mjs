// Scale criteria. Sources: docs/decisions/0003-scales-and-nt-handling.md

export const COMPONENTS = ['E', 'V', 'M'];
export const COMPONENT_NAMES = { E: 'Eye', V: 'Verbal', M: 'Motor' };
export const NT = 'NT';

const EYE = {
  4: { label: 'Spontaneous' },
  3: { label: 'To sound', older: 'to voice' },
  2: { label: 'To pressure', older: 'to pain' },
  1: { label: 'None' },
};

export const SCALES = {
  adult: {
    label: 'Standard scale',
    patient: 'patient',
    E: EYE,
    V: {
      5: { label: 'Oriented' },
      4: { label: 'Confused' },
      3: { label: 'Words', older: 'inappropriate words' },
      2: { label: 'Sounds', older: 'incomprehensible sounds' },
      1: { label: 'None' },
    },
    M: {
      6: { label: 'Obeys commands' },
      5: { label: 'Localizes', older: 'localizes pain' },
      4: { label: 'Normal flexion', older: 'withdraws from pain' },
      3: { label: 'Abnormal flexion', older: 'decorticate' },
      2: { label: 'Extension', older: 'decerebrate' },
      1: { label: 'None' },
    },
  },
  infant: {
    label: 'Infant scale',
    patient: 'baby',
    E: EYE,
    V: {
      5: { label: 'Coos and babbles' },
      4: { label: 'Irritable cry' },
      3: { label: 'Cries to pain' },
      2: { label: 'Moans to pain' },
      1: { label: 'None' },
    },
    M: {
      6: { label: 'Moves spontaneously and purposefully' },
      5: { label: 'Withdraws to touch' },
      4: { label: 'Withdraws from pain' },
      3: { label: 'Abnormal flexion', older: 'decorticate' },
      2: { label: 'Extension', older: 'decerebrate' },
      1: { label: 'None' },
    },
  },
};

/** Valid scores for a component, highest first. */
export function scoresFor(scale, component) {
  return Object.keys(SCALES[scale][component]).map(Number).sort((a, b) => b - a);
}
