// ─────────────────────────────────────────────────────────────────────────────
// BreedingLab — Breed two creatures to produce a new one
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import CreatureCard from './CreatureCard'
import { BREEDING_COST, RARITIES, calculateStats } from '../data/gameData'

export default function BreedingLab() {
  const game = useGame()
  const [parent1, setParent1] = useState(null)
  const [parent2, setParent2] = useState(null)
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)

  function selectParent(creature) {
    if (!parent1 || (parent1 && parent2)) {
      setParent1(creature)
      setParent2(null)
      setResult(null)
    } else if (parent1 && !parent2 && parent1.id !== creature.id) {
      setParent2(creature)
    }
  }

  async function handleBreed() {
    if (!parent1 || !parent2) return
    setLoading(true)
    setResult(null)

    // Simulate processing delay
    await new Promise(r => setTimeout(r, 1500))

    const outcome = game.breed(parent1.id, parent2.id)
    if (outcome.success) {
      setResult(outcome.creature)
    }
    setLoading(false)
  }

  function reset() {
    setParent1(null)
    setParent2(null)
    setResult(null)
  }

  const canBreed = parent1 && parent2 && game.tokenBalance >= BREEDING_COST

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-violet-300">🧬 Breeding Lab</h2>
        <div className="glass-panel rounded-lg px-3 py-1.5 text-sm">
          <span className="text-slate-400">Cost: </span>
          <span className="text-amber-300 font-bold font-mono">{BREEDING_COST} BEAST</span>
          <span className="text-slate-500"> / </span>
          <span className="font-mono text-white">{game.tokenBalance} available</span>
        </div>
      </div>

      {/* ── Info banner ── */}
      <div className="glass-panel rounded-xl p-4 border border-violet-500/20">
        <h3 className="text-sm font-semibold text-violet-300 mb-1">How Breeding Works</h3>
        <ul className="text-xs text-slate-400 space-y-1">
          <li>🧬 Select two of your creatures as parents</li>
          <li>🎲 Child inherits traits from both parents with randomization</li>
          <li>⬆️ 20% chance the child has higher rarity than either parent</li>
          <li>💰 Costs {BREEDING_COST} BEAST tokens per breed</li>
        </ul>
      </div>

      {/* ── Parent selection ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ParentSlot
          label="Parent 1"
          creature={parent1}
          onClear={() => { setParent1(null); setResult(null) }}
        />
        <ParentSlot
          label="Parent 2"
          creature={parent2}
          onClear={() => { setParent2(null); setResult(null) }}
        />
      </div>

      {/* ── Your creatures to select ── */}
      {game.myCreatures.length === 0 ? (
        <p className="text-sm text-slate-500 italic text-center py-4">No creatures owned yet.</p>
      ) : (
        <div>
          <p className="text-xs text-slate-500 mb-2">Select parents from your collection:</p>
          <div className="flex flex-wrap gap-3">
            {game.myCreatures.map(c => (
              <div
                key={c.id}
                onClick={() => selectParent(c)}
                className={`cursor-pointer transition-all ${
                  parent1?.id === c.id || parent2?.id === c.id
                    ? 'ring-2 ring-violet-400 ring-offset-2 ring-offset-beast-bg rounded-xl'
                    : 'opacity-80 hover:opacity-100'
                }`}
              >
                <CreatureCard creature={c} size="sm" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Breed button ── */}
      <div className="flex gap-3">
        <button
          className="flex-1 btn-primary"
          disabled={!canBreed || loading}
          onClick={handleBreed}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="inline-block"
              >⟳</motion.span>
              Breeding...
            </span>
          ) : '🧬 Breed Now'}
        </button>
        <button className="btn-secondary" onClick={reset}>Reset</button>
      </div>

      {/* ── Result ── */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="glass-panel rounded-xl p-6 text-center border border-violet-500/30"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5 }}
              className="text-4xl mb-3"
            >
              🎉
            </motion.div>
            <h3 className="font-display text-xl text-white mb-1">New Beast Born!</h3>
            <p className="text-sm text-slate-400 mb-4">
              Meet <span className="text-violet-300 font-semibold">{result.name}</span> — offspring of {parent1?.name} × {parent2?.name}
            </p>
            <div className="flex justify-center">
              <CreatureCard creature={result} size="md" />
            </div>
            <div className="mt-4 flex gap-3 justify-center">
              <button className="btn-primary" onClick={reset}>🧬 Breed Again</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ParentSlot({ label, creature, onClear }) {
  return (
    <div className="glass-panel rounded-xl p-4 min-h-40 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-slate-500 font-mono">{label}</span>
        {creature && (
          <button onClick={onClear} className="text-xs text-slate-500 hover:text-red-400 transition-colors">✕ Remove</button>
        )}
      </div>

      {creature ? (
        <div className="flex justify-center">
          <CreatureCard creature={creature} size="sm" />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center border-2 border-dashed border-white/10 rounded-xl">
          <p className="text-sm text-slate-600 italic">Click a creature to select</p>
        </div>
      )}
    </div>
  )
}
