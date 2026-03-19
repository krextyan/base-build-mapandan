// ─────────────────────────────────────────────────────────────────────────────
// Contract ABIs — used by the frontend to interact with deployed contracts
// After deploying, update the CONTRACT_ADDRESSES below with real addresses
// ─────────────────────────────────────────────────────────────────────────────

// ── Deployed contract addresses ──────────────────────────────────────────────
// Set these from your .env.local or directly here after deployment
export const CONTRACT_ADDRESSES = {
  // Base Sepolia (84532)
  84532: {
    nft:   import.meta.env.VITE_NFT_ADDRESS   || '0x0000000000000000000000000000000000000000',
    token: import.meta.env.VITE_TOKEN_ADDRESS  || '0x0000000000000000000000000000000000000000',
    game:  import.meta.env.VITE_GAME_ADDRESS   || '0x0000000000000000000000000000000000000000',
  },
  // Ethereum Sepolia (11155111)
  11155111: {
    nft:   import.meta.env.VITE_SEP_NFT_ADDRESS   || '0x0000000000000000000000000000000000000000',
    token: import.meta.env.VITE_SEP_TOKEN_ADDRESS  || '0x0000000000000000000000000000000000000000',
    game:  import.meta.env.VITE_SEP_GAME_ADDRESS   || '0x0000000000000000000000000000000000000000',
  },
}

// ── BeastToken ABI (ERC-20 + custom) ─────────────────────────────────────────
export const BEAST_TOKEN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
  "function claimFaucet()",
  "function faucetClaimed(address) view returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
]

// ── CryptoBeastNFT ABI (ERC-721 + custom) ────────────────────────────────────
export const BEAST_NFT_ABI = [
  // Standard ERC-721
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function balanceOf(address owner) view returns (uint256)",
  "function approve(address to, uint256 tokenId)",
  "function setApprovalForAll(address operator, bool approved)",
  "function isApprovedForAll(address owner, address operator) view returns (bool)",
  "function getApproved(uint256 tokenId) view returns (address)",
  "function transferFrom(address from, address to, uint256 tokenId)",
  "function safeTransferFrom(address from, address to, uint256 tokenId)",
  // ERC-721 Enumerable
  "function totalSupply() view returns (uint256)",
  "function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)",
  "function tokenByIndex(uint256 index) view returns (uint256)",
  // Custom
  "function tokensOfOwner(address owner) view returns (uint256[])",
  "function getStats(uint256 tokenId) view returns (uint16 hp, uint16 attack, uint16 defense, uint8 level, uint32 xp)",
  "function creatures(uint256 tokenId) view returns (string name, uint8 elementType, uint8 rarity, string imageURI, tuple(uint16 baseHP, uint16 baseAttack, uint16 baseDefense, uint16 currentHP) stats, uint8 level, uint32 xp, uint256 mintedAt)",
  // Events
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event CreatureMinted(address indexed to, uint256 indexed tokenId, string name, uint8 rarity)",
  "event CreatureLevelUp(uint256 indexed tokenId, uint8 newLevel, uint32 xp)",
]

// ── CryptoBeastGame ABI ───────────────────────────────────────────────────────
export const BEAST_GAME_ABI = [
  // View
  "function getPlayerStats(address player) view returns (uint256 battles, uint256 wins, uint256 winRate)",
  "function listings(uint256 tokenId) view returns (uint256 tokenId, address seller, uint256 price, bool active)",
  "function BREEDING_COST() view returns (uint256)",
  "function MARKETPLACE_FEE() view returns (uint256)",
  // Marketplace
  "function listForSale(uint256 tokenId, uint256 price)",
  "function delist(uint256 tokenId)",
  "function buy(uint256 tokenId)",
  // Breeding
  "function breed(uint256 parent1Id, uint256 parent2Id, string childName, string childImageURI)",
  // Events
  "event BattleResult(address indexed player, uint256 indexed tokenId, bool won, uint32 xpEarned, uint256 tokensEarned)",
  "event CreatureBred(address indexed breeder, uint256 indexed childTokenId, uint256 parent1Id, uint256 parent2Id)",
  "event Listed(uint256 indexed tokenId, address indexed seller, uint256 price)",
  "event Sold(uint256 indexed tokenId, address indexed buyer, address indexed seller, uint256 price)",
]
