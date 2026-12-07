// Values must match Django's Quote.HouseType choices (backend/quotes/models.py).
export const HOUSE_TYPES = [
  { value: "appartement", label: "Appartement", hint: "Flat, boven- of benedenwoning" },
  { value: "rijwoning", label: "Rijwoning", hint: "Tussen- of hoekwoning" },
  { value: "twee-onder-een-kap", label: "Twee-onder-een-kap", hint: "Twee woningen, één gedeelde muur" },
  { value: "vrijstaand", label: "Vrijstaand", hint: "Geen gedeelde muren" },
] as const;

export const houseTypeLabel = (value: string) =>
  HOUSE_TYPES.find((t) => t.value === value)?.label ?? value;
