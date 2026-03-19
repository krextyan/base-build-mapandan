// ─────────────────────────────────────────────────────────────────────────────
// MintPage — Mint new NFT creatures
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import { STARTER_CREATURES, RARITIES, calculateStats } from '../data/gameData'
import toast from 'react-hot-toast'

const TYPE_EMOJI = { fire: '🔥', water: '💧', earth: '🌍', air: '💨' }

export default function MintPage() {
  const game = useGame()
  const [minting, setMinting] = useState(null)
  const [success,  setSuccess] = useState(null)

  async function handleMint(template) {
    setMinting(template.templateId)
    setSuccess(null)

    // Simulate blockchain transaction delay
    await new Promise(r => setTimeout(r, 1200))

    const mintCost = RARITIES[template.rarity]?.mintCost ?? 0
    const shouldPay = mintCost > 0
    const result = game.mintCreature(template.templateId, shouldPay)
    if (result.success) {
      setSuccess(result.creature)
    }
    setMinting(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-violet-300">⚡ Mint Creatures</h2>
        <div className="text-sm text-slate-400">
          <span className="text-white font-mono">{game.myCreatures.length}</span> / ∞ owned
        </div>
      </div>

      {/* Info */}
      <div className="glass-panel rounded-xl p-4 border border-amber-500/20">
        <p className="text-xs text-amber-300 font-semibold mb-1">⚠️ Testnet Mode</p>
        <p className="text-xs text-slate-400">
          Minting is simulated on-chain via localStorage. In production, this calls the CryptoBeast NFT contract on Base Sepolia.
          Each creature is an ERC-721 token with on-chain metadata and IPFS imagery.
        </p>
      </div>

      {/* Template grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STARTER_CREATURES.map(template => (
          <MintCard
            key={template.templateId}
            template={template}
            isMinting={minting === template.templateId}
            alreadyOwned={game.myCreatures.some(c => c.templateId === template.templateId)}
            onMint={() => handleMint(template)}
          />
        ))}
      </div>

      {/* Success notification */}
      {success && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-xl p-4 border border-emerald-400/40 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-full overflow-hidden border border-emerald-400/40">
            <img src={success.image} alt={success.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-semibold text-emerald-300">✅ Minted Successfully!</p>
            <p className="text-sm text-slate-400">
              <span className="text-white">{success.name}</span> — Token #{success.tokenId} added to your wallet
            </p>
          </div>
          <button
            className="ml-auto text-slate-500 hover:text-white"
            onClick={() => setSuccess(null)}
          >✕</button>
        </motion.div>
      )}
    </div>
  )
}

function MintCard({ template, isMinting, alreadyOwned, onMint }) {
  const rarity   = RARITIES[template.rarity]
  const stats    = template.baseStats
  const mintCost = rarity.mintCost

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`glass-panel rounded-xl overflow-hidden border transition-all ${
        template.rarity === 'legendary' ? 'border-amber-400/40' :
        template.rarity === 'epic'      ? 'border-purple-400/40' :
        template.rarity === 'rare'      ? 'border-blue-400/40' : 'border-white/10'
      }`}
    >
      {/* Rarity bar */}
      <div className="h-1.5" style={{ background: `linear-gradient(90deg, transparent, ${rarity.color}, transparent)` }} />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-display text-lg text-white">{template.name}</h3>
            <span className="text-sm font-semibold" style={{ color: rarity.color }}>✦ {rarity.label}</span>
          </div>
          <span className={`text-lg px-2 py-1 rounded-lg type-${template.type}`}>
            {TYPE_EMOJI[template.type]}
          </span>
        </div>

        {/* Avatar */}
        <div className="flex justify-center mb-3">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 rounded-full overflow-hidden border-2"
            style={{ borderColor: rarity.color + '60' }}
          >
            <img src={template.image} alt={template.name} className="w-full h-full object-cover" />
          </motion.div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-400 mb-3 text-center italic">{template.description}</p>

        {/* Base stats */}
        <div className="grid grid-cols-3 gap-2 mb-3 text-center">
          <StatBadge label="HP"  value={stats.hp}      color="#22c55e" />
          <StatBadge label="ATK" value={stats.attack}   color="#ef4444" />
          <StatBadge label="DEF" value={stats.defense}  color="#3b82f6" />
        </div>

        {/* Mint button */}
        <button
          className={`w-full ${
            alreadyOwned ? 'btn-secondary' :
            mintCost === 0 ? 'btn-primary' : 'btn-gold'
          }`}
          onClick={onMint}
          disabled={isMinting}
        >
          {isMinting ? (
            <span className="flex items-center justify-center gap-2">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >⟳</motion.span>
              Minting...
            </span>
          ) : alreadyOwned ? (
            '✅ Mint Another'
          ) : mintCost === 0 ? (
            '⚡ Mint Free'
          ) : (
            `💰 Mint for ${mintCost} BEAST`
          )}
        </button>
      </div>
    </motion.div>
  )
}

function StatBadge({ label, value, color }) {
  return (
    <div className="bg-white/3 rounded-lg p-2">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-bold font-mono" style={{ color }}>{value}</div>
    </div>
  )
}
