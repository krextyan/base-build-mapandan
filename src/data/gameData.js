// ─────────────────────────────────────────────────────────────────────────────
// CryptoBeast — Game Data & Constants
// ─────────────────────────────────────────────────────────────────────────────

export const ELEMENT_TYPES = ['fire', 'water', 'earth', 'air']

export const RARITIES = {
  common:    { label: 'Common',    color: '#6b7280', multiplier: 1.0, mintCost: 0 },
  rare:      { label: 'Rare',      color: '#3b82f6', multiplier: 1.2, mintCost: 50 },
  epic:      { label: 'Epic',      color: '#a855f7', multiplier: 1.5, mintCost: 150 },
  legendary: { label: 'Legendary', color: '#f59e0b', multiplier: 2.0, mintCost: 500 },
}

// Type advantage: attacker vs defender → multiplier
export const TYPE_CHART = {
  fire:  { fire: 1.0, water: 0.5, earth: 1.5, air: 1.0 },
  water: { fire: 1.5, water: 1.0, earth: 0.5, air: 1.0 },
  earth: { fire: 0.5, water: 1.5, earth: 1.0, air: 0.8 },
  air:   { fire: 1.0, water: 1.0, earth: 1.2, air: 1.0 },
}

// XP thresholds per level (cumulative)
export const XP_THRESHOLDS = [
  0,     // level 1 starts at 0
  100,   // level 2
  250,   // level 3
  500,   // level 4
  900,   // level 5
  1400,  // level 6
  2100,  // level 7
  3000,  // level 8
  4200,  // level 9
  5800,  // level 10 (max)
]

export const MAX_LEVEL = 10

// Stat increase per level up (% of base stat)
export const LEVEL_STAT_BONUS = {
  hp:      8,   // +8% HP per level
  attack:  6,   // +6% attack per level
  defense: 5,   // +5% defense per level
}

// Battle rewards
export const BATTLE_REWARDS = {
  win:   { tokens: 50,  xp: 80  },
  loss:  { tokens: 10,  xp: 20  },
  draw:  { tokens: 20,  xp: 40  },
}

// Level-up bonus tokens
export const LEVEL_UP_TOKENS = 30

// Breeding cost
export const BREEDING_COST = 100

// ─────────────────────────────────────────────────────────────────────────────
// Creature moves database – each creature gets 4 based on type + level
// ─────────────────────────────────────────────────────────────────────────────
export const MOVES_DB = {
  fire: [
    { id: 'ember',      name: 'Ember',       power: 30, type: 'fire',   unlockLevel: 1,  icon: '🔥', description: 'A small flame attack.' },
    { id: 'flamewhip',  name: 'Flame Whip',  power: 50, type: 'fire',   unlockLevel: 1,  icon: '🌋', description: 'A lashing fire strike.' },
    { id: 'inferno',    name: 'Inferno',     power: 80, type: 'fire',   unlockLevel: 4,  icon: '☄️', description: 'Overwhelming fire blast.' },
    { id: 'solarflare', name: 'Solar Flare', power: 110,type: 'fire',   unlockLevel: 7,  icon: '⭐', description: 'Blinding stellar explosion.' },
    { id: 'scratch',    name: 'Scratch',     power: 20, type: 'normal', unlockLevel: 1,  icon: '💥', description: 'Basic physical scratch.' },
  ],
  water: [
    { id: 'splash',     name: 'Splash',      power: 30, type: 'water',  unlockLevel: 1,  icon: '💧', description: 'A light water spray.' },
    { id: 'tidal',      name: 'Tidal Wave',  power: 55, type: 'water',  unlockLevel: 1,  icon: '🌊', description: 'Crushing wall of water.' },
    { id: 'blizzard',   name: 'Blizzard',    power: 75, type: 'water',  unlockLevel: 4,  icon: '❄️', description: 'Freezing ice storm.' },
    { id: 'maelstrom',  name: 'Maelstrom',   power: 105,type: 'water',  unlockLevel: 7,  icon: '🌀', description: 'Devastating ocean vortex.' },
    { id: 'bubble',     name: 'Bubble',      power: 18, type: 'normal', unlockLevel: 1,  icon: '🫧', description: 'Soft bubble burst.' },
  ],
  earth: [
    { id: 'pebble',     name: 'Pebble Toss', power: 28, type: 'earth',  unlockLevel: 1,  icon: '🪨', description: 'Throws a sharp rock.' },
    { id: 'quake',      name: 'Quake',       power: 52, type: 'earth',  unlockLevel: 1,  icon: '🌍', description: 'Ground-shaking tremor.' },
    { id: 'landslide',  name: 'Landslide',   power: 78, type: 'earth',  unlockLevel: 4,  icon: '⛰️', description: 'Avalanche of boulders.' },
    { id: 'faultline',  name: 'Faultline',   power: 108,type: 'earth',  unlockLevel: 7,  icon: '💫', description: 'Splits the very earth.' },
    { id: 'tackle',     name: 'Tackle',      power: 22, type: 'normal', unlockLevel: 1,  icon: '⚡', description: 'Rushes into the opponent.' },
  ],
  air: [
    { id: 'gust',       name: 'Gust',        power: 25, type: 'air',    unlockLevel: 1,  icon: '🌬️', description: 'A light wind burst.' },
    { id: 'cyclone',    name: 'Cyclone',     power: 50, type: 'air',    unlockLevel: 1,  icon: '🌪️', description: 'Spinning air vortex.' },
    { id: 'hurricane',  name: 'Hurricane',   power: 80, type: 'air',    unlockLevel: 4,  icon: '⛈️', description: 'Massive storm force.' },
    { id: 'skybreak',   name: 'Skybreak',    power: 112,type: 'air',    unlockLevel: 7,  icon: '🌩️', description: 'Tears through the sky.' },
    { id: 'swipe',      name: 'Swipe',       power: 20, type: 'normal', unlockLevel: 1,  icon: '✨', description: 'Quick claw swipe.' },
  ],
}

