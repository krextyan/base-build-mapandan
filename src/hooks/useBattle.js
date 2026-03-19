// ─────────────────────────────────────────────────────────────────────────────
// useBattle — Turn-based battle engine
// Manages: battle state, turn order, AI logic, damage calculation, result
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useCallback, useRef } from 'react'
import {
  calculateDamage,
  calculateStats,
  getAvailableMoves,
  BATTLE_REWARDS,
} from '../data/gameData'

export const BATTLE_PHASE = {
  IDLE:         'idle',
  SELECTING:    'selecting',
  ANIMATING:    'animating',
  BATTLE_OVER:  'battle_over',
}

export function useBattle() {
  const [phase,         setPhase]         = useState(BATTLE_PHASE.IDLE)
  const [playerCreature, setPlayerCreature] = useState(null)
  const [enemyCreature,  setEnemyCreature]  = useState(null)
  const [playerHP,      setPlayerHP]       = useState(0)
  const [enemyHP,       setEnemyHP]        = useState(0)
  const [playerMaxHP,   setPlayerMaxHP]    = useState(0)
  const [enemyMaxHP,    setEnemyMaxHP]     = useState(0)
  const [turn,          setTurn]           = useState('player') // 'player' | 'enemy'
  const [log,           setLog]            = useState([])
  const [lastDmg,       setLastDmg]        = useState({ player: null, enemy: null })
  const [winner,        setWinner]         = useState(null) // 'player' | 'enemy'
  const [isAnimating,   setIsAnimating]    = useState(false)
  const [activeAnim,    setActiveAnim]     = useState(null) // 'player-attack' | 'enemy-attack' | 'player-hit' | 'enemy-hit'
  const [turnCount,     setTurnCount]      = useState(0)

  const addLog = (msg, type = 'normal') => {
    setLog(prev => [...prev, { msg, type, id: Date.now() + Math.random() }])
  }

  // ── Start a new battle ──
  const startBattle = useCallback((player, enemy) => {
    const pStats = calculateStats(player.baseStats, player.level, player.rarity)
    const eStats = calculateStats(enemy.baseStats, enemy.level, enemy.rarity)

    setPlayerCreature(player)
    setEnemyCreature(enemy)
    setPlayerHP(pStats.hp)
    setEnemyHP(eStats.hp)
    setPlayerMaxHP(pStats.hp)
    setEnemyMaxHP(eStats.hp)
    setTurn('player')
    setLog([])
    setWinner(null)
    setLastDmg({ player: null, enemy: null })
    setIsAnimating(false)
    setTurnCount(0)
    setPhase(BATTLE_PHASE.SELECTING)

    addLog(`⚔️ Battle Start! ${player.name} vs ${enemy.name}!`, 'system')
  }, [])

  // ── Player selects a move ──
  const playerMove = useCallback((move) => {
    if (phase !== BATTLE_PHASE.SELECTING || turn !== 'player' || isAnimating) return

    setIsAnimating(true)
    setPhase(BATTLE_PHASE.ANIMATING)

    const pStats = calculateStats(playerCreature.baseStats, playerCreature.level, playerCreature.rarity)
    const eStats = calculateStats(enemyCreature.baseStats,  enemyCreature.level,  enemyCreature.rarity)

    const { damage, typeMultiplier, isCrit } = calculateDamage(pStats, eStats, move, playerCreature.type, enemyCreature.type)

    setActiveAnim('player-attack')

    setTimeout(() => {
      setActiveAnim('enemy-hit')
      setLastDmg(prev => ({ ...prev, enemy: { damage, isCrit, typeMultiplier } }))

      setEnemyHP(prev => {
        const newHP = Math.max(0, prev - damage)
        return newHP
      })

      let logMsg = `${playerCreature.name} used ${move.icon} ${move.name} for ${damage} dmg!`
      if (typeMultiplier > 1) logMsg += ' 🔥 Super effective!'
      if (typeMultiplier < 1) logMsg += ' 💨 Not very effective...'
      if (isCrit) logMsg += ' ✨ Critical hit!'
      addLog(logMsg, 'player')

      setTimeout(() => {
        setLastDmg(prev => ({ ...prev, enemy: null }))
        setActiveAnim(null)

        // Check if enemy fainted
        const newEnemyHP = Math.max(0, enemyHP - damage)
        if (newEnemyHP <= 0) {
          endBattle('player')
          return
        }

        // Enemy turn
        enemyTurnLogic(eStats, pStats, newEnemyHP)
      }, 800)
    }, 500)
  }, [phase, turn, isAnimating, playerCreature, enemyCreature, enemyHP])

  // ── AI enemy turn ──
  function enemyTurnLogic(eStats, pStats, currentEnemyHP) {
    const moves = getAvailableMoves(enemyCreature.type, enemyCreature.level)
    if (!moves.length) return

    // AI strategy: if HP < 30%, prefer highest power move
    const hpRatio = currentEnemyHP / enemyMaxHP
    let chosenMove
    if (hpRatio < 0.3) {
      chosenMove = moves.reduce((a, b) => a.power > b.power ? a : b)
    } else {
      chosenMove = moves[Math.floor(Math.random() * moves.length)]
    }

    setTimeout(() => {
      setTurn('enemy')
      setActiveAnim('enemy-attack')

      const { damage, typeMultiplier, isCrit } = calculateDamage(eStats, pStats, chosenMove, enemyCreature.type, playerCreature.type)

      setTimeout(() => {
        setActiveAnim('player-hit')
        setLastDmg(prev => ({ ...prev, player: { damage, isCrit, typeMultiplier } }))

        setPlayerHP(prev => {
          const newHP = Math.max(0, prev - damage)
          return newHP
        })

        let logMsg = `${enemyCreature.name} used ${chosenMove.icon} ${chosenMove.name} for ${damage} dmg!`
        if (typeMultiplier > 1) logMsg += ' 🔥 Super effective!'
        if (typeMultiplier < 1) logMsg += ' 💨 Not very effective...'
        if (isCrit) logMsg += ' ✨ Critical hit!'
        addLog(logMsg, 'enemy')

        setTimeout(() => {
          setLastDmg(prev => ({ ...prev, player: null }))
          setActiveAnim(null)

          // Check if player fainted
          setPlayerHP(prev => {
            if (prev <= 0) {
              endBattle('enemy')
            }
            return prev
          })

          setTurnCount(t => t + 1)
          setTurn('player')
          setIsAnimating(false)
          setPhase(BATTLE_PHASE.SELECTING)
        }, 600)
      }, 500)
    }, 400)
  }

  // ── End battle ──
  function endBattle(winner) {
    setWinner(winner)
    setPhase(BATTLE_PHASE.BATTLE_OVER)
    setIsAnimating(false)

    const isWin = winner === 'player'
    addLog(
      isWin
        ? `🏆 ${playerCreature?.name} wins the battle!`
        : `💀 ${playerCreature?.name} was defeated...`,
      isWin ? 'win' : 'loss'
    )

    const rewards = isWin ? BATTLE_REWARDS.win : BATTLE_REWARDS.loss
    addLog(`📊 Earned: +${rewards.tokens} BEAST tokens, +${rewards.xp} XP`, 'reward')
  }

  // ── Reset battle ──
  const resetBattle = useCallback(() => {
    setPhase(BATTLE_PHASE.IDLE)
    setPlayerCreature(null)
    setEnemyCreature(null)
    setPlayerHP(0)
    setEnemyHP(0)
    setTurn('player')
    setLog([])
    setWinner(null)
    setLastDmg({ player: null, enemy: null })
    setIsAnimating(false)
    setActiveAnim(null)
    setTurnCount(0)
  }, [])

  const playerMoves = playerCreature
    ? getAvailableMoves(playerCreature.type, playerCreature.level)
    : []

  return {
    phase,
    playerCreature,
    enemyCreature,
    playerHP,
    enemyHP,
    playerMaxHP,
    enemyMaxHP,
    turn,
    log,
    lastDmg,
    winner,
    isAnimating,
    activeAnim,
    turnCount,
    playerMoves,
    startBattle,
    playerMove,
    resetBattle,
  }
}
