export const appearancePalettes = [
  { id: 'crimson', label: 'Crimson', color: '#f23855' },
  { id: 'ocean', label: 'Ocean', color: '#0ea5e9' },
  { id: 'violet', label: 'Violet', color: '#8b5cf6' },
  { id: 'emerald', label: 'Emerald', color: '#10b981' },
  { id: 'amber', label: 'Amber', color: '#f59e0b' },
]

export const defaultAppearancePalette = appearancePalettes[0].id

export function isAppearancePalette(value) {
  return appearancePalettes.some((palette) => palette.id === value)
}
