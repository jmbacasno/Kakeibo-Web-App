import { useState } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { ChevronUp, LogOut, Settings } from 'lucide-react';
import {
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
} from './ui/common';
import { useTranslation } from '../services/i18n';
import type { User } from '../types/models';
import { cn } from '../utils/cn';

function getUserInitials(user: User | null): string {
  if (!user) return 'U';
  const first = user.firstName.trim().charAt(0);
  const last = user.lastName.trim().charAt(0);
  const combined = `${first}${last}`.toUpperCase();
  if (combined) return combined;
  return user.email.trim().charAt(0).toUpperCase() || 'U';
}

function getUserDisplayName(user: User | null, fallback: string): string {
  if (!user) return fallback;
  const full = `${user.firstName} ${user.lastName}`.trim();
  return full || user.email;
}

export interface SideNavProfileBlockProps {
  user: User | null;
  compactOnLg?: boolean;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export default function SideNavProfileBlock({
  user,
  compactOnLg = false,
  onOpenSettings,
  onLogout,
}: SideNavProfileBlockProps) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = getUserInitials(user);
  const displayName = getUserDisplayName(user, t('nav.account'));
  const email = user?.email ?? '';

  return (
    <div className="shrink-0 border-t border-line p-2 xl:p-3">
      <MenuTrigger isOpen={menuOpen} onOpenChange={setMenuOpen}>
        <AriaButton
          aria-label={displayName}
          className={cn(
            'w-full min-h-11 rounded-lg px-2 py-2 flex items-center gap-2.5 text-left transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text',
            compactOnLg && 'justify-center xl:justify-start',
            menuOpen
              ? 'bg-subtle text-ink'
              : 'text-ink hover:bg-subtle/70'
          )}
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-accent-soft text-accent-text border border-accent-line inline-flex items-center justify-center text-xs font-semibold shrink-0"
          >
            {initials}
          </span>

          <div
            className={cn(
              'min-w-0 flex-1',
              compactOnLg ? 'hidden xl:block' : 'block'
            )}
          >
            <p className="text-sm font-medium text-ink truncate leading-tight">
              {displayName}
            </p>
            {email && (
              <p className="text-xs text-ink-muted truncate leading-tight mt-0.5">
                {email}
              </p>
            )}
          </div>

          <ChevronUp
            aria-hidden="true"
            className={cn(
              'w-4 h-4 text-ink-muted shrink-0 transition-transform duration-150',
              compactOnLg ? 'hidden xl:block' : 'block',
              menuOpen && 'text-ink'
            )}
          />
        </AriaButton>

        <MenuContent
          placement="top start"
          popoverClassName="w-[max(var(--trigger-width),14rem)] py-1.5"
        >
          <MenuSection>
            <MenuLabel className="px-3.5 py-2 text-xs font-normal text-ink-muted truncate block">
              {email || displayName}
            </MenuLabel>

            <MenuItem
              onAction={onOpenSettings}
              className="min-h-11 px-3.5 py-2.5 text-sm justify-start gap-2.5"
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>{t('nav.settings')}</span>
            </MenuItem>
          </MenuSection>

          <MenuSeparator className="my-1" />

          <MenuItem
            tone="danger"
            onAction={onLogout}
            className="min-h-11 px-3.5 py-2.5 text-sm justify-start gap-2.5 font-normal"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t('nav.logOut')}</span>
          </MenuItem>
        </MenuContent>
      </MenuTrigger>
    </div>
  );
}
