// Contenu éditable de SN Zurich. Les valeurs marquées TODO sont PROVISOIRES (en attente des vraies infos).
export const content = {
  brand: { name: 'SN Zürich', wordmark: 'SN ZÜRICH' },          // TODO: logo / lettrage définitif
  currency: { code: 'CHF', label: 'CHF', prefix: 'CHF ' },       // TODO: confirmer la devise
  // Coordonnées reprises du site officiel snstore.ch (pages /pages/kontakt et pied de page), relevées le 08.12.2026.
  store: {
    address: ['Münstergasse 24', '8001 Zürich'],
    hours: 'Mo–Fr 11–19 · Sa 11–18',                       // snstore.ch/pages/store, relevé du 13.12.2026
    phone: 'à confirmer',                                        // aucun numéro publié sur snstore.ch
    email: 'store@sneakerzh.ch',
    instagram: { label: '@snstore.ch', url: 'https://www.instagram.com/snstore.ch/' },
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=M%C3%BCnstergasse+24%2C+8001+Z%C3%BCrich',
  },
  newsletter: { lead: 'Newsletter – Text SN Store à confirmer' }, // TODO: texte officiel + service d'envoi
  copyright: 'Münstergasse 24, 8001 Zürich',                    // pied de page officiel snstore.ch
  heroPrice: '000',                                              // TODO: prix réels du portant
};
