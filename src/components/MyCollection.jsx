// ─────────────────────────────────────────────────────────────────────────────
// MyCollection — Player's owned creatures with details
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import CreatureCard from './CreatureCard'
import { calculateStats, getAvailableMoves, RARITIES, xpProgress, MAX_LEVEL } from '../data/gameData'

export default function MyCollection({ onBattle }) {
  const game = useGame()
  const [selected, setSelected] = useState(null)
  const [listModal, setListModal] = useState(null)
  const [listPrice, setListPrice] = useState('')

  const creatures = game.myCreatures

  function handleList(creature) {
    setListModal(creature)
    setListPrice('')
  }

  function confirmListing() {
    const price = parseInt(listPrice, 10)
    if (!price || price <= 0) return
    game.listForSale(listModal.id, price)
    setListModal(null)
  }

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-violet-300">🐉 My Collection</h2>
        <span className="text-sm text-slate-400 font-mono">{creatures.length} beast{creatures.length !== 1 ? 's' : ''}</span>
      </div>

      {creatures.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3">🥚</div>
          <p className="text-slate-400">No creatures yet.</p>
          <p className="text-sm text-slate-500 mt-1">Head to the Mint page to get your first beast!</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-4">
          {creatures.map(creature => (
            <CreatureCard
              key={creature.id}
              creature={creature}
              size="md"
              selected={selected?.id === creature.id}
              showActions
              onClick={() => setSelected(selected?.id === creature.id ? null : creature)}
              onBattle={c => onBattle && onBattle(c)}
              onList={handleList}
            />
          ))}
        </div>
      )}

      {/* ── Detail panel ── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="glass-panel rounded-xl p-5 border border-violet-500/20"
          >
            <CreatureDetail creature={selected} game={game} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── List modal ── */}
      <AnimatePresence>
        {listModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setListModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="glass-panel rounded-2xl p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="font-display text-lg text-white mb-4">List {listModal.name} for Sale</h3>
              <label className="text-xs text-slate-400 block mb-1">Price (BEAST tokens)</label>
              <input
                type="number"
                min="1"
                value={listPrice}
                onChange={e => setListPrice(e.target.value)}
                placeholder="e.g. 200"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white mb-4 focus:outline-none focus:border-violet-400"
              />
              <div className="flex gap-2">
                <button className="flex-1 btn-secondary" onClick={() => setListModal(null)}>Cancel</button>
                <button className="flex-1 btn-gold" onClick={confirmListing}>🏪 List</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CreatureDetail({ creature, game }) {
  const rarity = RARITIES[creature.rarity]
  const stats  = calculateStats(creature.baseStats, creature.level, creature.rarity)
  const moves  = getAvailableMoves(creature.type, creature.level)
  const xpPct  = xpProgress(creature.xp ?? 0) * 100
  const isMax  = creature.level >= MAX_LEVEL

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg text-white">{creature.name} — Full Stats</h3>
        <span className="text-xs text-slate-500 font-mono">#{creature.tokenId}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Stats */}
        <div>
          <p className="text-xs text-slate-500 mb-2">COMBAT STATS (at Lv.{creature.level})</p>
          <div className="space-y-2">
            {[['❤️ HP', stats.hp, 300, '#22c55e'], ['⚔️ Attack', stats.attack, 200, '#ef4444'], ['🛡️ Defense', stats.defense, 200, '#3b82f6']].map(([label, val, max, color]) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-xs text-slate-400 w-20">{label}</span>
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, val/max*100)}%`, background: color }} />
                </div>
                <span className="text-xs font-mono text-white w-8 text-right">{val}</span>
              </div>
            ))}
          </div>

          {/* XP Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Experience</span>
              {isMax ? <span className="text-amber-400">MAX LEVEL</span> : <span>{creature.xp ?? 0} XP</span>}
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${rarity.color}88, ${rarity.color})`, width: `${isMax ? 100 : xpPct}%` }}
                animate={{ width: `${isMax ? 100 : xpPct}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </div>
        </div>

        {/* Moves */}
        <div>
          <p className="text-xs text-slate-500 mb-2">AVAILABLE MOVES</p>
          <div className="space-y-2">
            {moves.map(move => (
              <div key={move.id} className="flex items-center gap-2 bg-white/3 rounded-lg px-3 py-2">
                <span className="text-lg">{move.icon}</span>
                <div>
                  <div className="text-sm font-semibold text-white">{move.name}</div>
                  <div className="text-xs text-slate-500">{move.description}</div>
                </div>
                <span className="ml-auto text-xs font-mono text-slate-400">PWR {move.power}</span>
              </div>
            ))}
          </div>
          {creature.level < 7 && (
            <p className="text-xs text-slate-600 mt-2 italic">🔒 Reach Lv.7 to unlock ultimate move</p>
          )}
        </div>
      </div>
    </div>
  )
}
