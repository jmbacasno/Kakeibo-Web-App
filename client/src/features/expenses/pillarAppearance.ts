import { BookOpen, Coffee, LucideIcon, ShoppingBag, Umbrella } from 'lucide-react';
import { KakeiboCategory } from '../../types/models';

export const PILLAR_COLORS: Record<KakeiboCategory, string> = {
  NEEDS: '#3D5A80',
  WANTS: '#9A3F32',
  CULTURE: '#3F6B5A',
  UNEXPECTED: '#B8892F',
};

export interface PillarAppearance {
  icon: LucideIcon;
  iconBoxClass: string;
  leftBorderClass: string;
  activeChipClass: string;
  chipIconClass: string;
  dotClass: string;
  inkTextClass: string;
}

export const PILLAR_APPEARANCE: Record<KakeiboCategory, PillarAppearance> = {
  NEEDS: {
    icon: ShoppingBag,
    iconBoxClass: 'bg-[#3D5A80]/12 text-[#3D5A80] dark:bg-[#3D5A80]/25 dark:text-[#8FB0DA]',
    leftBorderClass: 'border-l-4 border-l-[#3D5A80] dark:border-l-[#8FB0DA]',
    activeChipClass:
      'bg-[#3D5A80]/12 text-[#2E4666] border-[#3D5A80]/45 dark:bg-[#3D5A80]/30 dark:text-[#A9C4E6] dark:border-[#3D5A80]/60',
    chipIconClass: 'text-[#3D5A80] dark:text-[#8FB0DA]',
    dotClass: 'bg-accent-needs',
    inkTextClass: 'text-[#2E4666] dark:text-[#A9C4E6]',
  },
  WANTS: {
    icon: Coffee,
    iconBoxClass: 'bg-[#9A3F32]/12 text-[#9A3F32] dark:bg-[#9A3F32]/25 dark:text-[#E09185]',
    leftBorderClass: 'border-l-4 border-l-[#9A3F32] dark:border-l-[#E09185]',
    activeChipClass:
      'bg-[#9A3F32]/12 text-[#7D3126] border-[#9A3F32]/45 dark:bg-[#9A3F32]/30 dark:text-[#EBA89E] dark:border-[#9A3F32]/60',
    chipIconClass: 'text-[#9A3F32] dark:text-[#E09185]',
    dotClass: 'bg-accent-wants',
    inkTextClass: 'text-[#7D3126] dark:text-[#EBA89E]',
  },
  CULTURE: {
    icon: BookOpen,
    iconBoxClass: 'bg-[#3F6B5A]/12 text-[#3F6B5A] dark:bg-[#3F6B5A]/25 dark:text-[#84BEAA]',
    leftBorderClass: 'border-l-4 border-l-[#3F6B5A] dark:border-l-[#84BEAA]',
    activeChipClass:
      'bg-[#3F6B5A]/12 text-[#2F5345] border-[#3F6B5A]/45 dark:bg-[#3F6B5A]/30 dark:text-[#9FD0BF] dark:border-[#3F6B5A]/60',
    chipIconClass: 'text-[#3F6B5A] dark:text-[#84BEAA]',
    dotClass: 'bg-accent-culture',
    inkTextClass: 'text-[#2F5345] dark:text-[#9FD0BF]',
  },
  UNEXPECTED: {
    icon: Umbrella,
    iconBoxClass: 'bg-[#B8892F]/14 text-[#B8892F] dark:bg-[#B8892F]/25 dark:text-[#DFBA72]',
    leftBorderClass: 'border-l-4 border-l-[#B8892F] dark:border-l-[#DFBA72]',
    activeChipClass:
      'bg-[#B8892F]/14 text-[#8A641E] border-[#B8892F]/45 dark:bg-[#B8892F]/30 dark:text-[#ECD093] dark:border-[#B8892F]/60',
    chipIconClass: 'text-[#B8892F] dark:text-[#DFBA72]',
    dotClass: 'bg-accent-unexpected',
    inkTextClass: 'text-[#8A641E] dark:text-[#ECD093]',
  },
};
