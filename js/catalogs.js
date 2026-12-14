export const RARITY_TIERS = {
  Common: {
    weight: 35,
    bonusWeight: 18,
    emoji: '🏷️',
    badgeClass: 'bg-[#efe6d5] text-[#5c371c] border-[#b08968]',
    cardClass: 'border-[#8c5a32] bg-[#fff5e0] shadow-[0_3px_0_#c7a477]'
  },
  Uncommon: {
    weight: 25,
    bonusWeight: 22,
    emoji: '🌿',
    badgeClass: 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]',
    cardClass: 'border-[#588157] bg-[#eef9e8] shadow-[0_3px_0_#6a994e]'
  },
  Rare: {
    weight: 20,
    bonusWeight: 25,
    emoji: '💠',
    badgeClass: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]',
    cardClass: 'border-[#3a86b8] bg-[#ebf7ff] shadow-[0_3px_0_#4ea8de]'
  },
  Epic: {
    weight: 13,
    bonusWeight: 22,
    emoji: '🔮',
    badgeClass: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]',
    cardClass: 'border-[#7b2cbf] bg-[#f7ecff] shadow-[0_3px_0_#9d4edd]'
  },
  Legendary: {
    weight: 7,
    bonusWeight: 13,
    emoji: '✨',
    badgeClass: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]',
    cardClass: 'border-[#c87d12] bg-[#fff4cc] shadow-[0_3px_0_#e09f3e]'
  }
};

const ORIGINAL_TEN_STICKERS = [
  // Level 1 (5 stickers)
  { id: 'star', emoji: '🌟', name: 'Sparkle Star', rarity: 'Common', unlockLevel: 1 },
  { id: 'sprout', emoji: '🌱', name: 'Tidy Sprout', rarity: 'Uncommon', unlockLevel: 1 },
  { id: 'bolt', emoji: '⚡', name: 'Turbo Broom', rarity: 'Rare', unlockLevel: 1 },
  { id: 'dragon', emoji: '🐉', name: 'Clean Dragon', rarity: 'Epic', unlockLevel: 1 },
  { id: 'crown', emoji: '👑', name: 'Golden Crown', rarity: 'Legendary', unlockLevel: 1 },
  // Level 2 (5 stickers)
  { id: 'berry', emoji: '🍓', name: 'Berry Tart', rarity: 'Common', unlockLevel: 2 },
  { id: 'mushroom', emoji: '🍄', name: 'Forest Shroom', rarity: 'Uncommon', unlockLevel: 2 },
  { id: 'bee', emoji: '🐝', name: 'Busy Bee', rarity: 'Rare', unlockLevel: 2 },
  { id: 'fox', emoji: '🦊', name: 'Cozy Fox', rarity: 'Epic', unlockLevel: 2 },
  { id: 'rainbow', emoji: '🌈', name: 'Prism Feather', rarity: 'Legendary', unlockLevel: 2 }
].map(st => ({
  ...st,
  ...RARITY_TIERS[st.rarity],
  emoji: st.emoji
}));

// Levels 3 through 20: 5 placeholder stickers per level (90 more = 100 total)
const LEVEL_PLACEHOLDER_STICKERS = [];
const LEVEL_RARITY_ORDER = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
for (let lvl = 3; lvl <= 20; lvl++) {
  LEVEL_RARITY_ORDER.forEach(rarity => {
    const tier = RARITY_TIERS[rarity];
    LEVEL_PLACEHOLDER_STICKERS.push({
      id: `lvl${lvl}_${rarity.toLowerCase()}`,
      emoji: tier.emoji,
      name: `Level ${lvl} ${rarity}`,
      rarity,
      unlockLevel: lvl,
      weight: tier.weight,
      bonusWeight: tier.bonusWeight,
      badgeClass: tier.badgeClass,
      cardClass: tier.cardClass
    });
  });
}

export const RANDOM_STICKERS = [...ORIGINAL_TEN_STICKERS, ...LEVEL_PLACEHOLDER_STICKERS];

