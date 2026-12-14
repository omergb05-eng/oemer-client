  // ================= Promi-Gespräche: echte Hintergrundgeschichten =================
  // Quelle: öffentliche Biografien (Stand 2026). Erzählt in 3. Person, damit niemandem Zitate in den Mund gelegt werden.
  const RE_TOPICS={start:"🌱 Wie hat alles angefangen?", brk:"🚀 Wie kam der Durchbruch?", hard:"😔 War es immer leicht?", top:"🏆 Was hast du alles geschafft?", give:"💚 Was machst du mit dem Geld?", fun:"✨ Erzähl mir was Verrücktes!", nb:"🏝️ Und die Nachbarn?"};
  const RE_STORY={
    madison:{start:[
      "Madison Elle Beer wurde am 5. März 1999 in Jericho auf Long Island, New York, geboren.",
      "Mit 4 gewann sie einen Model-Wettbewerb und war auf dem Cover eines Magazins. Mit 8 nahm sie Gesangsunterricht.",
      "Sechs Jahre lang war sie Turnerin – bis eine Nackenverletzung das beendet hat.",
      "Anfang 2012 fing sie an, Cover-Videos auf YouTube hochzuladen. Da war sie gerade 12."],
     brk:[
      "Im Mai 2012 teilte ihre Mutter ein Cover von „At Last“ von Etta James. Über Manager Scooter Braun landete es bei Justin Bieber.",
      "Im Juli 2012 postete Bieber das Video für seine Millionen Fans – über Nacht kannte sie jeder.",
      "Bieber nahm sie persönlich bei Island Records unter Vertrag. Mit 13 zog sie mit ihrer Mutter nach Los Angeles.",
      "2013 kam ihre erste Single „Melodies“ – und Bieber war sogar im Musikvideo dabei. 🎬"],
     hard:[
      "Nein. Ihr erstes Album wurde gestrichen, weil sie und das Label sich nicht einig waren, wie ihre Musik klingen soll.",
      "Sie hat sich getrennt und jahrelang ohne Label weitergemacht. 2018 kam die EP „As She Pleases“ – „Home with You“ lief überall im Radio.",
      "Im selben Jahr wurde sie die Stimme von Evelynn in der virtuellen League-of-Legends-Band K/DA. „Pop/Stars“ ging weltweit viral. 🎮",
      "Sie spricht offen über mentale Gesundheit und darüber, wie hart das Internet zu jungen Leuten sein kann."],
     top:[
      "2019 unterschrieb sie bei Epic Records. 2021 kam ihr erstes Album „Life Support“ – „Selfish“ wurde Platin. 💿",
      "2023 folgten das Album „Silence Between Songs“ mit Grammy-Nominierung und ihr eigenes Buch „The Half of It“.",
      "2024 kam „Make You Mine“: Platz 1 der Dance-Radio-Charts und wieder eine Grammy-Nominierung. 🎶",
      "2025 sang sie bei der Victoria's Secret Fashion Show. „Bittersweet“ wurde ihr erster Song in den Billboard Hot 100.",
      "Im Januar 2026 erschien ihr drittes Album „Locket“, im Mai startete die Locket Tour. Und im Juli 2026 hat sie ihre Verlobung verkündet. 💍"],
     fun:[
      "Benannt ist sie nach der Meerjungfrau Madison aus dem Film „Splash“ – dem Lieblingsfilm ihrer Mutter. 🧜‍♀️",
      "Ihr Vater baut Luxushäuser, ihre Mutter ist Innenarchitektin. Kein Wunder, dass die Villa am See so schön ist."],
     nb:[
      "Mit Sabrina Carpenter ist sie fast gleich alt – beide sind 1999 geboren und haben als Kinder mit YouTube-Covern angefangen. Sabrina wohnt drüben in Monaco."]},
    beast:{start:[
      "MrBeast heißt eigentlich Jimmy Donaldson. Er wurde am 7. Mai 1998 in Wichita, Kansas, geboren und ist in Greenville, North Carolina, aufgewachsen.",
      "Sein erstes YouTube-Video lud er im Februar 2012 hoch – mit 13, unter dem Namen „MrBeast6000“. Let's Plays und Videos darüber, wie viel YouTuber verdienen.",
      "Ende 2016 brach er das College ab, um alles auf YouTube zu setzen."],
     brk:[
      "Am 9. Januar 2017 erschien „Ich zähle bis 100.000“. Er hat ungefähr 40 Stunden am Stück gezählt – und das Video ging viral. 🔢",
      "Sein erster Werbedeal brachte 10.000 Dollar. Er hat das komplette Geld einem Obdachlosen geschenkt – und genau das gefilmt.",
      "Daraus wurde sein Rezept: riesige Challenges, riesige Geschenke, jedes Video größer als das letzte."],
     top:[
      "2019 startete er mit Mark Rober #TeamTrees: 20 Millionen Dollar für 20 Millionen Bäume – geschafft in weniger als zwei Monaten. 🌳",
      "2021 kam „Squid Game in echt“ – über 130 Millionen Aufrufe in einer Woche. 2022 gründete er die Schoko-Marke Feastables. 🍫",
      "Am 2. Juni 2024 überholte er T-Series und wurde der größte YouTube-Kanal der Welt.",
      "Im Dezember 2024 startete „Beast Games“ bei Amazon: 1.000 Kandidaten, 5 Millionen Dollar Preisgeld.",
      "Im Juni 2026 knackte er als erster Creator überhaupt 500 Millionen Abonnenten. 🤯"],
     give:[
      "Beim Kanal „Beast Philanthropy“ geht das ganze Geld an gute Zwecke: Brunnen bauen, Essen verteilen, Augen-OPs für 1.000 Menschen.",
      "#TeamSeas (2021) sammelte über 34 Millionen Dollar für saubere Meere, #TeamWater (2025) über 41 Millionen für sauberes Wasser. 💧"],
     fun:[
      "Fortune schätzt sein Vermögen 2026 auf rund 2,6 Milliarden Dollar – und trotzdem steckt er einen Großteil wieder in neue Videos.",
      "Seine Firma Beast Industries war Anfang 2026 rund 5 Milliarden Dollar wert. Für die Arcade-Automaten hier reicht's also. 🕹️"]},
    speed:{start:[
      "IShowSpeed heißt eigentlich Darren Watkins Jr. und wurde am 21. Januar 2005 in Cincinnati, Ohio, geboren.",
      "Den Spitznamen „Speedy“ bekam er schon als Kind – weil er so sportlich war und immer vor Hunden weggerannt ist. 🐕💨",
      "2016 erstellte er den Kanal IShowSpeed, ab Dezember 2017 streamte er regelmäßig NBA 2K und Fortnite.",
      "Um 2020 zog er zu seinem Vater nach Detroit und fing an, Vollzeit zu streamen."],
     brk:[
      "2021 explodierte alles: Im April hatte er 100.000 Abos, im Juni schon eine Million – dank seiner wilden Reaktions-Clips.",
      "Ab 2022 drehte sich alles um Fußball und Cristiano Ronaldo. SIUUU! ⚽",
      "Sein Song „World Cup“ kam 2022 bei Warner Records raus und landete in mehreren Ländern in den Charts.",
      "Am 17. Juni 2023 traf er Ronaldo endlich – in Lissabon, nach einem Portugal-Spiel. 🐐"],
     top:[
      "2024 tourte er live durch Europa – über 2,5 Milliarden Aufrufe. In Indonesien schauten über eine Million Leute gleichzeitig zu.",
      "2025 folgte „Speed Does America“: 35 Tage nonstop live durch 25 US-Staaten. Danach 20 Länder in Afrika in 28 Tagen. 🌍",
      "Bei den Streamer Awards wurde er 2024 und 2025 „Streamer of the Year“.",
      "Am 21. Januar 2026 – genau an seinem Geburtstag – knackte er 50 Millionen Abos. 🎂"],
     fun:[
      "Er hat im WWE Performance Center trainiert und stand sogar bei WrestleMania im Ring. 🤼",
      "Nach seinem Besuch in Ghana 2026 bekam er die ghanaische Staatsbürgerschaft und den traditionellen Namen Barima Kofi Akuffo."],
     nb:[
      "Mit Kai Cenat hat er 2023 zusammen einen Streaming-Deal bei Rumble angekündigt. Kai wohnt unten in Jeyko."]},
    kai:{start:[
      "Kai Carlo Cenat III wurde am 16. Dezember 2001 in New York geboren. Seine Mutter kommt aus Trinidad und Tobago, sein Vater aus Haiti.",
      "Er ist mit drei Geschwistern aufgewachsen – eins davon ist seine Zwillingsschwester.",
      "Am 13. Januar 2018 lud er sein erstes YouTube-Video hoch: Pranks und Challenges.",
      "Er studierte Business an der SUNY Morrisville, brach aber 2020 ab, weil Uni und Content zusammen nicht mehr gingen."],
     brk:[
      "Fanum hat ihn entdeckt und zur YouTube-Gruppe AMP geholt.",
      "Im Februar 2021 startete er auf Twitch. 2022 kamen Rapper wie Lil Baby, 21 Savage und Bobby Shmurda in seinen Stream. 🎤",
      "Am 28. Februar 2023 hatte er die meisten Twitch-Abos der Welt: 306.621 gleichzeitig."],
     top:[
      "Im „Mafiathon 2“ im November 2024 holte er sich den Rekord zurück: 728.535 Abos.",
      "Im November 2025 war er der erste Streamer mit 20 Millionen Followern und einer Million Abos auf Twitch. 👑",
      "2024 nahm Nike ihn als ersten Streamer überhaupt unter Vertrag.",
      "Anfang 2026 machte er eine Pause, gründete die Modemarke Vivet – und kam im Juli 2026 zurück auf Twitch."],
     fun:[
      "Das Wort „Rizz“ hat er so bekannt gemacht, dass Oxford es 2023 zum Wort des Jahres gewählt hat. Deshalb heißt die Hauptstraße in Jeyko „Rizz Avenue“. 😎",
      "Mit „Streamer University“ bringt er jungen Creatorn bei, wie Streamen funktioniert."]},
    clix:{start:[
      "Clix heißt eigentlich Cody Conrod und wurde am 7. Januar 2005 in Watertown, Connecticut, geboren.",
      "Mit 14 überredete er seinen Vater, ihm einen Gaming-PC für 1.000 Dollar zu kaufen – mit dem Deal, dass er das Geld zurückzahlt. 🖥️"],
     brk:[
      "2019 wurde er Fortnite-Profi. Beim Fortnite World Cup 2019 war er in Solo und Duo dabei und holte insgesamt 175.000 Dollar. 🏆",
      "Danach spielte er für Misfits und NRG – und seit Oktober 2023 für XSET, wo er Spieler und Mitbesitzer ist."],
     top:[
      "Mit über 600.000 Dollar Preisgeld gehört er zu den bestverdienenden Fortnite-Spielern.",
      "2024 wurde er „Fortnite Streamer of the Year“ und kam auf die Forbes-Liste „30 unter 30“.",
      "Am 22. März 2025 kam sein eigener Skin in Fortnite raus. Man kann jetzt als Clix spielen! 🎮",
      "Auf Twitch hat er 2026 rund 8,5 Millionen Follower."],
     fun:[
      "Im Juli 2024 hat er mit einem Livestream geholfen, einen vermissten Jugendlichen zu finden.",
      "Im September 2024 hat er einem kranken Jungen über Make-A-Wish einen Herzenswunsch erfüllt. 💙"],
     nb:[
      "In Miami hat er Marlon kennengelernt, bevor der berühmt wurde. Marlon wohnt jetzt auch auf der Insel, am Miami Beach."]},
    marlon:{start:[
      "Marlon heißt mit vollem Namen Marlon Lundgren Garcia und kommt aus Malmö in Schweden. 🇸🇪",
      "Seine Familie hat spanische, schwedische und nigerianische Wurzeln.",
      "Basketball war sein Ding: Er hat College-Basketball am Lower Columbia College in Washington gespielt. 🏀"],
     brk:[
      "2024 fing er auf Twitch an – mit IRL-Streams, also live unterwegs im echten Leben.",
      "Er reiste nach Miami zum Streamen und traf dort Lacy und Clix. Ab da ging es steil nach oben, oft zusammen mit Leuten von FaZe.",
      "Seine Clips gingen viral – heute hat er über 6 Millionen Follower auf TikTok und rund 2,8 Millionen auf Twitch."],
     top:[
      "2025 hatte er einen Gastauftritt in Mariah Careys Musikvideo „Type Dangerous“ und lief bei Fashion Weeks in London und Paris. 👟",
      "2026 war er bei Netflix in der Show „Inside“ von den Sidemen und spielte beim Sidemen Charity Match.",
      "Im März 2026 gründete er mit Lacy, Stable Ronaldo, JasonTheWeen und anderen die Gruppe „CORE Boys“.",
      "Im Juni 2026 hat er bei Nike unterschrieben. ✔️"],
     fun:[
      "Einmal ist ihm im Livestream Sekundenkleber ins Auge gekommen – zum Glück ging alles gut. 👀",
      "Am ersten Streaming-Tag der CORE Boys wurde ihr Haus geswattet – mitten im Livestream."],
     nb:[
      "Clix kennt er schon aus Miami. Clix wohnt drüben in Monaco im Gaming-House."]},
    travis:{start:[
      "Travis Scott heißt eigentlich Jacques Bermon Webster II und wurde am 30. April 1991 in Houston, Texas, geboren.",
      "Bis er sechs war, wohnte er bei seiner Oma in South Park, Houston. Dann zog er zu seinen Eltern nach Missouri City.",
      "Musik liegt in der Familie: Sein Vater ist Soul-Musiker, sein Opa war Jazz-Komponist. 🎷",
      "Mit 17 machte er seinen Abschluss, ging an die Uni in San Antonio – und brach im zweiten Jahr ab, um nur noch Musik zu machen.",
      "Sein Künstlername: „Travis“ von seinem Lieblingsonkel, „Scott“ vom Rapper Kid Cudi."],
     brk:[
      "2008 und 2009 machte er Musik in kleinen Duos – The Graduates und The Classmates – und produzierte die meisten Beats selbst.",
      "Rapper T.I. hörte seinen Track „Lights (Love Sick)“ und lud ihn ins Studio ein.",
      "2012 unterschrieb er bei Epic Records und als Produzent bei Kanye Wests Label GOOD Music.",
      "2013 kam sein erstes Mixtape „Owl Pharaoh“, 2014 „Days Before Rodeo“."],
     top:[
      "2015 kam sein erstes Album „Rodeo“, 2016 „Birds in the Trap Sing McKnight“ – seine erste Nummer 1.",
      "2018 erschien „Astroworld“: 537.000 verkaufte Einheiten in der ersten Woche. 🎢",
      "„Sicko Mode“ mit Drake wurde 2018 seine erste Nummer 1 in den US-Single-Charts.",
      "2017 gründete er sein eigenes Label Cactus Jack. 🌵 2023 kam „Utopia“ – wieder Platz 1."],
     fun:[
      "Im April 2020 gab er Konzerte in Fortnite – über 27 Millionen Spieler waren dabei. 🎮",
      "Im Herbst 2020 bekam er sogar ein eigenes McDonald's-Menü. 🍔",
      "2026 spielte er in Christopher Nolans Film „The Odyssey“ mit."],
     nb:[
      "Mit Drake hat er „Sicko Mode“ gemacht. Drake wohnt ganz unten in Madera, im teuersten Viertel der Insel."]},
    sabrina:{start:[
      "Sabrina Annlynn Carpenter wurde am 11. Mai 1999 in Quakertown, Pennsylvania, geboren.",
      "Mit 6 nahm sie Gesangsunterricht. Mit 10 lud sie Cover von Christina Aguilera und Adele auf YouTube hoch – ihr Vater baute ihr dafür extra ein kleines Studio. 🎙️",
      "2008 machte sie beim Online-Wettbewerb „The Next Miley Cyrus Project“ mit und wurde Dritte."],
     brk:[
      "Mit 13 zog sie nach Los Angeles. 2013 bekam sie die Rolle der Maya Hart in der Disney-Serie „Girl Meets World“ – 72 Folgen bis 2017.",
      "2014 unterschrieb sie bei Hollywood Records einen Vertrag über fünf Alben.",
      "2021 wechselte sie zu Island Records. 2022 kam „Emails I Can't Send“ mit „Nonsense“ und „Feather“.",
      "2023 und 2024 war sie bei Taylor Swifts Eras Tour die Vorband. ✨"],
     top:[
      "Im April 2024 kam „Espresso“ ☕ – Platz 1 der weltweiten Billboard-Charts. Kurz danach „Please Please Please“, ihr erster US-Nummer-1-Hit.",
      "Ihr Album „Short n' Sweet“ von 2024 holte zwei Grammys. 🏆",
      "2025 folgte „Man's Best Friend“ – wieder Platz 1. Die Single „Manchild“ stieg direkt auf Platz 1 ein.",
      "2026 gewann sie sogar einen Emmy – als Produzentin der neuen „Muppet Show“."],
     fun:[
      "2020 hatte sie ihr Broadway-Debüt als Cady Heron in „Mean Girls“. Nach nur zwei Shows musste das Theater wegen Corona schließen. 🎭",
      "Bei Coachella stand sie 2024 auf der Bühne."],
     nb:[
      "Madison Beer ist im selben Jahr geboren wie sie – 1999. Madisons Villa steht am See in der Mitte der Insel."]},
    drake:{start:[
      "Drake heißt eigentlich Aubrey Drake Graham und wurde am 24. Oktober 1986 in Toronto, Kanada, geboren. 🇨🇦",
      "Sein Vater ist Schlagzeuger aus Memphis, seine Mutter war Englischlehrerin. Als er fünf war, trennten sich seine Eltern.",
      "Er wuchs an der Weston Road in Toronto auf, spielte Eishockey und zog 2000 mit seiner Mutter nach Forest Hill. 🏒"],
     brk:[
      "Mit etwa 15 wurde er Schauspieler: In der Serie „Degrassi: The Next Generation“ spielte er den Basketballstar Jimmy Brooks.",
      "2006 brachte er sein erstes Mixtape „Room for Improvement“ selbst raus – etwa 6.000 verkaufte Kopien.",
      "2009 kam „So Far Gone“ gratis online. „Best I Ever Had“ schaffte es auf Platz 2 der US-Charts.",
      "Am 29. Juni 2009 unterschrieb er nach einem Bieterkrieg bei Lil Waynes Label Young Money."],
     top:[
      "2010 stieg „Thank Me Later“ auf Platz 1 ein. Für „Take Care“ gab's den Grammy fürs beste Rap-Album.",
      "„Views“ von 2016 war 13 Wochen auf Platz 1 – sein meistverkauftes Album.",
      "Billboard kürte ihn zum Künstler des Jahrzehnts der 2010er, auf Spotify war er der meistgestreamte Künstler dieses Jahrzehnts. 🦉",
      "Er hat die meisten Songs überhaupt in den US-Charts: 402 Stück – und 14 Nummer-1-Hits als Hauptkünstler."],
     fun:[
      "Seinen Schulabschluss hat er erst 2012 nachgeholt – mit 25, als er schon ein Weltstar war. 🎓",
      "Mit OVO hat er sein eigenes Label und seine Modemarke, und die Trainingshalle der Toronto Raptors trägt den Namen OVO Athletic Centre."],
     nb:[
      "Mit Travis Scott hat er „Sicko Mode“ gemacht – Travis' erste Nummer 1. Travis wohnt oben in Dubai, in der Wüste. 🌵"]}
  };
  const reStoryTopics = th=>{ const S=RE_STORY[th]||{}; return Object.keys(RE_TOPICS).filter(k=>S[k]); };
  const RE_BGM={madison:'madisonAudio'};
  function reTalkCan(npc, me){ return !!npc && !npc.zzz && npc.mode!=='sleep' && !reGameClock().night && Math.hypot(me.x-npc.x, me.y-npc.y)<1.8; }
  function reStoryReward(fam){
    re.story=re.story||{}; if(re.story[fam.theme]) return;
    re.story[fam.theme]=Date.now(); const amt=Math.round(25000*(1+(rebirthLevel||0)*0.5)/100)*100;
    money=Math.round((money+amt)*100)/100; logTx(amt, '⭐ Ganze Story von '+fam.n+' gehört'); updateHud(); saveCurrentAccount();
    showToast('⭐ Du kennst jetzt die ganze Story von '+fam.n+'! +'+fmtMoney(amt)+' €'); try{ sfxWin(); }catch(_){}
  }