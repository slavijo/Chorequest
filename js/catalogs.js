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

export const LEVEL_STICKER_THEMES = [
  {
    level: 1,
    theme: 'Plants',
    items: [
      { id: 'lv1_common', emoji: '🌱', name: 'Baby Sprout', rarity: 'Common' },
      { id: 'lv1_uncommon', emoji: '🪴', name: 'Potted Pothos', rarity: 'Uncommon' },
      { id: 'lv1_rare', emoji: '🌵', name: 'Prickly Cactus', rarity: 'Rare' },
      { id: 'lv1_epic', emoji: '🌿', name: 'Monstera Leaf', rarity: 'Epic' },
      { id: 'lv1_legendary', emoji: '🪷', name: 'Golden Bonsai', rarity: 'Legendary' },
    ]
  },
  {
    level: 2,
    theme: 'Mushrooms',
    items: [
      { id: 'lv2_common', emoji: '🍄', name: 'Button Cap', rarity: 'Common' },
      { id: 'lv2_uncommon', emoji: '🟫', name: 'Morel Cap', rarity: 'Uncommon' },
      { id: 'lv2_rare', emoji: '🍄', name: 'Spotted Toadstool', rarity: 'Rare' },
      { id: 'lv2_epic', emoji: '✨', name: 'Glow Shroom', rarity: 'Epic' },
      { id: 'lv2_legendary', emoji: '👑', name: 'Crystal Fungi', rarity: 'Legendary' },
    ]
  },
  {
    level: 3,
    theme: 'Cats',
    items: [
      { id: 'lv3_common', emoji: '🐱', name: 'Tabby Kitten', rarity: 'Common' },
      { id: 'lv3_uncommon', emoji: '🐈', name: 'Tuxedo Cat', rarity: 'Uncommon' },
      { id: 'lv3_rare', emoji: '🧶', name: 'Calico Loaf', rarity: 'Rare' },
      { id: 'lv3_epic', emoji: '🐈‍⬛', name: 'Midnight Cat', rarity: 'Epic' },
      { id: 'lv3_legendary', emoji: '🦁', name: 'Royal Lioncat', rarity: 'Legendary' },
    ]
  },
  {
    level: 4,
    theme: 'Dogs',
    items: [
      { id: 'lv4_common', emoji: '🐶', name: 'Golden Pup', rarity: 'Common' },
      { id: 'lv4_uncommon', emoji: '🐕', name: 'Corgi Wiggle', rarity: 'Uncommon' },
      { id: 'lv4_rare', emoji: '🦴', name: 'Spotted Dalmatian', rarity: 'Rare' },
      { id: 'lv4_epic', emoji: '🐺', name: 'Fluffy Husky', rarity: 'Epic' },
      { id: 'lv4_legendary', emoji: '🦮', name: 'Hero Hound', rarity: 'Legendary' },
    ]
  },
  {
    level: 5,
    theme: 'Weather',
    items: [
      { id: 'lv5_common', emoji: '☁️', name: 'Puffy Cloud', rarity: 'Common' },
      { id: 'lv5_uncommon', emoji: '🌦️', name: 'Sun Shower', rarity: 'Uncommon' },
      { id: 'lv5_rare', emoji: '⚡', name: 'Storm Bolt', rarity: 'Rare' },
      { id: 'lv5_epic', emoji: '🌈', name: 'Double Rainbow', rarity: 'Epic' },
      { id: 'lv5_legendary', emoji: '🌌', name: 'Aurora Sky', rarity: 'Legendary' },
    ]
  },
  {
    level: 6,
    theme: 'Candies',
    items: [
      { id: 'lv6_common', emoji: '🍬', name: 'Wrapped Mint', rarity: 'Common' },
      { id: 'lv6_uncommon', emoji: '🍭', name: 'Swirl Lollipop', rarity: 'Uncommon' },
      { id: 'lv6_rare', emoji: '🐻', name: 'Gummy Bear', rarity: 'Rare' },
      { id: 'lv6_epic', emoji: '🍫', name: 'Caramel Truffle', rarity: 'Epic' },
      { id: 'lv6_legendary', emoji: '🍯', name: 'Sugar Crown', rarity: 'Legendary' },
    ]
  },
  {
    level: 7,
    theme: 'Cake',
    items: [
      { id: 'lv7_common', emoji: '🧁', name: 'Vanilla Cupcake', rarity: 'Common' },
      { id: 'lv7_uncommon', emoji: '🍰', name: 'Strawberry Slice', rarity: 'Uncommon' },
      { id: 'lv7_rare', emoji: '🥐', name: 'Matcha Roll Cake', rarity: 'Rare' },
      { id: 'lv7_epic', emoji: '🎂', name: 'Berry Layer Cake', rarity: 'Epic' },
      { id: 'lv7_legendary', emoji: '🏰', name: 'Grand Tier Cake', rarity: 'Legendary' },
    ]
  },
  {
    level: 8,
    theme: 'Camping',
    items: [
      { id: 'lv8_common', emoji: '🪵', name: 'Camp Log', rarity: 'Common' },
      { id: 'lv8_uncommon', emoji: '⛺', name: 'Cozy Tent', rarity: 'Uncommon' },
      { id: 'lv8_rare', emoji: '🔦', name: 'Brass Lantern', rarity: 'Rare' },
      { id: 'lv8_epic', emoji: '🔥', name: 'Starry Campfire', rarity: 'Epic' },
      { id: 'lv8_legendary', emoji: '🏔️', name: 'Summit Cabin', rarity: 'Legendary' },
    ]
  },
  {
    level: 9,
    theme: 'Sushi Rolls',
    items: [
      { id: 'lv9_common', emoji: '🍙', name: 'Cucumber Maki', rarity: 'Common' },
      { id: 'lv9_uncommon', emoji: '🍣', name: 'Salmon Nigiri', rarity: 'Uncommon' },
      { id: 'lv9_rare', emoji: '🥑', name: 'California Roll', rarity: 'Rare' },
      { id: 'lv9_epic', emoji: '🍤', name: 'Tempura Dragon', rarity: 'Epic' },
      { id: 'lv9_legendary', emoji: '🍱', name: 'Omakase Boat', rarity: 'Legendary' },
    ]
  },
  {
    level: 10,
    theme: 'Beach Stuff',
    items: [
      { id: 'lv10_common', emoji: '🐚', name: 'Seashell', rarity: 'Common' },
      { id: 'lv10_uncommon', emoji: '🩴', name: 'Flip Flops', rarity: 'Uncommon' },
      { id: 'lv10_rare', emoji: '🏖️', name: 'Beach Umbrella', rarity: 'Rare' },
      { id: 'lv10_epic', emoji: '🏄', name: 'Retro Surfboard', rarity: 'Epic' },
      { id: 'lv10_legendary', emoji: '🏰', name: 'Sandcastle King', rarity: 'Legendary' },
    ]
  },
  {
    level: 11,
    theme: 'Shoes',
    items: [
      { id: 'lv11_common', emoji: '👟', name: 'Canvas Sneaker', rarity: 'Common' },
      { id: 'lv11_uncommon', emoji: '🥾', name: 'Trail Boot', rarity: 'Uncommon' },
      { id: 'lv11_rare', emoji: '🛼', name: 'Retro Roller', rarity: 'Rare' },
      { id: 'lv11_epic', emoji: '⚡', name: 'Winged Runner', rarity: 'Epic' },
      { id: 'lv11_legendary', emoji: '🪽', name: 'Hermes Kicks', rarity: 'Legendary' },
    ]
  },
  {
    level: 12,
    theme: 'Cars',
    items: [
      { id: 'lv12_common', emoji: '🚗', name: 'Compact Coupe', rarity: 'Common' },
      { id: 'lv12_uncommon', emoji: '🚕', name: 'City Taxi', rarity: 'Uncommon' },
      { id: 'lv12_rare', emoji: '🚙', name: 'Classic Beetle', rarity: 'Rare' },
      { id: 'lv12_epic', emoji: '🏎️', name: 'Turbo Roadster', rarity: 'Epic' },
      { id: 'lv12_legendary', emoji: '🏁', name: 'Grand Prix GT', rarity: 'Legendary' },
    ]
  },
  {
    level: 13,
    theme: 'Tractors',
    items: [
      { id: 'lv13_common', emoji: '🚜', name: 'Garden Tractor', rarity: 'Common' },
      { id: 'lv13_uncommon', emoji: '🌾', name: 'Hay Hauler', rarity: 'Uncommon' },
      { id: 'lv13_rare', emoji: '🟩', name: 'Orchard Rig', rarity: 'Rare' },
      { id: 'lv13_epic', emoji: '⚙️', name: 'Vintage Diesel', rarity: 'Epic' },
      { id: 'lv13_legendary', emoji: '🏆', name: 'Golden Harvester', rarity: 'Legendary' },
    ]
  },
  {
    level: 14,
    theme: 'Feathers',
    items: [
      { id: 'lv14_common', emoji: '🪶', name: 'Sparrow Plume', rarity: 'Common' },
      { id: 'lv14_uncommon', emoji: '🕊️', name: 'Dove Quill', rarity: 'Uncommon' },
      { id: 'lv14_rare', emoji: '🦉', name: 'Barn Owl Plume', rarity: 'Rare' },
      { id: 'lv14_epic', emoji: '🦚', name: 'Peacock Eye', rarity: 'Epic' },
      { id: 'lv14_legendary', emoji: '🔥', name: 'Phoenix Plume', rarity: 'Legendary' },
    ]
  },
  {
    level: 15,
    theme: 'Earth',
    items: [
      { id: 'lv15_common', emoji: '🪨', name: 'River Pebble', rarity: 'Common' },
      { id: 'lv15_uncommon', emoji: '🪵', name: 'Mossy Boulder', rarity: 'Uncommon' },
      { id: 'lv15_rare', emoji: '💎', name: 'Quartz Geode', rarity: 'Rare' },
      { id: 'lv15_epic', emoji: '⛰️', name: 'Canyon Spire', rarity: 'Epic' },
      { id: 'lv15_legendary', emoji: '🌍', name: 'Gaia Crystal', rarity: 'Legendary' },
    ]
  },
  {
    level: 16,
    theme: 'Water',
    items: [
      { id: 'lv16_common', emoji: '💧', name: 'Dew Drop', rarity: 'Common' },
      { id: 'lv16_uncommon', emoji: '🫧', name: 'Tide Bubble', rarity: 'Uncommon' },
      { id: 'lv16_rare', emoji: '🌊', name: 'Cresting Wave', rarity: 'Rare' },
      { id: 'lv16_epic', emoji: '🌀', name: 'Whirlpool', rarity: 'Epic' },
      { id: 'lv16_legendary', emoji: '🔱', name: 'Ocean Trident', rarity: 'Legendary' },
    ]
  },
  {
    level: 17,
    theme: 'Air',
    items: [
      { id: 'lv17_common', emoji: '🍃', name: 'Breeze Leaf', rarity: 'Common' },
      { id: 'lv17_uncommon', emoji: '🎐', name: 'Wind Chime', rarity: 'Uncommon' },
      { id: 'lv17_rare', emoji: '🪁', name: 'Sky Kite', rarity: 'Rare' },
      { id: 'lv17_epic', emoji: '🌪️', name: 'Tempest Swirl', rarity: 'Epic' },
      { id: 'lv17_legendary', emoji: '🪽', name: 'Zephyr Wings', rarity: 'Legendary' },
    ]
  },
  {
    level: 18,
    theme: 'Fire',
    items: [
      { id: 'lv18_common', emoji: '🕯️', name: 'Candle Spark', rarity: 'Common' },
      { id: 'lv18_uncommon', emoji: '🔥', name: 'Hearth Flame', rarity: 'Uncommon' },
      { id: 'lv18_rare', emoji: '🏮', name: 'Ember Lantern', rarity: 'Rare' },
      { id: 'lv18_epic', emoji: '☄️', name: 'Solar Flare', rarity: 'Epic' },
      { id: 'lv18_legendary', emoji: '🌋', name: 'Inferno Crown', rarity: 'Legendary' },
    ]
  },
  {
    level: 19,
    theme: 'Swords & Shields',
    items: [
      { id: 'lv19_common', emoji: '🗡️', name: 'Oak Buckler', rarity: 'Common' },
      { id: 'lv19_uncommon', emoji: '⚔️', name: 'Iron Shortsword', rarity: 'Uncommon' },
      { id: 'lv19_rare', emoji: '🛡️', name: 'Crested Kite Shield', rarity: 'Rare' },
      { id: 'lv19_epic', emoji: '💠', name: 'Runed Broadsword', rarity: 'Epic' },
      { id: 'lv19_legendary', emoji: '👑', name: 'Aegis & Excalibur', rarity: 'Legendary' },
    ]
  },
  {
    level: 20,
    theme: 'Tiny Wizards',
    items: [
      { id: 'lv20_common', emoji: '🧙', name: 'Apprentice Hat', rarity: 'Common' },
      { id: 'lv20_uncommon', emoji: '🧪', name: 'Pocket Potion', rarity: 'Uncommon' },
      { id: 'lv20_rare', emoji: '🪄', name: 'Starlight Wand', rarity: 'Rare' },
      { id: 'lv20_epic', emoji: '📖', name: 'Tiny Spellbook', rarity: 'Epic' },
      { id: 'lv20_legendary', emoji: '🔮', name: 'Archmage Gnome', rarity: 'Legendary' },
    ]
  }
];

