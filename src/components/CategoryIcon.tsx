import { Cross, Fuel, ParkingSquare, Utensils } from 'lucide-react';
import { PoiCategory } from '../types/navigation';

interface CategoryIconProps {
  category: PoiCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (category) {
    case 'makan':
      return <Utensils className={className} strokeWidth={2.1} />;
    case 'spbu':
      return <Fuel className={className} strokeWidth={2.1} />;
    case 'parkir':
      return <ParkingSquare className={className} strokeWidth={2.1} />;
    case 'rumah_sakit':
      return <Cross className={className} strokeWidth={2.2} />;
  }
}

export function getCategoryTintClasses(category: PoiCategory, active = false): string {
  if (active) {
    switch (category) {
      case 'makan':
        return 'bg-[#C2410C] text-white dark:bg-[#EA580C] dark:text-white';
      case 'spbu':
        return 'bg-[#0E7490] text-white dark:bg-[#0891B2] dark:text-white';
      case 'parkir':
        return 'bg-[#165CE5] text-white dark:bg-[#3B82F6] dark:text-white';
      case 'rumah_sakit':
        return 'bg-[#B91C1C] text-white dark:bg-[#DC2626] dark:text-white';
    }
  }
  switch (category) {
    case 'makan':
      return 'bg-[#FFF3EC] text-[#C2410C] dark:bg-[#2E1E17] dark:text-[#FB923C]';
    case 'spbu':
      return 'bg-[#ECFAFE] text-[#0E7490] dark:bg-[#142A32] dark:text-[#38BDF8]';
    case 'parkir':
      return 'bg-[#EEF4FF] text-[#165CE5] dark:bg-[#172540] dark:text-[#60A5FA]';
    case 'rumah_sakit':
      return 'bg-[#FEF0F0] text-[#B91C1C] dark:bg-[#30191C] dark:text-[#F87171]';
  }
}

export function getCategoryPinHex(category: PoiCategory, isDark: boolean): string {
  switch (category) {
    case 'makan':
      return isDark ? '#F97316' : '#C2410C';
    case 'spbu':
      return isDark ? '#38BDF8' : '#0E7490';
    case 'parkir':
      return isDark ? '#60A5FA' : '#165CE5';
    case 'rumah_sakit':
      return isDark ? '#F87171' : '#B91C1C';
  }
}
