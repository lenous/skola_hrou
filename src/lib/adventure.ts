export function mixAdventureOptions<T extends { label: string }>(options: T[], seed: string) {
  const score = (label: string) => {
    let value = 17;
    for (const character of `${seed}-${label}`) value = (value * 31 + character.charCodeAt(0)) >>> 0;
    return value;
  };
  return [...options].sort((first, second) => score(first.label) - score(second.label) || first.label.localeCompare(second.label, "cs"));
}