// ─────────────────────────────────────────────────────────────────────────────
// Starter creatures (pre-defined NFT templates)
// ─────────────────────────────────────────────────────────────────────────────
export const STARTER_CREATURES = [
  {
    templateId: 'ignar',
    name: 'Ignar',
    type: 'fire',
    rarity: 'common',
    image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=ignar&backgroundColor=ef4444&eyes=shade01&mouth=smile01&body=roundBottom01',
    baseStats: { hp: 120, attack: 65, defense: 40 },
    description: 'A feisty fire sprite born from volcanic rock.',
  },
  {
    templateId: 'aquon',
    name: 'Aquon',
    type: 'water',
    rarity: 'common',
    image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=aquon&backgroundColor=3b82f6&eyes=dizzy&mouth=square01&body=square',
    baseStats: { hp: 130, attack: 55, defense: 50 },
    description: 'A tranquil water beast from the deep ocean.',
  },
  {
    templateId: 'terrak',
    name: 'Terrak',
    type: 'earth',
    rarity: 'common',
    image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=terrak&backgroundColor=84cc16&eyes=bulging&mouth=bite&body=chest',
    baseStats: { hp: 150, attack: 50, defense: 65 },
    description: 'A mighty earth golem forged in the mountains.',
  },
  {
    templateId: 'zephyr',
    name: 'Zephyr',
    type: 'air',
    rarity: 'rare',
    image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=zephyr&backgroundColor=e2e8f0&eyes=eva&mouth=smile02&body=roundBottom02',
    baseStats: { hp: 110, attack: 70, defense: 35 },
    description: 'A swift wind spirit dancing on the breeze.',
  },
  {
    templateId: 'pyraxis',
    name: 'Pyraxis',
    type: 'fire',
    rarity: 'epic',
    image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=pyraxis&backgroundColor=7c3aed&eyes=hearts&mouth=diagram&body=square',
    baseStats: { hp: 140, attack: 90, defense: 55 },
    description: 'An ancient demon of flame and chaos.',
  },
  {
    templateId: 'nepthos',
    name: 'Nepthos',
    type: 'water',
    rarity: 'legendary',
    image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=nepthos&backgroundColor=f59e0b&eyes=robocop&mouth=smile01&body=roundBottom01',
    baseStats: { hp: 180, attack: 100, defense: 80 },
    description: 'The legendary sea god reborn as a digital beast.',
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// AI opponent templates
// ─────────────────────────────────────────────────────────────────────────────
export const AI_OPPONENTS = [
  {
    id: 'ai_1',
    name: 'Rookie Rex',
    difficulty: 'easy',
    avatar: '🤖',
    creatures: ['ignar', 'aquon'],
  },
  {
    id: 'ai_2',
    name: 'Battle Baron',
    difficulty: 'medium',
    avatar: '⚔️',
    creatures: ['zephyr', 'terrak', 'pyraxis'],
  },
  {
    id: 'ai_3',
    name: 'Legendary Lord',
    difficulty: 'hard',
    avatar: '👑',
    creatures: ['nepthos', 'pyraxis'],
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Helper functions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get available moves for a creature based on its type and level
 */
export function getAvailableMoves(type, level) {
  const typeMoves = MOVES_DB[type] || []
  const normalMove = { id: 'normal_strike', name: 'Strike', power: 25, type: 'normal', unlockLevel: 1, icon: '👊', description: 'A basic physical strike.' }
  const allMoves = [...typeMoves, normalMove]
  return allMoves.filter(m => m.unlockLevel <= level).slice(0, 4)
}

/**
 * Calculate actual stats for a creature at a given level
 */
export function calculateStats(baseStats, level, rarityKey) {
  const mult = RARITIES[rarityKey]?.multiplier ?? 1
  const lvlBonus = level - 1
  return {
    hp:      Math.floor(baseStats.hp      * mult + (baseStats.hp      * LEVEL_STAT_BONUS.hp      / 100) * lvlBonus),
    attack:  Math.floor(baseStats.attack  * mult + (baseStats.attack  * LEVEL_STAT_BONUS.attack  / 100) * lvlBonus),
    defense: Math.floor(baseStats.defense * mult + (baseStats.defense * LEVEL_STAT_BONUS.defense / 100) * lvlBonus),
  }
}

/**
 * Get XP required for next level
 */
export function xpForLevel(level) {
  if (level >= MAX_LEVEL) return Infinity
  return XP_THRESHOLDS[level] ?? Infinity
}

/**
 * Calculate current level from total XP
 */
export function levelFromXP(totalXP) {
  let level = 1
  for (let i = XP_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXP >= XP_THRESHOLDS[i]) {
      level = i + 1
      break
    }
  }
  return Math.min(level, MAX_LEVEL)
}

/**
 * Calculate XP progress within current level (0–1)
 */
export function xpProgress(totalXP) {
  const level = levelFromXP(totalXP)
  if (level >= MAX_LEVEL) return 1
  const currentThreshold = XP_THRESHOLDS[level - 1]
  const nextThreshold = XP_THRESHOLDS[level]
  return (totalXP - currentThreshold) / (nextThreshold - currentThreshold)
}

/**
 * Calculate battle damage
 */
export function calculateDamage(attackerStats, defenderStats, move, attackerType, defenderType) {
  const typeMultiplier = TYPE_CHART[attackerType]?.[defenderType] ?? 1.0
  const baseDamage = Math.max(1, (move.power * attackerStats.attack) / 100 - defenderStats.defense * 0.5)
  const damage = Math.floor(baseDamage * typeMultiplier * (0.85 + Math.random() * 0.3))
  return { damage, typeMultiplier, isCrit: Math.random() < 0.1 }
}

/**
 * Generate a unique creature ID
 */
export function generateCreatureId() {
  return `beast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Create a creature instance from a template
 */
export function createCreatureFromTemplate(template, owner) {
  const id = generateCreatureId()
  const tokenId = Math.floor(Math.random() * 900000) + 100000
  return {
    ...template,
    id,
    tokenId,
    owner,
    level: 1,
    xp: 0,
    currentHP: template.baseStats.hp,
    forSale: false,
    price: 0,
    mintedAt: Date.now(),
    battleHistory: [],
  }
}

/**
 * Breed two creatures, inheriting random traits
 */
export function breedCreatures(parent1, parent2, owner) {
  const RARITY_TIERS = ['common', 'rare', 'epic', 'legendary']
  const p1RarityIdx = RARITY_TIERS.indexOf(parent1.rarity)
  const p2RarityIdx = RARITY_TIERS.indexOf(parent2.rarity)

  // Child rarity: usually inherits lower parent's rarity, 20% chance to upgrade
  let childRarityIdx = Math.min(p1RarityIdx, p2RarityIdx)
  if (Math.random() < 0.2) childRarityIdx = Math.min(childRarityIdx + 1, 3)

  const childRarity = RARITY_TIERS[childRarityIdx]
  const childType = Math.random() < 0.5 ? parent1.type : parent2.type

  // Blend base stats from both parents with some randomness
  const blendStat = (a, b) => Math.floor((a + b) / 2 * (0.9 + Math.random() * 0.2))

  const newCreature = {
    templateId: `bred_${Date.now()}`,
    name: generateBeastName(parent1.name, parent2.name),
    type: childType,
    rarity: childRarity,
    image: `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${Date.now()}&backgroundColor=${getTypeColor(childType)}`,
    baseStats: {
      hp:      blendStat(parent1.baseStats.hp,      parent2.baseStats.hp),
      attack:  blendStat(parent1.baseStats.attack,  parent2.baseStats.attack),
      defense: blendStat(parent1.baseStats.defense, parent2.baseStats.defense),
    },
    description: `Offspring of ${parent1.name} and ${parent2.name}.`,
  }

  return createCreatureFromTemplate(newCreature, owner)
}

function generateBeastName(name1, name2) {
  const half1 = name1.slice(0, Math.ceil(name1.length / 2))
  const half2 = name2.slice(Math.floor(name2.length / 2))
  return (half1 + half2).charAt(0).toUpperCase() + (half1 + half2).slice(1).toLowerCase()
}

function getTypeColor(type) {
  const colors = { fire: 'ef4444', water: '3b82f6', earth: '84cc16', air: 'e2e8f0' }
  return colors[type] || '7c3aed'
}
