// ─────────────────────────────────────────────────────────────────────────────
// ConnectScreen — Splash page shown when wallet is not connected
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react'
import { motion } from 'framer-motion'
import { useWallet } from '../hooks/useWallet'

const FEATURES = [
  { icon: '⚔️', title: 'Turn-Based Battles',  desc: 'Fight AI opponents in strategic battles. Level up and unlock new moves.' },
  { icon: '🧬', title: 'Breed & Evolve',       desc: 'Combine two creatures to create unique offspring with inherited traits.' },
  { icon: '🏪', title: 'Trade on Market',      desc: 'Buy, sell, and trade your NFT creatures with other players.' },
  { icon: '⚡', title: 'Mint NFT Creatures',   desc: 'Mint rare creatures with on-chain ownership stored on Base Sepolia.' },
]

const CREATURE_EMOJIS = ['🔥', '💧', '🌍', '💨', '⚡', '🌟', '🐉', '🦋']

export default function ConnectScreen() {
  const wallet = useWallet()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">

      {/* ── Background orbs ── */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.5) 0%, transparent 70%)' }}
      />
      <motion.div
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.2, 0.1] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.3) 0%, transparent 70%)' }}
      />

      {/* ── Floating creature icons ── */}
      {CREATURE_EMOJIS.map((emoji, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl select-none pointer-events-none"
          style={{
            left:  `${10 + (i * 12)}%`,
            top:   `${15 + (i % 3) * 25}%`,
          }}
          animate={{
            y:       [0, -20, 0],
            opacity: [0.15, 0.4, 0.15],
            rotate:  [0, 10, -10, 0],
          }}
          transition={{
            duration: 4 + i * 0.7,
            repeat:   Infinity,
            delay:    i * 0.3,
          }}
        >
          {emoji}
        </motion.div>
      ))}

      {/* ── Main content ── */}
      <div className="relative z-10 text-center max-w-3xl">

        {/* Logo */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', duration: 0.8 }}
          className="text-7xl mb-4"
        >
          🐉
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-display text-5xl sm:text-6xl text-white mb-3"
          style={{ textShadow: '0 0 60px rgba(124,58,237,0.5)' }}
        >
          CryptoBeast
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="text-slate-400 text-lg mb-2"
        >
          Web3 Turn-Based Battle Arena
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-slate-600 text-sm mb-10 font-mono"
        >
          ERC-721 NFT Creatures · Base Sepolia Testnet · On-Chain Ownership
        </motion.p>

        {/* Connect button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, type: 'spring' }}
        >
          <button
            className="btn-primary text-lg py-4 px-10 animate-pulse-glow"
            onClick={wallet.connect}
            disabled={wallet.isConnecting}
          >
            {wallet.isConnecting ? (
              <span className="flex items-center gap-3">
                <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>⟳</motion.span>
                Connecting…
              </span>
            ) : (
              <span className="flex items-center gap-3">
                🦊 Connect MetaMask to Play
              </span>
            )}
          </button>

          <p className="text-xs text-slate-600 mt-3">
            Requires MetaMask · Base Sepolia Testnet · No real ETH needed
          </p>
        </motion.div>

        {/* Feature grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12"
        >
          {FEATURES.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.1 }}
              className="glass-panel rounded-xl p-4 text-left border border-white/5 hover:border-violet-500/30 transition-all"
            >
              <div className="text-3xl mb-2">{f.icon}</div>
              <div className="font-semibold text-sm text-white mb-1">{f.title}</div>
              <div className="text-xs text-slate-500 leading-relaxed">{f.desc}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Demo note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="mt-8 glass-panel rounded-xl p-4 border border-amber-500/20 text-left"
        >
          <p className="text-xs text-amber-300 font-semibold mb-1">⚠️ Testnet Demo</p>
          <p className="text-xs text-slate-500 leading-relaxed">
            This game runs on <strong className="text-slate-400">Base Sepolia testnet</strong>. Blockchain interactions
            are simulated locally — no real funds required. Smart contracts are included for full on-chain deployment.
            Get free Base Sepolia ETH from the{' '}
            <a href="https://www.coinbase.com/faucets/base-ethereum-goerli-faucet" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">
              Base faucet
            </a>.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