const THEMED_RANDOM_STICKERS = LEVEL_STICKER_THEMES.flatMap(group =>
  group.items.map(item => {
    const tier = RARITY_TIERS[item.rarity];
    return {
      id: item.id,
      emoji: item.emoji,
      name: item.name,
      theme: group.theme,
      rarity: item.rarity,
      unlockLevel: group.level,
      weight: tier.weight,
      bonusWeight: tier.bonusWeight,
      badgeClass: tier.badgeClass,
      cardClass: tier.cardClass,
    };
  })
);

export const RANDOM_STICKERS = THEMED_RANDOM_STICKERS;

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
    image: './assets/bosses/grease_gremlin.jpg',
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
    image: './assets/bosses/clutter_colossus.jpg',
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
    image: './assets/bosses/soap_leviathan.jpg',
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
    image: './assets/bosses/dust_baron.jpg',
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


export function getStickerImageSrc(sticker) {
  if (!sticker || !sticker.id) return '';
  return `./assets/stickers/${sticker.id}.png`;
}

export function createStickerVisual(sticker, imgSizeClass = 'w-10 h-10', emojiClass = 'text-3xl', extraClass = '') {
  const wrap = document.createElement('span');
  wrap.className = `inline-flex items-center justify-center shrink-0 ${extraClass}`.trim();
  if (!sticker) return wrap;

  const img = document.createElement('img');
  img.src = getStickerImageSrc(sticker);
  img.alt = sticker.name || '';
  img.loading = 'lazy';
  img.draggable = false;
  img.className = `${imgSizeClass} object-contain select-none pointer-events-none`.trim();
  img.addEventListener('error', () => {
    wrap.textContent = sticker.emoji || '⭐';
    wrap.className = `${emojiClass} leading-none inline-flex items-center justify-center shrink-0 select-none ${extraClass}`.trim();
  });
  wrap.appendChild(img);
  return wrap;
}


