import rawCatalog from './services.json';
import { LanguageCode, LocalizedText, ServiceDefinition, ServicesCatalog } from '../types';

export const servicesCatalog: ServicesCatalog = rawCatalog as ServicesCatalog;

export function getLocalizedText(
  text: LocalizedText | null | undefined,
  lang: LanguageCode,
  fallbackText: string
): string {
  if (!text) return fallbackText;
  return text[lang] || text.en || fallbackText;
}

export function getServiceById(serviceId: string): ServiceDefinition | undefined {
  return servicesCatalog.services.find((s) => s.id === serviceId);
}

export function getServiceDeadlineLookup() {
  const lookup: Record<string, { deadlineDays: number | null; validityDays: number | null }> = {};
  for (const svc of servicesCatalog.services) {
    lookup[svc.id] = {
      deadlineDays: svc.deadlineDays,
      validityDays: svc.validityDays,
    };
  }
  return lookup;
}
