function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function normalizeLink(value) {
  return String(value ?? '').trim().replace(/\/+$/, '').toLowerCase();
}

export function dedupeProductResults(products) {
  if (!Array.isArray(products)) return [];

  const seen = new Set();
  return products.filter((product) => {
    const title = normalizeText(product?.title);
    const source = normalizeText(product?.source);
    const link = normalizeLink(product?.link);
    const identities = [];

    if (title) identities.push(`listing:${title}|${source}`);
    if (link) identities.push(`url:${link}`);
    if (identities.some((identity) => seen.has(identity))) return false;

    identities.forEach((identity) => seen.add(identity));
    return true;
  });
}
