  // ===================================================================================
  // v2 PURE DATA (part 2) — progression & life content (quests, achievements, Mastery
  // Tree, Lab, family, story). No DOM. Text pairs are [English, Deutsch].
  // ===================================================================================
  (function (D) {
    // ---- Quest templates. stat = lifetime counter key (see DG.stats). diff: 1 easy, 2 med, 3 hard ----
    // [id, cadence, stat, targetBase, diff, en, de]   targets scale with the player's Net Worth tier.
    const Q = [
      ['d_serve', 'daily', 'served', 25, 1, 'Serve {n} customers', 'Bediene {n} Kunden'],
      ['d_earn', 'daily', 'earnedMin', 6, 2, 'Earn {money}', 'Verdiene {money}'],
      ['d_perfect', 'daily', 'perfects', 8, 1, 'Get {n} Perfects', 'Schaffe {n} Perfects'],
      ['d_combo', 'daily', 'maxComboToday', 3, 2, 'Reach Combo ×{n}', 'Erreiche Combo ×{n}'],
      ['d_upg', 'daily', 'upgrades', 10, 1, 'Buy {n} upgrade levels', 'Kaufe {n} Upgrade-Level'],
      ['d_tips', 'daily', 'tips', 15, 1, 'Earn {n} tips', 'Sammle {n} Trinkgelder'],
      ['d_boost', 'daily', 'boostTaps', 30, 1, 'Boost Tap {n} times', 'Boost Tap {n}-mal'],
      ['d_rush', 'daily', 'rushes', 1, 2, 'Survive {n} Rush Hour', 'Überstehe {n} Rush Hour'],
      ['d_train', 'daily', 'trainings', 1, 1, 'Train a staff member', 'Trainiere einen Staff'],
      ['d_vip', 'daily', 'vips', 1, 2, 'Serve {n} VIP', 'Bediene {n} VIP'],
      ['d_mop', 'daily', 'spills', 3, 1, 'Clean {n} spills', 'Wische {n} Pfützen'],
      ['d_bounty', 'daily', 'bounties', 1, 2, 'Complete {n} Bounty', 'Schaffe {n} Bounty'],
      ['d_deliv', 'daily', 'deliveries', 5, 2, 'Complete {n} Deliveries', 'Erledige {n} Deliveries'],
      ['d_family', 'daily', 'familyActs', 2, 1, 'Spend time with family {n}×', 'Verbringe {n}× Zeit mit der Familie'],
      ['d_idle', 'daily', 'idleClaims', 1, 1, 'Collect Offline Earnings', 'Kassiere Offline Earnings'],
      ['d_special', 'daily', 'specialsSold', 5, 1, 'Sell {n} Daily Specials', 'Verkaufe {n} Daily Specials'],
      ['d_research', 'daily', 'research', 1, 2, 'Finish {n} research', 'Schließe {n} Research ab'],
      ['d_hire', 'daily', 'hires', 1, 1, 'Hire {n} staff', 'Stelle {n} Staff ein'],
      ['d_side', 'daily', 'sideSales', 2, 1, 'Collect {n} side-app payouts (Vinted, Dein Weg, careers …)', 'Kassiere {n} Auszahlungen aus Neben-Apps (Vinted, Dein Weg, Karrieren …)'],
      ['d_meal', 'daily', 'comboMeals', 5, 1, 'Sell {n} Combo Meals', 'Verkaufe {n} Combo Meals'],
      ['w_earn', 'weekly', 'earnedMin', 60, 2, 'Earn {money} this week', 'Verdiene diese Woche {money}'],
      ['w_serve', 'weekly', 'served', 300, 2, 'Serve {n} customers', 'Bediene {n} Kunden'],
      ['w_perfect', 'weekly', 'perfects', 80, 2, 'Get {n} Perfects', 'Schaffe {n} Perfects'],
      ['w_mastery', 'weekly', 'masteryUps', 2, 3, 'Gain {n} Mastery levels', 'Steige {n} Mastery-Level auf'],
      ['w_boss', 'weekly', 'bossWins', 1, 3, 'Win {n} Boss fight', 'Gewinne {n} Boss-Kampf'],
      ['w_milestone', 'weekly', 'milestones', 2, 3, 'Reach {n} upgrade Milestones', 'Erreiche {n} Upgrade-Milestones'],
      ['w_deliv', 'weekly', 'deliveries', 25, 2, 'Complete {n} Deliveries', 'Erledige {n} Deliveries'],
      ['w_rush', 'weekly', 'overdrives', 3, 3, 'Trigger Overdrive {n}×', 'Löse {n}× Overdrive aus'],
      ['w_date', 'weekly', 'dates', 1, 2, 'Go on {n} date', 'Geh auf {n} Date'],
      ['w_bounty', 'weekly', 'bounties', 5, 2, 'Complete {n} Bounties', 'Schaffe {n} Bounties'],
      ['w_raid', 'weekly', 'raidJoins', 1, 3, 'Raid: join a Raid Boss or real-time event', 'Raid: nimm an einem Raid Boss oder Live-Event teil'],
    ];
    D.QUESTS = Q.map(r => ({ id: r[0], cad: r[1], stat: r[2], base: r[3], diff: r[4], t: [r[5], r[6]] }));
    // Bounties (spawn while playing, 30–90 s)
    D.BOUNTIES = [
      { id: 'b_rapid', n: ['Serve {n} customers in 60 s', 'Bediene {n} Kunden in 60 s'], stat: 'served', v: 4, sec: 60, buff: 'tips2' },
      { id: 'b_perfect', n: ['{n} Perfects in a row', '{n} Perfects am Stück'], stat: 'perfectStreak', v: 3, sec: 75, buff: 'cash' },
      { id: 'b_combo', n: ['Hit Combo ×{n}', 'Erreiche Combo ×{n}'], stat: 'combo', v: 3, sec: 60, buff: 'cash' },
      { id: 'b_mop', n: ['Clean {n} spills in 30 s', 'Wische {n} Pfützen in 30 s'], stat: 'spills', v: 2, sec: 30, buff: 'rep' },
      { id: 'b_boost', n: ['Boost Tap {n}× in 20 s', 'Boost Tap {n}× in 20 s'], stat: 'boostTaps', v: 15, sec: 20, buff: 'speed' },
    ];

    // ---- Achievements: 32 lines × 4 tiers (Bronze/Silver/Gold/Platinum) = 128 trophies ----
    // [id, cat, icon, en, de, stat, [t1,t2,t3,t4]]
    const A = [
      ['serve', 'shop', '🧑‍🍳', 'Serve customers', 'Kunden bedienen', 'served', [100, 1000, 10000, 100000]],
      ['perfect', 'shop', '🎯', 'Perfect serves', 'Perfekte Serves', 'perfects', [25, 250, 2500, 25000]],
      ['combo', 'shop', '🔥', 'Max Combo', 'Max Combo', 'maxCombo', [2, 2.5, 3, 3.6]],
      ['crit', 'shop', '💥', 'Crit serves', 'Crit Serves', 'crits', [10, 100, 1000, 10000]],
      ['vip', 'shop', '🕴️', 'Serve VIPs', 'VIPs bedienen', 'vips', [5, 50, 250, 1000]],
      ['rush', 'shop', '⏱️', 'Rush Hours survived', 'Rush Hours überstanden', 'rushes', [3, 20, 100, 400]],
      ['overdrive', 'shop', '⚡', 'Overdrives', 'Overdrives', 'overdrives', [3, 25, 150, 600]],
      ['spill', 'shop', '🧽', 'Spills cleaned', 'Pfützen gewischt', 'spills', [10, 100, 500, 2000]],
      ['tips', 'shop', '🫙', 'Tips collected', 'Trinkgelder', 'tips', [50, 500, 5000, 50000]],
      ['boost', 'shop', '👆', 'Boost Taps', 'Boost Taps', 'boostTaps', [100, 1000, 10000, 100000]],
      ['earn', 'money', '💶', 'Lifetime Cash earned', 'Cash verdient (gesamt)', 'earned', [1e4, 1e7, 1e10, 1e13]],
      ['networth', 'money', '🏦', 'Net Worth', 'Net Worth', 'bestNetWorth', [1e5, 1e8, 1e11, 1e14]],
      ['upgrades', 'money', '⬆️', 'Upgrade levels bought', 'Upgrade-Level gekauft', 'upgrades', [50, 500, 3000, 15000]],
      ['milestone', 'money', '🏅', 'Upgrade Milestones', 'Upgrade-Milestones', 'milestones', [3, 20, 80, 250]],
      ['hire', 'staff', '🤝', 'Staff hired', 'Staff eingestellt', 'hires', [1, 10, 30, 100]],
      ['legend', 'staff', '🌟', 'Legendary staff', 'Legendary Staff', 'legendaries', [1, 3, 6, 12]],
      ['train', 'staff', '📚', 'Trainings', 'Trainings', 'trainings', [10, 100, 500, 2000]],
      ['mastery', 'mastery', '📖', 'Mastery levels', 'Mastery-Level', 'masteryUps', [5, 40, 150, 360]],
      ['dishes', 'mastery', '🍽️', 'Dishes discovered', 'Gerichte entdeckt', 'dishesServed', [6, 15, 28, 36]],
      ['research', 'mastery', '🧪', 'Research finished', 'Research abgeschlossen', 'research', [3, 10, 20, 30]],
      ['locations', 'empire', '🏪', 'Locations opened', 'Locations eröffnet', 'locationsEver', [1, 3, 6, 8]],
      ['boss', 'boss', '👑', 'Boss wins', 'Boss-Siege', 'bossWins', [1, 4, 10, 30]],
      ['chapter', 'boss', '📜', 'Chapters completed', 'Kapitel abgeschlossen', 'chapters', [2, 5, 8, 10]],
      ['rebirth', 'prestige', '🔁', 'Rebirths', 'Rebirths', 'rebirths', [1, 3, 6, 12]],
      ['stars', 'prestige', '⭐', 'Stars earned', 'Stars verdient', 'starsEver', [10, 100, 1000, 10000]],
      ['quests', 'quests', '🎯', 'Quests completed', 'Quests geschafft', 'questsDone', [5, 50, 200, 800]],
      ['streak', 'quests', '📅', 'Daily streak', 'Daily-Streak', 'bestStreak', [3, 7, 21, 60]],
      ['bounty', 'quests', '🎟️', 'Bounties', 'Bounties', 'bounties', [5, 40, 200, 800]],
      ['dates', 'family', '💞', 'Dates', 'Dates', 'dates', [1, 5, 20, 60]],
      ['family', 'family', '🏡', 'Family moments', 'Familienmomente', 'familyActs', [10, 100, 500, 2000]],
      ['deliver', 'apps', '🛵', 'Deliveries', 'Deliveries', 'deliveries', [10, 100, 1000, 10000]],
      ['apps', 'apps', '📱', 'Apps used', 'Apps benutzt', 'appsUsed', [5, 10, 15, 20]],
    ];
    D.ACH_TIERS = [['Bronze', 'Bronze', '#c98a4b', 5], ['Silver', 'Silber', '#c9cdd3', 10], ['Gold', 'Gold', '#FFD24C', 20], ['Platinum', 'Platin', '#9fe7ff', 40]];
    D.ACHIEVEMENTS = A.map(r => ({ id: r[0], cat: r[1], icon: r[2], n: [r[3], r[4]], stat: r[5], t: r[6] }));
    D.ACH_BONUS_PER_TIER = 0.004; // +0.4% income per achieved tier, global cap below
    D.ACH_BONUS_CAP = 0.40;

    // ---- Mastery Tree (Stars). 5 branches × 12 nodes = 60 nodes. ----
    // [id, icon, en, de, effKey, perLevel, maxLevel, ring(1..3) | 'K' keystone, descEN, descDE]
    const COST = { 1: [1, 1, 2, 3, 5], 2: [2, 3, 5, 8, 13], 3: [5, 8, 13, 21, 34] };
    const B = {
      craft: ['🔪', 'Craft', 'Craft', [
        ['steady_blade', '🔪', 'Steady Blade', 'Ruhige Klinge', 'speed.spit', 0.04, 5, 1, '+4% Spit speed', '+4% Spieß-Tempo'],
        ['spice_whisperer', '🌶️', 'Spice Whisperer', 'Gewürzflüsterer', 'quality', 0.03, 5, 1, '+3% Quality', '+3% Qualität'],
        ['perfect_timing', '🎯', 'Perfect Timing', 'Perfektes Timing', 'perfectWin', 0.08, 5, 1, '+8% Perfect window', '+8% Perfect-Fenster'],
        ['flame_master', '🔥', 'Flame Master', 'Flammenmeister', 'speed.all', 0.05, 5, 2, '+5% all stations', '+5% alle Stationen'],
        ['plating_art', '🍽️', 'Plating Art', 'Anrichtekunst', 'price.all', 0.02, 5, 2, '+2% dish prices', '+2% Gerichtspreise'],
        ['heirloom', '📖', 'Heirloom Recipes', 'Erbrezepte', 'masteryXp', 0.10, 5, 2, '+10% Mastery XP', '+10% Mastery XP'],
        ['zero_waste', '♻️', 'Zero Waste', 'Zero Waste', 'ingCost', 0.03, 5, 2, '−3% ingredient cost', '−3% Zutatenkosten'],
        ['sauce_sommelier', '🥣', 'Sauce Sommelier', 'Saucen-Sommelier', 'sauce', 0.10, 5, 3, '+10% Secret Sauce effect', '+10% Secret-Sauce-Effekt'],
        ['fresh_daily', '🥬', 'Fresh Daily', 'Täglich frisch', 'quality', 0.03, 3, 3, '+3% Quality', '+3% Qualität'],
        ['master_marinade', '🧂', 'Master Marinade', 'Meister-Marinade', 'qualityFloor', 0.10, 1, 'K', 'Quality floor +10%', 'Qualität mind. +10%'],
        ['signature_dish', '⭐', 'Signature Dish', 'Signature-Gericht', 'signature', 0.25, 1, 'K', 'Signature Variants +25%', 'Signature-Varianten +25%'],
        ['culinary_legend', '🏆', 'Culinary Legend', 'Kulinarische Legende', 'price.t4', 0.20, 1, 'K', 'Tier 4+ dish price +20%', 'Tier-4+-Preise +20%'],
      ]],
      hustle: ['👆', 'Hustle', 'Hustle', [
        ['quick_start', '🚀', 'Quick Start', 'Schnellstart', 'quickStart', 1, 3, 1, 'Start runs with free upgrade levels', 'Runs starten mit Gratis-Upgrades'],
        ['combo_keeper', '🛡️', 'Combo Keeper', 'Combo-Hüter', 'comboKeep', 1, 1, 1, 'Mistakes drop combo by one step', 'Fehler senken Combo nur um eine Stufe'],
        ['combo_cap', '🔥', 'Combo Cap', 'Combo-Limit', 'comboCap', 0.2, 5, 1, '+0.2 max Combo', '+0,2 max. Combo'],
        ['crit_chance', '💥', 'Crit Chance', 'Crit-Chance', 'crit', 0.015, 5, 2, '+1.5% Crit chance', '+1,5% Crit-Chance'],
        ['crit_power', '💣', 'Crit Power', 'Crit-Power', 'critPow', 0.2, 5, 2, '+0.2× Crit', '+0,2× Crit'],
        ['boost_tap', '👆', 'Boost Tap', 'Boost Tap', 'boost', 0.10, 5, 2, '+10% Boost Tap', '+10% Boost Tap'],
        ['overdrive_dur', '⚡', 'Overdrive Duration', 'Overdrive-Dauer', 'overdrive', 1, 5, 2, '+1 s Overdrive', '+1 s Overdrive'],
        ['rush_fuel', '⛽', 'Rush Fuel', 'Rush-Treibstoff', 'rushFill', 0.10, 5, 3, 'Rush Meter fills 10% faster', 'Rush-Meter füllt 10% schneller'],
        ['clutch', '⏳', 'Clutch', 'Clutch', 'patience', 0.04, 5, 3, '+4% patience', '+4% Geduld'],
        ['speed_run', '🏃', 'Speed Run', 'Speedrun', 'speed.serve', 0.08, 5, 3, '+8% serve speed', '+8% Serve-Tempo'],
        ['double_hands', '🙌', 'Double Hands', 'Doppelte Hände', 'handsOn', 0.15, 1, 'K', 'Hands-On income +15%', 'Hands-On-Einnahmen +15%'],
        ['hustle_legend', '🏆', 'Hustle Legend', 'Hustle-Legende', 'handsOn', 0.30, 1, 'K', 'Hands-On income +30%', 'Hands-On-Einnahmen +30%'],
      ]],
      empire: ['🏙️', 'Empire', 'Empire', [
        ['landlord', '🏠', 'Landlord', 'Vermieter', 'rent', 0.03, 5, 1, '−3% rent', '−3% Miete'],
        ['managers_eye', '👔', "Manager's Eye", 'Managerblick', 'manager', 0.04, 5, 1, '+4% Manager efficiency', '+4% Manager-Effizienz'],
        ['franchise_disc', '🏷️', 'Franchise Discount', 'Franchise-Rabatt', 'locCost', 0.04, 5, 1, '−4% Location cost', '−4% Location-Kosten'],
        ['night_owl_emp', '🌙', 'Night Owl Empire', 'Nachteulen-Imperium', 'offlineEff', 0.02, 5, 2, '+2% offline efficiency', '+2% Offline-Effizienz'],
        ['long_weekend', '🛏️', 'Long Weekend', 'Langes Wochenende', 'offlineCap', 1, 4, 2, '+1 h offline cap', '+1 h Offline-Limit'],
        ['supply_chain', '🔗', 'Supply Chain', 'Lieferkette', 'idle', 0.02, 5, 2, '+2% Idle Income', '+2% Idle Income'],
        ['corporate_ladder', '🪜', 'Corporate Ladder', 'Karriereleiter', 'staffSlots', 1, 4, 2, '+1 staff slot', '+1 Staff-Platz'],
        ['global_brand', '🌍', 'Global Brand', 'Globale Marke', 'locIncome', 0.03, 5, 3, '+3% Location income', '+3% Location-Einnahmen'],
        ['archive_recall', '🗄️', 'Archive Recall', 'Archiv-Rückruf', 'locCost', 0.05, 3, 3, '−5% Location cost', '−5% Location-Kosten'],
        ['stock_options', '📈', 'Stock Options', 'Aktienoptionen', 'idle', 0.03, 5, 3, '+3% Idle Income', '+3% Idle Income'],
        ['dark_kitchen_k', '🌑', 'Night Market', 'Nachtmarkt', 'idle', 0.10, 1, 'K', '+10% Idle Income', '+10% Idle Income'],
        ['empire_legend', '🏆', 'Empire Legend', 'Empire-Legende', 'locIncome', 0.25, 1, 'K', 'Location income ×1.25', 'Location-Einnahmen ×1,25'],
      ]],
      charisma: ['💬', 'Charisma', 'Charisma', [
        ['warm_welcome', '🤗', 'Warm Welcome', 'Herzlich willkommen', 'tip', 0.03, 5, 1, '+3% tips', '+3% Trinkgeld'],
        ['local_hero', '🦸', 'Local Hero', 'Lokalheld', 'repGain', 0.04, 5, 1, '+4% Reputation gain', '+4% Reputation'],
        ['charm_offensive', '🕴️', 'Charm Offensive', 'Charmeoffensive', 'vip', 0.05, 5, 1, '+5% VIP spawn', '+5% VIP-Spawn'],
        ['influencer_friend', '🤳', 'Influencer Friend', 'Influencer-Freund', 'influencer', 0.10, 5, 2, '+10% viral power', '+10% Viral-Power'],
        ['regulars_club', '🧑', 'Regulars Club', 'Stammgast-Club', 'traffic', 0.03, 5, 2, '+3% traffic', '+3% Kundschaft'],
        ['family_first', '🏡', 'Family First', 'Family First', 'familyPerk', 0.04, 5, 2, '+4% Family perks', '+4% Family-Perks'],
        ['storyteller', '📚', 'Storyteller', 'Geschichtenerzähler', 'bond', 0.10, 5, 2, '+10% Bond gain', '+10% Bond-Gewinn'],
        ['community', '🎪', 'Community', 'Gemeinschaft', 'eventDur', 0.05, 5, 3, '+5% event duration', '+5% Event-Dauer'],
        ['soft_power', '🎖️', 'Soft Power', 'Soft Power', 'bossReward', 0.05, 5, 3, '+5% Boss rewards', '+5% Boss-Belohnungen'],
        ['photo_moments', '📷', 'Photo Moments', 'Fotomomente', 'satisfaction', 0.02, 5, 3, '+2% satisfaction', '+2% Zufriedenheit'],
        ['legacy_spark', '✨', 'Legacy Spark', 'Legacy-Funke', 'legacy', 0.10, 1, 'K', '+10% Legacy perks', '+10% Legacy-Perks'],
        ['charisma_legend', '🏆', 'Charisma Legend', 'Charisma-Legende', 'tip', 0.5, 1, 'K', 'Tips ×1.5', 'Trinkgeld ×1,5'],
      ]],
      fortune: ['🍀', 'Fortune', 'Fortune', [
        ['lucky_penny', '🪙', 'Lucky Penny', 'Glückspfennig', 'luckyDrop', 0.01, 5, 1, 'Random coin drops', 'Zufällige Münzfunde'],
        ['kebux_magnet', '💎', 'Kebux Magnet', 'Kebux-Magnet', 'kebux', 0.05, 5, 1, '+5% Kebux', '+5% Kebux'],
        ['bounty_hunter', '🎟️', 'Bounty Hunter', 'Kopfgeldjäger', 'bounty', 0.08, 5, 1, '+8% Bounty rewards', '+8% Bounty-Belohnung'],
        ['event_pro', '🎉', 'Event Pro', 'Event-Profi', 'eventDur', 0.10, 4, 2, '+10% buff duration', '+10% Buff-Dauer'],
        ['shard_collector', '🔷', 'Shard Collector', 'Shard-Sammler', 'shards', 0.05, 5, 2, '+5% Shards', '+5% Shards'],
        ['treasure_hunter', '🗺️', 'Treasure Hunter', 'Schatzjäger', 'luckyDrop', 0.01, 3, 2, 'More coin drops', 'Mehr Münzfunde'],
        ['quest_luck', '🎯', 'Quest Luck', 'Quest-Glück', 'questReward', 0.08, 5, 2, '+8% Quest rewards', '+8% Quest-Belohnung'],
        ['fortunes_fav', '🌈', "Fortune's Favourite", 'Glückskind', 'daily', 0.5, 1, 3, 'Day-7 Daily ×1.5', 'Tag-7-Daily ×1,5'],
        ['second_wind', '💨', 'Second Wind', 'Zweite Luft', 'bossRetry', 1, 1, 3, 'Boss retry without cooldown', 'Boss-Retry ohne Cooldown'],
        ['insider', '🕵️', 'Insider', 'Insider', 'interest', 0.05, 5, 3, '+5% Bank interest', '+5% Bankzinsen'],
        ['golden_hour', '🌅', 'Golden Hour', 'Goldene Stunde', 'rushIncome', 0.20, 1, 'K', '+20% Rush Hour income', '+20% Rush-Hour-Einnahmen'],
        ['fortune_legend', '🏆', 'Fortune Legend', 'Fortune-Legende', 'crit', 0.05, 1, 'K', '+5% Crit chance', '+5% Crit-Chance'],
      ]],
    };
    D.TREE = [];
    D.TREE_BRANCHES = [];
    Object.entries(B).forEach(([bid, [icon, en, de, nodes]]) => {
      D.TREE_BRANCHES.push({ id: bid, icon, n: [en, de] });
      nodes.forEach((r, i) => {
        const ring = r[7];
        const costs = ring === 'K' ? [25 + 15 * D.TREE.filter(x => x.ring === 'K').length] : COST[ring].slice(0, r[6]);
        // requires: first node of a ring needs previous ring; keystones need ring 3 investment
        D.TREE.push({ id: r[0], b: bid, icon: r[1], n: [r[2], r[3]], eff: r[4], per: r[5], max: r[6], ring, costs, d: [r[8], r[9]], idx: i });
      });
    });

    // ---- Lab research (Know-How + Cash + time). eff keys like upgrades; unlock adds dish/sauce. ----
    // [id, icon, en, de, branch, khCost, cashCost, minutes, eff, value, requires]
    const L = [
      ['sauce_garlic', '🧄', 'Garlic Sauce+', 'Knoblauchsauce+', 'sauce', 5, 300, 1, 'quality', 0.03, null],
      ['sauce_spicy', '🌶️', 'Spicy Sauce+', 'Scharfe Sauce+', 'sauce', 8, 800, 2, 'quality', 0.03, 'sauce_garlic'],
      ['sauce_herb', '🌿', 'Herb Sauce+', 'Kräutersauce+', 'sauce', 12, 2000, 2, 'tip', 0.03, 'sauce_garlic'],
      ['sauce_smoky', '💨', 'Smoky Sauce', 'Rauchige Sauce', 'sauce', 20, 8000, 3, 'price.spit', 0.04, 'sauce_spicy'],
      ['sauce_mango', '🥭', 'Mango-Chili', 'Mango-Chili', 'sauce', 30, 3e4, 4, 'vip', 0.10, 'sauce_smoky'],
      ['sauce_tahini', '🍋', 'Tahini-Lemon', 'Tahini-Zitrone', 'sauce', 45, 1e5, 5, 'quality', 0.05, 'sauce_herb'],
      ['sauce_blackgarlic', '⚫', 'Black Garlic', 'Schwarzer Knoblauch', 'sauce', 80, 6e5, 6, 'price.all', 0.04, 'sauce_tahini'],
      ['sauce_dragon', '🐉', 'Dragon Chili', 'Drachen-Chili', 'sauce', 200, 5e7, 8, 'price.all', 0.06, 'sauce_mango'],
      ['spice_baharat', '🟤', 'Baharat Blend', 'Baharat-Mischung', 'spice', 10, 1500, 2, 'quality', 0.03, null],
      ['spice_isot', '🟥', 'Isot Pepper', 'Isot-Pfeffer', 'spice', 25, 1.2e4, 3, 'price.spit', 0.04, 'spice_baharat'],
      ['spice_zaatar', '🟩', "Za'atar", "Za'atar", 'spice', 40, 6e4, 4, 'price.all', 0.03, 'spice_isot'],
      ['spice_sumac', '🟣', 'Sumac Glow', 'Sumach-Glanz', 'spice', 70, 4e5, 5, 'satisfaction', 0.04, 'spice_zaatar'],
      ['dough_lavash', '🫓', 'Lavash Dough', 'Lavash-Teig', 'dough', 15, 4000, 2, 'price.dough', 0.06, null],
      ['dough_pide', '🥖', 'Pide Dough', 'Pide-Teig', 'dough', 30, 2.5e4, 3, 'price.dough', 0.06, 'dough_lavash'],
      ['dough_yufka', '🥟', 'Yufka Layers', 'Yufka-Schichten', 'dough', 60, 2e5, 5, 'speed.prep', 0.10, 'dough_pide'],
      ['tech_charcoal', '⚫', 'Charcoal Technique', 'Holzkohle-Technik', 'tech', 20, 1e4, 3, 'speed.spit', 0.10, null],
      ['tech_slow_roast', '🍖', 'Slow Roast', 'Slow Roast', 'tech', 35, 6e4, 4, 'quality', 0.04, 'tech_charcoal'],
      ['tech_sousvide', '🌡️', 'Sous-vide Marinade', 'Sous-vide-Marinade', 'tech', 60, 3e5, 5, 'quality', 0.05, 'tech_slow_roast'],
      ['tech_ferment', '🫙', 'Fermentation', 'Fermentation', 'tech', 100, 2e6, 6, 'price.all', 0.05, 'tech_sousvide'],
      ['tech_robo', '🦾', 'Robo Plating', 'Robo-Anrichten', 'tech', 180, 2e7, 8, 'speed.all', 0.08, 'tech_ferment'],
      ['drink_shakes', '🥤', 'Shake Lab', 'Shake-Labor', 'drinks', 18, 7000, 2, 'speed.drinks', 0.10, null],
      ['drink_tea', '🍵', 'Tea House Blend', 'Teehaus-Mischung', 'drinks', 35, 5e4, 3, 'tip', 0.04, 'drink_shakes'],
      ['dessert_syrup', '🍯', 'Honey Syrup', 'Honigsirup', 'dessert', 25, 2e4, 3, 'speed.dessert', 0.10, null],
      ['dessert_pistachio', '🟢', 'Pistachio Craft', 'Pistazien-Handwerk', 'dessert', 50, 1.5e5, 4, 'price.all', 0.03, 'dessert_syrup'],
      ['mgmt_forecast', '📊', 'Demand Forecast', 'Nachfrage-Prognose', 'mgmt', 40, 1e5, 4, 'idle', 0.05, null],
      ['mgmt_logistics', '🚛', 'Smart Logistics', 'Smarte Logistik', 'mgmt', 90, 1.5e6, 6, 'idle', 0.06, 'mgmt_forecast'],
      ['mgmt_franchise', '📜', 'Franchise Playbook', 'Franchise-Playbook', 'mgmt', 150, 1.2e7, 7, 'locIncome', 0.10, 'mgmt_logistics'],
      ['family_recipe', '🏺', 'Family Recipe', 'Familienrezept', 'mgmt', 250, 2e8, 8, 'quality', 0.08, 'mgmt_franchise'],
      ['gold_service', '✨', 'Gold Service', 'Gold-Service', 'mgmt', 400, 2e9, 10, 'price.all', 0.10, 'family_recipe'],
    ];
    D.LAB = L.map(r => ({ id: r[0], icon: r[1], n: [r[2], r[3]], br: r[4], kh: r[5], cash: r[6], min: r[7], eff: r[8], v: r[9], req: r[10] }));

    // ---- Family ----
    D.OCCUPATIONS = [
      { id: 'accountant', icon: '🧮', n: ['Accountant', 'Buchhalter:in'], perk: 'wage', v: 0.10, d: ['−10% wages & tax', '−10% Löhne & Steuern'] },
      { id: 'chef', icon: '👩‍🍳', n: ['Chef', 'Köch:in'], perk: 'quality', v: 0.08, d: ['+8% Quality & Mastery XP', '+8% Qualität & Mastery XP'] },
      { id: 'influencer', icon: '🤳', n: ['Influencer', 'Influencer:in'], perk: 'repGain', v: 0.15, d: ['+15% Reputation gain', '+15% Reputation'] },
      { id: 'doctor', icon: '🩺', n: ['Doctor', 'Ärzt:in'], perk: 'morale', v: 0.15, d: ['+15% staff morale', '+15% Staff-Moral'] },
      { id: 'architect', icon: '📐', n: ['Architect', 'Architekt:in'], perk: 'homeDisc', v: 0.20, d: ['−20% Home & Décor costs', '−20% Home- & Décor-Kosten'] },
      { id: 'pilot', icon: '✈️', n: ['Pilot', 'Pilot:in'], perk: 'locIncome', v: 0.08, d: ['+8% Location income', '+8% Location-Einnahmen'] },
      { id: 'teacher', icon: '📚', n: ['Teacher', 'Lehrer:in'], perk: 'talentGrowth', v: 0.25, d: ['Kids learn 25% faster', 'Kinder lernen 25% schneller'] },
      { id: 'engineer', icon: '🔧', n: ['Engineer', 'Ingenieur:in'], perk: 'auto', v: 0.06, d: ['+6% automation', '+6% Automatisierung'] },
      { id: 'musician', icon: '🎸', n: ['Musician', 'Musiker:in'], perk: 'satisfaction', v: 0.06, d: ['+6% satisfaction', '+6% Zufriedenheit'] },
      { id: 'athlete', icon: '🏅', n: ['Athlete', 'Sportler:in'], perk: 'speed.serve', v: 0.10, d: ['+10% serve speed', '+10% Serve-Tempo'] },
    ];
    D.PERSONALITIES = [['warm', '☀️', 'Warm', 'Herzlich'], ['ambitious', '🚀', 'Ambitious', 'Ehrgeizig'], ['playful', '🎈', 'Playful', 'Verspielt'], ['calm', '🌊', 'Calm', 'Gelassen'], ['creative', '🎨', 'Creative', 'Kreativ'], ['adventurous', '🧭', 'Adventurous', 'Abenteuerlustig']]
      .map(r => ({ id: r[0], icon: r[1], n: [r[2], r[3]] }));
    D.INTERESTS = [['cooking', '🍳', 'Cooking', 'Kochen'], ['football', '⚽', 'Football', 'Fußball'], ['travel', '🧳', 'Travel', 'Reisen'], ['music', '🎵', 'Music', 'Musik'], ['tech', '💻', 'Tech', 'Technik'], ['art', '🎨', 'Art', 'Kunst'], ['hiking', '🥾', 'Hiking', 'Wandern'], ['games', '🎮', 'Games', 'Games']]
      .map(r => ({ id: r[0], icon: r[1], n: [r[2], r[3]] }));
    D.PARTNER_NAMES = ['Mina', 'Alex', 'Sam', 'Lina', 'Jan', 'Defne', 'Robin', 'Maya', 'Eren', 'Noa', 'Luca', 'Ece', 'Jona', 'Ada', 'Kim', 'Toni', 'Selma', 'Mats', 'Nil', 'Ari'];
    D.DATES = [
      { id: 'cafe', icon: '☕', n: ['Café', 'Café'], cost: 20, bond: 10, likes: ['art', 'music'] },
      { id: 'park', icon: '🌳', n: ['Park Walk', 'Parkspaziergang'], cost: 0, bond: 8, likes: ['hiking'] },
      { id: 'foodtour', icon: '🌮', n: ['Street Food Tour', 'Street-Food-Tour'], cost: 60, bond: 14, likes: ['cooking', 'travel'] },
      { id: 'cinema', icon: '🎬', n: ['Cinema', 'Kino'], cost: 40, bond: 11, likes: ['art', 'games'] },
      { id: 'minigolf', icon: '⛳', n: ['Mini Golf', 'Minigolf'], cost: 30, bond: 12, likes: ['football', 'games'] },
      { id: 'museum', icon: '🏛️', n: ['Museum', 'Museum'], cost: 25, bond: 12, likes: ['art', 'tech'] },
      { id: 'beach', icon: '🏖️', n: ['Beach Day', 'Strandtag'], cost: 120, bond: 18, likes: ['travel', 'hiking'] },
      { id: 'concert', icon: '🎤', n: ['Concert', 'Konzert'], cost: 150, bond: 18, likes: ['music'] },
    ];
    D.TOPICS = [
      { id: 'food', icon: '🥙', n: ['Favourite food', 'Lieblingsessen'], likes: ['cooking', 'travel'] },
      { id: 'dreams', icon: '🌠', n: ['Big dreams', 'Große Träume'], likes: ['tech', 'art'] },
      { id: 'sport', icon: '⚽', n: ['Sports', 'Sport'], likes: ['football', 'hiking'] },
      { id: 'songs', icon: '🎶', n: ['Songs you love', 'Lieblingssongs'], likes: ['music', 'art'] },
      { id: 'trips', icon: '🧳', n: ['Best trip ever', 'Schönste Reise'], likes: ['travel', 'hiking'] },
      { id: 'games', icon: '🎮', n: ['Games & nerd stuff', 'Games & Nerd-Kram'], likes: ['games', 'tech'] },
    ];
    // Chat lines: personality-flavoured openers (templated: {name}, {interest})
    D.CHAT_OPEN = {
      warm: [['Hi! Your stand smells amazing from here 😊', 'Hi! Dein Stand riecht bis hier herrlich 😊']],
      ambitious: [['So you run a food business? Tell me your five-year plan.', 'Du hast also einen Imbiss? Erzähl mir deinen Fünfjahresplan.']],
      playful: [['Quick question: sauce first or meat first? This decides everything.', 'Kurze Frage: erst Sauce oder erst Fleisch? Davon hängt alles ab.']],
      calm: [['Hey. I like people who make things with their hands.', 'Hey. Ich mag Menschen, die mit ihren Händen etwas schaffen.']],
      creative: [['I drew your neon sign once. Is that weird?', 'Ich hab mal dein Neon-Schild gezeichnet. Ist das komisch?']],
      adventurous: [['Want to find the best Köfte in town together? Rivals included.', 'Wollen wir zusammen das beste Köfte der Stadt suchen? Konkurrenz inklusive.']],
    };
    D.CHAT_REPLIES = [
      [['Tell me more about {interest}!', 'Erzähl mir mehr über {interest}!'], 2],
      [['Ha! You should taste my garlic sauce first.', 'Ha! Probier erstmal meine Knoblauchsauce.'], 1],
      [['I work a lot… but I like making time for good people.', 'Ich arbeite viel … aber für gute Menschen nehme ich mir Zeit.'], 2],
      [['Let us keep it simple: Ayran or Cola?', 'Ganz einfach: Ayran oder Cola?'], 1],
      [['Honestly? You made my day.', 'Ehrlich? Du hast meinen Tag gerettet.'], 3],
    ];
    D.ACTIVITIES = [
      { id: 'kitchen', icon: '🍳', n: ['Kitchen Club', 'Koch-Club'], t: 'cooking', cost: 200 },
      { id: 'math', icon: '➗', n: ['Math Camp', 'Mathe-Camp'], t: 'business', cost: 300 },
      { id: 'football', icon: '⚽', n: ['Football Team', 'Fußballteam'], t: 'sport', cost: 150 },
      { id: 'art', icon: '🎨', n: ['Art Class', 'Kunstkurs'], t: 'creative', cost: 200 },
      { id: 'music', icon: '🎹', n: ['Music Lessons', 'Musikunterricht'], t: 'creative', cost: 250 },
      { id: 'coding', icon: '💻', n: ['Coding Club', 'Coding-Club'], t: 'tech', cost: 300 },
      { id: 'business', icon: '💼', n: ['Business Club', 'Business-Club'], t: 'social', cost: 400 },
    ];
    D.TALENTS = [['cooking', '🍳', 'Cooking', 'Kochen'], ['business', '💼', 'Business', 'Business'], ['creative', '🎨', 'Creative', 'Kreativ'], ['tech', '💻', 'Tech', 'Technik'], ['social', '🤝', 'Social', 'Sozial'], ['sport', '⚽', 'Sport', 'Sport']]
      .map(r => ({ id: r[0], icon: r[1], n: [r[2], r[3]] }));
    D.STAGES = [[0, 'baby', '👶', 'Baby', 'Baby'], [3, 'toddler', '🧒', 'Toddler', 'Kleinkind'], [6, 'child', '🧒', 'Child', 'Kind'], [12, 'teen', '🧑', 'Teen', 'Teenager'], [18, 'adult', '🧑‍🎓', 'Young Adult', 'Junge:r Erwachsene:r']]
      .map(r => ({ age: r[0], id: r[1], icon: r[2], n: [r[3], r[4]] }));
    D.VENUES = [
      { id: 'garden', icon: '🌷', n: ['Garden', 'Garten'], cost: 0.5, perk: ['+5% Bond forever', '+5% Bond für immer'] },
      { id: 'hall', icon: '🏛️', n: ['Grand Hall', 'Festsaal'], cost: 1.0, perk: ['More gifts', 'Mehr Geschenke'] },
      { id: 'rooftop', icon: '🌆', n: ['Rooftop', 'Dachterrasse'], cost: 1.5, perk: ['+10 Reputation', '+10 Reputation'] },
    ];
    D.RINGS = [{ id: 'silver', icon: '💍', n: ['Silver Ring', 'Silberring'], cost: 0.25 }, { id: 'gold', icon: '💍', n: ['Gold Ring', 'Goldring'], cost: 0.6 }, { id: 'diamond', icon: '💎', n: ['Diamond Ring', 'Diamantring'], cost: 1.2 }];
    // Family events (≥30). choices: [labelEN, labelDE, effects] — effects: bond, happy, cash (minutes of income, may be negative), rep
    const FE = [
      ['lunch_cameo', '🥡', 'Your partner brings lunch to the shop.', 'Dein Schatz bringt Mittagessen in den Laden.', 'partner', [['Share it with the team', 'Mit dem Team teilen', { bond: 4, morale: 5 }], ['Eat together outside', 'Draußen zusammen essen', { bond: 6, happy: 4 }]]],
      ['first_word', '👶', 'Baby\'s first word is "Döner"!', 'Das erste Wort des Babys ist „Döner“!', 'kid', [['Record it!', 'Aufnehmen!', { happy: 8, photo: 1 }], ['Celebrate with Baklava', 'Mit Baklava feiern', { happy: 6, bond: 3 }]]],
      ['school_play', '🎭', 'School play tonight. Close early?', 'Schulaufführung heute Abend. Früher schließen?', 'kid', [['Close early', 'Früher schließen', { happy: 10, cash: -5 }], ['Ask staff to cover', 'Staff übernimmt', { happy: 6, cash: -1 }]]],
      ['anniversary', '💐', 'It\'s your anniversary!', 'Euer Jahrestag!', 'partner', [['Surprise dinner', 'Überraschungsdinner', { bond: 10, cash: -3 }], ['Handwritten letter', 'Handgeschriebener Brief', { bond: 8 }]]],
      ['holiday', '🏖️', 'A family weekend trip?', 'Ein Familien-Wochenendtrip?', 'family', [['Go to the coast', 'Ans Meer', { happy: 12, cash: -8, buff: 'rested' }], ['Picnic in the park', 'Picknick im Park', { happy: 7 }]]],
      ['lemonade', '🍋', 'Your kid opens a lemonade stand next to yours.', 'Dein Kind eröffnet einen Limo-Stand neben deinem.', 'kid', [['Buy the first cup', 'Den ersten Becher kaufen', { happy: 6, talent: 'business' }], ['Teach pricing', 'Preise erklären', { talent: 'business', happy: 3 }]]],
      ['haluk_visit', '👴', 'Uncle Haluk visits for tea.', 'Onkel Haluk kommt zum Tee.', 'family', [['Listen to his stories', 'Seinen Geschichten lauschen', { happy: 6, knowhow: 5 }], ['Cook his favourite', 'Sein Lieblingsessen kochen', { happy: 5, mastery: 1 }]]],
      ['festival', '🎪', 'Neighbourhood festival this weekend.', 'Nachbarschaftsfest am Wochenende.', 'family', [['Run a stall together', 'Gemeinsam einen Stand machen', { happy: 8, rep: 5 }], ['Just enjoy it', 'Einfach genießen', { happy: 9 }]]],
      ['rainy_sunday', '🌧️', 'A rainy Sunday at home.', 'Ein verregneter Sonntag zu Hause.', 'family', [['Board games!', 'Brettspiele!', { happy: 7, talent: 'social' }], ['Bake together', 'Zusammen backen', { happy: 6, talent: 'cooking' }]]],
      ['science_fair', '🔬', 'Science fair project due.', 'Projekt für die Wissenschaftsmesse.', 'kid', [['Build a robot', 'Einen Roboter bauen', { talent: 'tech', happy: 4 }], ['Volcano classic', 'Klassischer Vulkan', { talent: 'creative', happy: 5 }]]],
      ['match_day', '⚽', 'Your kid scores in the school match!', 'Dein Kind trifft im Schulspiel!', 'kid', [['Cheer loudly', 'Laut jubeln', { happy: 8, talent: 'sport' }], ['Free Döner for the team', 'Gratis Döner fürs Team', { happy: 7, rep: 4, cash: -1 }]]],
      ['bedtime', '🌙', 'Bedtime story request.', 'Wunsch nach einer Gute-Nacht-Geschichte.', 'kid', [['The Legend of the Golden Spit', 'Die Legende vom Goldenen Spieß', { happy: 6, talent: 'creative' }], ['A story about space', 'Eine Weltraumgeschichte', { happy: 5, talent: 'tech' }]]],
      ['garden', '🪴', 'Spring is here. Plant a herb garden?', 'Frühling! Einen Kräutergarten anlegen?', 'family', [['Plant mint & parsley', 'Minze & Petersilie pflanzen', { happy: 5, quality: 1 }], ['Plant flowers', 'Blumen pflanzen', { happy: 6 }]]],
      ['pet_question', '🐶', 'The kids ask for a pet.', 'Die Kinder wünschen sich ein Haustier.', 'kid', [['Visit the shelter', 'Ins Tierheim gehen', { happy: 10, pet: 1 }], ['Maybe next year', 'Vielleicht nächstes Jahr', { happy: 2 }]]],
      ['partner_promo', '🎉', 'Your partner got a promotion!', 'Dein Schatz wurde befördert!', 'partner', [['Throw a party', 'Party schmeißen', { bond: 8, happy: 6, cash: -2 }], ['Cook their favourite', 'Lieblingsessen kochen', { bond: 9 }]]],
      ['tired_week', '😴', 'Everyone is tired this week.', 'Alle sind diese Woche müde.', 'family', [['Pyjama movie night', 'Pyjama-Filmabend', { happy: 8 }], ['Order in', 'Essen bestellen', { happy: 5, cash: -1 }]]],
      ['grandparents', '👵', 'Grandparents want a sleepover with the kids.', 'Großeltern wollen die Kinder übernachten lassen.', 'kid', [['Yes, date night!', 'Ja, Date Night!', { bond: 8, happy: 4 }], ['Everyone stays together', 'Alle bleiben zusammen', { happy: 6 }]]],
      ['volunteer', '💝', 'The community kitchen needs help.', 'Die Tafel braucht Hilfe.', 'family', [['Cook for 100 people', 'Für 100 Menschen kochen', { rep: 10, happy: 5, cash: -2 }], ['Donate ingredients', 'Zutaten spenden', { rep: 6, cash: -1 }]]],
      ['report_card', '📝', 'Report card day!', 'Zeugnistag!', 'kid', [['Celebrate every grade', 'Jede Note feiern', { happy: 8 }], ['Plan next term together', 'Nächstes Halbjahr planen', { talent: 'business', happy: 4 }]]],
      ['road_trip', '🚗', 'A road trip with the family car?', 'Ein Roadtrip mit dem Familienauto?', 'family', [['Mountains!', 'Berge!', { happy: 9, cash: -3 }], ['Lake & ice cream', 'See & Eis', { happy: 8, cash: -2 }]]],
      ['cook_off', '🍳', 'Family cook-off: who makes the best Dürüm?', 'Familien-Kochduell: Wer macht den besten Dürüm?', 'family', [['Let the kids win', 'Die Kinder gewinnen lassen', { happy: 9, talent: 'cooking' }], ['Go all in', 'Alles geben', { happy: 6, mastery: 1 }]]],
      ['first_bike', '🚲', 'Learning to ride a bike.', 'Fahrradfahren lernen.', 'kid', [['Hold the saddle', 'Den Sattel halten', { happy: 8, talent: 'sport' }], ['Training wheels first', 'Erst Stützräder', { happy: 5 }]]],
      ['music_recital', '🎹', 'Music recital at school.', 'Musikvorspiel in der Schule.', 'kid', [['Front row seats', 'Erste Reihe', { happy: 8, talent: 'creative' }], ['Film it for grandma', 'Für Oma filmen', { happy: 6, photo: 1 }]]],
      ['partner_hobby', '🎨', 'Your partner wants to start a new hobby.', 'Dein Schatz will ein neues Hobby anfangen.', 'partner', [['Join them', 'Mitmachen', { bond: 9 }], ['Buy the gear', 'Ausrüstung kaufen', { bond: 7, cash: -2 }]]],
      ['sick_day', '🤧', 'A sniffly day — everyone stays in.', 'Schnupfen — alle bleiben drinnen.', 'family', [['Soup & blankets', 'Suppe & Decken', { happy: 6 }], ['Movie marathon', 'Filmmarathon', { happy: 7 }]]],
      ['shop_visit', '🏪', 'The kids want to see your shop.', 'Die Kinder wollen deinen Laden sehen.', 'kid', [['Give a tour', 'Eine Führung geben', { happy: 7, talent: 'cooking' }], ['Let them run the register', 'Sie an die Kasse lassen', { happy: 8, talent: 'business' }]]],
      ['star_gazing', '🌌', 'Clear skies tonight.', 'Heute Nacht ist der Himmel klar.', 'family', [['Star gazing', 'Sterne gucken', { happy: 8, bond: 3 }], ['Night picnic', 'Nachtpicknick', { happy: 7 }]]],
      ['family_photo', '📸', 'Time for a new family photo.', 'Zeit für ein neues Familienfoto.', 'family', [['Silly faces', 'Grimassen', { happy: 7, photo: 1 }], ['Classic pose', 'Klassische Pose', { happy: 5, photo: 1 }]]],
      ['graduation', '🎓', 'Graduation day!', 'Abschlussfeier!', 'kid', [['Big party', 'Große Feier', { happy: 10, cash: -4 }], ['Quiet dinner', 'Ruhiges Abendessen', { happy: 8 }]]],
      ['apprentice', '🧑‍🍳', 'A young cook asks you to mentor them.', 'Ein junger Koch bittet dich, ihn zu mentorieren.', 'solo', [['Say yes', 'Ja sagen', { apprentice: 1, happy: 5 }], ['Maybe later', 'Vielleicht später', { happy: 1 }]]],
      ['mentor_day', '📚', 'Your apprentice nails a Perfect service.', 'Dein Lehrling schafft einen perfekten Service.', 'solo', [['Celebrate', 'Feiern', { happy: 6, talent: 'cooking' }], ['Teach the next trick', 'Den nächsten Trick zeigen', { talent: 'business' }]]],
      ['team_dinner', '🍲', 'Staff family dinner after closing.', 'Staff-Familienessen nach Feierabend.', 'solo', [['Cook for everyone', 'Für alle kochen', { morale: 10, happy: 6 }], ['Order pizza', 'Pizza bestellen', { morale: 6, cash: -1 }]]],
    ];
    D.FAMILY_EVENTS = FE.map(r => ({ id: r[0], icon: r[1], t: [r[2], r[3]], need: r[4], ch: r[5].map(c => ({ l: [c[0], c[1]], fx: c[2] })) }));

    // ---- Story beats (Chapter cards) ----
    D.STORY = {
      1: ['Uncle Haluk', 'Haluk hands you the keys: "A stand is small. A name is big. Make them say it."', 'Haluk gibt dir die Schlüssel: „Ein Stand ist klein. Ein Name ist groß. Bring sie dazu, ihn zu sagen.“'],
      2: ['Aylin', 'First Rush: "Hungry people don\'t wait. Neither do dreams." Aylin rolls up with a drink cart.', 'Erste Rush Hour: „Hungrige warten nicht. Träume auch nicht.“ Aylin rollt mit einem Getränkewagen an.'],
      3: ['Inspector Brandt', 'A stranger with a clipboard watches you. "Smile. Wash. Breathe."', 'Ein Fremder mit Klemmbrett beobachtet dich. „Lächeln. Waschen. Atmen.“'],
      4: ['Uncle Haluk', 'You sign the lease on a real restaurant. "Now the spit gets a roof."', 'Du unterschreibst den Mietvertrag für ein echtes Restaurant. „Jetzt bekommt der Spieß ein Dach.“'],
      5: ['Lucien Moreau', 'The critic writes for the whole city. "He tastes lies. Cook honestly."', 'Der Critic schreibt für die ganze Stadt. „Er schmeckt Lügen. Koch ehrlich.“'],
      6: ['Aylin', 'Baron Burger opens across the street. Aylin grins: "Counter-plan?"', 'Baron Burger eröffnet gegenüber. Aylin grinst: „Gegenplan?“'],
      7: ['Uncle Haluk', '"A name on a door becomes a name on many." The franchise licence is signed.', '„Ein Name an einer Tür wird ein Name an vielen.“ Die Franchise-Lizenz ist unterschrieben.'],
      8: ['Victor Steel', 'Frau Kessler audits your books. Victor Steel offers to buy you out. You say no.', 'Frau Kessler prüft deine Bücher. Victor Steel will dich aufkaufen. Du sagst Nein.'],
      9: ['Aylin', 'Airport lights, tower views, a postcard from home. "Far is only a number."', 'Flughafenlichter, Turmblick, eine Postkarte von zu Hause. „Weit ist nur eine Zahl.“'],
      10: ['Uncle Haluk', 'Haluk\'s old photo. The heir takes the apron. "Taste is what we leave behind."', 'Haluks altes Foto. Das Erbe bindet sich die Schürze um. „Geschmack ist, was wir hinterlassen.“'],
    };
    D.REVIEWS = {
      good: [['Best Döner on the block!', 'Bester Döner im Viertel!'], ['Crispy fries, fast hands.', 'Knusprige Pommes, schnelle Hände.'], ['Queue was long, worth every minute.', 'Lange Schlange, jede Minute wert.'], ['The garlic sauce changed my life.', 'Die Knoblauchsauce hat mein Leben verändert.'], ['Friendly staff, clean counter.', 'Nettes Team, saubere Theke.'], ['10/10 would wrap again.', '10/10, würde wieder wrappen.'], ['My kids now only want Dürüm.', 'Meine Kinder wollen nur noch Dürüm.'], ['Ayran so cold it made me poetic.', 'Ayran so kalt, ich wurde poetisch.'], ['Perfect late-night stop.', 'Perfekter Late-Night-Stopp.'], ['They remembered my order!', 'Die wussten meine Bestellung noch!']],
      mid: [['Solid. Could be faster.', 'Solide. Könnte schneller sein.'], ['Good food, small queue space.', 'Gutes Essen, wenig Platz in der Schlange.'], ['Decent, a bit busy.', 'Ganz gut, etwas voll.']],
      bad: [['Waited too long, but nice food.', 'Zu lange gewartet, aber leckeres Essen.'], ['Sticky floor, please clean!', 'Klebriger Boden, bitte wischen!'], ['They forgot my Ayran.', 'Die haben mein Ayran vergessen.']],
    };
    D.TIPS = [
      ['Pro tip: tap stations for Boost.', 'Profi-Tipp: Tippe Stationen für Boost.'], ['Rest is a perk too.', 'Pause ist auch ein Perk.'], ['Spills hurt ratings.', 'Pfützen kosten Rating.'],
      ['Haluk says: Taste is a habit.', 'Haluk sagt: Geschmack ist Gewohnheit.'], ['Aylin says: Hydrate!', 'Aylin sagt: Trink was!'], ['Milestones double an upgrade.', 'Milestones verdoppeln ein Upgrade.'],
      ['Staff work while you are away.', 'Staff arbeitet, während du weg bist.'], ['Rebirth turns progress into Stars.', 'Rebirth macht Fortschritt zu Stars.'],
    ];
  })(DGP.data);
