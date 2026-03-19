// ─────────────────────────────────────────────────────────────────────────────
// useGameState — Core game state management
// Manages: creatures (NFTs), token balance, battles, marketplace, breeding
// Uses localStorage as mock blockchain state (real contracts integration ready)
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import toast from 'react-hot-toast'
import {
  STARTER_CREATURES,
  BATTLE_REWARDS,
  LEVEL_UP_TOKENS,
  BREEDING_COST,
  RARITIES,
  createCreatureFromTemplate,
  breedCreatures,
  calculateStats,
  levelFromXP,
  xpForLevel,
  MAX_LEVEL,
  generateCreatureId,
} from '../data/gameData'

const GameContext = createContext(null)

export function GameProvider({ children }) {
  const game = useGameState()
  return <GameContext.Provider value={game}>{children}</GameContext.Provider>
}

export function useGame() {
  return useContext(GameContext)
}

function useGameState() {
  const [creatures, setCreatures]           = useState([])
  const [tokenBalance, setTokenBalance]     = useState(0)
  const [marketListings, setMarketListings] = useState([])
  const [battleLog, setBattleLog]           = useState([])
  const [totalWins, setTotalWins]           = useState(0)
  const [totalBattles, setTotalBattles]     = useState(0)
  const [address, setAddress]               = useState(null)

  // ── Load state from localStorage ──
  function loadState(addr) {
    if (!addr) return
    try {
      const saved = localStorage.getItem(`cryptobeast_${addr.toLowerCase()}`)
      if (saved) {
        const data = JSON.parse(saved)
        setCreatures(data.creatures || [])
        setTokenBalance(data.tokenBalance ?? 200)
        setMarketListings(data.marketListings || [])
        setBattleLog(data.battleLog || [])
        setTotalWins(data.totalWins || 0)
        setTotalBattles(data.totalBattles || 0)
      } else {
        // New player – give starter tokens and a free creature
        const starterCreature = createCreatureFromTemplate(STARTER_CREATURES[0], addr)
        setCreatures([starterCreature])
        setTokenBalance(200)
        setMarketListings([])
        setBattleLog([])
        setTotalWins(0)
        setTotalBattles(0)
        toast.success(`Welcome! You received Ignar as your starter beast! 🔥`)
      }
    } catch (e) {
      console.error('Failed to load game state:', e)
    }
  }

  function saveState(addr, newState) {
    if (!addr) return
    try {
      localStorage.setItem(`cryptobeast_${addr.toLowerCase()}`, JSON.stringify(newState))
    } catch (e) {
      console.error('Failed to save game state:', e)
    }
  }

  // ── Initialize when address changes ──
  const initForAddress = useCallback((addr) => {
    setAddress(addr)
    if (addr) {
      loadState(addr)
    } else {
      setCreatures([])
      setTokenBalance(0)
      setMarketListings([])
      setBattleLog([])
    }
  }, [])

  // ── Save whenever state changes ──
  useEffect(() => {
    if (!address) return
    saveState(address, { creatures, tokenBalance, marketListings, battleLog, totalWins, totalBattles })
  }, [creatures, tokenBalance, marketListings, battleLog, totalWins, totalBattles, address])

  // ────────────────────────────────────────
  // MINTING
  // ────────────────────────────────────────

  const mintCreature = useCallback((templateId, payTokens = false) => {
    const template = STARTER_CREATURES.find(c => c.templateId === templateId)
    if (!template) return { success: false, error: 'Template not found' }

    const mintCost = RARITIES[template.rarity]?.mintCost ?? 0
    if (payTokens && tokenBalance < mintCost) {
      toast.error(`Not enough BEAST tokens (need ${mintCost})`)
      return { success: false }
    }

    const newCreature = createCreatureFromTemplate(template, address)
    if (payTokens) setTokenBalance(b => b - mintCost)
    setCreatures(prev => [...prev, newCreature])

    toast.success(`${newCreature.name} minted! Token #${newCreature.tokenId} 🎉`)
    return { success: true, creature: newCreature }
  }, [address, tokenBalance])

  // ────────────────────────────────────────
  // BATTLE RESULTS
  // ────────────────────────────────────────

  const recordBattleResult = useCallback((creatureId, outcome, earnedXP, earnedTokens) => {
    let leveledUp = false
    let newLevel = null

    setCreatures(prev => prev.map(c => {
      if (c.id !== creatureId) return c

      const newXP    = c.xp + earnedXP
      const oldLevel = levelFromXP(c.xp)
      const nextLevel = levelFromXP(newXP)
      leveledUp = nextLevel > oldLevel && nextLevel <= MAX_LEVEL
      newLevel  = nextLevel

      return { ...c, xp: newXP, level: nextLevel }
    }))

    setTokenBalance(b => b + earnedTokens)
    setTotalBattles(b => b + 1)
    if (outcome === 'win') setTotalWins(w => w + 1)

    if (leveledUp && newLevel) {
      setTimeout(() => {
        setTokenBalance(b => b + LEVEL_UP_TOKENS)
        toast.success(`Level Up! Beast reached level ${newLevel}! +${LEVEL_UP_TOKENS} BEAST tokens 🌟`, { duration: 4000 })
      }, 1500)
    }

    setBattleLog(prev => [{
      id: generateCreatureId(),
      timestamp: Date.now(),
      outcome,
      earnedXP,
      earnedTokens,
      creatureId,
    }, ...prev.slice(0, 49)])
  }, [])

  // ────────────────────────────────────────
  // BREEDING
  // ────────────────────────────────────────

  const breed = useCallback((parent1Id, parent2Id) => {
    if (parent1Id === parent2Id) {
      toast.error('Cannot breed a creature with itself!')
      return { success: false }
    }
    if (tokenBalance < BREEDING_COST) {
      toast.error(`Not enough BEAST tokens! Need ${BREEDING_COST} to breed.`)
      return { success: false }
    }

    const p1 = creatures.find(c => c.id === parent1Id)
    const p2 = creatures.find(c => c.id === parent2Id)
    if (!p1 || !p2) return { success: false, error: 'Creatures not found' }

    const child = breedCreatures(p1, p2, address)
    setTokenBalance(b => b - BREEDING_COST)
    setCreatures(prev => [...prev, child])

    toast.success(`Bred ${child.name} from ${p1.name} × ${p2.name}! 🧬`, { duration: 4000 })
    return { success: true, creature: child }
  }, [creatures, tokenBalance, address])

  // ────────────────────────────────────────
  // MARKETPLACE
  // ────────────────────────────────────────

  const listForSale = useCallback((creatureId, price) => {
    if (price <= 0) { toast.error('Price must be greater than 0'); return }

    setCreatures(prev => prev.map(c =>
      c.id === creatureId ? { ...c, forSale: true, price } : c
    ))
    toast.success('Creature listed on marketplace! 🏪')
  }, [])

  const delistFromSale = useCallback((creatureId) => {
    setCreatures(prev => prev.map(c =>
      c.id === creatureId ? { ...c, forSale: false, price: 0 } : c
    ))
    toast('Listing removed.', { icon: '📦' })
  }, [])

  const buyCreature = useCallback((creatureId) => {
    const creature = creatures.find(c => c.id === creatureId)
    if (!creature || !creature.forSale) { toast.error('Not available for sale'); return }
    if (creature.owner === address) { toast.error("That's already yours!"); return }
    if (tokenBalance < creature.price) {
      toast.error(`Not enough tokens! Need ${creature.price} BEAST.`)
      return
    }

    // Transfer ownership
    setTokenBalance(b => b - creature.price)
    setCreatures(prev => prev.map(c =>
      c.id === creatureId ? { ...c, owner: address, forSale: false, price: 0 } : c
    ))
    toast.success(`Purchased ${creature.name} for ${creature.price} BEAST! 🎊`)
  }, [creatures, tokenBalance, address])

  // ── Market listings: all for-sale creatures across all players ──
  // In production this would query the contract. We simulate with local data.
  const getAllMarketListings = useCallback(() => {
    const myListings = creatures.filter(c => c.forSale)
    // Add some mock listings from other players
    const mockListings = getMockMarketCreatures(address)
    return [...myListings, ...mockListings]
  }, [creatures, address])

  // ────────────────────────────────────────
  // UTILITY
  // ────────────────────────────────────────

  const getCreatureStats = useCallback((creature) => {
    return calculateStats(creature.baseStats, creature.level, creature.rarity)
  }, [])

  const myCreatures = creatures.filter(c => c.owner === address)

  return {
    address,
    initForAddress,
    creatures,
    myCreatures,
    tokenBalance,
    battleLog,
    totalWins,
    totalBattles,
    mintCreature,
    recordBattleResult,
    breed,
    listForSale,
    delistFromSale,
    buyCreature,
    getAllMarketListings,
    getCreatureStats,
  }
}

