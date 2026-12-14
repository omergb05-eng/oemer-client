  // ===================================================================================
  // v2 PURE DATA (part 1) — shop content. No DOM. Evaluated in the browser (inside the
  // game IIFE) and in Node (tools/test/*.mjs) with `DGP` as the only free variable.
  // IDs are snake_case and STABLE FOREVER (they are stored in saves).
  // Text: [English, Deutsch]. Mechanic words stay English in German (Glossary, Appendix B).
  // ===================================================================================
  DGP.data = DGP.data || {};
  (function (D) {
    // ---- Ingredients (Assemble step). Legacy keys kept so old icons/labels still match. ----
    D.ING = {
      meat: ['🥩', 'Meat', 'Fleisch'], bread: ['🫓', 'Flatbread', 'Fladenbrot'], salad: ['🥬', 'Salad', 'Salat'],
      onion: ['🧅', 'Onion', 'Zwiebeln'], tomato: ['🍅', 'Tomato', 'Tomate'], cheese: ['🧀', 'Cheese', 'Käse'],
      fries: ['🍟', 'Fries', 'Pommes'], falafel: ['🧆', 'Falafel', 'Falafel'], rice: ['🍚', 'Rice', 'Reis'],
      dough: ['🫔', 'Dough', 'Teig'], lemon: ['🍋', 'Lemon', 'Zitrone'], garlic: ['🧄', 'Garlic Sauce', 'Knoblauchsauce'],
      spicy: ['🌶️', 'Hot Sauce', 'Scharfe Sauce'], herb: ['🌿', 'Herb Sauce', 'Kräutersauce'], chicken: ['🍗', 'Chicken', 'Hähnchen'],
      cabbage: ['🥗', 'Pickled Cabbage', 'Rotkohl'], sumac: ['🟣', 'Sumac Onion', 'Sumach-Zwiebel'], hummus: ['🫘', 'Hummus', 'Hummus'],
      yogurt: ['🥛', 'Yogurt Sauce', 'Joghurtsauce'], pomegranate: ['🔴', 'Pomegranate', 'Granatapfel'], pistachio: ['🟢', 'Pistachio', 'Pistazie'],
      honey: ['🍯', 'Honey Syrup', 'Honigsirup'], saffron: ['🟠', 'Saffron', 'Safran'], truffle: ['🍄', 'Truffle', 'Trüffel'],
      gold: ['✨', 'Gold Leaf', 'Blattgold'], rose: ['🌹', 'Rose Water', 'Rosenwasser'], dragon: ['🐉', 'Dragon Chili', 'Drachen-Chili'],
      eggplant: ['🍆', 'Smoked Eggplant', 'Rauch-Aubergine'], tahini: ['🥜', 'Tahini', 'Tahini'], parsley: ['☘️', 'Parsley', 'Petersilie'],
      mint: ['🌱', 'Mint', 'Minze'], lamb: ['🍖', 'Lamb', 'Lamm'], beef: ['🥓', 'Beef', 'Rind'], halloumi: ['🧈', 'Halloumi', 'Halloumi'],
      walnut: ['🌰', 'Walnut', 'Walnuss'], potato: ['🥔', 'Potato', 'Kartoffel'], butter: ['🧈', 'Butter', 'Butter'], egg: ['🥚', 'Egg', 'Ei'],
      ice: ['🧊', 'Ice', 'Eis'], milk: ['🍼', 'Milk', 'Milch'], tea: ['🍵', 'Tea', 'Tee'], coffee: ['☕', 'Coffee', 'Kaffee'], sugar: ['🍬', 'Sugar', 'Zucker'],
    };
    // ---- Stations (name, icon, unlock shop tier) ----
    D.STATIONS = [
      { id: 'spit', n: ['Spit', 'Spieß'], icon: '🍢', tier: 1, act: 'cut' },
      { id: 'fryer', n: ['Fryer', 'Fritteuse'], icon: '🍟', tier: 1, act: 'fry' },
      { id: 'drinks', n: ['Drinks', 'Getränke'], icon: '🥤', tier: 1, act: 'pour' },
      { id: 'prep', n: ['Prep Table', 'Prep-Tisch'], icon: '🔪', tier: 2, act: 'assemble' },
      { id: 'dessert', n: ['Dessert', 'Dessert'], icon: '🍰', tier: 3, act: 'garnish' },
    ];
    // ---- Menu: 36 dishes in 5 price tiers. ch = chapter index (1..10) that unlocks it. ----
    // [id, icon, en, de, tier, station, basePrice, prepSeconds, ch, cat, ingredients, extra]
    const M = [
      ['doener_kebab', '🥙', 'Döner Kebab', 'Döner Kebab', 1, 'spit', 6, 6, 1, 'wrap', 'meat bread salad onion garlic'],
      ['fries_box', '🍟', 'Fries Box', 'Pommes Box', 1, 'fryer', 3, 4, 1, 'sides', 'fries garlic'],
      ['ayran', '🥛', 'Ayran', 'Ayran', 1, 'drinks', 2, 2, 1, 'drinks', ''],
      ['cola', '🥤', 'Cola', 'Cola', 1, 'drinks', 2, 2, 1, 'drinks', ''],
      ['water', '💧', 'Water', 'Wasser', 1, 'drinks', 1, 1, 1, 'drinks', ''],
      ['duerum', '🌯', 'Dürüm', 'Dürüm', 1, 'spit', 7, 6, 1, 'wrap', 'meat bread salad spicy', { req: { served: 10 } }],
      ['falafel_plate', '🧆', 'Falafel Plate', 'Falafel-Teller', 1, 'fryer', 6, 6, 1, 'plate', 'falafel rice salad herb', { req: { served: 18 }, tags: ['veggie'] }],
      ['lahmacun', '🫔', 'Lahmacun', 'Lahmacun', 1, 'spit', 5, 5, 1, 'wrap', 'dough meat salad lemon', { req: { served: 25 } }],
      ['tea', '🍵', 'Turkish Tea', 'Türkischer Tee', 1, 'drinks', 1.5, 2, 1, 'drinks', '', { req: { served: 30 } }],
      ['cheese_doener', '🧀', 'Cheese Döner', 'Käse-Döner', 1, 'spit', 8, 7, 2, 'wrap', 'meat bread cheese salad garlic'],
      ['chicken_wrap', '🌯', 'Chicken Wrap', 'Chicken Wrap', 2, 'spit', 9, 6, 2, 'wrap', 'chicken bread salad yogurt'],
      ['lemonade', '🍋', 'Lemonade', 'Limonade', 2, 'drinks', 3, 2, 2, 'drinks', ''],
      ['iskender', '🍛', 'Iskender', 'Iskender', 2, 'spit', 14, 9, 3, 'plate', 'meat bread tomato yogurt butter'],
      ['koefte_plate', '🍢', 'Köfte Plate', 'Köfte-Teller', 2, 'spit', 12, 8, 3, 'plate', 'beef rice salad sumac'],
      ['boerek', '🥟', 'Börek', 'Börek', 2, 'fryer', 6, 5, 3, 'sides', ''],
      ['baklava', '🍯', 'Baklava', 'Baklava', 2, 'dessert', 5, 3, 3, 'dessert', ''],
      ['pide', '🥖', 'Pide', 'Pide', 2, 'prep', 11, 8, 4, 'plate', 'dough cheese meat egg', { tags: ['dough'] }],
      ['mezze_platter', '🥗', 'Mezze Platter', 'Mezze-Platte', 2, 'prep', 10, 7, 4, 'plate', 'hummus eggplant parsley tomato bread', { tags: ['veggie'] }],
      ['kuenefe', '🧀', 'Künefe', 'Künefe', 2, 'dessert', 8, 6, 4, 'dessert', ''],
      ['kumpir', '🥔', 'Kumpir', 'Kumpir', 2, 'prep', 9, 7, 4, 'plate', 'potato butter cheese cabbage', { tags: ['veggie'] }],
      ['mixed_grill', '🍖', 'Mixed Grill', 'Grillteller', 3, 'spit', 32, 12, 5, 'plate', 'lamb beef chicken rice salad sumac'],
      ['lamb_shank', '🍗', 'Lamb Shank', 'Lammhaxe', 3, 'spit', 38, 14, 5, 'plate', 'lamb rice yogurt mint', { lab: 'tech_slow_roast' }],
      ['doener_burger', '🍔', 'Döner Burger', 'Döner Burger', 3, 'spit', 22, 8, 5, 'wrap', 'meat bread cheese cabbage garlic'],
      ['kebab_pizza', '🍕', 'Kebab Pizza', 'Döner-Pizza', 3, 'prep', 24, 9, 5, 'plate', 'dough tomato meat cheese onion', { tags: ['dough'], upg: 'k_oven' }],
      ['milkshake', '🥤', 'Milkshake', 'Milchshake', 3, 'drinks', 9, 3, 5, '', ''],
      ['turkish_coffee', '☕', 'Turkish Coffee', 'Türkischer Kaffee', 3, 'drinks', 6, 4, 5, 'drinks', ''],
      ['gourmet_bowl', '🥣', 'Gourmet Bowl', 'Gourmet-Bowl', 3, 'prep', 48, 9, 6, 'plate', 'rice halloumi pomegranate tahini mint parsley', { tags: ['veggie'] }],
      ['rose_lokum', '🌹', 'Rose Lokum', 'Rosen-Lokum', 3, 'dessert', 18, 4, 6, 'dessert', ''],
      ['truffle_doener', '🍄', 'Truffle Döner', 'Trüffel-Döner', 4, 'spit', 90, 14, 7, 'wrap', 'meat bread truffle salad garlic', { mastery: ['doener_kebab', 5] }],
      ['wagyu_koefte', '🥩', 'Wagyu Köfte', 'Wagyu-Köfte', 4, 'spit', 110, 16, 7, 'plate', 'beef rice sumac pomegranate mint'],
      ['saffron_pilaf', '🍚', 'Saffron Pilaf', 'Safran-Pilaw', 4, 'prep', 180, 12, 8, 'plate', 'rice saffron butter pistachio walnut'],
      ['tasting_menu', '🍽️', 'Tasting Menu', 'Degustationsmenü', 4, 'prep', 320, 30, 8, 'plate', 'hummus eggplant lamb saffron pistachio rose', { boss: 'critic' }],
      ['gold_leaf_doener', '✨', 'Gold-Leaf Döner', 'Blattgold-Döner', 5, 'spit', 700, 18, 9, 'wrap', 'meat bread truffle gold salad garlic'],
      ['dragon_platter', '🐉', 'Dragon Platter', 'Drachen-Platte', 5, 'spit', 1200, 25, 9, 'plate', 'lamb beef dragon rice pomegranate mint', { lab: 'sauce_dragon' }],
      ['heritage_feast', '🏺', 'Heritage Feast', 'Erbe-Festmahl', 5, 'prep', 2600, 35, 10, 'plate', 'lamb saffron rice pistachio honey rose', { lab: 'family_recipe' }],
      ['legacy_doener', '🏆', 'The Legacy Döner', 'Der Legacy-Döner', 5, 'spit', 6000, 40, 10, 'wrap', 'meat bread gold truffle saffron garlic', { gen: 2 }],
    ];
    D.MENU = M.map(r => {
      const x = r[11] || {};
      return {
        id: r[0], icon: r[1], n: [r[2], r[3]], tier: r[4], station: r[5], price: r[6], prep: r[7], ch: r[8],
        cat: r[9] || 'drinks', ing: r[10] ? r[10].split(' ') : [], req: x.req || null, tags: x.tags || [],
        lab: x.lab || null, upg: x.upg || null, mastery: x.mastery || null, boss: x.boss || null, gen: x.gen || 1,
        sig: { n: ['Master ' + r[2], 'Meister-' + r[3]], icon: '⭐' },
      };
    });

    // ---- Upgrades: 48 definitions. eff = effect key consumed by the econ model. ----
    // [id, cat, icon, en, de, effKey, perLevel, max, base€, growth, unlockCh, opts]
    // opts.ms=false → no milestone doubling (integer capacities). opts.perm = levels kept on Rebirth.
    const U = [
      ['k_knife', 'kitchen', '🔪', 'Sharper Knife', 'Schärferes Messer', 'speed.spit', 0.03, 50, 15, 1.11, 1, { cut: true }],
      ['k_spit', 'kitchen', '🍢', 'Bigger Spit', 'Größerer Spieß', 'speed.spit', 0.05, 60, 60, 1.12, 1],
      ['k_fryer', 'kitchen', '🍟', 'Fryer Capacity', 'Fritteusen-Kapazität', 'speed.fryer', 0.06, 50, 120, 1.12, 1],
      ['k_prep', 'kitchen', '🔪', 'Prep Layout', 'Prep-Layout', 'speed.prep', 0.05, 50, 150, 1.12, 2],
      ['k_marinade', 'kitchen', '🧂', 'Secret Marinade', 'Geheime Marinade', 'quality', 0.015, 40, 250, 1.14, 2],
      ['k_oven', 'kitchen', '🔥', 'Stone Oven', 'Steinofen', 'price.dough', 0.04, 30, 2000, 1.15, 4],
      ['k_charcoal', 'kitchen', '⚫', 'Charcoal Grill', 'Holzkohlegrill', 'price.spit', 0.03, 40, 9000, 1.14, 4],
      ['k_pastry', 'kitchen', '🥐', 'Pastry Oven', 'Konditor-Ofen', 'speed.dessert', 0.06, 40, 12000, 1.13, 3],
      ['s_tip', 'service', '🫙', 'Tip Jar', 'Trinkgeld-Glas', 'tip', 0.03, 50, 20, 1.11, 1],
      ['s_patience', 'service', '🛋️', 'Comfy Queue', 'Bequeme Schlange', 'patience', 0.02, 50, 40, 1.11, 1],
      ['s_register', 'service', '🧾', 'Faster Register', 'Schnellere Kasse', 'speed.serve', 0.04, 50, 80, 1.12, 1],
      ['s_rail', 'service', '🎫', 'Ticket Rail', 'Bon-Schiene', 'rail', 1, 6, 150, 1.5, 1, { ms: false, perm: 2 }],
      ['s_queue', 'service', '🪢', 'Queue Rope', 'Absperrkordel', 'queue', 1, 9, 300, 1.35, 2, { ms: false }],
      ['s_training', 'service', '🎓', 'Service Training', 'Service-Schulung', 'satisfaction', 0.015, 40, 800, 1.13, 3],
      ['s_drinks', 'service', '🧊', 'Drinks Dispenser', 'Getränke-Zapfanlage', 'speed.drinks', 0.06, 50, 220, 1.12, 1],
      ['t_slots', 'staff', '🚪', 'Staff Room', 'Personalraum', 'staffSlots', 1, 20, 500, 1.45, 1, { ms: false, perm: 3 }],
      ['t_talent', 'staff', '🔭', 'Talent Scout', 'Talentscout', 'rarity', 0.02, 25, 1500, 1.17, 3],
      ['t_training', 'staff', '📚', 'Training Budget', 'Schulungsbudget', 'trainCost', 0.02, 40, 2500, 1.14, 3],
      ['t_wage', 'staff', '🤝', 'Payroll Deal', 'Lohn-Deal', 'wage', 0.015, 30, 5000, 1.16, 4],
      ['t_morale', 'staff', '☕', 'Break Room', 'Pausenraum', 'morale', 0.02, 20, 8000, 1.18, 4],
      ['t_manager', 'staff', '👔', 'Manager Course', 'Manager-Kurs', 'manager', 0.04, 50, 150000, 1.14, 6],
      ['m_flyers', 'marketing', '📄', 'Flyers', 'Flyer', 'traffic', 0.02, 50, 30, 1.11, 1],
      ['m_sign', 'marketing', '💡', 'Neon Sign', 'Neon-Schild', 'traffic', 0.02, 40, 400, 1.13, 2],
      ['m_social', 'marketing', '📱', 'Social Media Page', 'Social-Media-Seite', 'repGain', 0.03, 50, 1200, 1.13, 3],
      ['m_loyalty', 'marketing', '💳', 'Loyalty Cards', 'Treuekarten', 'loyalty', 0.02, 30, 3500, 1.15, 3],
      ['m_campaign', 'marketing', '📣', 'Ad Campaigns', 'Werbekampagnen', 'campaign', 0.03, 40, 9000, 1.14, 4],
      ['m_influencer', 'marketing', '🤳', 'Influencer Deals', 'Influencer-Deals', 'influencer', 0.04, 20, 80000, 1.18, 6],
      ['m_billboard', 'marketing', '🪧', 'Billboard', 'Plakatwand', 'traffic', 0.025, 40, 250000, 1.14, 6],
      ['d_seats', 'decor', '🪑', 'More Seating', 'Mehr Sitzplätze', 'seats', 1, 30, 600, 1.22, 2, { ms: false }],
      ['d_lights', 'decor', '🏮', 'Mood Lighting', 'Stimmungslicht', 'tip', 0.015, 30, 2000, 1.15, 3],
      ['d_plants', 'decor', '🪴', 'Green Corner', 'Grüne Ecke', 'satisfaction', 0.01, 20, 3000, 1.16, 4],
      ['d_music', 'decor', '🎶', 'Sound System', 'Soundanlage', 'satisfaction', 0.01, 20, 6000, 1.17, 4],
      ['d_kids', 'decor', '🧸', 'Kids Corner', 'Kinderecke', 'kids', 0.04, 15, 25000, 1.2, 5],
      ['d_art', 'decor', '🖼️', 'Wall Art', 'Wandkunst', 'repGain', 0.02, 20, 60000, 1.18, 6],
      ['d_terrace', 'decor', '⛱️', 'Terrace', 'Terrasse', 'price.all', 0.02, 40, 1.2e6, 1.14, 7],
      ['x_auto', 'tech', '⚙️', 'Automation Core', 'Automatisierungs-Kern', 'auto', 0.03, 100, 400, 1.10, 1, { perm: 10 }],
      ['x_pos', 'tech', '🖥️', 'Smart POS', 'Smart-Kasse', 'basket', 0.05, 40, 4000, 1.14, 4],
      ['x_app', 'tech', '📲', 'Order App', 'Bestell-App', 'orderRate', 0.03, 40, 15000, 1.14, 4],
      ['x_energy', 'tech', '🔋', 'Efficient Equipment', 'Effiziente Geräte', 'upkeep', 0.02, 30, 40000, 1.15, 5],
      ['x_ai', 'tech', '🤖', 'Forecasting AI', 'Prognose-KI', 'idle', 0.02, 50, 3e6, 1.12, 7],
      ['x_robot', 'tech', '🦾', 'Robo Helpers', 'Robo-Helfer', 'speed.all', 0.02, 50, 4e7, 1.13, 8],
      ['l_cooler', 'logistics', '❄️', 'Walk-in Cooler', 'Kühlraum', 'quality', 0.01, 30, 1500, 1.15, 3],
      ['l_contract', 'logistics', '📝', 'Supplier Contract', 'Lieferantenvertrag', 'ingCost', 0.015, 40, 7000, 1.14, 4],
      ['l_fleet', 'logistics', '🛵', 'Delivery Fleet', 'Lieferflotte', 'fleet', 0.05, 30, 30000, 1.16, 4],
      ['l_offline', 'logistics', '🌙', 'Night Shift Planning', 'Nachtschicht-Planung', 'offlineEff', 0.01, 30, 50000, 1.15, 5, { ms: false }],
      ['l_storage', 'logistics', '📦', 'Extended Storage', 'Erweitertes Lager', 'offlineCap', 0.5, 16, 120000, 1.2, 5, { ms: false }],
      ['l_hub', 'logistics', '🏭', 'Distribution Hub', 'Verteilzentrum', 'idle', 0.02, 40, 2e6, 1.13, 7],
      ['f_edu', 'family', '🎒', 'Education Fund', 'Bildungsfonds', 'talentGrowth', 0.03, 30, 20000, 1.14, 0, { fam: 'child' }],
      ['f_recipes', 'family', '📖', 'Family Recipes', 'Familienrezepte', 'masteryXp', 0.03, 30, 50000, 1.14, 0, { fam: 'married' }],
      ['f_office', 'family', '🏠', 'Home Office', 'Homeoffice', 'manager', 0.03, 20, 300000, 1.15, 0, { fam: 'married' }],
      ['f_nursery', 'family', '🍼', 'Staff Nursery', 'Betriebskita', 'morale', 0.02, 10, 150000, 1.2, 0, { fam: 'child' }],
      ['f_holiday', 'family', '🏖️', 'Holiday Home', 'Ferienhaus', 'offlineEff', 0.01, 10, 1e6, 1.22, 8, { fam: 'married', ms: false }],
      ['f_legacy', 'family', '🏛️', 'Legacy Fund', 'Legacy-Fonds', 'legacy', 0.02, 20, 1e7, 1.16, 9, { fam: 'partner' }],
    ];
    D.UPGRADE_CATS = [
      ['kitchen', '🍳', 'Kitchen', 'Küche'], ['service', '🛎️', 'Service', 'Service'], ['staff', '🧑‍🍳', 'Staff', 'Staff'],
      ['marketing', '📣', 'Marketing', 'Marketing'], ['decor', '🪴', 'Décor', 'Décor'], ['tech', '⚙️', 'Tech', 'Tech'],
      ['logistics', '🚚', 'Logistics', 'Logistik'], ['family', '🏡', 'Family', 'Family'],
    ];
    D.UPGRADES = U.map(r => {
      const o = r[11] || {};
      return { id: r[0], cat: r[1], icon: r[2], n: [r[3], r[4]], eff: r[5], per: r[6], max: r[7], base: r[8], g: r[9], ch: r[10], ms: o.ms !== false, perm: o.perm || 0, fam: o.fam || null, cut: !!o.cut };
    });
    D.MILESTONES = [10, 25, 50, 75, 100];

    // ---- Shop tiers (renovation of the Home Shop) ----
    D.SHOP_TIERS = [
      { t: 1, n: ['Street Stand', 'Straßenstand'], cpm: 6, pm: 1, cost: 0, ch: 1, slots: 2, seats: 0 },
      { t: 2, n: ['Takeaway Shop', 'Imbiss'], cpm: 9, pm: 1.5, cost: 1500, ch: 2, slots: 4, seats: 2 },
      { t: 3, n: ['Restaurant', 'Restaurant'], cpm: 14, pm: 2.5, cost: 12000, ch: 4, slots: 7, seats: 6 },
      { t: 4, n: ['Flagship Grill', 'Flagship Grill'], cpm: 22, pm: 5, cost: 2.5e7, ch: 7, slots: 10, seats: 10 },
      { t: 5, n: ['Landmark Tower', 'Landmark Tower'], cpm: 34, pm: 10, cost: 1.5e9, ch: 9, slots: 14, seats: 16 },
    ];

    // ---- Customer archetypes ----
    // [id, icon, en, de, share, patience(s), spend×, tip%, opts]
    const C = [
      ['regular', '🧑', 'Regular', 'Stammgast', 28, 26, 1.0, 0.08],
      ['student', '🧑‍🎓', 'Student', 'Student', 14, 18, 0.8, 0.03, { combo: 1.25 }],
      ['office', '👩‍💼', 'Office Worker', 'Büroangestellte', 14, 16, 1.1, 0.10, { lunch: 1 }],
      ['tourist', '📸', 'Tourist', 'Tourist', 8, 34, 1.4, 0.14],
      ['family', '👨‍👩‍👧', 'Family', 'Familie', 8, 28, 1.8, 0.06, { seats: 1 }],
      ['night_owl', '🦉', 'Night Owl', 'Nachteule', 8, 34, 1.2, 0.12, { night: 1 }],
      ['rider', '🛵', 'Delivery Rider', 'Lieferfahrer', 6, 16, 1.0, 0.05],
      ['influencer', '🤳', 'Influencer', 'Influencer', 3, 18, 1.0, 0.0, { viral: 1 }],
      ['vip', '🕴️', 'VIP', 'VIP', 2, 36, 3.0, 0.20, { vip: 1 }],
    ];
    D.CUSTOMERS = C.map(r => ({ id: r[0], icon: r[1], n: [r[2], r[3]], share: r[4], patience: r[5], spend: r[6], tip: r[7], o: r[8] || {} }));
    D.FACES = ['🧑', '👩', '👨', '🧔', '👵', '👴', '🧑‍🦱', '👱', '🧕', '👩‍🦰', '🧑‍🦳', '👨‍🦲', '🧒', '👩‍🦱', '🧑‍🦰'];
    D.SKIN = ['#f2c9a0', '#e0ac7e', '#c68a5c', '#a46a43', '#7a4b2c', '#f5d6b8'];
    D.SHIRT = ['#E85D3D', '#F4A93B', '#6B8E4E', '#5CA8FF', '#9B7BFF', '#FF6FA5', '#2d313c', '#4CD08A', '#d9d4c7'];

    // ---- Staff ----
    // [role, station|null, icon, en, de, wagePerDay, hireBase]
    const R = [
      ['grill_cook', 'spit', '👨‍🍳', 'Grill Cook', 'Grillkoch', 18, 25],
      ['fry_cook', 'fryer', '🧑‍🍳', 'Fry Cook', 'Frittierkoch', 14, 30],
      ['barista', 'drinks', '🧋', 'Barista', 'Barista', 14, 30],
      ['prep_cook', 'prep', '🔪', 'Prep Cook', 'Prep-Koch', 16, 400],
      ['pastry_chef', 'dessert', '🧁', 'Pastry Chef', 'Konditor', 22, 4000],
      ['cashier', 'counter', '💁', 'Cashier', 'Kassierer', 12, 120],
      ['cleaner', 'floor', '🧹', 'Cleaner', 'Reinigungskraft', 10, 90],
      ['manager', 'office', '👔', 'Manager', 'Manager', 80, 40000],
      ['head_chef', 'lab', '👩‍🔬', 'Head Chef', 'Chefkoch', 90, 60000],
    ];
    D.ROLES = R.map(r => ({ id: r[0], station: r[1], icon: r[2], n: [r[3], r[4]], wage: r[5], hire: r[6] }));
    D.RARITY = [
      { id: 'common', n: ['Common', 'Common'], odds: 0.70, mult: 1.0, col: '#B9B3A8' },
      { id: 'skilled', n: ['Skilled', 'Skilled'], odds: 0.22, mult: 1.25, col: '#5CA8FF' },
      { id: 'expert', n: ['Expert', 'Expert'], odds: 0.07, mult: 1.6, col: '#9B7BFF' },
      { id: 'legendary', n: ['Legendary', 'Legendary'], odds: 0.01, mult: 2.2, col: '#FFD24C' },
    ];
    D.TRAITS = [
      { id: 'quick_hands', n: ['Quick Hands', 'Quick Hands'], d: ['+15% speed', '+15% Tempo'], speed: 0.15 },
      { id: 'perfectionist', n: ['Perfectionist', 'Perfektionist'], d: ['+10% quality, −5% speed', '+10% Qualität, −5% Tempo'], quality: 0.10, speed: -0.05 },
      { id: 'charmer', n: ['Charmer', 'Charmeur'], d: ['+8% tips', '+8% Trinkgeld'], tip: 0.08 },
      { id: 'night_shift', n: ['Night Shift', 'Nachtschicht'], d: ['+20% at night', '+20% nachts'], night: 0.20 },
      { id: 'team_player', n: ['Team Player', 'Team Player'], d: ['+5% whole kitchen', '+5% ganze Küche'], team: 0.05 },
      { id: 'veteran', n: ['Veteran', 'Veteran'], d: ['+25% XP', '+25% XP'], xp: 0.25 },
      { id: 'clumsy', n: ['Clumsy', 'Tollpatsch'], d: ['−10% speed, cheap', '−10% Tempo, günstig'], speed: -0.10, cheap: 0.5 },
      { id: 'iron_will', n: ['Iron Will', 'Eiserner Wille'], d: ['Morale never drops', 'Moral sinkt nie'], morale: 1 },
    ];
    D.STAFF_NAMES = ['Ali', 'Mia', 'Jonas', 'Elif', 'Can', 'Lena', 'Deniz', 'Noah', 'Selin', 'Paul', 'Emre', 'Hanna', 'Yusuf', 'Lea', 'Kerem', 'Sofia', 'Ben', 'Aylin', 'Tim', 'Nora', 'Baran', 'Ida', 'Malik', 'Zoe', 'Ömür', 'Kai', 'Ela', 'Leon', 'Mara', 'Arda'];
    D.LEGEND_NAMES = ['Chef Nazım', 'Big Bert', 'Madame Fleur', 'Sensei Tanaka', 'Oma Gül'];

    // ---- Locations (Franchise) ----
    // [id, icon, en, de, unlockCh, cost, incomeFactor, rentPerDay]
    const LOC = [
      ['kiosk', '🏪', 'City Kiosk', 'City-Kiosk', 4, 6e4, 0.35, 400],
      ['university', '🎓', 'University Branch', 'Uni-Filiale', 5, 4e5, 0.55, 2500],
      ['mall', '🛍️', 'Mall Food Court', 'Mall-Food-Court', 6, 3e6, 0.8, 18000],
      ['stadium', '🏟️', 'Stadium Stand', 'Stadion-Stand', 7, 2.2e7, 1.1, 1.2e5],
      ['airport', '✈️', 'Airport Terminal', 'Flughafen-Terminal', 8, 1.6e8, 1.5, 8e5],
      ['beach', '🏖️', 'Beach Club', 'Beach Club', 9, 1.1e9, 1.9, 5e6],
      ['tower', '🏙️', 'Skyline Tower', 'Skyline Tower', 9, 6e9, 2.6, 3e7],
      ['dark_kitchen', '🌑', 'Dark Kitchen', 'Dark Kitchen', 6, 1.5e6, 0.6, 6000],
    ];
    D.LOCATIONS = LOC.map(r => ({ id: r[0], icon: r[1], n: [r[2], r[3]], ch: r[4], cost: r[5], f: r[6], rent: r[7] }));

    // ---- Shop events (random, 1–2 per game day). mod keys feed the model. ----
    const EV = [
      ['bus_tour', '🚌', 'Bus Tour Arrives', 'Reisebus kommt', 6, 20, { traffic: 1.6, spend: 1.4, arche: 'tourist' }],
      ['football_night', '⚽', 'Football Night', 'Fußballabend', 6, 90, { traffic: 1.3, drinks: 2, night: 1 }],
      ['rainy_day', '🌧️', 'Rainy Day', 'Regentag', 8, 120, { traffic: 0.7, delivery: 1.6 }],
      ['truck_festival', '🚚', 'Food Truck Festival', 'Food-Truck-Festival', 4, 180, { traffic: 1.2, rating: 0.1 }],
      ['supply_delay', '📦', 'Supply Delay', 'Lieferverzug', 5, 60, { quality: -0.1 }],
      ['power_cut', '🔌', 'Power Cut', 'Stromausfall', 3, 30, { power: 1 }],
      ['viral_moment', '🔥', 'Viral Moment', 'Viraler Moment', 4, 60, { traffic: 2 }],
      ['birthday_party', '🎂', 'Birthday Party', 'Geburtstagsfeier', 5, 40, { spend: 1.3, tip: 0.1, arche: 'family' }],
      ['health_notice', '📋', 'Health Check Notice', 'Hygiene-Hinweis', 3, 120, { clean: 2 }],
      ['vip_table', '🕴️', 'VIP Table', 'VIP-Tisch', 4, 30, { arche: 'vip' }],
      ['payday', '💼', 'Payday Lunch', 'Zahltag-Mittag', 6, 60, { traffic: 1.25, arche: 'office' }],
      ['student_deal', '🎓', 'Student Night', 'Studentenabend', 5, 90, { traffic: 1.4, spend: 0.85, arche: 'student' }],
      ['heatwave', '🌡️', 'Heatwave', 'Hitzewelle', 4, 120, { drinks: 2, fryer: 0.8 }],
      ['street_party', '🎉', 'Street Party', 'Straßenfest', 3, 90, { traffic: 1.5, patience: 0.9 }],
      ['marathon', '🏃', 'City Marathon', 'Stadtmarathon', 3, 60, { drinks: 1.8, traffic: 1.2 }],
      ['film_crew', '🎬', 'Film Crew', 'Filmteam', 2, 45, { spend: 1.5, rating: 0.15 }],
      ['school_trip', '🚸', 'School Trip', 'Klassenfahrt', 4, 40, { traffic: 1.5, spend: 0.8 }],
      ['farmers_market', '🧺', 'Farmers Market', 'Bauernmarkt', 4, 120, { quality: 0.1 }],
      ['concert_crowd', '🎸', 'Concert Crowd', 'Konzert-Publikum', 3, 60, { traffic: 1.6, night: 1 }],
      ['snow_day', '❄️', 'Snow Day', 'Schneetag', 3, 120, { traffic: 0.75, delivery: 1.5 }],
      ['critic_rumour', '🗞️', 'Critic Rumour', 'Kritiker-Gerücht', 2, 60, { rating: 0.1 }],
      ['taxi_rank', '🚕', 'Taxi Rank', 'Taxistand', 4, 90, { night: 1, traffic: 1.2 }],
      ['charity_day', '💝', 'Charity Day', 'Spendentag', 3, 60, { rep: 2 }],
      ['grand_opening', '🎊', 'Neighbour Opening', 'Nachbar-Eröffnung', 3, 60, { traffic: 1.3 }],
    ];
    D.SHOP_EVENTS = EV.map(r => ({ id: r[0], icon: r[1], n: [r[2], r[3]], w: r[4], dur: r[5], mod: r[6] }));

    // ---- Rebirth tiers (permanent bonus + recommended net worth) ----
    D.REBIRTH_TIERS = [
      { t: 1, nw: 2.5e4, bonus: 0.25 }, { t: 2, nw: 1.5e5, bonus: 0.5 }, { t: 3, nw: 1e6, bonus: 0.75 },
      { t: 4, nw: 6e6, bonus: 1.0 }, { t: 5, nw: 4e7, bonus: 1.5 }, { t: 6, nw: 2.5e8, bonus: 2.0 },
      { t: 7, nw: 1.5e9, bonus: 2.25 }, { t: 8, nw: 9e9, bonus: 2.5 }, { t: 9, nw: 5.4e10, bonus: 2.75 },
      { t: 10, nw: 3.2e11, bonus: 3.0 }, { t: 11, nw: 2e12, bonus: 3.25 }, { t: 12, nw: 1.2e13, bonus: 3.5 },
    ];
    // Live legacy apps: unlocked at Rebirth Tier OR Chapter (whichever comes first). See DECISIONS D-007.
    D.APP_GATES = { trading: [2, 5], import: [3, 6], vinted: [3, 6], mobile: [4, 7], weg: [4, 7], darkweb: [5, 8], garage: [0, 0] };

    // ---- Bosses ----
    D.BOSSES = [
      { id: 'inspector', icon: '🧑‍⚖️', n: ['The Health Inspector', 'Der Health Inspector'], who: 'Inspector Brandt', ch: 3, dur: 90, kind: 'inspect',
        need: { clean: 60, rating: 3.3, staff: 2 }, reward: { cash: 6, kebux: 50, knowhow: 20 }, cd: 60 },
      { id: 'critic', icon: '🎩', n: ['The Food Critic', 'Der Food Critic'], who: 'Lucien Moreau', ch: 5, dur: 100, kind: 'courses',
        need: { quality: 1.15, rating: 3.8, mastery: 2 }, reward: { cash: 8, kebux: 80, knowhow: 40 }, cd: 60 },
      { id: 'baron', icon: '🍔', n: ['The Burger Baron', 'Der Burger Baron'], who: 'Chad "Baron" Burger', ch: 6, dur: 75, kind: 'duel',
        need: { locations: 1, rating: 4.0 }, reward: { cash: 10, kebux: 120, knowhow: 60 }, cd: 60 },
      { id: 'auditor', icon: '🧾', n: ['The Tax Auditor', 'Die Tax Auditor'], who: 'Frau Kessler', ch: 8, dur: 70, kind: 'quiz',
        need: { rating: 4.0 }, reward: { cash: 10, kebux: 150, knowhow: 80 }, cd: 60 },
      { id: 'ceo', icon: '🦈', n: ['The Mega-Chain CEO', 'Der Mega-Chain CEO'], who: 'Victor Steel', ch: 8, dur: 90, kind: 'phases',
        need: { locations: 4, rating: 4.2 }, reward: { cash: 12, kebux: 250, stars: 100 }, cd: 60, after: 'auditor' },
      { id: 'legacy', icon: '🏛️', n: ['The Legacy Trial', 'Der Legacy Trial'], who: 'Uncle Haluk', ch: 10, dur: 100, kind: 'legacy',
        need: { rating: 4.2 }, reward: { cash: 15, kebux: 500, stars: 200 }, cd: 60 },
    ];

    // ---- Chapters (pacing contract, Part 5.6). Goals: {k: stat key, v: target, opt: optional/bonus} ----
    D.CHAPTERS = [
      { id: 1, act: 1, n: ['The Stand', 'Der Stand'], nw: 1e3, goals: [{ k: 'served', v: 25 }, { k: 'upgrades', v: 3 }, { k: 'staff', v: 1 }], reward: { cash: 150, kebux: 20 } },
      { id: 2, act: 1, n: ['First Rush', 'Erste Rush Hour'], nw: 5e3, goals: [{ k: 'rushes', v: 1 }, { k: 'rating', v: 3.5 }, { k: 'tier', v: 2 }], reward: { cash: 900, kebux: 25 } },
      { id: 3, act: 1, n: ['Inspection Day', 'Tag der Inspektion'], nw: 2.5e4, goals: [{ k: 'staff', v: 3 }, { k: 'dailies', v: 1 }, { k: 'boss', v: 'inspector' }], reward: { cash: 4000, kebux: 40, knowhow: 10 } },
      { id: 4, act: 2, n: ['The Restaurant', 'Das Restaurant'], nw: 4e4, goals: [{ k: 'tier', v: 3 }, { k: 'staff', v: 6 }, { k: 'networth', v: 4e4 }, { k: 'date', v: 1, opt: 1 }], reward: { cash: 2.5e4, kebux: 50, knowhow: 25 } },
      { id: 5, act: 2, n: ['The Critic', 'Der Critic'], nw: 4e5, goals: [{ k: 'mastery', v: 3 }, { k: 'boss', v: 'critic' }, { k: 'networth', v: 4e5 }, { k: 'bond', v: 3, opt: 1 }], reward: { cash: 1.5e5, kebux: 60, knowhow: 40 } },
      { id: 6, act: 3, n: ['Second Location', 'Zweite Location'], nw: 1.5e6, goals: [{ k: 'locations', v: 1 }, { k: 'managers', v: 1 }, { k: 'boss', v: 'baron' }, { k: 'networth', v: 1.5e6 }, { k: 'married', v: 1, opt: 1 }], reward: { cash: 8e5, kebux: 80, knowhow: 60 } },
      { id: 7, act: 3, n: ['Franchise Licence', 'Franchise-Lizenz'], nw: 2e7, goals: [{ k: 'locations', v: 3 }, { k: 'lab', v: 6 }, { k: 'networth', v: 2e7 }, { k: 'kids', v: 1, opt: 1 }], reward: { cash: 5e6, kebux: 100, knowhow: 80 } },
      { id: 8, act: 4, n: ['Corporate', 'Konzern'], nw: 1.5e8, goals: [{ k: 'businesses', v: 2 }, { k: 'boss', v: 'auditor' }, { k: 'boss', v: 'ceo' }, { k: 'networth', v: 1.5e8 }], reward: { cash: 4e7, kebux: 150, knowhow: 120 } },
      { id: 9, act: 4, n: ['Going Global', 'Weltweit'], nw: 1.2e9, goals: [{ k: 'tier', v: 5 }, { k: 'locations', v: 6 }, { k: 'replevel', v: 25 }, { k: 'networth', v: 1.2e9 }], reward: { cash: 3e8, kebux: 200, knowhow: 200 } },
      { id: 10, act: 5, n: ['The Legacy', 'Das Vermächtnis'], nw: 1e10, goals: [{ k: 'networth', v: 1e10 }, { k: 'heir', v: 1 }, { k: 'boss', v: 'legacy' }], reward: { cash: 2e9, kebux: 500, stars: 100 } },
    ];
    D.ACTS = [['Street', 'Straße'], ['Main Street', 'Hauptstraße'], ['Chain', 'Kette'], ['Empire', 'Imperium'], ['Legacy', 'Vermächtnis']];
  })(DGP.data);
