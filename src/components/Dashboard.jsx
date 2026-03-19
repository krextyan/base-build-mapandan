// ─────────────────────────────────────────────────────────────────────────────
// Dashboard — Player stats overview and quick actions
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react'
import { motion } from 'framer-motion'
import { useWallet } from '../hooks/useWallet'
import { useGame } from '../hooks/useGame'
import { RARITIES } from '../data/gameData'

export default function Dashboard({ setTab }) {
  const wallet = useWallet()
  const game   = useGame()

  const rarityBreakdown = ['legendary', 'epic', 'rare', 'common'].map(r => ({
    rarity: r,
    count: game.myCreatures.filter(c => c.rarity === r).length,
  })).filter(r => r.count > 0)

  const winRate = game.totalBattles > 0
    ? Math.round((game.totalWins / game.totalBattles) * 100)
    : 0

  const recentBattles = game.battleLog.slice(0, 5)

  return (
    <div className="space-y-5">
      {/* ── Welcome ── */}
      <div className="glass-panel rounded-xl p-5 border border-violet-500/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern bg-[size:20px_20px] opacity-20" />
        <div className="relative">
          <h2 className="font-display text-2xl text-white mb-1">
            Welcome back, Trainer
          </h2>
          <p className="text-slate-400 text-sm font-mono">{wallet.shortAddress}</p>
        </div>
      </div>

      {/* ── Stats grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Creatures" value={game.myCreatures.length}  icon="🐉" color="#7c3aed" />
        <StatCard label="BEAST Tokens" value={game.tokenBalance}     icon="💰" color="#f59e0b" />
        <StatCard label="Total Wins"  value={game.totalWins}         icon="🏆" color="#22c55e" />
        <StatCard label="Win Rate"    value={`${winRate}%`}          icon="📊" color="#3b82f6" />
      </div>

      {/* ── Rarity breakdown ── */}
      {rarityBreakdown.length > 0 && (
        <div className="glass-panel rounded-xl p-4">
          <h3 className="text-sm text-slate-400 mb-3 font-semibold">Your Beast Rarities</h3>
          <div className="flex gap-3 flex-wrap">
            {rarityBreakdown.map(({ rarity, count }) => {
              const r = RARITIES[rarity]
              return (
                <div key={rarity} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                  <span className="text-sm" style={{ color: r.color }}>{r.label}</span>
                  <span className="text-sm text-slate-400 font-mono">×{count}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Quick actions ── */}
      <div>
        <h3 className="text-sm text-slate-400 mb-3 font-semibold">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: '⚔️ Battle',     tab: 'battle',   desc: 'Fight AI opponents',   color: 'from-violet-600/20' },
            { label: '⚡ Mint',       tab: 'mint',     desc: 'Get new creatures',     color: 'from-amber-600/20' },
            { label: '🧬 Breed',      tab: 'breed',    desc: 'Create new offspring',  color: 'from-green-600/20' },
            { label: '🏪 Market',     tab: 'market',   desc: 'Trade with others',     color: 'from-blue-600/20' },
          ].map(item => (
            <motion.button
              key={item.tab}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setTab(item.tab)}
              className={`glass-panel rounded-xl p-4 text-left border border-white/5 hover:border-white/15 transition-all bg-gradient-to-br ${item.color} to-transparent`}
            >
              <div className="text-2xl mb-1">{item.label.split(' ')[0]}</div>
              <div className="font-semibold text-sm text-white">{item.label.split(' ').slice(1).join(' ')}</div>
              <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* ── Recent battles ── */}
      {recentBattles.length > 0 && (
        <div className="glass-panel rounded-xl p-4">
          <h3 className="text-sm text-slate-400 mb-3 font-semibold">Recent Battles</h3>
          <div className="space-y-2">
            {recentBattles.map(entry => {
              const creature = game.creatures.find(c => c.id === entry.creatureId)
              return (
                <div key={entry.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span>{entry.outcome === 'win' ? '🏆' : '💀'}</span>
                    <span className={entry.outcome === 'win' ? 'text-emerald-400' : 'text-red-400'}>
                      {entry.outcome === 'win' ? 'Victory' : 'Defeat'}
                    </span>
                    {creature && <span className="text-slate-500">with {creature.name}</span>}
                  </div>
                  <div className="text-xs text-slate-500 font-mono">
                    +{entry.earnedTokens} 💰 +{entry.earnedXP} XP
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── No creatures CTA ── */}
      {game.myCreatures.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8 glass-panel rounded-xl border border-amber-500/20"
        >
          <div className="text-5xl mb-3">🥚</div>
          <h3 className="font-display text-xl text-amber-300 mb-2">No Beasts Yet!</h3>
          <p className="text-sm text-slate-400 mb-4">Connect your wallet and mint your first creature</p>
          <button className="btn-primary" onClick={() => setTab('mint')}>⚡ Mint Now</button>
        </motion.div>
      )}
    </div>
  )
}

function StatCard({ label, value, icon, color }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass-panel rounded-xl p-4 border border-white/5"
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{icon}</span>
        <span className="text-xs text-slate-500">{label}</span>
      </div>
      <div className="font-display text-2xl font-bold" style={{ color }}>{value}</div>
    </motion.div>
  )
}
