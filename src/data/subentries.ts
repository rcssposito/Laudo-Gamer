import type { SubEntry, SubEntryKind } from '../types/laudo';

export const SUB_ENTRY_KIND_LABELS: Record<SubEntryKind, string> = {
  original: 'Original',
  sequel: 'Sequência',
  prequel: 'Prequel',
  spinoff: 'Spin-off',
  remake: 'Remake',
};

export const SUB_ENTRIES_BY_GAME: Partial<Record<string, SubEntry[]>> = {
  // =========================================================================
  // CAT-01: Clássicos e Pioneiros
  // =========================================================================
  'prince-of-persia': [
    { id: 'prince-of-persia:classic', name: 'Prince of Persia (1989)', year: 1989, kind: 'original' },
    { id: 'prince-of-persia:sands-of-time', name: 'The Sands of Time', year: 2003, kind: 'remake' },
    { id: 'prince-of-persia:warrior-within', name: 'Warrior Within', year: 2004, kind: 'sequel' },
    { id: 'prince-of-persia:two-thrones', name: 'The Two Thrones', year: 2005, kind: 'sequel' },
    { id: 'prince-of-persia:lost-crown', name: 'The Lost Crown', year: 2024, kind: 'spinoff' },
  ],
  'metal-slug': [
    { id: 'metal-slug:ms1', name: 'Metal Slug', year: 1996, kind: 'original' },
    { id: 'metal-slug:ms2x', name: 'Metal Slug 2 / X', year: 1998, kind: 'sequel' },
    { id: 'metal-slug:ms3', name: 'Metal Slug 3', year: 2000, kind: 'sequel' },
    { id: 'metal-slug:ms4', name: 'Metal Slug 4', year: 2002, kind: 'sequel' },
    { id: 'metal-slug:ms5', name: 'Metal Slug 5', year: 2003, kind: 'sequel' },
  ],
  'streets-of-rage': [
    { id: 'streets-of-rage:sor1', name: 'Streets of Rage', year: 1991, kind: 'original' },
    { id: 'streets-of-rage:sor2', name: 'Streets of Rage 2', year: 1992, kind: 'sequel' },
    { id: 'streets-of-rage:sor3', name: 'Streets of Rage 3', year: 1994, kind: 'sequel' },
    { id: 'streets-of-rage:sor4', name: 'Streets of Rage 4', year: 2020, kind: 'sequel' },
  ],
  'donkey-kong': [
    { id: 'donkey-kong:arcade', name: 'Donkey Kong (Arcade)', year: 1981, kind: 'original' },
    { id: 'donkey-kong:dkc1', name: 'Donkey Kong Country', year: 1994, kind: 'sequel' },
    { id: 'donkey-kong:dkc2', name: "Donkey Kong Country 2: Diddy's Kong Quest", year: 1995, kind: 'sequel' },
    { id: 'donkey-kong:dkc3', name: 'Donkey Kong Country 3', year: 1996, kind: 'sequel' },
    { id: 'donkey-kong:tropical-freeze', name: 'DKC: Tropical Freeze', year: 2014, kind: 'sequel' },
  ],
  'star-fox': [
    { id: 'star-fox:sf1', name: 'Star Fox (SNES)', year: 1993, kind: 'original' },
    { id: 'star-fox:sf64', name: 'Star Fox 64', year: 1997, kind: 'remake' },
    { id: 'star-fox:adventures', name: 'Star Fox Adventures', year: 2002, kind: 'spinoff' },
    { id: 'star-fox:assault', name: 'Star Fox: Assault', year: 2005, kind: 'sequel' },
  ],

  // =========================================================================
  // CAT-02: Plataforma e Aventura
  // =========================================================================
  'super-mario': [
    { id: 'super-mario:smb1', name: 'Super Mario Bros.', year: 1985, kind: 'original' },
    { id: 'super-mario:smb3', name: 'Super Mario Bros. 3', year: 1988, kind: 'sequel' },
    { id: 'super-mario:world', name: 'Super Mario World', year: 1990, kind: 'sequel' },
    { id: 'super-mario:yoshis-island', name: "SMW 2: Yoshi's Island", year: 1995, kind: 'prequel' },
    { id: 'super-mario:64', name: 'Super Mario 64', year: 1996, kind: 'sequel' },
    { id: 'super-mario:galaxy', name: 'Super Mario Galaxy 1 & 2', year: 2007, kind: 'sequel' },
    { id: 'super-mario:odyssey', name: 'Super Mario Odyssey', year: 2017, kind: 'sequel' },
    { id: 'super-mario:wonder', name: 'Super Mario Bros. Wonder', year: 2023, kind: 'sequel' },
  ],
  sonic: [
    { id: 'sonic:s1', name: 'Sonic the Hedgehog (1991)', year: 1991, kind: 'original' },
    { id: 'sonic:s2', name: 'Sonic the Hedgehog 2', year: 1992, kind: 'sequel' },
    { id: 'sonic:s3k', name: 'Sonic 3 & Knuckles', year: 1994, kind: 'sequel' },
    { id: 'sonic:adventure2', name: 'Sonic Adventure 1 & 2', year: 1998, kind: 'sequel' },
    { id: 'sonic:generations', name: 'Sonic Generations', year: 2011, kind: 'sequel' },
    { id: 'sonic:mania', name: 'Sonic Mania', year: 2017, kind: 'sequel' },
    { id: 'sonic:frontiers', name: 'Sonic Frontiers', year: 2022, kind: 'sequel' },
  ],
  zelda: [
    { id: 'zelda:alttp', name: 'A Link to the Past', year: 1991, kind: 'prequel' },
    { id: 'zelda:oot', name: 'Ocarina of Time', year: 1998, kind: 'prequel' },
    { id: 'zelda:majora', name: "Majora's Mask", year: 2000, kind: 'sequel' },
    { id: 'zelda:wind-waker', name: 'The Wind Waker', year: 2002, kind: 'sequel' },
    { id: 'zelda:twilight-princess', name: 'Twilight Princess', year: 2006, kind: 'sequel' },
    { id: 'zelda:skyward-sword', name: 'Skyward Sword', year: 2011, kind: 'prequel' },
    { id: 'zelda:botw', name: 'Breath of the Wild', year: 2017, kind: 'sequel' },
    { id: 'zelda:totk', name: 'Tears of the Kingdom', year: 2023, kind: 'sequel' },
  ],
  'crash-bandicoot': [
    { id: 'crash-bandicoot:c1', name: 'Crash Bandicoot', year: 1996, kind: 'original' },
    { id: 'crash-bandicoot:c2', name: 'Cortex Strikes Back', year: 1997, kind: 'sequel' },
    { id: 'crash-bandicoot:c3', name: 'Crash 3: Warped', year: 1998, kind: 'sequel' },
    { id: 'crash-bandicoot:n-sane', name: 'N. Sane Trilogy', year: 2017, kind: 'remake' },
    { id: 'crash-bandicoot:c4', name: "Crash 4: It's About Time", year: 2020, kind: 'sequel' },
  ],
  spyro: [
    { id: 'spyro:s1', name: 'Spyro the Dragon', year: 1998, kind: 'original' },
    { id: 'spyro:ripto', name: "Spyro 2: Ripto's Rage!", year: 1999, kind: 'sequel' },
    { id: 'spyro:year-dragon', name: 'Year of the Dragon', year: 2000, kind: 'sequel' },
    { id: 'spyro:reignited', name: 'Reignited Trilogy', year: 2018, kind: 'remake' },
  ],
  'mega-man': [
    { id: 'mega-man:mm2', name: 'Mega Man 2', year: 1988, kind: 'sequel' },
    { id: 'mega-man:mm3', name: 'Mega Man 3', year: 1990, kind: 'sequel' },
    { id: 'mega-man:x', name: 'Mega Man X', year: 1993, kind: 'sequel' },
    { id: 'mega-man:x4', name: 'Mega Man X4', year: 1997, kind: 'sequel' },
    { id: 'mega-man:zero', name: 'Mega Man Zero', year: 2002, kind: 'sequel' },
    { id: 'mega-man:mm11', name: 'Mega Man 11', year: 2018, kind: 'sequel' },
  ],
  castlevania: [
    { id: 'castlevania:cv1', name: 'Castlevania (NES)', year: 1986, kind: 'original' },
    { id: 'castlevania:rondo', name: 'Rondo of Blood', year: 1993, kind: 'sequel' },
    { id: 'castlevania:sotn', name: 'Symphony of the Night', year: 1997, kind: 'sequel' },
    { id: 'castlevania:aria', name: 'Aria of Sorrow', year: 2003, kind: 'sequel' },
    { id: 'castlevania:lament', name: 'Lament of Innocence', year: 2003, kind: 'prequel' },
    { id: 'castlevania:lords', name: 'Lords of Shadow', year: 2010, kind: 'remake' },
  ],
  metroid: [
    { id: 'metroid:m1', name: 'Metroid / Zero Mission', year: 1986, kind: 'original' },
    { id: 'metroid:super', name: 'Super Metroid', year: 1994, kind: 'sequel' },
    { id: 'metroid:fusion', name: 'Metroid Fusion', year: 2002, kind: 'sequel' },
    { id: 'metroid:prime', name: 'Metroid Prime', year: 2002, kind: 'prequel' },
    { id: 'metroid:dread', name: 'Metroid Dread', year: 2021, kind: 'sequel' },
  ],
  rayman: [
    { id: 'rayman:r1', name: 'Rayman (1995)', year: 1995, kind: 'original' },
    { id: 'rayman:r2', name: 'Rayman 2: The Great Escape', year: 1999, kind: 'sequel' },
    { id: 'rayman:origins', name: 'Rayman Origins', year: 2011, kind: 'prequel' },
    { id: 'rayman:legends', name: 'Rayman Legends', year: 2013, kind: 'sequel' },
  ],
  kirby: [
    { id: 'kirby:super-star', name: 'Kirby Super Star', year: 1996, kind: 'sequel' },
    { id: 'kirby:return-dreamland', name: 'Return to Dream Land', year: 2011, kind: 'sequel' },
    { id: 'kirby:planet-robobot', name: 'Planet Robobot', year: 2016, kind: 'sequel' },
    { id: 'kirby:forgotten-land', name: 'Kirby and the Forgotten Land', year: 2022, kind: 'sequel' },
  ],
  'ratchet-and-clank': [
    { id: 'ratchet-and-clank:rc1', name: 'Ratchet & Clank (2002)', year: 2002, kind: 'original' },
    { id: 'ratchet-and-clank:up-your-arsenal', name: 'Up Your Arsenal', year: 2004, kind: 'sequel' },
    { id: 'ratchet-and-clank:crack-in-time', name: 'A Crack in Time', year: 2009, kind: 'sequel' },
    { id: 'ratchet-and-clank:rift-apart', name: 'Rift Apart', year: 2021, kind: 'sequel' },
  ],
  'shadow-of-the-colossus': [
    { id: 'shadow-of-the-colossus:ico', name: 'Ico', year: 2001, kind: 'sequel' },
    { id: 'shadow-of-the-colossus:sotc', name: 'Shadow of the Colossus', year: 2005, kind: 'prequel' },
    { id: 'shadow-of-the-colossus:sotc-ps4', name: 'Shadow of the Colossus (PS4)', year: 2018, kind: 'remake' },
    { id: 'shadow-of-the-colossus:last-guardian', name: 'The Last Guardian', year: 2016, kind: 'spinoff' },
  ],

  // =========================================================================
  // CAT-03: RPG e JRPG
  // =========================================================================
  'final-fantasy': [
    { id: 'final-fantasy:ff6', name: 'Final Fantasy VI', year: 1994, kind: 'sequel' },
    { id: 'final-fantasy:ff7', name: 'Final Fantasy VII', year: 1997, kind: 'sequel' },
    { id: 'final-fantasy:crisis-core', name: 'Crisis Core: FF VII', year: 2007, kind: 'prequel' },
    { id: 'final-fantasy:ff7-remake', name: 'FF VII Remake / Rebirth', year: 2020, kind: 'remake' },
    { id: 'final-fantasy:ff8', name: 'Final Fantasy VIII', year: 1999, kind: 'sequel' },
    { id: 'final-fantasy:ff9', name: 'Final Fantasy IX', year: 2000, kind: 'sequel' },
    { id: 'final-fantasy:ff10', name: 'Final Fantasy X / X-2', year: 2001, kind: 'sequel' },
    { id: 'final-fantasy:ff12', name: 'Final Fantasy XII', year: 2006, kind: 'sequel' },
    { id: 'final-fantasy:ff14', name: 'Final Fantasy XIV', year: 2010, kind: 'sequel' },
    { id: 'final-fantasy:ff16', name: 'Final Fantasy XVI', year: 2023, kind: 'sequel' },
  ],
  'dragon-quest': [
    { id: 'dragon-quest:dq3', name: 'Dragon Quest III', year: 1988, kind: 'prequel' },
    { id: 'dragon-quest:dq5', name: 'Dragon Quest V', year: 1992, kind: 'sequel' },
    { id: 'dragon-quest:dq8', name: 'Dragon Quest VIII', year: 2004, kind: 'sequel' },
    { id: 'dragon-quest:dq11', name: 'Dragon Quest XI', year: 2017, kind: 'sequel' },
  ],
  chrono: [
    { id: 'chrono:trigger', name: 'Chrono Trigger', year: 1995, kind: 'original' },
    { id: 'chrono:cross', name: 'Chrono Cross', year: 1999, kind: 'sequel' },
  ],
  pokemon: [
    { id: 'pokemon:rby', name: 'Red / Blue / Yellow', year: 1996, kind: 'original' },
    { id: 'pokemon:gsc', name: 'Gold / Silver / Crystal', year: 1999, kind: 'sequel' },
    { id: 'pokemon:rse', name: 'Ruby / Sapphire / Emerald', year: 2002, kind: 'sequel' },
    { id: 'pokemon:dpp', name: 'Diamond / Pearl / Platinum', year: 2006, kind: 'sequel' },
    { id: 'pokemon:bw', name: 'Black / White & B2/W2', year: 2010, kind: 'sequel' },
    { id: 'pokemon:arceus', name: 'Pokémon Legends: Arceus', year: 2022, kind: 'prequel' },
    { id: 'pokemon:sv', name: 'Scarlet / Violet', year: 2022, kind: 'sequel' },
  ],
  'kingdom-hearts': [
    { id: 'kingdom-hearts:kh1', name: 'Kingdom Hearts I', year: 2002, kind: 'original' },
    { id: 'kingdom-hearts:chain', name: 'Chain of Memories', year: 2004, kind: 'sequel' },
    { id: 'kingdom-hearts:kh2', name: 'Kingdom Hearts II', year: 2005, kind: 'sequel' },
    { id: 'kingdom-hearts:bbs', name: 'Birth by Sleep', year: 2010, kind: 'prequel' },
    { id: 'kingdom-hearts:kh3', name: 'Kingdom Hearts III', year: 2019, kind: 'sequel' },
  ],
  persona: [
    { id: 'persona:p3', name: 'Persona 3 / Reload', year: 2006, kind: 'sequel' },
    { id: 'persona:p4', name: 'Persona 4 / Golden', year: 2008, kind: 'sequel' },
    { id: 'persona:p5', name: 'Persona 5 / Royal', year: 2016, kind: 'sequel' },
    { id: 'persona:strikers', name: 'Persona 5 Strikers', year: 2020, kind: 'spinoff' },
  ],
  'elder-scrolls': [
    { id: 'elder-scrolls:morrowind', name: 'The Elder Scrolls III: Morrowind', year: 2002, kind: 'sequel' },
    { id: 'elder-scrolls:oblivion', name: 'The Elder Scrolls IV: Oblivion', year: 2006, kind: 'sequel' },
    { id: 'elder-scrolls:skyrim', name: 'The Elder Scrolls V: Skyrim', year: 2011, kind: 'sequel' },
    { id: 'elder-scrolls:eso', name: 'The Elder Scrolls Online', year: 2014, kind: 'prequel' },
  ],
  fallout: [
    { id: 'fallout:fo1-2', name: 'Fallout 1 & 2', year: 1997, kind: 'original' },
    { id: 'fallout:fo3', name: 'Fallout 3', year: 2008, kind: 'sequel' },
    { id: 'fallout:new-vegas', name: 'Fallout: New Vegas', year: 2010, kind: 'spinoff' },
    { id: 'fallout:fo4', name: 'Fallout 4', year: 2015, kind: 'sequel' },
    { id: 'fallout:fo76', name: 'Fallout 76', year: 2018, kind: 'prequel' },
  ],
  'baldurs-gate': [
    { id: 'baldurs-gate:bg1', name: "Baldur's Gate I", year: 1998, kind: 'original' },
    { id: 'baldurs-gate:bg2', name: "Baldur's Gate II: Shadows of Amn", year: 2000, kind: 'sequel' },
    { id: 'baldurs-gate:bg3', name: "Baldur's Gate 3", year: 2023, kind: 'sequel' },
  ],
  diablo: [
    { id: 'diablo:d1', name: 'Diablo I', year: 1996, kind: 'original' },
    { id: 'diablo:d2', name: 'Diablo II / Resurrected', year: 2000, kind: 'sequel' },
    { id: 'diablo:d3', name: 'Diablo III', year: 2012, kind: 'sequel' },
    { id: 'diablo:d4', name: 'Diablo IV', year: 2023, kind: 'sequel' },
  ],
  'mass-effect': [
    { id: 'mass-effect:me1', name: 'Mass Effect 1', year: 2007, kind: 'original' },
    { id: 'mass-effect:me2', name: 'Mass Effect 2', year: 2010, kind: 'sequel' },
    { id: 'mass-effect:me3', name: 'Mass Effect 3', year: 2012, kind: 'sequel' },
    { id: 'mass-effect:andromeda', name: 'Mass Effect: Andromeda', year: 2017, kind: 'spinoff' },
  ],
  'dragon-age': [
    { id: 'dragon-age:origins', name: 'Dragon Age: Origins', year: 2009, kind: 'original' },
    { id: 'dragon-age:da2', name: 'Dragon Age II', year: 2011, kind: 'sequel' },
    { id: 'dragon-age:inquisition', name: 'Dragon Age: Inquisition', year: 2014, kind: 'sequel' },
    { id: 'dragon-age:veilguard', name: 'The Veilguard', year: 2024, kind: 'sequel' },
  ],
  nier: [
    { id: 'nier:replicant', name: 'NieR Replicant / Gestalt', year: 2010, kind: 'original' },
    { id: 'nier:automata', name: 'NieR: Automata', year: 2017, kind: 'sequel' },
    { id: 'nier:drakengard', name: 'Drakengard (Prequel Indireto)', year: 2003, kind: 'prequel' },
  ],
  'fire-emblem': [
    { id: 'fire-emblem:blazing-blade', name: 'Blazing Blade (GBA)', year: 2003, kind: 'prequel' },
    { id: 'fire-emblem:awakening', name: 'Fire Emblem Awakening', year: 2012, kind: 'sequel' },
    { id: 'fire-emblem:three-houses', name: 'Three Houses', year: 2019, kind: 'sequel' },
    { id: 'fire-emblem:engage', name: 'Fire Emblem Engage', year: 2023, kind: 'sequel' },
  ],
  xenoblade: [
    { id: 'xenoblade:xc1', name: 'Xenoblade Chronicles 1', year: 2010, kind: 'original' },
    { id: 'xenoblade:xc2', name: 'Xenoblade Chronicles 2', year: 2017, kind: 'sequel' },
    { id: 'xenoblade:torna', name: 'Torna — The Golden Country', year: 2018, kind: 'prequel' },
    { id: 'xenoblade:xc3', name: 'Xenoblade Chronicles 3', year: 2022, kind: 'sequel' },
  ],
  'monster-hunter': [
    { id: 'monster-hunter:fu', name: 'Freedom Unite', year: 2008, kind: 'sequel' },
    { id: 'monster-hunter:world', name: 'Monster Hunter: World', year: 2018, kind: 'sequel' },
    { id: 'monster-hunter:rise', name: 'Monster Hunter Rise', year: 2021, kind: 'sequel' },
    { id: 'monster-hunter:wilds', name: 'Monster Hunter Wilds', year: 2025, kind: 'sequel' },
  ],

  // =========================================================================
  // CAT-04: Ação e Mundo Aberto
  // =========================================================================
  gta: [
    { id: 'gta:gta3', name: 'Grand Theft Auto III', year: 2001, kind: 'sequel' },
    { id: 'gta:vice-city', name: 'GTA: Vice City', year: 2002, kind: 'prequel' },
    { id: 'gta:san-andreas', name: 'GTA: San Andreas', year: 2004, kind: 'prequel' },
    { id: 'gta:gta4', name: 'Grand Theft Auto IV', year: 2008, kind: 'sequel' },
    { id: 'gta:gta5', name: 'Grand Theft Auto V', year: 2013, kind: 'sequel' },
  ],
  'red-dead': [
    { id: 'red-dead:revolver', name: 'Red Dead Revolver', year: 2004, kind: 'original' },
    { id: 'red-dead:rdr1', name: 'Red Dead Redemption', year: 2010, kind: 'sequel' },
    { id: 'red-dead:rdr2', name: 'Red Dead Redemption 2', year: 2018, kind: 'prequel' },
  ],
  'god-of-war': [
    { id: 'god-of-war:gow1', name: 'God of War (2005)', year: 2005, kind: 'original' },
    { id: 'god-of-war:gow2', name: 'God of War II', year: 2007, kind: 'sequel' },
    { id: 'god-of-war:gow3', name: 'God of War III', year: 2010, kind: 'sequel' },
    { id: 'god-of-war:ascension', name: 'Ascension / Chains of Olympus', year: 2008, kind: 'prequel' },
    { id: 'god-of-war:gow2018', name: 'God of War (2018)', year: 2018, kind: 'sequel' },
    { id: 'god-of-war:ragnarok', name: 'God of War Ragnarök', year: 2022, kind: 'sequel' },
  ],
  'assassins-creed': [
    { id: 'assassins-creed:ac1', name: "Assassin's Creed (2007)", year: 2007, kind: 'original' },
    { id: 'assassins-creed:ezio', name: 'Trilogia Ezio (AC II / BH / Rev)', year: 2009, kind: 'sequel' },
    { id: 'assassins-creed:black-flag', name: 'AC IV: Black Flag', year: 2013, kind: 'prequel' },
    { id: 'assassins-creed:origins', name: 'AC Origins', year: 2017, kind: 'prequel' },
    { id: 'assassins-creed:odyssey', name: 'AC Odyssey', year: 2018, kind: 'prequel' },
    { id: 'assassins-creed:valhalla', name: 'AC Valhalla', year: 2020, kind: 'sequel' },
  ],
  'tomb-raider': [
    { id: 'tomb-raider:classic', name: 'Tomb Raider I–III (Clássicos)', year: 1996, kind: 'original' },
    { id: 'tomb-raider:legend', name: 'Trilogia Legend / Underworld', year: 2006, kind: 'sequel' },
    { id: 'tomb-raider:tr2013', name: 'Tomb Raider (2013)', year: 2013, kind: 'prequel' },
    { id: 'tomb-raider:rise', name: 'Rise / Shadow of the Tomb Raider', year: 2015, kind: 'sequel' },
  ],
  uncharted: [
    { id: 'uncharted:u1', name: "Drake's Fortune", year: 2007, kind: 'original' },
    { id: 'uncharted:u2', name: 'Uncharted 2: Among Thieves', year: 2009, kind: 'sequel' },
    { id: 'uncharted:u3', name: "Uncharted 3: Drake's Deception", year: 2011, kind: 'sequel' },
    { id: 'uncharted:u4', name: "Uncharted 4: A Thief's End", year: 2016, kind: 'sequel' },
    { id: 'uncharted:lost-legacy', name: 'The Lost Legacy', year: 2017, kind: 'spinoff' },
  ],
  'metal-gear': [
    { id: 'metal-gear:mgs1', name: 'Metal Gear Solid', year: 1998, kind: 'sequel' },
    { id: 'metal-gear:mgs2', name: 'MGS 2: Sons of Liberty', year: 2001, kind: 'sequel' },
    { id: 'metal-gear:mgs3', name: 'MGS 3: Snake Eater', year: 2004, kind: 'prequel' },
    { id: 'metal-gear:peace-walker', name: 'MGS: Peace Walker', year: 2010, kind: 'prequel' },
    { id: 'metal-gear:mgs4', name: 'MGS 4: Guns of the Patriots', year: 2008, kind: 'sequel' },
    { id: 'metal-gear:mgs5', name: 'MGS V: Ground Zeroes / TPP', year: 2015, kind: 'prequel' },
    { id: 'metal-gear:rising', name: 'Metal Gear Rising: Revengeance', year: 2013, kind: 'spinoff' },
  ],
  'devil-may-cry': [
    { id: 'devil-may-cry:dmc1', name: 'Devil May Cry', year: 2001, kind: 'original' },
    { id: 'devil-may-cry:dmc3', name: "Devil May Cry 3: Dante's Awakening", year: 2005, kind: 'prequel' },
    { id: 'devil-may-cry:dmc4', name: 'Devil May Cry 4', year: 2008, kind: 'sequel' },
    { id: 'devil-may-cry:dmc5', name: 'Devil May Cry 5', year: 2019, kind: 'sequel' },
  ],
  'the-witcher': [
    { id: 'the-witcher:tw1', name: 'The Witcher (2007)', year: 2007, kind: 'original' },
    { id: 'the-witcher:tw2', name: 'The Witcher 2: Assassins of Kings', year: 2011, kind: 'sequel' },
    { id: 'the-witcher:tw3', name: 'The Witcher 3: Wild Hunt', year: 2015, kind: 'sequel' },
  ],
  'batman-arkham': [
    { id: 'batman-arkham:origins', name: 'Batman: Arkham Origins', year: 2013, kind: 'prequel' },
    { id: 'batman-arkham:asylum', name: 'Batman: Arkham Asylum', year: 2009, kind: 'original' },
    { id: 'batman-arkham:city', name: 'Batman: Arkham City', year: 2011, kind: 'sequel' },
    { id: 'batman-arkham:knight', name: 'Batman: Arkham Knight', year: 2015, kind: 'sequel' },
  ],
  'death-stranding': [
    { id: 'death-stranding:ds1', name: 'Death Stranding', year: 2019, kind: 'original' },
    { id: 'death-stranding:ds2', name: 'Death Stranding 2: On the Beach', year: 2025, kind: 'sequel' },
  ],
  yakuza: [
    { id: 'yakuza:yakuza0', name: 'Yakuza 0', year: 2015, kind: 'prequel' },
    { id: 'yakuza:kiwami', name: 'Yakuza Kiwami 1 & 2', year: 2016, kind: 'remake' },
    { id: 'yakuza:lad', name: 'Yakuza: Like a Dragon (7)', year: 2020, kind: 'sequel' },
    { id: 'yakuza:infinite-wealth', name: 'Like a Dragon: Infinite Wealth', year: 2024, kind: 'sequel' },
  ],
  hitman: [
    { id: 'hitman:blood-money', name: 'Hitman: Blood Money', year: 2006, kind: 'sequel' },
    { id: 'hitman:absolution', name: 'Hitman: Absolution', year: 2012, kind: 'sequel' },
    { id: 'hitman:woa', name: 'Trilogia World of Assassination (1–3)', year: 2016, kind: 'sequel' },
  ],
  'spider-man': [
    { id: 'spider-man:sm1', name: "Marvel's Spider-Man", year: 2018, kind: 'original' },
    { id: 'spider-man:miles', name: 'Spider-Man: Miles Morales', year: 2020, kind: 'spinoff' },
    { id: 'spider-man:sm2', name: "Marvel's Spider-Man 2", year: 2023, kind: 'sequel' },
  ],
  horizon: [
    { id: 'horizon:zero-dawn', name: 'Horizon Zero Dawn', year: 2017, kind: 'original' },
    { id: 'horizon:forbidden-west', name: 'Horizon Forbidden West', year: 2022, kind: 'sequel' },
  ],

  // =========================================================================
  // CAT-05: Terror e Sobrevivência
  // =========================================================================
  'resident-evil': [
    { id: 'resident-evil:re0', name: 'Resident Evil 0', year: 2002, kind: 'prequel' },
    { id: 'resident-evil:re1', name: 'Resident Evil 1 / Remake', year: 1996, kind: 'original' },
    { id: 'resident-evil:re2', name: 'Resident Evil 2 / Remake', year: 1998, kind: 'sequel' },
    { id: 'resident-evil:re3', name: 'Resident Evil 3: Nemesis', year: 1999, kind: 'sequel' },
    { id: 'resident-evil:re4', name: 'Resident Evil 4 / Remake', year: 2005, kind: 'sequel' },
    { id: 'resident-evil:re7', name: 'Resident Evil 7: Biohazard', year: 2017, kind: 'sequel' },
    { id: 'resident-evil:village', name: 'Resident Evil Village', year: 2021, kind: 'sequel' },
  ],
  'silent-hill': [
    { id: 'silent-hill:sh1', name: 'Silent Hill', year: 1999, kind: 'original' },
    { id: 'silent-hill:sh2', name: 'Silent Hill 2 / Remake', year: 2001, kind: 'sequel' },
    { id: 'silent-hill:sh3', name: 'Silent Hill 3', year: 2003, kind: 'sequel' },
    { id: 'silent-hill:origins', name: 'Silent Hill: Origins', year: 2007, kind: 'prequel' },
  ],
  'dead-space': [
    { id: 'dead-space:ds1', name: 'Dead Space / Remake', year: 2008, kind: 'original' },
    { id: 'dead-space:ds2', name: 'Dead Space 2', year: 2011, kind: 'sequel' },
    { id: 'dead-space:ds3', name: 'Dead Space 3', year: 2013, kind: 'sequel' },
  ],
  'the-last-of-us': [
    { id: 'the-last-of-us:part1', name: 'The Last of Us Part I', year: 2013, kind: 'original' },
    { id: 'the-last-of-us:left-behind', name: 'Left Behind', year: 2014, kind: 'prequel' },
    { id: 'the-last-of-us:part2', name: 'The Last of Us Part II', year: 2020, kind: 'sequel' },
  ],
  outlast: [
    { id: 'outlast:o1', name: 'Outlast', year: 2013, kind: 'original' },
    { id: 'outlast:whistleblower', name: 'Outlast: Whistleblower', year: 2014, kind: 'prequel' },
    { id: 'outlast:o2', name: 'Outlast 2', year: 2017, kind: 'sequel' },
    { id: 'outlast:trials', name: 'The Outlast Trials', year: 2023, kind: 'prequel' },
  ],
  'alan-wake': [
    { id: 'alan-wake:aw1', name: 'Alan Wake', year: 2010, kind: 'original' },
    { id: 'alan-wake:aw2', name: 'Alan Wake 2', year: 2023, kind: 'sequel' },
  ],
  'dying-light': [
    { id: 'dying-light:dl1', name: 'Dying Light', year: 2015, kind: 'original' },
    { id: 'dying-light:dl2', name: 'Dying Light 2 Stay Human', year: 2022, kind: 'sequel' },
  ],
  'left-4-dead': [
    { id: 'left-4-dead:l4d1', name: 'Left 4 Dead', year: 2008, kind: 'original' },
    { id: 'left-4-dead:l4d2', name: 'Left 4 Dead 2', year: 2009, kind: 'sequel' },
  ],
  subnautica: [
    { id: 'subnautica:s1', name: 'Subnautica', year: 2018, kind: 'original' },
    { id: 'subnautica:below-zero', name: 'Subnautica: Below Zero', year: 2021, kind: 'sequel' },
  ],
  'the-walking-dead': [
    { id: 'the-walking-dead:s1', name: 'TWD: Season One', year: 2012, kind: 'original' },
    { id: 'the-walking-dead:s2', name: 'TWD: Season Two', year: 2013, kind: 'sequel' },
    { id: 'the-walking-dead:final', name: 'The Final Season', year: 2018, kind: 'sequel' },
  ],
  'life-is-strange': [
    { id: 'life-is-strange:lis1', name: 'Life is Strange', year: 2015, kind: 'original' },
    { id: 'life-is-strange:bts', name: 'Before the Storm', year: 2017, kind: 'prequel' },
    { id: 'life-is-strange:lis2', name: 'Life is Strange 2', year: 2018, kind: 'sequel' },
    { id: 'life-is-strange:true-colors', name: 'True Colors', year: 2021, kind: 'sequel' },
  ],

  // =========================================================================
  // CAT-06: FPS e Tiro
  // =========================================================================
  doom: [
    { id: 'doom:classic', name: 'Doom / Doom II (Clássicos)', year: 1993, kind: 'original' },
    { id: 'doom:doom3', name: 'Doom 3', year: 2004, kind: 'remake' },
    { id: 'doom:doom2016', name: 'DOOM (2016)', year: 2016, kind: 'sequel' },
    { id: 'doom:eternal', name: 'DOOM Eternal', year: 2020, kind: 'sequel' },
    { id: 'doom:dark-ages', name: 'DOOM: The Dark Ages', year: 2025, kind: 'prequel' },
  ],
  'half-life': [
    { id: 'half-life:hl1', name: 'Half-Life', year: 1998, kind: 'original' },
    { id: 'half-life:hl2', name: 'Half-Life 2 (+ Episódios)', year: 2004, kind: 'sequel' },
    { id: 'half-life:alyx', name: 'Half-Life: Alyx', year: 2020, kind: 'prequel' },
  ],
  'counter-strike': [
    { id: 'counter-strike:cs16', name: 'CS 1.6 / Condition Zero', year: 2000, kind: 'original' },
    { id: 'counter-strike:source', name: 'Counter-Strike: Source', year: 2004, kind: 'sequel' },
    { id: 'counter-strike:csgo-cs2', name: 'CS:GO / Counter-Strike 2', year: 2012, kind: 'sequel' },
  ],
  'call-of-duty': [
    { id: 'call-of-duty:mw-og', name: 'Modern Warfare (2007–2011)', year: 2007, kind: 'sequel' },
    { id: 'call-of-duty:waw', name: 'World at War', year: 2008, kind: 'prequel' },
    { id: 'call-of-duty:black-ops', name: 'Black Ops I & II', year: 2010, kind: 'sequel' },
    { id: 'call-of-duty:warzone', name: 'MW Reboot / Warzone', year: 2019, kind: 'remake' },
  ],
  battlefield: [
    { id: 'battlefield:bf1942', name: 'BF 1942 / Vietnam', year: 2002, kind: 'original' },
    { id: 'battlefield:bad-company-2', name: 'Bad Company 2', year: 2010, kind: 'sequel' },
    { id: 'battlefield:bf3-4', name: 'Battlefield 3 & 4', year: 2011, kind: 'sequel' },
    { id: 'battlefield:bf1', name: 'Battlefield 1', year: 2016, kind: 'prequel' },
  ],
  halo: [
    { id: 'halo:reach', name: 'Halo: Reach', year: 2010, kind: 'prequel' },
    { id: 'halo:ce', name: 'Halo: Combat Evolved', year: 2001, kind: 'original' },
    { id: 'halo:halo2', name: 'Halo 2', year: 2004, kind: 'sequel' },
    { id: 'halo:halo3', name: 'Halo 3 / ODST', year: 2007, kind: 'sequel' },
    { id: 'halo:infinite', name: 'Halo Infinite', year: 2021, kind: 'sequel' },
  ],
  bioshock: [
    { id: 'bioshock:b1', name: 'BioShock', year: 2007, kind: 'original' },
    { id: 'bioshock:b2', name: 'BioShock 2', year: 2010, kind: 'sequel' },
    { id: 'bioshock:infinite', name: 'BioShock Infinite', year: 2013, kind: 'prequel' },
  ],
  'far-cry': [
    { id: 'far-cry:fc3', name: 'Far Cry 3', year: 2012, kind: 'sequel' },
    { id: 'far-cry:fc4', name: 'Far Cry 4', year: 2014, kind: 'sequel' },
    { id: 'far-cry:primal', name: 'Far Cry Primal', year: 2016, kind: 'prequel' },
    { id: 'far-cry:fc5', name: 'Far Cry 5', year: 2018, kind: 'sequel' },
  ],
  'max-payne': [
    { id: 'max-payne:mp1', name: 'Max Payne', year: 2001, kind: 'original' },
    { id: 'max-payne:mp2', name: 'Max Payne 2: The Fall', year: 2003, kind: 'sequel' },
    { id: 'max-payne:mp3', name: 'Max Payne 3', year: 2012, kind: 'sequel' },
  ],
  borderlands: [
    { id: 'borderlands:bl1', name: 'Borderlands', year: 2009, kind: 'original' },
    { id: 'borderlands:bl2', name: 'Borderlands 2', year: 2012, kind: 'sequel' },
    { id: 'borderlands:pre-sequel', name: 'Borderlands: The Pre-Sequel', year: 2014, kind: 'prequel' },
    { id: 'borderlands:bl3', name: 'Borderlands 3', year: 2019, kind: 'sequel' },
  ],
  'gears-of-war': [
    { id: 'gears-of-war:gow1-3', name: 'Gears of War 1–3', year: 2006, kind: 'original' },
    { id: 'gears-of-war:judgment', name: 'Gears of War: Judgment', year: 2013, kind: 'prequel' },
    { id: 'gears-of-war:gears4-5', name: 'Gears 4 & Gears 5', year: 2016, kind: 'sequel' },
  ],
  titanfall: [
    { id: 'titanfall:tf1', name: 'Titanfall', year: 2014, kind: 'original' },
    { id: 'titanfall:tf2', name: 'Titanfall 2', year: 2016, kind: 'sequel' },
  ],

  // =========================================================================
  // CAT-07: Luta, Combate e Soulslike
  // =========================================================================
  'street-fighter': [
    { id: 'street-fighter:sf2', name: 'Street Fighter II', year: 1991, kind: 'sequel' },
    { id: 'street-fighter:alpha', name: 'Street Fighter Alpha 1–3', year: 1995, kind: 'prequel' },
    { id: 'street-fighter:sf3', name: 'Street Fighter III: 3rd Strike', year: 1999, kind: 'sequel' },
    { id: 'street-fighter:sf4', name: 'Street Fighter IV', year: 2008, kind: 'sequel' },
    { id: 'street-fighter:sf6', name: 'Street Fighter 6', year: 2023, kind: 'sequel' },
  ],
  'mortal-kombat': [
    { id: 'mortal-kombat:mk1-3', name: 'MK 1, 2 & Ultimate MK3', year: 1992, kind: 'original' },
    { id: 'mortal-kombat:mk9', name: 'Mortal Kombat (2011 / MK9)', year: 2011, kind: 'remake' },
    { id: 'mortal-kombat:mkx-11', name: 'MK X & MK 11', year: 2015, kind: 'sequel' },
    { id: 'mortal-kombat:mk1-2023', name: 'Mortal Kombat 1 (2023)', year: 2023, kind: 'remake' },
  ],
  tekken: [
    { id: 'tekken:t3', name: 'Tekken 3', year: 1997, kind: 'sequel' },
    { id: 'tekken:t5', name: 'Tekken 5', year: 2004, kind: 'sequel' },
    { id: 'tekken:t7', name: 'Tekken 7', year: 2015, kind: 'sequel' },
    { id: 'tekken:t8', name: 'Tekken 8', year: 2024, kind: 'sequel' },
  ],
  'king-of-fighters': [
    { id: 'king-of-fighters:kof97-98', name: "KOF '97 / '98", year: 1997, kind: 'sequel' },
    { id: 'king-of-fighters:kof2002', name: 'KOF 2002 / UM', year: 2002, kind: 'sequel' },
    { id: 'king-of-fighters:kof15', name: 'KOF XV', year: 2022, kind: 'sequel' },
  ],
  'smash-bros': [
    { id: 'smash-bros:melee', name: 'Super Smash Bros. Melee', year: 2001, kind: 'sequel' },
    { id: 'smash-bros:brawl', name: 'Super Smash Bros. Brawl', year: 2008, kind: 'sequel' },
    { id: 'smash-bros:ultimate', name: 'Super Smash Bros. Ultimate', year: 2018, kind: 'sequel' },
  ],
  'dark-souls': [
    { id: 'dark-souls:ds1', name: 'Dark Souls I (Remastered)', year: 2011, kind: 'original' },
    { id: 'dark-souls:ds2', name: 'Dark Souls II (Scholar)', year: 2014, kind: 'sequel' },
    { id: 'dark-souls:ds3', name: 'Dark Souls III', year: 2016, kind: 'sequel' },
  ],
  'elden-ring': [
    { id: 'elden-ring:base', name: 'Elden Ring', year: 2022, kind: 'original' },
    { id: 'elden-ring:sote', name: 'Shadow of the Erdtree', year: 2024, kind: 'sequel' },
    { id: 'elden-ring:nightreign', name: 'Elden Ring Nightreign', year: 2025, kind: 'spinoff' },
  ],
  nioh: [
    { id: 'nioh:n1', name: 'Nioh', year: 2017, kind: 'original' },
    { id: 'nioh:n2', name: 'Nioh 2', year: 2020, kind: 'prequel' },
  ],
  bayonetta: [
    { id: 'bayonetta:b1', name: 'Bayonetta', year: 2009, kind: 'original' },
    { id: 'bayonetta:b2', name: 'Bayonetta 2', year: 2014, kind: 'sequel' },
    { id: 'bayonetta:b3', name: 'Bayonetta 3', year: 2022, kind: 'sequel' },
    { id: 'bayonetta:origins', name: 'Cereza and the Lost Demon', year: 2023, kind: 'prequel' },
  ],

  // =========================================================================
  // CAT-08: Estratégia e Simulação
  // =========================================================================
  'age-of-empires': [
    { id: 'age-of-empires:aoe1', name: 'Age of Empires I', year: 1997, kind: 'original' },
    { id: 'age-of-empires:aoe2', name: 'Age of Empires II (DE)', year: 1999, kind: 'sequel' },
    { id: 'age-of-empires:aoe3', name: 'Age of Empires III', year: 2005, kind: 'sequel' },
    { id: 'age-of-empires:aoe4', name: 'Age of Empires IV', year: 2021, kind: 'sequel' },
  ],
  civilization: [
    { id: 'civilization:civ4', name: 'Civilization IV', year: 2005, kind: 'sequel' },
    { id: 'civilization:civ5', name: 'Civilization V', year: 2010, kind: 'sequel' },
    { id: 'civilization:civ6', name: 'Civilization VI', year: 2016, kind: 'sequel' },
    { id: 'civilization:civ7', name: 'Civilization VII', year: 2025, kind: 'sequel' },
  ],
  starcraft: [
    { id: 'starcraft:sc1', name: 'StarCraft + Brood War', year: 1998, kind: 'original' },
    { id: 'starcraft:sc2', name: 'StarCraft II (Trilogia)', year: 2010, kind: 'sequel' },
  ],
  warcraft: [
    { id: 'warcraft:wc3', name: 'Warcraft III: Reign of Chaos / TFT', year: 2002, kind: 'sequel' },
    { id: 'warcraft:wow', name: 'World of Warcraft', year: 2004, kind: 'sequel' },
  ],
  'the-sims': [
    { id: 'the-sims:sims1', name: 'The Sims', year: 2000, kind: 'original' },
    { id: 'the-sims:sims2', name: 'The Sims 2', year: 2004, kind: 'sequel' },
    { id: 'the-sims:sims3', name: 'The Sims 3', year: 2009, kind: 'prequel' },
    { id: 'the-sims:sims4', name: 'The Sims 4', year: 2014, kind: 'sequel' },
  ],
  xcom: [
    { id: 'xcom:ufo', name: 'UFO: Enemy Unknown (1994)', year: 1994, kind: 'original' },
    { id: 'xcom:eu', name: 'XCOM: Enemy Unknown (2012)', year: 2012, kind: 'remake' },
    { id: 'xcom:xcom2', name: 'XCOM 2: War of the Chosen', year: 2016, kind: 'sequel' },
  ],
  'crusader-kings': [
    { id: 'crusader-kings:ck2', name: 'Crusader Kings II', year: 2012, kind: 'sequel' },
    { id: 'crusader-kings:ck3', name: 'Crusader Kings III', year: 2020, kind: 'sequel' },
  ],

  // =========================================================================
  // CAT-09: Corrida, Esportes e Ritmo
  // =========================================================================
  'need-for-speed': [
    { id: 'need-for-speed:underground', name: 'NFS Underground 1 & 2', year: 2003, kind: 'sequel' },
    { id: 'need-for-speed:most-wanted', name: 'NFS: Most Wanted (2005)', year: 2005, kind: 'sequel' },
    { id: 'need-for-speed:carbon', name: 'NFS: Carbon', year: 2006, kind: 'sequel' },
    { id: 'need-for-speed:heat', name: 'NFS Heat / Unbound', year: 2019, kind: 'sequel' },
  ],
  'gran-turismo': [
    { id: 'gran-turismo:gt2', name: 'Gran Turismo 2', year: 1999, kind: 'sequel' },
    { id: 'gran-turismo:gt4', name: 'Gran Turismo 4', year: 2004, kind: 'sequel' },
    { id: 'gran-turismo:gt7', name: 'Gran Turismo 7', year: 2022, kind: 'sequel' },
  ],
  forza: [
    { id: 'forza:motorsport', name: 'Forza Motorsport (Série)', year: 2005, kind: 'original' },
    { id: 'forza:horizon4', name: 'Forza Horizon 4', year: 2018, kind: 'spinoff' },
    { id: 'forza:horizon5', name: 'Forza Horizon 5', year: 2021, kind: 'spinoff' },
  ],
  'mario-kart': [
    { id: 'mario-kart:mk64', name: 'Mario Kart 64', year: 1996, kind: 'sequel' },
    { id: 'mario-kart:double-dash', name: 'Mario Kart: Double Dash!!', year: 2003, kind: 'sequel' },
    { id: 'mario-kart:mk8', name: 'Mario Kart 8 / Deluxe', year: 2014, kind: 'sequel' },
  ],
  burnout: [
    { id: 'burnout:b3', name: 'Burnout 3: Takedown', year: 2004, kind: 'sequel' },
    { id: 'burnout:paradise', name: 'Burnout Paradise', year: 2008, kind: 'sequel' },
  ],
  'tony-hawk': [
    { id: 'tony-hawk:thps2', name: 'THPS 1+2', year: 2000, kind: 'sequel' },
    { id: 'tony-hawk:thps3', name: 'THPS 3 & 4', year: 2001, kind: 'sequel' },
    { id: 'tony-hawk:thug', name: "Tony Hawk's Underground", year: 2003, kind: 'spinoff' },
  ],

  // =========================================================================
  // CAT-10: Fenômenos Modernos, Gacha e Indies
  // =========================================================================
  portal: [
    { id: 'portal:p1', name: 'Portal', year: 2007, kind: 'original' },
    { id: 'portal:p2', name: 'Portal 2', year: 2011, kind: 'sequel' },
  ],
  'hollow-knight': [
    { id: 'hollow-knight:hk1', name: 'Hollow Knight', year: 2017, kind: 'original' },
    { id: 'hollow-knight:silksong', name: 'Hollow Knight: Silksong', year: 2025, kind: 'sequel' },
  ],
  undertale: [
    { id: 'undertale:ut', name: 'Undertale', year: 2015, kind: 'original' },
    { id: 'undertale:deltarune', name: 'Deltarune', year: 2018, kind: 'spinoff' },
  ],
  hades: [
    { id: 'hades:hades1', name: 'Hades', year: 2020, kind: 'original' },
    { id: 'hades:hades2', name: 'Hades II', year: 2024, kind: 'sequel' },
  ],
};

export const ALL_SUB_ENTRIES: Array<{ gameId: string; entry: SubEntry }> = [];
export const SUB_ENTRY_MAP = new Map<string, { gameId: string; entry: SubEntry }>();

for (const [gameId, entries] of Object.entries(SUB_ENTRIES_BY_GAME)) {
  if (!entries) continue;
  for (const entry of entries) {
    ALL_SUB_ENTRIES.push({ gameId, entry });
    SUB_ENTRY_MAP.set(entry.id, { gameId, entry });
  }
}
