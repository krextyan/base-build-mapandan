// ─────────────────────────────────────────────────────────────────────────────
// Marketplace — Buy/sell creatures UI
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import CreatureCard from './CreatureCard'
import { RARITIES, calculateStats } from '../data/gameData'
import toast from 'react-hot-toast'

export default function Marketplace() {
  const game = useGame()
  const [listingCreature, setListingCreature] = useState(null)
  const [listPrice, setListPrice]             = useState('')
  const [filter, setFilter]                   = useState('all') // 'all' | 'mine' | rarity

  const allListings = game.getAllMarketListings()
  const filteredListings = allListings.filter(c => {
    if (filter === 'mine') return c.owner === game.address
    if (filter === 'all')  return true
    return c.rarity === filter
  })

  function handleList(creature) {
    setListingCreature(creature)
    setListPrice('')
  }

  function confirmListing() {
    const price = parseInt(listPrice, 10)
    if (!price || price <= 0) { toast.error('Enter a valid price'); return }
    game.listForSale(listingCreature.id, price)
    setListingCreature(null)
  }

  function handleBuy(creature) {
    if (creature.owner === game.address) {
      game.delistFromSale(creature.id)
    } else {
      game.buyCreature(creature.id)
    }
  }

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-display text-xl text-violet-300">🏪 Marketplace</h2>
        <div className="text-sm text-slate-400">
          <span className="text-amber-300 font-semibold font-mono">{game.tokenBalance}</span> BEAST tokens
        </div>
      </div>

      {/* ── Filter tabs ── */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'mine', 'legendary', 'epic', 'rare', 'common'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
              filter === f
                ? 'bg-violet-600/20 border-violet-400/40 text-violet-300'
                : 'border-white/10 text-slate-400 hover:border-white/20'
            }`}
          >
            {f === 'all'  ? '📋 All' :
             f === 'mine' ? '👤 My Listings' :
             `✦ ${f.charAt(0).toUpperCase() + f.slice(1)}`}
          </button>
        ))}
      </div>

      {/* ── List your creature ── */}
      <div className="glass-panel rounded-xl p-4">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">📦 List a Creature for Sale</h3>
        {game.myCreatures.length === 0 ? (
          <p className="text-sm text-slate-500 italic">You have no creatures to list.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {game.myCreatures.filter(c => !c.forSale).map(c => (
              <button
                key={c.id}
                onClick={() => handleList(c)}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-sm text-slate-300 hover:border-violet-400/40 hover:bg-violet-600/10 transition-all"
              >
                {c.name} (Lv.{c.level})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Market grid ── */}
      {filteredListings.length === 0 ? (
        <div className="text-center py-12 text-slate-500 italic">No listings match this filter.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredListings.map(creature => (
            <MarketCard
              key={creature.id}
              creature={creature}
              isOwner={creature.owner === game.address}
              canAfford={game.tokenBalance >= creature.price}
              onBuy={() => handleBuy(creature)}
            />
          ))}
        </div>
      )}

      {/* ── Listing modal ── */}
      <AnimatePresence>
        {listingCreature && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setListingCreature(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel rounded-2xl p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="font-display text-lg text-white mb-4">List {listingCreature.name}</h3>
              <div className="flex justify-center mb-4">
                <CreatureCard creature={listingCreature} size="sm" />
              </div>
              <div className="mb-4">
                <label className="text-xs text-slate-400 mb-1 block">Price (BEAST tokens)</label>
                <input
                  type="number"
                  min="1"
                  value={listPrice}
                  onChange={e => setListPrice(e.target.value)}
                  placeholder="e.g. 100"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-violet-400"
                />
              </div>
              <div className="flex gap-2">
                <button className="flex-1 btn-secondary" onClick={() => setListingCreature(null)}>Cancel</button>
                <button className="flex-1 btn-gold" onClick={confirmListing}>🏪 List Now</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MarketCard({ creature, isOwner, canAfford, onBuy }) {
  const rarity = RARITIES[creature.rarity]
  const stats  = calculateStats(creature.baseStats, creature.level, creature.rarity)

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`glass-panel rounded-xl overflow-hidden border transition-all ${
        creature.rarity === 'legendary' ? 'border-amber-400/40' :
        creature.rarity === 'epic'      ? 'border-purple-400/40' :
        creature.rarity === 'rare'      ? 'border-blue-400/40' : 'border-white/10'
      }`}
    >
      <div className="h-1" style={{ background: rarity.color }} />
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10">
            <img src={creature.image} alt={creature.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white truncate">{creature.name}</div>
            <div className="text-xs" style={{ color: rarity.color }}>✦ {rarity.label}</div>
          </div>
        </div>

        <div className="text-xs text-slate-500 space-y-0.5 mb-2">
          <div className="flex justify-between">
            <span>Lv.{creature.level}</span>
            <span>#{creature.tokenId}</span>
          </div>
          <div className="flex justify-between">
            <span>HP {stats.hp}</span>
            <span>ATK {stats.attack}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mb-2">
          <span className="text-amber-300 font-bold font-mono">{creature.price} BEAST</span>
        </div>

        {isOwner ? (
          <button className="w-full btn-secondary text-xs py-1.5" onClick={onBuy}>
            ❌ Delist
          </button>
        ) : (
          <button
            className={`w-full text-xs py-1.5 ${canAfford ? 'btn-gold' : 'btn-secondary opacity-50'}`}
            onClick={onBuy}
            disabled={!canAfford}
          >
            {canAfford ? '💰 Buy Now' : '❌ Insufficient'}
          </button>
        )}
      </div>
    </motion.div>
  )
}
