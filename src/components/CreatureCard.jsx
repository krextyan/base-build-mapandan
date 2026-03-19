// ─────────────────────────────────────────────────────────────────────────────
// CreatureCard — NFT creature display with rarity, stats, level, XP
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { RARITIES, calculateStats, xpProgress, levelFromXP, XP_THRESHOLDS, MAX_LEVEL } from '../data/gameData'

const TYPE_EMOJI = { fire: '🔥', water: '💧', earth: '🌍', air: '💨' }
const RARITY_BORDER = {
  legendary: 'border-amber-400/60',
  epic:      'border-purple-400/60',
  rare:      'border-blue-400/60',
  common:    'border-white/10',
}

export default function CreatureCard({
  creature,
  selected = false,
  onClick,
  showActions = false,
  onBattle,
  onList,
  onBreed,
  size = 'md',  // 'sm' | 'md' | 'lg'
}) {
  const [flipped, setFlipped] = useState(false)

  if (!creature) return null

  const rarity = RARITIES[creature.rarity]
  const stats  = calculateStats(creature.baseStats, creature.level, creature.rarity)
  const level  = creature.level ?? levelFromXP(creature.xp ?? 0)
  const xpPct  = xpProgress(creature.xp ?? 0) * 100
  const isMaxLevel = level >= MAX_LEVEL

  const glowClass = {
    legendary: 'glow-legendary',
    epic:      'glow-epic',
    rare:      'glow-rare',
    common:    'glow-common',
  }[creature.rarity]

  const sizeClass = {
    sm: 'w-36',
    md: 'w-52',
    lg: 'w-64',
  }[size]

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        ${sizeClass} relative cursor-pointer select-none
        rounded-xl border ${RARITY_BORDER[creature.rarity]}
        bg-beast-panel overflow-hidden transition-shadow duration-300
        ${glowClass}
        ${selected ? 'ring-2 ring-violet-400 ring-offset-2 ring-offset-beast-bg' : ''}
      `}
      onClick={onClick}
      style={{ perspective: '1000px' }}
    >
      {/* ── Rarity gradient header ── */}
      <div
        className="h-1.5 w-full"
        style={{ background: `linear-gradient(90deg, ${rarity.color}44, ${rarity.color}, ${rarity.color}44)` }}
      />

      {/* ── Creature image ── */}
      <div className="relative bg-gradient-to-b from-white/3 to-transparent p-4 pb-2">
        {/* Element badge */}
        <span className={`absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full border font-mono type-${creature.type}`}>
          {TYPE_EMOJI[creature.type]} {creature.type}
        </span>

        {/* Token ID */}
        <span className="absolute top-2 right-2 text-xs text-slate-500 font-mono">
          #{creature.tokenId}
        </span>

        {/* Creature avatar */}
        <div className="flex justify-center mt-4">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 rounded-full overflow-hidden border-2"
            style={{ borderColor: rarity.color + '80' }}
          >
            <img
              src={creature.image}
              alt={creature.name}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${creature.id}` }}
            />
          </motion.div>
        </div>
      </div>

      {/* ── Name & rarity ── */}
      <div className="px-3 pb-1 text-center">
        <h3 className="font-display text-base text-white tracking-wide truncate">{creature.name}</h3>
        <span className="text-xs font-semibold" style={{ color: rarity.color }}>
          ✦ {rarity.label}
        </span>
      </div>

      {/* ── Level & XP ── */}
      <div className="px-3 pb-2">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-400 font-mono">LV.{level}</span>
          {isMaxLevel
            ? <span className="text-xs text-amber-400 font-semibold">MAX</span>
            : <span className="text-xs text-slate-500 font-mono">{creature.xp ?? 0} XP</span>
          }
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${rarity.color}88, ${rarity.color})` }}
            initial={{ width: 0 }}
            animate={{ width: `${isMaxLevel ? 100 : xpPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="px-3 pb-3 space-y-1">
        <StatRow label="HP"  value={stats.hp}      color="#22c55e" icon="❤️" />
        <StatRow label="ATK" value={stats.attack}   color="#ef4444" icon="⚔️" />
        <StatRow label="DEF" value={stats.defense}  color="#3b82f6" icon="🛡️" />
      </div>

      {/* ── Actions ── */}
      {showActions && (
        <div className="px-3 pb-3 flex gap-1.5 flex-wrap">
          {onBattle && (
            <button
              className="flex-1 text-xs btn-primary py-1.5 px-2"
              onClick={e => { e.stopPropagation(); onBattle(creature) }}
            >
              ⚔️ Battle
            </button>
          )}
          {onBreed && (
            <button
              className="flex-1 text-xs btn-secondary py-1.5 px-2"
              onClick={e => { e.stopPropagation(); onBreed(creature) }}
            >
              🧬 Breed
            </button>
          )}
          {onList && !creature.forSale && (
            <button
              className="flex-1 text-xs btn-secondary py-1.5 px-2"
              onClick={e => { e.stopPropagation(); onList(creature) }}
            >
              🏪 List
            </button>
          )}
          {creature.forSale && (
            <div className="w-full text-center text-xs text-amber-400 font-semibold py-1">
              Listed: {creature.price} BEAST
            </div>
          )}
        </div>
      )}

      {/* ── For sale overlay ── */}
      {creature.forSale && !showActions && (
        <div className="absolute bottom-0 left-0 right-0 bg-amber-500/20 border-t border-amber-400/30 py-1 text-center">
          <span className="text-xs text-amber-300 font-semibold">🏪 {creature.price} BEAST</span>
        </div>
      )}
    </motion.div>
  )
}

function StatRow({ label, value, color, icon }) {
  const maxVal = label === 'HP' ? 300 : 200
  const pct = Math.min(100, (value / maxVal) * 100)
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-7 text-slate-500">{icon}</span>
      <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color + 'cc' }} />
      </div>
      <span className="text-xs font-mono text-slate-300 w-7 text-right">{value}</span>
    </div>
  )
}
