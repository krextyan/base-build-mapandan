// ─────────────────────────────────────────────────────────────────────────────
// Header — Top navigation bar with wallet connect button
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWallet, TARGET_CHAIN } from '../hooks/useWallet'
import { useGame } from '../hooks/useGame'

export default function Header() {
  const wallet = useWallet()
  const game   = useGame()
  const [showDropdown, setShowDropdown] = useState(false)

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">

        {/* ── Logo ── */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="text-2xl"
          >
            🐉
          </motion.div>
          <span className="font-display text-lg text-white hidden sm:block">CryptoBeast</span>
        </div>

        {/* ── Right side ── */}
        <div className="flex items-center gap-3">

          {/* Token balance */}
          {wallet.isConnected && (
            <div className="hidden sm:flex items-center gap-1.5 bg-amber-500/10 border border-amber-400/20 rounded-lg px-3 py-1.5">
              <span className="text-amber-300 text-sm">💰</span>
              <span className="font-mono text-sm font-semibold text-amber-300">{game.tokenBalance}</span>
              <span className="text-xs text-slate-500">BEAST</span>
            </div>
          )}

          {/* Chain warning */}
          {wallet.isConnected && !wallet.isCorrectChain && (
            <button
              onClick={wallet.switchChain}
              className="hidden sm:flex items-center gap-1.5 bg-red-500/10 border border-red-400/30 rounded-lg px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/20 transition-colors"
            >
              ⚠️ Wrong Network
            </button>
          )}

          {/* Wallet button */}
          {!wallet.isConnected ? (
            <button
              className="btn-primary text-sm py-2 px-4"
              onClick={wallet.connect}
              disabled={wallet.isConnecting}
            >
              {wallet.isConnecting ? (
                <span className="flex items-center gap-2">
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>⟳</motion.span>
                  Connecting…
                </span>
              ) : '🦊 Connect Wallet'}
            </button>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(d => !d)}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm font-mono text-slate-300">{wallet.shortAddress}</span>
                <span className="text-slate-500 text-xs">▾</span>
              </button>

              {/* Dropdown */}
              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    className="absolute right-0 top-full mt-2 w-56 glass-panel rounded-xl border border-white/10 overflow-hidden shadow-xl z-50"
                    onMouseLeave={() => setShowDropdown(false)}
                  >
                    <div className="p-3 border-b border-white/5">
                      <p className="text-xs text-slate-500">Connected as</p>
                      <p className="text-sm font-mono text-white truncate">{wallet.address}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {parseFloat(wallet.balance).toFixed(4)} ETH
                        <span className="ml-2 text-slate-600">·</span>
                        <span className="ml-2">{wallet.isCorrectChain ? `✅ ${TARGET_CHAIN.name}` : '❌ Wrong Chain'}</span>
                      </p>
                    </div>

                    {!wallet.isCorrectChain && (
                      <button
                        className="w-full text-left px-3 py-2 text-sm text-amber-400 hover:bg-white/5 transition-colors"
                        onClick={() => { wallet.switchChain(); setShowDropdown(false) }}
                      >
                        🔄 Switch to {TARGET_CHAIN.name}
                      </button>
                    )}

                    <button
                      className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-white/5 transition-colors"
                      onClick={() => { wallet.disconnect(); setShowDropdown(false) }}
                    >
                      👋 Disconnect
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
