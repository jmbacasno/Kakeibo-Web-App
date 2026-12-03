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
  kanji: string;
  stampClass: string;
  stubHoverClass: string;
  activeChipClass: string;
  chipIconClass: string;
  dotClass: string;
  inkTextClass: string;
}

export const PILLAR_APPEARANCE: Record<KakeiboCategory, PillarAppearance> = {
  NEEDS: {
    icon: ShoppingBag,
    kanji: '必',
    stampClass: 'text-accent-needs border-accent-needs',
    stubHoverClass:
      'group-hover:border-accent-needs group-hover:bg-accent-needs/8 dark:group-hover:bg-accent-needs/15',
    activeChipClass:
      'bg-[#3D5A80]/12 text-[#2E4666] border-[#3D5A80]/45 dark:bg-[#3D5A80]/30 dark:text-[#A9C4E6] dark:border-[#3D5A80]/60',
    chipIconClass: 'text-[#3D5A80] dark:text-[#8FB0DA]',
    dotClass: 'bg-accent-needs',
    inkTextClass: 'text-[#2E4666] dark:text-[#A9C4E6]',
  },
  WANTS: {
    icon: Coffee,
    kanji: '欲',
    stampClass: 'text-accent-wants border-accent-wants',
    stubHoverClass:
      'group-hover:border-accent-wants group-hover:bg-accent-wants/8 dark:group-hover:bg-accent-wants/15',
    activeChipClass:
      'bg-[#9A3F32]/12 text-[#7D3126] border-[#9A3F32]/45 dark:bg-[#9A3F32]/30 dark:text-[#EBA89E] dark:border-[#9A3F32]/60',
    chipIconClass: 'text-[#9A3F32] dark:text-[#E09185]',
    dotClass: 'bg-accent-wants',
    inkTextClass: 'text-[#7D3126] dark:text-[#EBA89E]',
  },
  CULTURE: {
    icon: BookOpen,
    kanji: '文',
    stampClass: 'text-accent-culture border-accent-culture',
    stubHoverClass:
      'group-hover:border-accent-culture group-hover:bg-accent-culture/8 dark:group-hover:bg-accent-culture/15',
    activeChipClass:
      'bg-[#3F6B5A]/12 text-[#2F5345] border-[#3F6B5A]/45 dark:bg-[#3F6B5A]/30 dark:text-[#9FD0BF] dark:border-[#3F6B5A]/60',
    chipIconClass: 'text-[#3F6B5A] dark:text-[#84BEAA]',
    dotClass: 'bg-accent-culture',
    inkTextClass: 'text-[#2F5345] dark:text-[#9FD0BF]',
  },
  UNEXPECTED: {
    icon: Umbrella,
    kanji: '急',
    stampClass: 'text-accent-unexpected border-accent-unexpected',
    stubHoverClass:
      'group-hover:border-accent-unexpected group-hover:bg-accent-unexpected/10 dark:group-hover:bg-accent-unexpected/15',
    activeChipClass:
      'bg-[#B8892F]/14 text-[#8A641E] border-[#B8892F]/45 dark:bg-[#B8892F]/30 dark:text-[#ECD093] dark:border-[#B8892F]/60',
    chipIconClass: 'text-[#B8892F] dark:text-[#DFBA72]',
    dotClass: 'bg-accent-unexpected',
    inkTextClass: 'text-[#8A641E] dark:text-[#ECD093]',
  },
};