export const CHORE_ICON_MAP = {
  '✨': './assets/icons/chore_sparkle.png',
  '🛏️': './assets/icons/chore_bed.png',
  '🍽️': './assets/icons/chore_dishes.png',
  '🧹': './assets/icons/chore_broom.png',
  '🗑️': './assets/icons/chore_trash.png',
  '🚛': './assets/icons/chore_truck.png',
  '🧺': './assets/icons/chore_laundry.png',
  '🪴': './assets/icons/chore_plant.png',
  '🐶': './assets/icons/chore_pet.png',
  '🧽': './assets/icons/chore_sponge.png',
};

export const RELIC_ICON_MAP = {
  relic_spatula: './assets/icons/relic_spatula.png',
  relic_hanger: './assets/icons/relic_hanger.png',
  relic_sponge: './assets/icons/relic_sponge.png',
  relic_duster: './assets/icons/relic_duster.png',
};

export const LOOT_ICON_MAP = {
  mystery: './assets/icons/loot_mystery.png',
  epic: './assets/icons/loot_epic.png',
};

function createImageWithFallback(src, alt, fallbackEmoji, imgSizeClass, emojiClass, extraClass = '') {
  const wrap = document.createElement('span');
  wrap.className = `inline-flex items-center justify-center shrink-0 ${extraClass}`.trim();
  if (!src) {
    wrap.textContent = fallbackEmoji || '✨';
    wrap.className = `${emojiClass} leading-none inline-flex items-center justify-center shrink-0 select-none ${extraClass}`.trim();
    return wrap;
  }
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt || '';
  img.loading = 'lazy';
  img.draggable = false;
  img.className = `${imgSizeClass} object-contain select-none pointer-events-none`.trim();
  img.addEventListener('error', () => {
    wrap.textContent = fallbackEmoji || '✨';
    wrap.className = `${emojiClass} leading-none inline-flex items-center justify-center shrink-0 select-none ${extraClass}`.trim();
  });
  wrap.appendChild(img);
  return wrap;
}

