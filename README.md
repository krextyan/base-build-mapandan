# 🐉 CryptoBeast — Web3 Turn-Based Battle Arena

A fully original Web3 NFT creature battle game inspired by Axie Infinity.  
Built with **React + Tailwind + ethers.js** on **Base Sepolia testnet**.

---

## 🗺️ Project Structure

```
cryptobeast/
├── contracts/                   # Solidity smart contracts
│   ├── CryptoBeastNFT.sol       # ERC-721 NFT creature contract
│   ├── BeastToken.sol           # ERC-20 in-game currency
│   └── CryptoBeastGame.sol      # Battle, breeding & marketplace logic
├── scripts/
│   └── deploy.js                # Hardhat deployment script
├── src/
│   ├── components/
│   │   ├── App.jsx              # Root component + routing
│   │   ├── Header.jsx           # Navbar + wallet button
│   │   ├── ConnectScreen.jsx    # Landing page
│   │   ├── Dashboard.jsx        # Player overview
│   │   ├── BattleArena.jsx      # Turn-based battle UI
│   │   ├── CreatureCard.jsx     # NFT creature card component
│   │   ├── MyCollection.jsx     # Owned creatures viewer
│   │   ├── MintPage.jsx         # Mint new creatures
│   │   ├── BreedingLab.jsx      # Breed two creatures
│   │   └── Marketplace.jsx      # Buy/sell creatures
│   ├── hooks/
│   │   ├── useWallet.jsx        # MetaMask + ethers.js integration
│   │   ├── useGame.jsx          # Core game state (localStorage mock)
│   │   └── useBattle.js         # Turn-based battle engine
│   ├── data/
│   │   └── gameData.js          # Creatures, moves, XP tables, helpers
│   ├── utils/
│   │   └── contracts.js         # Contract ABIs + addresses
│   └── styles/
│       └── globals.css          # Tailwind + custom CSS
├── .env.example                 # Environment variable template
├── hardhat.config.js            # Hardhat + network config
├── vite.config.js               # Vite config
├── tailwind.config.js           # Tailwind config
└── vercel.json                  # Vercel deployment config
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- MetaMask browser extension
- Base Sepolia testnet ETH (free from faucet)

### 1. Install dependencies

```bash
cd cryptobeast
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), connect MetaMask, and play!

> **Note:** The game works fully without deploying contracts — game state is stored  
> in localStorage and blockchain interactions are simulated.

---

## ⛓️ Smart Contract Deployment

### Setup

```bash
# Install Hardhat dependencies
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox @openzeppelin/contracts dotenv

# Copy env template
cp .env.example .env.local
# Fill in DEPLOYER_PRIVATE_KEY and RPC endpoints
```

### Deploy to Base Sepolia

```bash
npx hardhat run scripts/deploy.js --network baseSepolia
```

This will:
1. Deploy `BeastToken` (ERC-20)
2. Deploy `CryptoBeastNFT` (ERC-721)
3. Deploy `CryptoBeastGame` (master logic)
4. Wire contracts together
5. Mint 3 starter creatures to deployer
6. Print all addresses

### Update Frontend

After deployment, add to `.env.local`:

```env
VITE_NFT_ADDRESS=0x...
VITE_TOKEN_ADDRESS=0x...
VITE_GAME_ADDRESS=0x...
```

---

## 🌐 Vercel Deployment

### Option A: Vercel CLI

```bash
npm install -g vercel
vercel --prod
```

### Option B: GitHub Integration

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your repo
4. Set environment variables (VITE_* addresses)
5. Deploy!

### Environment Variables on Vercel

In the Vercel dashboard, add:

| Variable | Value |
|---|---|
| `VITE_NFT_ADDRESS` | Your deployed NFT contract address |
| `VITE_TOKEN_ADDRESS` | Your deployed token contract address |
| `VITE_GAME_ADDRESS` | Your deployed game contract address |

---

## 🎮 Gameplay Guide

### Connecting
1. Install [MetaMask](https://metamask.io)
2. Add Base Sepolia: [chainid.network](https://chainlist.org/chain/84532)
3. Get free ETH: [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-ethereum-goerli-faucet)
4. Click **Connect MetaMask** on the landing page

### Minting
- Go to the **Mint** tab
- Choose a creature template (Common creatures are free)
- Click **Mint** — a new NFT is created and added to your collection

### Battling
- Go to **Battle**
- Select one of your creatures and an AI opponent
- Each turn, choose from 2–4 moves (unlocked by level)
- Damage = `(move power × attack / 100) - defense × 0.5`
- Type advantages apply (fire beats earth, water beats fire, etc.)
- Winner earns 50 BEAST tokens + 80 XP; loser earns 10 tokens + 20 XP

### Leveling Up
- Creatures gain XP from battles
- At XP thresholds they level up (max level 10)
- Stats increase per level: HP +8%, Attack +6%, Defense +5%
- New moves unlock at levels 4 and 7
- Level-up earns +30 bonus BEAST tokens

### Breeding
- Go to **Breed**
- Select two of your creatures as parents
- Pay 100 BEAST tokens
- A new creature inherits blended stats from both parents
- 20% chance the child has higher rarity than either parent

### Marketplace
- Go to **Market**
- List your creatures for a BEAST token price
- Buy creatures from other players (2.5% marketplace fee)
- Higher level / rarer creatures fetch higher prices

---

## 🧬 Type Advantage Chart

| Attacker \ Defender | 🔥 Fire | 💧 Water | 🌍 Earth | 💨 Air |
|---|---|---|---|---|
| 🔥 Fire  | 1.0× | 0.5× | **1.5×** | 1.0× |
| 💧 Water | **1.5×** | 1.0× | 0.5× | 1.0× |
| 🌍 Earth | 0.5× | **1.5×** | 1.0× | 0.8× |
| 💨 Air   | 1.0× | 1.0× | **1.2×** | 1.0× |

---

## 🏗️ Architecture Notes

### Frontend (simulated blockchain)
The frontend uses **localStorage** to simulate on-chain state, making the game fully playable without deployed contracts. Each wallet address gets its own isolated state.

### On-Chain (production)
When contracts are deployed and addresses provided via env vars:
- Minting calls `CryptoBeastNFT.mint()`
- Battle results call `CryptoBeastGame.recordBattle()`
- Marketplace calls `CryptoBeastGame.listForSale()` / `.buy()`
- Breeding calls `CryptoBeastGame.breed()`

### Security Notes
- The battle result recorder should be a trusted backend in production (not callable by anyone)
- Use Chainlink VRF for on-chain randomness in breeding
- Add rate limiting on faucet in production

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite |
| Styling | Tailwind CSS v3, Framer Motion |
| Web3 | ethers.js v6 |
| Contracts | Solidity 0.8.20, OpenZeppelin |
| Dev Tools | Hardhat, dotenv |
| Deployment | Vercel (frontend), Hardhat (contracts) |
| Testnet | Base Sepolia (Chain ID: 84532) |

---

## 📄 License

MIT — build freely, fight fiercely. 🐉