// ── Mock marketplace creatures from other players ──
function getMockMarketCreatures(currentAddress) {
  const mockOwner = '0xdEaD000000000000000000000000000000000000'
  if (!currentAddress) return []
  return [
    {
      id: 'mock_1', tokenId: 424242, owner: mockOwner, forSale: true, price: 120,
      templateId: 'zephyr', name: 'Zephyr', type: 'air', rarity: 'rare',
      image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=zephyr&backgroundColor=e2e8f0&eyes=eva&mouth=smile02&body=roundBottom02',
      baseStats: { hp: 110, attack: 70, defense: 35 }, level: 3, xp: 350,
      description: 'A swift wind spirit dancing on the breeze.',
    },
    {
      id: 'mock_2', tokenId: 111222, owner: mockOwner, forSale: true, price: 500,
      templateId: 'pyraxis', name: 'Pyraxis', type: 'fire', rarity: 'epic',
      image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=pyraxis&backgroundColor=7c3aed&eyes=hearts&mouth=diagram&body=square',
      baseStats: { hp: 140, attack: 90, defense: 55 }, level: 5, xp: 900,
      description: 'An ancient demon of flame and chaos.',
    },
    {
      id: 'mock_3', tokenId: 999888, owner: mockOwner, forSale: true, price: 2500,
      templateId: 'nepthos', name: 'Nepthos', type: 'water', rarity: 'legendary',
      image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=nepthos&backgroundColor=f59e0b&eyes=robocop&mouth=smile01&body=roundBottom01',
      baseStats: { hp: 180, attack: 100, defense: 80 }, level: 8, xp: 4200,
      description: 'The legendary sea god reborn as a digital beast.',
    },
  ]
}