export function createChoreVisual(emoji, imgSizeClass = 'w-7 h-7', emojiClass = 'text-xl', extraClass = '') {
  const key = emoji || '✨';
  return createImageWithFallback(CHORE_ICON_MAP[key] || '', '', key, imgSizeClass, emojiClass, extraClass);
}

export function createRelicVisual(relic, imgSizeClass = 'w-7 h-7', emojiClass = 'text-xl', extraClass = '') {
  const src = relic && RELIC_ICON_MAP[relic.id] ? RELIC_ICON_MAP[relic.id] : '';
  return createImageWithFallback(src, relic ? relic.name : '', relic ? relic.emoji : '🏆', imgSizeClass, emojiClass, extraClass);
}

export function createLootVisual(kind, imgSizeClass = 'w-11 h-11', emojiClass = 'text-3xl', extraClass = '') {
  const src = LOOT_ICON_MAP[kind] || '';
  const fallback = kind === 'epic' ? '🔮' : '🎁';
  return createImageWithFallback(src, kind === 'epic' ? 'Epic+ Pull' : 'Mystery Gift', fallback, imgSizeClass, emojiClass, extraClass);
}

export function choreImgHtml(emoji, sizeClass = 'w-5 h-5', extraClass = '') {
  const src = CHORE_ICON_MAP[emoji || '✨'];
  if (!src) return `<span>${emoji || '✨'}</span>`;
  return `<img src="${src}" alt="" class="inline-block ${sizeClass} object-contain align-middle select-none pointer-events-none ${extraClass}" />`;
}

export function relicImgHtml(relic, sizeClass = 'w-5 h-5', extraClass = '') {
  const src = relic && RELIC_ICON_MAP[relic.id];
  if (!src) return `<span>${relic ? relic.emoji : '🏆'}</span>`;
  return `<img src="${src}" alt="${relic.name || ''}" class="inline-block ${sizeClass} object-contain align-middle select-none pointer-events-none ${extraClass}" />`;
}
