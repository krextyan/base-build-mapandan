// ─────────────────────────────────────────────────────────────────────────────
// BattleArena — Turn-based battle UI with animations
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBattle, BATTLE_PHASE } from '../hooks/useBattle'
import { useGame } from '../hooks/useGame'
import { BATTLE_REWARDS, calculateStats, AI_OPPONENTS, STARTER_CREATURES, createCreatureFromTemplate } from '../data/gameData'
import CreatureCard from './CreatureCard'

const TYPE_EMOJI = { fire: '🔥', water: '💧', earth: '🌍', air: '💨' }

export default function BattleArena() {
  const game   = useGame()
  const battle = useBattle()
  const logRef = useRef(null)

  // Auto-scroll battle log
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [battle.log])

  // Record result when battle ends
  useEffect(() => {
    if (battle.phase === BATTLE_PHASE.BATTLE_OVER && battle.winner && battle.playerCreature) {
      const isWin = battle.winner === 'player'
      const rewards = isWin ? BATTLE_REWARDS.win : BATTLE_REWARDS.loss
      game.recordBattleResult(battle.playerCreature.id, isWin ? 'win' : 'loss', rewards.xp, rewards.tokens)
    }
  }, [battle.phase, battle.winner])

  // ── Setup screen ──
  if (battle.phase === BATTLE_PHASE.IDLE) {
    return <BattleSetup game={game} battle={battle} />
  }

  const pStats = battle.playerCreature ? calculateStats(battle.playerCreature.baseStats, battle.playerCreature.level, battle.playerCreature.rarity) : null
  const eStats = battle.enemyCreature  ? calculateStats(battle.enemyCreature.baseStats,  battle.enemyCreature.level,  battle.enemyCreature.rarity)  : null

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-violet-300">⚔️ Battle Arena</h2>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="font-mono">Turn {battle.turnCount + 1}</span>
          {battle.phase !== BATTLE_PHASE.BATTLE_OVER && (
            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
              battle.turn === 'player' ? 'bg-violet-600/20 text-violet-300' : 'bg-red-600/20 text-red-300'
            }`}>
              {battle.turn === 'player' ? '🎮 Your Turn' : '🤖 Enemy Turn'}
            </span>
          )}
        </div>
      </div>

      {/* ── Battle field ── */}
      <div className="glass-panel rounded-xl p-4 relative overflow-hidden min-h-64">
        {/* Background grid */}
        <div className="absolute inset-0 bg-grid-pattern bg-[size:24px_24px] opacity-30" />

        <div className="relative flex items-center justify-between gap-4">
          {/* Player creature */}
          <CombatantDisplay
            creature={battle.playerCreature}
            currentHP={battle.playerHP}
            maxHP={battle.playerMaxHP}
            label="YOU"
            side="player"
            isAttacking={battle.activeAnim === 'player-attack'}
            isHit={battle.activeAnim === 'player-hit'}
            dmgInfo={battle.lastDmg.player}
          />

          {/* VS */}
          <div className="flex flex-col items-center gap-2">
            <motion.div
              animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-3xl"
            >
              ⚡
            </motion.div>
            <span className="font-display text-sm text-slate-500">VS</span>
          </div>

          {/* Enemy creature */}
          <CombatantDisplay
            creature={battle.enemyCreature}
            currentHP={battle.enemyHP}
            maxHP={battle.enemyMaxHP}
            label="ENEMY"
            side="enemy"
            isAttacking={battle.activeAnim === 'enemy-attack'}
            isHit={battle.activeAnim === 'enemy-hit'}
            dmgInfo={battle.lastDmg.enemy}
          />
        </div>
      </div>

      {/* ── Battle over banner ── */}
      <AnimatePresence>
        {battle.phase === BATTLE_PHASE.BATTLE_OVER && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-xl p-4 text-center border ${
              battle.winner === 'player'
                ? 'bg-amber-500/10 border-amber-400/40'
                : 'bg-red-500/10 border-red-400/40'
            }`}
          >
            <div className="text-3xl mb-1">
              {battle.winner === 'player' ? '🏆' : '💀'}
            </div>
            <h3 className={`font-display text-xl mb-1 ${battle.winner === 'player' ? 'text-amber-300' : 'text-red-300'}`}>
              {battle.winner === 'player' ? 'Victory!' : 'Defeated!'}
            </h3>
            <p className="text-sm text-slate-400 mb-3">
              {battle.winner === 'player'
                ? `+${BATTLE_REWARDS.win.tokens} BEAST tokens, +${BATTLE_REWARDS.win.xp} XP earned`
                : `+${BATTLE_REWARDS.loss.tokens} BEAST tokens, +${BATTLE_REWARDS.loss.xp} XP earned`
              }
            </p>
            <button className="btn-primary" onClick={battle.resetBattle}>
              🔄 New Battle
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Move selection ── */}
      {battle.phase === BATTLE_PHASE.SELECTING && battle.turn === 'player' && (
        <div>
          <p className="text-xs text-slate-500 mb-2 font-mono">CHOOSE YOUR MOVE:</p>
          <div className="grid grid-cols-2 gap-2">
            {battle.playerMoves.map(move => (
              <MoveButton
                key={move.id}
                move={move}
                creatureType={battle.playerCreature?.type}
                onClick={() => battle.playerMove(move)}
                disabled={battle.isAnimating}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Battle log ── */}
      <div>
        <p className="text-xs text-slate-500 mb-2 font-mono">BATTLE LOG:</p>
        <div
          ref={logRef}
          className="glass-panel rounded-lg p-3 h-32 overflow-y-auto space-y-1"
        >
          {battle.log.map(entry => (
            <LogEntry key={entry.id} entry={entry} />
          ))}
          {battle.log.length === 0 && (
            <p className="text-xs text-slate-600 italic">Battle events will appear here…</p>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Battle setup ──
function BattleSetup({ game, battle }) {
  const [selectedCreature, setSelectedCreature] = React.useState(null)
  const [selectedOpponent, setSelectedOpponent] = React.useState(null)

  const startFight = () => {
    if (!selectedCreature || !selectedOpponent) return

    // Create enemy creature from AI opponent template
    const template = STARTER_CREATURES.find(c => c.templateId === selectedOpponent.creatures[0])
    if (!template) return
    const enemyCreature = {
      ...createCreatureFromTemplate(template, 'ai'),
      level: Math.max(1, selectedCreature.level + (selectedOpponent.difficulty === 'easy' ? -1 : selectedOpponent.difficulty === 'hard' ? 2 : 0)),
      xp: 0,
    }

    battle.startBattle(selectedCreature, enemyCreature)
  }

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl text-violet-300">⚔️ Choose Your Fighter</h2>

      {/* Pick your creature */}
      <div>
        <p className="text-sm text-slate-400 mb-2">Your Creature:</p>
        {game.myCreatures.length === 0 ? (
          <p className="text-sm text-slate-500 italic">No creatures yet. Mint one first!</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {game.myCreatures.map(c => (
              <CreatureCard
                key={c.id}
                creature={c}
                size="sm"
                selected={selectedCreature?.id === c.id}
                onClick={() => setSelectedCreature(c)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pick opponent */}
      <div>
        <p className="text-sm text-slate-400 mb-2">Opponent (AI):</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {AI_OPPONENTS.map(opp => (
            <button
              key={opp.id}
              onClick={() => setSelectedOpponent(opp)}
              className={`p-4 rounded-xl border text-left transition-all ${
                selectedOpponent?.id === opp.id
                  ? 'border-violet-400/60 bg-violet-600/10'
                  : 'border-white/10 bg-beast-panel hover:border-white/20'
              }`}
            >
              <div className="text-3xl mb-2">{opp.avatar}</div>
              <div className="font-semibold text-white">{opp.name}</div>
              <div className={`text-xs mt-1 ${
                opp.difficulty === 'easy' ? 'text-green-400' :
                opp.difficulty === 'medium' ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {opp.difficulty.toUpperCase()}
              </div>
            </button>
          ))}
        </div>
      </div>

      <button
        className="btn-primary w-full"
        disabled={!selectedCreature || !selectedOpponent}
        onClick={startFight}
      >
        ⚔️ Start Battle!
      </button>
    </div>
  )
}

// ── Combatant display ──
function CombatantDisplay({ creature, currentHP, maxHP, label, side, isAttacking, isHit, dmgInfo }) {
  if (!creature) return null
  const hpPct = Math.max(0, (currentHP / maxHP) * 100)
  const hpColor = hpPct > 50 ? 'hp-high' : hpPct > 25 ? 'hp-mid' : 'hp-low'

  return (
    <div className={`flex-1 ${side === 'enemy' ? 'text-right' : 'text-left'}`}>
      <div className="text-xs text-slate-500 font-mono mb-1">{label}</div>

      {/* Avatar + damage float */}
      <div className={`relative flex ${side === 'enemy' ? 'justify-end' : 'justify-start'}`}>
        <motion.div
          animate={
            isAttacking ? { x: side === 'player' ? 30 : -30, scale: 1.1 } :
            isHit       ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }
          }
          transition={{ duration: 0.4 }}
          className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/10"
          style={{ filter: currentHP <= 0 ? 'grayscale(1) opacity(0.5)' : 'none' }}
        >
          <img src={creature.image} alt={creature.name} className="w-full h-full object-cover" />
        </motion.div>

        {/* Damage float */}
        <AnimatePresence>
          {dmgInfo && (
            <motion.div
              key={Date.now()}
              initial={{ opacity: 1, y: 0, scale: 1 }}
              animate={{ opacity: 0, y: -50, scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className={`absolute -top-2 ${side === 'enemy' ? '-right-2' : '-left-2'} z-10 font-display font-bold ${
                dmgInfo.isCrit ? 'text-amber-300 text-2xl' : 'text-red-400 text-xl'
              }`}
            >
              -{dmgInfo.damage}{dmgInfo.isCrit ? '!' : ''}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Name + HP */}
      <div className="mt-1">
        <div className="font-semibold text-sm text-white truncate">{creature.name}</div>
        <div className="text-xs text-slate-400 font-mono">Lv.{creature.level} {TYPE_EMOJI[creature.type]}</div>
        <div className="mt-1 flex items-center gap-1">
          <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${hpColor}`}
              animate={{ width: `${hpPct}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span className="text-xs font-mono text-slate-400">{currentHP}</span>
        </div>
      </div>
    </div>
  )
}

// ── Move button ──
function MoveButton({ move, creatureType, onClick, disabled }) {
  const typeColors = {
    fire:   'border-red-500/40 hover:border-red-400 hover:bg-red-500/10 text-red-300',
    water:  'border-blue-500/40 hover:border-blue-400 hover:bg-blue-500/10 text-blue-300',
    earth:  'border-green-500/40 hover:border-green-400 hover:bg-green-500/10 text-green-300',
    air:    'border-slate-400/40 hover:border-slate-300 hover:bg-slate-400/10 text-slate-300',
    normal: 'border-white/10 hover:border-white/20 hover:bg-white/5 text-slate-300',
  }

  return (
    <button
      className={`move-btn border bg-beast-panel/50 ${typeColors[move.type] || typeColors.normal} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      <div className="flex items-center gap-2">
        <span className="text-lg">{move.icon}</span>
        <div>
          <div className="font-semibold">{move.name}</div>
          <div className="text-xs opacity-60">PWR: {move.power}</div>
        </div>
      </div>
    </button>
  )
}

// ── Log entry ──
function LogEntry({ entry }) {
  const colors = {
    player: 'text-violet-300',
    enemy:  'text-red-300',
    system: 'text-amber-300',
    win:    'text-emerald-400',
    loss:   'text-red-400',
    reward: 'text-amber-300',
    normal: 'text-slate-400',
  }
  return (
    <motion.p
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={`text-xs ${colors[entry.type] || colors.normal}`}
    >
      {entry.msg}
    </motion.p>
  )
}
