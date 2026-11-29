import { DEFAULT_REQUIREMENTS } from '../data/scenarios';
import type { UserRequirements } from '../types/rag';

export function loadRequirementsFromUrl(): UserRequirements {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('cfg');
    if (!raw) return DEFAULT_REQUIREMENTS;
    const parsed = JSON.parse(atob(raw)) as Partial<UserRequirements>;
    return {
      ...DEFAULT_REQUIREMENTS,
      ...parsed,
      dataSources:
        Array.isArray(parsed.dataSources) && parsed.dataSources.length > 0
          ? parsed.dataSources
          : DEFAULT_REQUIREMENTS.dataSources,
      compliance:
        Array.isArray(parsed.compliance) && parsed.compliance.length > 0
          ? parsed.compliance
          : DEFAULT_REQUIREMENTS.compliance,
    };
  } catch {
    return DEFAULT_REQUIREMENTS;
  }
}

export function syncRequirementsToUrl(req: UserRequirements): string {
  const encoded = btoa(JSON.stringify(req));
  const url = new URL(window.location.href);
  url.searchParams.set('cfg', encoded);
  window.history.replaceState({}, '', url.toString());
  return url.toString();
}
