import pkg from 'lucide-react';

const {
  Wifi,
  WavesHorizontal: Jacuzzi,
  Coffee,
  Flame,
  Check,
  Wine,
  Utensils,
  UtensilsCrossed,
  Sparkles,
  Droplets,
  Gift,
  BedDouble,
  Bed,
  Bath,
  Tv,
  Thermometer,
  Mountain,
  Trees,
  DoorOpen,
} = pkg;

/** Single source of truth for plan feature icons (used by PlanCard and PlanDetails). */
const featureIcons: Record<string, typeof Wifi> = {
  wifi: Wifi,
  jacuzzi: Jacuzzi,
  desayuno: Coffee,
  fogata: Flame,
  vino: Wine,
  almuerzo: Utensils,
  cena: UtensilsCrossed,
  decoración: Sparkles,
  decoracion: Sparkles,
  laguna: Droplets,
  chocolates: Gift,
  masmelos: Flame,
  'cama doble': BedDouble,
  camas: Bed,
  'baño privado': Bath,
  TV: Tv,
  calefactor: Thermometer,
  calefaccion: Thermometer,
  calefacción: Thermometer,
  'vista a la montaña': Mountain,
  'interior en madera': Trees,
  'ventanal y terraza': DoorOpen,
};

/** Icon for a feature key, or undefined when the feature has no icon. */
export const getFeatureIcon = (feature: string) =>
  featureIcons[feature.toLowerCase()] ?? featureIcons[feature];

const accents: Record<string, string> = { calefaccion: 'calefacción', decoracion: 'decoración' };

/** Display label for a feature key: accents fixed, first letter capitalized. */
export const featureLabel = (feature: string) => {
  const text = accents[feature.toLowerCase()] ?? feature.toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export { Check };
