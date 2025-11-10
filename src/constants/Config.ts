export const Config = {
  appName: 'Actu Foot Mayotte',
  appVersion: '1.0.0',
  divisions: [
    { id: 'R1', name: 'Régional 1', shortName: 'R1' },
    { id: 'R2', name: 'Régional 2', shortName: 'R2' },
    { id: 'R3_NORD', name: 'Régional 3 Nord', shortName: 'R3 Nord' },
    { id: 'R3_SUD', name: 'Régional 3 Sud', shortName: 'R3 Sud' },
    { id: 'R4_A', name: 'Régional 4 Poule A', shortName: 'R4 A' },
    { id: 'R4_B', name: 'Régional 4 Poule B', shortName: 'R4 B' },
    { id: 'R4_C', name: 'Régional 4 Poule C', shortName: 'R4 C' },
    { id: 'R4_D', name: 'Régional 4 Poule D', shortName: 'R4 D' },
  ],
  firebase: {
    // On remplira après
  }
};

export type DivisionId = 'R1' | 'R2' | 'R3_NORD' | 'R3_SUD' | 'R4_A' | 'R4_B' | 'R4_C' | 'R4_D';