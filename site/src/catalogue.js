// Catalogue complet (public/catalogue.json, généré par scripts/build-catalogue.py) : chargé une seule fois, à la demande.
let p = null;
export const loadCatalogue = (IMG) => (p ||= fetch(IMG('catalogue.json')).then((r) => (r.ok ? r.json() : [])).catch(() => []));
