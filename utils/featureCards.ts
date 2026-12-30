export type FeatureCard = { title: string; description: string };

// Older catalog entries use short labels, while newer records include their own copy.
const specKeys: [RegExp, string[]][] = [
  [/filtration|hepa/i, ['Filtration']],
  [/oscillat/i, ['Oscillation']],
  [/speed|airflow settings/i, ['Fan Speeds', 'Speed Settings', 'Controls']],
  [/airflow|circulation/i, ['Airflow', 'Airflow Technology']],
  [/remote|control/i, ['Control Type', 'Controls']],
  [/maintenance/i, ['Maintenance']],
  [/design|lightweight|screenless/i, ['Design', 'Display Type']],
  [/battery/i, ['Battery', 'Battery Performance']],
  [/bluetooth|sync/i, ['Connectivity']],
  [/water/i, ['Water Resistance']],
  [/app/i, ['App Support']],
];

export function getFeatureCards(features: string[], specs: Record<string, unknown>, fan: boolean): FeatureCard[] {
  const cards = features.filter(Boolean).map(text => {
    const separator = text.indexOf(':');
    const title = (separator > 0 ? text.slice(0, separator) : text).trim();
    const keys = specKeys.find(([pattern]) => pattern.test(title))?.[1] ?? [title];
    const value = keys.map(key => specs[key]).find(value => typeof value === 'string' && value !== title);
    const description = separator > 0 ? text.slice(separator + 1).trim()
      : value ? String(value)
      : fan && /oscillation/i.test(title) ? 'Oscillation distributes airflow across a wider area.'
      : '';
    return { title, description };
  });
  if (!fan) return cards;

  const levels = String(specs['Fan Speeds'] ?? specs['Cooling Speed Settings'] ?? specs['Speed Settings'] ?? '')
    .match(/^([1-9]\d?)\s*(?:speeds?|levels?)?$/i)?.[1];
  const speed = cards.find(card => /(?:adjustable|multiple).*?(?:speed|airflow)/i.test(card.title));
  if (levels && speed && !/\d/.test(speed.title)) speed.title = levels + '-speed control';

  // Keep interactive controls beside the airflow illustration regardless of catalog order.
  const priority = (card: FeatureCard) => {
    if (/bladeless airflow/i.test(card.title)) return 0;
    if (/hot.*cool/i.test(card.title)) return 1;
    if (/\d+[ -](?:cooling )?speed/i.test(card.title)) return 2;
    return 3;
  };
  return cards.sort((a, b) => priority(a) - priority(b));
}
