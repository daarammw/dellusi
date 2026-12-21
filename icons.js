// DELLUSI — dessin du tampon selon l'activité de l'entreprise (traits, couleur = currentColor).
self.DELLUSI_ICONS = (() => {
  const I = {
    // Beauté et bien-être
    tondeuse: '<path d="M6 6h12l-1.5 5h-9z"/><path d="M6 6V3M8 6V3M10 6V3M12 6V3M14 6V3M16 6V3M18 6V3"/><path d="M7.5 11h9l-1 9a2 2 0 0 1-2 1.5h-3a2 2 0 0 1-2-1.5z"/><path d="M11 15h2"/>',
    sechoir: '<path d="M3 8a5 5 0 0 1 5-5h7l3 2v6l-3 2H8a5 5 0 0 1-5-5z"/><circle cx="8" cy="8" r="2"/><path d="M10 13l1 8h3l-1-8"/><path d="M20 6h2M20 8h3M20 10h2"/>',
    beaute: '<path d="M12 3c1 3 4 4 4 8a4 4 0 0 1-8 0c0-4 3-5 4-8z"/><path d="M5 20c2-2 4-3 7-3s5 1 7 3"/>',
    vernis: '<rect x="7" y="11" width="10" height="11" rx="2"/><path d="M10 11V6h4v5"/><rect x="9" y="2" width="6" height="4" rx="1"/>',
    spa: '<path d="M12 4c2 3 2 7 0 10-2-3-2-7 0-10z"/><path d="M12 14c-3 0-6-2-7-6 3 0 6 2 7 6zM12 14c3 0 6-2 7-6-3 0-6 2-7 6z"/><path d="M4 18h16M7 21h10"/>',
    pinceau: '<path d="M9 22V12h6v10z"/><path d="M10 12V8l4-3v7"/><path d="M8 16h8"/>',
    // Restauration
    couverts: '<path d="M6 2v8a2 2 0 0 0 2 2v10M10 2v8a2 2 0 0 1-2 2M8 2v6"/><path d="M17 22V2c-2 1-3 4-3 8h3"/>',
    burger: '<path d="M4 10a8 6 0 0 1 16 0z"/><path d="M3 13h18"/><path d="M4 16h16l-1 2a2 2 0 0 1-2 1H7a2 2 0 0 1-2-1z"/><path d="M9 7h.01M12 6h.01M15 7h.01"/>',
    cafe: '<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8 2c-1 1.5 1 2.5 0 4M12 2c-1 1.5 1 2.5 0 4"/><path d="M3 22h14"/>',
    pain: '<path d="M3 15c0-5 4-9 9-9s9 4 9 9c0 2-2 3-4 3H7c-2 0-4-1-4-3z"/><path d="M8 9l2 5M12 8v6M16 9l-2 5"/>',
    grillade: '<path d="M2 20L20 2"/><circle cx="8" cy="14" r="2.5"/><circle cx="12" cy="10" r="2.5"/><circle cx="16" cy="6" r="2.5"/><path d="M18 18c2-1 2-3 0-5 0 2-2 2-2 4a2 2 0 0 0 2 1z"/>',
    glace: '<path d="M7 10a5 5 0 0 1 10 0"/><path d="M6 10h12l-6 12z"/><path d="M9 14l6-2M10 17l4-2"/>',
    // Commerce
    tshirt: '<path d="M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3c-1 2-2 3-4 3s-3-1-4-3z"/>',
    chaussure: '<path d="M2 17v-5l4-1 3-5 3 2-1 3c3 1 6 2 9 3 1 0 1 1 1 3z"/><path d="M2 17h20v2H2z"/>',
    parfum: '<rect x="5" y="9" width="14" height="13" rx="3"/><path d="M10 9V6h4v3"/><path d="M9 3h6v3H9z"/><path d="M9 15h6"/>',
    panier: '<path d="M3 10h18l-2 10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M7 10l4-7M17 10l-4-7"/><path d="M9 14v4M12 14v4M15 14v4"/>',
    telephone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/><path d="M10 5h4"/>',
    marteau: '<path d="M14 4l6 6-3 3-6-6z"/><path d="M11 7L3 15l4 4 8-8"/><path d="M12 4l2-2 2 2"/>',
    livre: '<path d="M4 4h6a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a2 2 0 0 0-2 2v15a2 2 0 0 1 2-2h6z"/>',
    // Services
    machine: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M4 6h16"/><circle cx="12" cy="14" r="5"/><path d="M9 14c1-1 2 1 3 0s2 1 3 0"/><path d="M7 4h.01M10 4h.01"/>',
    voiture: '<path d="M3 16v-3l2-5h14l2 5v3z"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M8 3c-1 1.5 1 2 0 3M12 2c-1 1.5 1 2 0 3M16 3c-1 1.5 1 2 0 3"/>',
    ciseaux: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L19 3M16 16L5 3"/>',
    reparation: '<rect x="3" y="3" width="10" height="18" rx="2"/><path d="M7 17h2"/><path d="M14 13l6-6a2 2 0 0 0-3-3l-6 6"/><path d="M15 15l5 5"/>',
    cle: '<path d="M14 7a4 4 0 1 1 3 6l-8 8-3-3 8-8a4 4 0 0 1 0-3z"/><circle cx="17" cy="7" r="1"/>',
    haltere: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
    imprimante: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/><path d="M17 12h.01"/>',
    appareil: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="4"/>',
    etoile: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
  };
  const M = {
    'Barbier': 'tondeuse', 'Salon de coiffure': 'sechoir', 'Institut de beauté': 'beaute', 'Onglerie': 'vernis', 'Spa et massage': 'spa', 'Maquilleuse': 'pinceau',
    'Restaurant': 'couverts', 'Fast-food': 'burger', 'Café': 'cafe', 'Boulangerie et pâtisserie': 'pain', 'Dibiterie et grillades': 'grillade', 'Glacier et jus': 'glace',
    'Boutique de vêtements': 'tshirt', 'Chaussures et accessoires': 'chaussure', 'Cosmétiques et parfums': 'parfum', 'Alimentation et supérette': 'panier', 'Téléphonie et accessoires': 'telephone', 'Quincaillerie': 'marteau', 'Librairie et papeterie': 'livre',
    'Pressing et laverie': 'machine', 'Lavage auto': 'voiture', 'Couture et tailleur': 'ciseaux', 'Réparation de téléphones': 'reparation', 'Garage et mécanique': 'cle', 'Salle de sport': 'haltere', 'Impression et cyber': 'imprimante', 'Photographe': 'appareil'
  };
  return type => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[M[type]] || I.etoile}</svg>`;
})();
