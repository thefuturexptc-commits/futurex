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

/**
 * Creates a model-specific fan story from the supplied feature list. The
 * content remains product data driven. The identity only changes ordering and
 * removes broad catalogue boilerplate from the first view.
 */
export function getFanShowcaseCards(
  features: string[],
  specs: Record<string, unknown>,
  identity: string,
): FeatureCard[] {
  const cards = getFeatureCards(features, specs, true);
  const text = identity.toLowerCase();
  const priorityPatterns: RegExp[] = text.includes('airwall') || text.includes('4319')
    ? [/hot.*cool/i, /wall mount/i, /ceramic heat/i, /airflow/i, /remote/i, /anti.fire|abs/i, /noise/i, /design/i]
    : text.includes('luxair') || text.includes('tp12')
      ? [/3.in.1/i, /hepa|filtration/i, /plasma/i, /speed/i, /remote|touch/i, /quiet/i, /luxury|design/i]
      : text.includes('pureair') || text.includes('3.in.1')
        ? [/3.in.1/i, /filtration|purif/i, /led|display/i, /airflow/i, /remote/i, /oscillat/i, /quiet/i]
        : text.includes('breeze') || text.includes('tp02.plus')
          ? [/bladeless airflow/i, /bldc|motor/i, /speed/i, /quiet/i, /oscillat/i, /tower|design/i]
          : text.includes('q8') || text.includes('advance')
            ? [/hot.*cool/i, /ceramic heat/i, /71.?°|oscillat/i, /180.?°|head/i, /lock/i, /remote|touch/i, /quiet/i]
            : text.includes('qg830') || text.includes('10x')
              ? [/hot.*cool/i, /bladeless airflow/i, /brushless|motor/i, /speed/i, /ceramic heat/i, /digital|control/i, /oscillat/i]
              : [/hot.*cool/i, /bladeless airflow/i, /speed/i, /ceramic heat/i, /oscillat/i, /remote|touch/i, /timer/i, /tower|design/i];

  const boilerplate = /^(home & office use|easy maintenance|bladeless design)$/i;
  const usable = cards.filter(card => !boilerplate.test(card.title));
  const rank = (card: FeatureCard) => {
    const index = priorityPatterns.findIndex(pattern => pattern.test(card.title));
    return index < 0 ? priorityPatterns.length : index;
  };
  const deduped = usable.filter((card, index, list) =>
    list.findIndex(candidate => candidate.title.toLowerCase() === card.title.toLowerCase()) === index
  );
  return deduped.sort((a, b) => rank(a) - rank(b));
}