// 15 Streak Milestone Stickers
const STREAK_MILESTONES = [
  { days: 2, emoji: '✨', name: '2-Day Spark', badgeClass: 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]', cardClass: 'border-[#588157] bg-[#eef9e8] shadow-[0_3px_0_#6a994e]' },
  { days: 3, emoji: '🔥', name: '3-Day Ember', badgeClass: 'bg-[#ffe3d3] text-[#9c4221] border-[#e76f51]', cardClass: 'border-[#d65a3c] bg-[#fff0e8] shadow-[0_3px_0_#e76f51]' },
  { days: 7, emoji: '🌻', name: '7-Day Sunbeam', badgeClass: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]', cardClass: 'border-[#c87d12] bg-[#fff5d1] shadow-[0_3px_0_#e09f3e]' },
  { days: 14, emoji: '🦋', name: '14-Day Monarch', badgeClass: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]', cardClass: 'border-[#3a86b8] bg-[#ebf7ff] shadow-[0_3px_0_#4ea8de]' },
  { days: 21, emoji: '💎', name: '21-Day Dewdrop', badgeClass: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]', cardClass: 'border-[#7b2cbf] bg-[#f7ecff] shadow-[0_3px_0_#9d4edd]' },
  { days: 30, emoji: '🏆', name: '30-Day Trophy', badgeClass: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]', cardClass: 'border-[#b56b08] bg-[#fff1b8] shadow-[0_3px_0_#d98a1c]' },
  { days: 60, emoji: '🌙', name: '60-Day Crescent', badgeClass: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]', cardClass: 'border-[#3a86b8] bg-[#ebf7ff] shadow-[0_3px_0_#4ea8de]' },
  { days: 90, emoji: '🍂', name: '90-Day Harvest', badgeClass: 'bg-[#ffe3d3] text-[#9c4221] border-[#e76f51]', cardClass: 'border-[#d65a3c] bg-[#fff0e8] shadow-[0_3px_0_#e76f51]' },
  { days: 180, emoji: '⭐', name: '180-Day Solstice', badgeClass: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]', cardClass: 'border-[#c87d12] bg-[#fff5d1] shadow-[0_3px_0_#e09f3e]' },
  { days: 210, emoji: '🔮', name: '210-Day Mystic', badgeClass: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]', cardClass: 'border-[#7b2cbf] bg-[#f7ecff] shadow-[0_3px_0_#9d4edd]' },
  { days: 240, emoji: '🦚', name: '240-Day Peacock', badgeClass: 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]', cardClass: 'border-[#588157] bg-[#eef9e8] shadow-[0_3px_0_#6a994e]' },
  { days: 270, emoji: '🪄', name: '270-Day Wand', badgeClass: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]', cardClass: 'border-[#7b2cbf] bg-[#f7ecff] shadow-[0_3px_0_#9d4edd]' },
  { days: 300, emoji: '🏛️', name: '300-Day Pillar', badgeClass: 'bg-[#efe6d5] text-[#5c371c] border-[#b08968]', cardClass: 'border-[#8c5a32] bg-[#fff5e0] shadow-[0_3px_0_#c7a477]' },
  { days: 330, emoji: '☄️', name: '330-Day Comet', badgeClass: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]', cardClass: 'border-[#3a86b8] bg-[#ebf7ff] shadow-[0_3px_0_#4ea8de]' },
  { days: 365, emoji: '🏅', name: '365-Day Legend', badgeClass: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]', cardClass: 'border-[#b56b08] bg-[#fff1b8] shadow-[0_3px_0_#d98a1c]' }
];

export const STREAK_STICKERS = STREAK_MILESTONES.map(m => ({
  id: `streak${m.days}`,
  emoji: m.emoji,
  name: m.name,
  rarity: `${m.days}-Day Streak`,
  streakGoal: m.days,
  badgeClass: m.badgeClass,
  cardClass: m.cardClass
}));

// 9 Achievement Stickers (3 Turbo + 6 Habit/Collection)
export const ACHIEVEMENT_STICKERS = [
  {
    id: 'turbo_fast50',
    emoji: '⚡',
    name: 'Swift Sweeper',
    rarity: 'Turbo <50%',
    badgeClass: 'bg-[#ffe3d3] text-[#9c4221] border-[#e76f51]',
    cardClass: 'border-[#d65a3c] bg-[#fff0e8] shadow-[0_3px_0_#e76f51]'
  },
  {
    id: 'turbo_fast25',
    emoji: '🚀',
    name: 'Sonic Duster',
    rarity: 'Turbo <25%',
    badgeClass: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]',
    cardClass: 'border-[#7b2cbf] bg-[#f7ecff] shadow-[0_3px_0_#9d4edd]'
  },
  {
    id: 'turbo_5x',
    emoji: '⏱️',
    name: 'Turbo Veteran',
    rarity: '5 Turbos',
    badgeClass: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]',
    cardClass: 'border-[#3a86b8] bg-[#ebf7ff] shadow-[0_3px_0_#4ea8de]'
  },
  {
    id: 'wd_3streak',
    emoji: '🕯️',
    name: 'Cozy Ritual',
    rarity: '3d Wind Down',
    badgeClass: 'bg-[#efe6d5] text-[#5c371c] border-[#b08968]',
    cardClass: 'border-[#8c5a32] bg-[#fff5e0] shadow-[0_3px_0_#c7a477]'
  },
  {
    id: 'wd_7week',
    emoji: '🛌',
    name: 'Full Week Rest',
    rarity: '7/7 Wind Down',
    badgeClass: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]',
    cardClass: 'border-[#7b2cbf] bg-[#f7ecff] shadow-[0_3px_0_#9d4edd]'
  },
  {
    id: 'dc_7week',
    emoji: '📋',
    name: 'Weekly Champ',
    rarity: '7/7 Daily',
    badgeClass: 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]',
    cardClass: 'border-[#588157] bg-[#eef9e8] shadow-[0_3px_0_#6a994e]'
  },
  {
    id: 'early_bird',
    emoji: '🌅',
    name: 'Early Bird',
    rarity: 'Before 12 PM',
    badgeClass: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]',
    cardClass: 'border-[#c87d12] bg-[#fff5d1] shadow-[0_3px_0_#e09f3e]'
  },
  {
    id: 'night_owl',
    emoji: '🦉',
    name: 'Night Owl',
    rarity: 'After 6 PM',
    badgeClass: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]',
    cardClass: 'border-[#3a86b8] bg-[#ebf7ff] shadow-[0_3px_0_#4ea8de]'
  },
  {
    id: 'collector_10',
    emoji: '🎒',
    name: 'Sticker Hoarder',
    rarity: '10 Stickers',
    badgeClass: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]',
    cardClass: 'border-[#b56b08] bg-[#fff1b8] shadow-[0_3px_0_#d98a1c]'
  }
];

export const BOSS_UNLOCK_LEVEL = 5;
export const BOSS_TILE_XP = 25;

export const BOSS_STICKERS = [
  {
    id: 'boss_grease',
    emoji: '🍳',
    name: 'Grease Buster',
    rarity: 'Boss Victory',
    badgeClass: 'bg-[#ffe3d3] text-[#9c4221] border-[#e76f51]',
    cardClass: 'border-[#d65a3c] bg-[#fff0e8] shadow-[0_3px_0_#e76f51]'
  },
  {
    id: 'boss_clutter',
    emoji: '🧺',
    name: 'Closet Tamer',
    rarity: 'Boss Victory',
    badgeClass: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]',
    cardClass: 'border-[#7b2cbf] bg-[#f7ecff] shadow-[0_3px_0_#9d4edd]'
  },
  {
    id: 'boss_soap',
    emoji: '🫧',
    name: 'Gleam Guardian',
    rarity: 'Boss Victory',
    badgeClass: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]',
    cardClass: 'border-[#3a86b8] bg-[#ebf7ff] shadow-[0_3px_0_#4ea8de]'
  },
  {
    id: 'boss_dust',
    emoji: '🌪️',
    name: 'Dust Vanquisher',
    rarity: 'Boss Victory',
    badgeClass: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]',
    cardClass: 'border-[#c87d12] bg-[#fff5d1] shadow-[0_3px_0_#e09f3e]'
  }
];

export const BOSS_CATALOG = [
  {
    id: 'grease_gremlin',
    name: 'The Grease Gremlin',
    area: 'Kitchen',
    areaEmoji: '🍳',
    avatar: '👹',
    tagline: 'Lurks behind the stove & fridge, feeding on crumbs and splatters.',
    stickerId: 'boss_grease',
    relic: {
      id: 'relic_spatula',
      name: 'Golden Spatula',
      emoji: '🥄',
      perkText: '+2 Bonus XP on Daily Challenges',
      bonusType: 'dailyChallenge',
      bonusXp: 2
    },
    chores: [
      { id: 'gg_stove', title: 'Scrub stovetop, grates & range hood', icon: '🔥' },
      { id: 'gg_fridge', title: 'Purge old leftovers & wipe fridge shelves', icon: '🧊' },
      { id: 'gg_sink', title: 'Deep-clean sink, faucet & drain', icon: '🚰' },
      { id: 'gg_micro', title: 'Wipe inside microwave & small appliances', icon: '♨️' },
      { id: 'gg_cabinets', title: 'Wipe cabinet fronts, handles & backsplash', icon: '🧽' },
      { id: 'gg_floor', title: 'Sweep & mop kitchen floor', icon: '🧹' }
    ]
  },
  {
    id: 'clutter_colossus',
    name: 'The Clutter Colossus',
    area: 'Bedroom & Closet',
    areaEmoji: '🛏️',
    avatar: '🗿',
    tagline: 'Builds towering piles of unfolded clothes and forgotten clutter.',
    stickerId: 'boss_clutter',
    relic: {
      id: 'relic_hanger',
      name: 'Velvet Hanger',
      emoji: '🧥',
      perkText: '+5 Bonus XP on All-Chores Bonus',
      bonusType: 'allChoresBonus',
      bonusXp: 5
    },
    chores: [
      { id: 'cc_closet', title: 'Sort closet & pull items to donate', icon: '👕' },
      { id: 'cc_surfaces', title: 'Clear & wipe dresser and nightstands', icon: '🪞' },
      { id: 'cc_underbed', title: 'Clear & sweep/vacuum under the bed', icon: '🧹' },
      { id: 'cc_bedding', title: 'Strip, wash & refresh sheets and pillows', icon: '🛏️' },
      { id: 'cc_laundry', title: 'Finish & put away laundry backlog', icon: '🧺' },
      { id: 'cc_dust', title: 'Dust baseboards, blinds & mirrors', icon: '✨' }
    ]
  },
  {
    id: 'soap_leviathan',
    name: 'The Soap-Scum Leviathan',
    area: 'Bathroom',
    areaEmoji: '🛁',
    avatar: '🐙',
    tagline: 'Clings to grout lines and mirrors until a deep scrub drives it out.',
    stickerId: 'boss_soap',
    relic: {
      id: 'relic_sponge',
      name: 'Crystal Sponge',
      emoji: '🧽',
      perkText: '+3 Bonus XP on Wind Down Bonus',
      bonusType: 'windDownBonus',
      bonusXp: 3
    },
    chores: [
      { id: 'sl_shower', title: 'Scrub shower/tub walls, glass & drain', icon: '🚿' },
      { id: 'sl_toilet', title: 'Sanitize toilet bowl, tank & base', icon: '🚽' },
      { id: 'sl_vanity', title: 'Clean vanity, sink, faucet & mirror', icon: '🪞' },
      { id: 'sl_grout', title: 'Spot-scrub tile & grout lines', icon: '🪥' },
      { id: 'sl_towels', title: 'Wash towels, bathmat & restock supplies', icon: '🧻' },
      { id: 'sl_floor', title: 'Sweep & mop bathroom floor & baseboards', icon: '🧽' }
    ]
  },
  {
    id: 'dust_baron',
    name: 'The Dust-Bunny Baron',
    area: 'Living Room & Entry',
    areaEmoji: '🛋️',
    avatar: '🌪️',
    tagline: 'Commands armies of fluff under the sofa and along the entryway.',
    stickerId: 'boss_dust',
    relic: {
      id: 'relic_duster',
      name: 'Silver Feather Duster',
      emoji: '🪶',
      perkText: '+3 Bonus XP on Turbo Challenges',
      bonusType: 'turboChallenge',
      bonusXp: 3
    },
    chores: [
      { id: 'db_couch', title: 'Vacuum sofa, cushions & under cushions', icon: '🛋️' },
      { id: 'db_shelves', title: 'Dust shelves, TV stand & electronics', icon: '📺' },
      { id: 'db_entry', title: 'Reset entryway, shoes & coat rack', icon: '👟' },
      { id: 'db_windows', title: 'Wipe windowsills, glass & blinds', icon: '🪟' },
      { id: 'db_rug', title: 'Deep-vacuum rugs & corners', icon: '🧹' },
      { id: 'db_reset', title: 'Clear catch-all baskets & coffee table', icon: '📦' }
    ]
  }
];

export function getBossById(id) {
  return BOSS_CATALOG.find(b => b.id === id) || null;
}

export function getRelicById(id) {
  for (const b of BOSS_CATALOG) {
    if (b.relic && b.relic.id === id) return b.relic;
  }
  return null;
}

export const STICKERS = [...RANDOM_STICKERS, ...STREAK_STICKERS, ...ACHIEVEMENT_STICKERS, ...BOSS_STICKERS];

export const DAILY_CHALLENGES = [
  'Kitchen Shine: Wipe down the kitchen counter and sink',
  'Declutter: Put away 5 stray items in your room',
  'Fresh Air: Open a window and air out a room',
  'Laundry Hero: Fold and put away one pile of clothes',
  'Floor Sweep: Sweep or vacuum one high-traffic spot',
  'Drawer Rescue: Organize one messy drawer or shelf',
  'Screen Wipe: Gently clean your phone, tablet, or monitor',
  'Mirror Sparkle: Wipe down a bathroom or hallway mirror',
  'Fridge Check: Toss 2 expired items from the fridge',
  'Entryway Tidy: Straighten coats, bags, or keys by the door',
  'Desk Reset: Clear stray mugs and papers off your desk',
  'Cushion Fluff: Fluff couch cushions and fold a throw blanket',
  'Handle Wipe: Quick-wipe 5 high-touch doorknobs or switches',
  'Mail Sort: Recycle junk mail and stack important papers'
];

export function getTurboSecondsForChore(chore) {
  const eff = chore && chore.effort ? chore.effort : 1;
  if (eff >= 3) return 240; // 4:00
  if (eff === 2) return 150; // 2:30
  return 90; // 1:30
}

export const THEMES = [
  {
    id: 'standard',
    emoji: '🌾',
    name: 'Standard',
    unlockLevel: 1,
    desc: 'Warm Stardew wood & parchment scrapbook',
    swatches: ['#cf9d6c', '#fff9ec', '#6a994e', '#f4a261']
  },
  {
    id: 'metal',
    emoji: '⚙️',
    name: 'Metal',
    unlockLevel: 5,
    desc: 'Cool brushed greys & low-saturation blues',
    swatches: ['#4b5663', '#edf2f7', '#4a6fa5', '#94a3b8']
  },
  {
    id: 'verdant',
    emoji: '🌿',
    name: 'Verdant',
    unlockLevel: 7,
    desc: 'Lush layered forest & meadow greens',
    swatches: ['#1d3321', '#2d6a4f', '#a3c9a8', '#ebf5eb']
  },
  {
    id: 'halloween',
    emoji: '🎃',
    name: 'Halloween',
    unlockLevel: 11,
    desc: 'Spooky black, dark brown & pumpkin orange',
    swatches: ['#1a110d', '#3b2316', '#e85d04', '#f6e3cc']
  },
  {
    id: 'fuji',
    emoji: '🗻',
    name: 'Fuji',
    unlockLevel: 15,
    desc: 'Crisp white, silver, gold & royal purple',
    swatches: ['#ffffff', '#e2e4ea', '#f59e0b', '#7b2cbf']
  },
  {
    id: 'bruce',
    emoji: '🦇',
    name: 'Bruce',
    unlockLevel: 20,
    desc: 'Sleek black, grey, dark blue & yellow',
    swatches: ['#111317', '#1e293b', '#94a3b8', '#eab308']
  }
];

// Swap `image: null` for any image path or data URI to use your own artwork on Pages 2–6
export const PAGES_CONFIG = [
  { id: 'blank', name: 'Blank Page', unlockLevel: 1, image: null, placeholderBg: null },
  { id: 'meadow', name: 'Meadow Picnic', unlockLevel: 5, image: null, placeholderBg: 'linear-gradient(180deg, #b8e1ff 0%, #d8f3dc 55%, #95d5b2 100%)', sceneEmoji: '🌻' },
  { id: 'cabin', name: 'Cozy Cabin', unlockLevel: 8, image: null, placeholderBg: 'linear-gradient(180deg, #ffd6a5 0%, #e6ccb2 60%, #b08968 100%)', sceneEmoji: '🏡' },
  { id: 'orchard', name: 'Autumn Orchard', unlockLevel: 12, image: null, placeholderBg: 'linear-gradient(180deg, #ffcdb2 0%, #ffb4a2 55%, #e5989b 100%)', sceneEmoji: '🍂' },
  { id: 'campfire', name: 'Starry Campfire', unlockLevel: 14, image: null, placeholderBg: 'linear-gradient(180deg, #1d2d44 0%, #3e5c76 60%, #748cab 100%)', sceneEmoji: '⛺' },
  { id: 'valley', name: 'Enchanted Valley', unlockLevel: 18, image: null, placeholderBg: 'linear-gradient(180deg, #cdb4db 0%, #bde0fe 55%, #a2d2ff 100%)', sceneEmoji: '✨' }
];

export const XP_REWARDS = {
  chore: 15,
  allChoresBonus: 10,
  dailyChallenge: 15,
  turboChallenge: 20,
  windDownBonus: 10,
  vacationDailyChallenge: 10,
  vacationMeditation: 15
};

export const STREAK_SAVER_LEVELS = [3, 7, 9, 13, 15, 17, 19];
export const EPIC_PULL_LEVELS = { 4: 1, 6: 1, 9: 1, 11: 3, 13: 1, 14: 1, 16: 1, 18: 1, 20: 1 };

export const LEVEL_TITLES = [
  { minLevel: 20, title: 'Valley Legend' },
  { minLevel: 15, title: 'Harvest Guardian' },
  { minLevel: 10, title: 'Valley Steward' },
  { minLevel: 8, title: 'Homestead Hero' },
  { minLevel: 6, title: 'Barn Organizer' },
  { minLevel: 5, title: 'Cottage Keeper' },
  { minLevel: 4, title: 'Garden Helper' },
  { minLevel: 3, title: 'Porch Keeper' },
  { minLevel: 2, title: 'Cabin Sweeper' },
  { minLevel: 1, title: 'Tidy Sprout' }
];
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const CALENDAR_MIN_DATE = '2026-01-01';
export const CALENDAR_MAX_DATE = '2029-12-31';
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getStickerById(id) {
  return STICKERS.find(s => s.id === id) || null;
}

export function getXpForNextLevel(level) {
  return 100 + (level - 1) * 45;
}

export function getCumulativeXpForLevel(level) {
  let total = 0;
  for (let l = 1; l < level; l++) {
    total += getXpForNextLevel(l);
  }
  return total;
}

export function getTitleForLevel(level) {
  const match = LEVEL_TITLES.find(t => level >= t.minLevel);
  return match ? match.title : 'Tidy Sprout';
}

export const PLANNER_LIBRARY = [
  { key: 'bed', title: 'Make the bed', icon: '🛏️', effort: 1, defaultDaily: true },
  { key: 'dishes', title: 'Wash the dishes', icon: '🍽️', effort: 2, defaultDaily: true },
  { key: 'tidy', title: '15-minute tidy up', icon: '🧹', effort: 2, defaultDaily: true },
  { key: 'trash', title: 'Take out the trash', icon: '🗑️', effort: 1, defaultDays: [0, 1, 2, 4, 5, 6] },
  { key: 'curb', title: 'Take trash to curb', icon: '🚛', effort: 1, defaultDays: [1, 5] },
  { key: 'laundry', title: 'Laundry (wash & fold)', icon: '🧺', effort: 3, defaultFreq: 2, defaultUnit: 'week' },
  { key: 'bathroom', title: 'Clean bathroom', icon: '🧽', effort: 3, defaultFreq: 1, defaultUnit: 'week' },
  { key: 'vacuum', title: 'Vacuum / sweep floors', icon: '🧹', effort: 2, defaultFreq: 2, defaultUnit: 'week' },
  { key: 'plants', title: 'Water plants', icon: '🪴', effort: 1, defaultFreq: 2, defaultUnit: 'week' },
  { key: 'counters', title: 'Wipe kitchen counters', icon: '🍳', effort: 1, defaultDaily: true }
];

export const DEFAULT_CHORES = [
  { id: 1, title: 'Make the bed', icon: '🛏️', effort: 1, xpValue: 15, done: false },
  { id: 2, title: 'Wash the dishes', icon: '🍽️', effort: 2, xpValue: 30, done: false },
  { id: 3, title: '15-minute tidy up', icon: '🧹', effort: 2, xpValue: 30, done: false },
  { id: 4, title: 'Take out the trash', icon: '🗑️', effort: 1, xpValue: 15, done: false, daysOfWeek: [0, 1, 2, 4, 5, 6] },
  { id: 5, title: 'Take trash to curb', icon: '🚛', effort: 1, xpValue: 15, done: false, daysOfWeek: [1, 5] }
];

