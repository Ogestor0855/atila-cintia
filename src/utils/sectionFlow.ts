import { siteConfig } from '../config/site';

export interface SiteSectionItem {
  readonly id: string;
  readonly label: string;
}

/** Ordem real e única de todas as seções do site (sincronizada com App.tsx). */
export const SITE_SECTIONS: readonly SiteSectionItem[] = [
  ...siteConfig.navSections,
  { id: 'final', label: 'Encerramento' },
];

export type SectionId = (typeof siteConfig.navSections)[number]['id'] | 'final';

export interface ResolvedNavTarget {
  readonly targetId: SectionId;
  readonly targetLabel: string;
  readonly direction: 'down' | 'up';
}

/**
 * Resolve automaticamente a próxima seção na ordem real do site.
 * Na última seção (`final`), retorna uma seta para cima apontando para o início (`inicio`),
 * nunca para uma seção inexistente.
 */
export function resolveSectionNavTarget(currentSectionId: SectionId): ResolvedNavTarget {
  const currentIndex = SITE_SECTIONS.findIndex((s) => s.id === currentSectionId);
  const isLastSection = currentIndex < 0 || currentIndex >= SITE_SECTIONS.length - 1;

  if (isLastSection) {
    return {
      targetId: SITE_SECTIONS[0].id as SectionId,
      targetLabel: 'Voltar ao Início',
      direction: 'up',
    };
  }

  const nextSection = SITE_SECTIONS[currentIndex + 1];
  return {
    targetId: nextSection.id as SectionId,
    targetLabel: nextSection.label,
    direction: 'down',
  };
}
