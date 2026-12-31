function normalize(text: string) {
  return text.toLowerCase().replaceAll("ł", "l").replaceAll("ß", "ss").replaceAll("œ", "oe")
    .normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function searchFields(title: string, identifiers: string, attributes: string, description: string) {
  return [title, identifiers, attributes, description].map(normalize);
}

export function searchProducts<T extends { fields: string[] }>(items: T[], query: string) {
  const phrase = normalize(query);
  if (!phrase) return [];
  const terms = phrase.split(" ");
  return items.flatMap(item => {
    const [title, identifiers] = item.fields;
    let score = title === phrase || identifiers === phrase ? 100 : title.startsWith(phrase) ? 30 : title.includes(phrase) ? 15 : 0;
    for (const term of terms) {
      const index = item.fields.findIndex(field => field.includes(term));
      if (index < 0) return [];
      score += [10, 8, 4, 1][index];
    }
    return [{ item, score }];
  }).sort((a, b) => b.score - a.score).map(match => match.item);
}
