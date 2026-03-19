// ─────────────────────────────────────────────────────────────────────────────
// App.jsx — Root component; wires providers, routing, layout
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { AnimatePresence, motion } from 'framer-motion'

import { WalletProvider, useWallet } from './hooks/useWallet'
import { GameProvider,  useGame  } from './hooks/useGame'

import Header        from './components/Header'
import ConnectScreen from './components/ConnectScreen'
import Dashboard     from './components/Dashboard'
import BattleArena   from './components/BattleArena'
import MyCollection  from './components/MyCollection'
import MintPage      from './components/MintPage'
import BreedingLab   from './components/BreedingLab'
import Marketplace   from './components/Marketplace'

const NAV_TABS = [
  { id: 'home',    label: 'Home',       icon: '🏠' },
  { id: 'battle',  label: 'Battle',     icon: '⚔️' },
  { id: 'collect', label: 'Collection', icon: '🐉' },
  { id: 'mint',    label: 'Mint',       icon: '⚡' },
  { id: 'breed',   label: 'Breed',      icon: '🧬' },
  { id: 'market',  label: 'Market',     icon: '🏪' },
]

// ── Inner app (has access to wallet + game context) ──
function AppInner() {
  const wallet = useWallet()
  const game   = useGame()
  const [tab, setTab] = useState('home')

  // Sync game state when wallet connects/changes
  useEffect(() => {
    game.initForAddress(wallet.address)
  }, [wallet.address])

  if (!wallet.isConnected) {
    return <ConnectScreen />
  }

  return (
    <div className="scanlines min-h-screen flex flex-col">
      <Header />

      {/* ── Mobile token strip ── */}
      <div className="sm:hidden flex items-center justify-center gap-4 py-2 px-4 border-b border-white/5 text-xs">
        <span className="text-amber-300 font-mono font-semibold">💰 {game.tokenBalance} BEAST</span>
        <span className="text-slate-600">·</span>
        <span className="text-slate-400">{game.myCreatures.length} creatures</span>
      </div>

      {/* ── Desktop nav sidebar + content ── */}
      <div className="flex flex-1 max-w-7xl w-full mx-auto px-4 py-4 gap-4">

        {/* Sidebar nav (desktop) */}
        <nav className="hidden lg:flex flex-col gap-1 w-44 shrink-0">
          {NAV_TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`nav-tab ${tab === t.id ? 'active' : ''}`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}

          {/* Battle stats sidebar widget */}
          <div className="mt-4 glass-panel rounded-xl p-3 border border-white/5">
            <p className="text-xs text-slate-500 mb-2">Battle Record</p>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Wins</span>
                <span className="text-emerald-400 font-mono">{game.totalWins}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Battles</span>
                <span className="text-slate-300 font-mono">{game.totalBattles}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Win Rate</span>
                <span className="text-violet-300 font-mono">
                  {game.totalBattles > 0 ? Math.round((game.totalWins / game.totalBattles) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </nav>

        {/* ── Main content ── */}
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              {tab === 'home'    && <Dashboard setTab={setTab} />}
              {tab === 'battle'  && <BattleArena />}
              {tab === 'collect' && <MyCollection onBattle={() => setTab('battle')} />}
              {tab === 'mint'    && <MintPage />}
              {tab === 'breed'   && <BreedingLab />}
              {tab === 'market'  && <Marketplace />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="lg:hidden sticky bottom-0 glass-panel border-t border-white/5 px-2 py-1">
        <div className="flex justify-around">
          {NAV_TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center px-2 py-1.5 rounded-lg transition-all text-xs gap-0.5 ${
                tab === t.id
                  ? 'text-violet-300 bg-violet-600/20'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <span className="text-lg">{t.icon}</span>
              <span className="hidden xs:block">{t.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

// ── Root export wraps all providers ──
export default function App() {
  return (
    <WalletProvider>
      <GameProvider>
        <AppInner />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#111118',
              color: '#e2e8f0',
              border: '1px solid rgba(124,58,237,0.3)',
              fontFamily: 'Rajdhani, sans-serif',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#7c3aed', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </GameProvider>
    </WalletProvider>
  )
}
