// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// ─────────────────────────────────────────────────────────────────────────────
// CryptoBeastGame — Master game contract
// Handles: battle results recording, breeding, marketplace listings
// ─────────────────────────────────────────────────────────────────────────────

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./CryptoBeastNFT.sol";
import "./BeastToken.sol";

contract CryptoBeastGame is Ownable, ReentrancyGuard {

    // ── Contract references ───────────────────────────────────────────────
    CryptoBeastNFT public nftContract;
    BeastToken     public tokenContract;

    // ── Constants ─────────────────────────────────────────────────────────
    uint256 public constant BREEDING_COST     = 100 * 10**18; // 100 BEAST tokens
    uint32  public constant WIN_XP            = 80;
    uint32  public constant LOSS_XP           = 20;
    uint256 public constant WIN_TOKEN_REWARD  = 50 * 10**18;
    uint256 public constant LOSS_TOKEN_REWARD = 10 * 10**18;
    uint256 public constant LEVELUP_BONUS     = 30 * 10**18;
    uint256 public constant MARKETPLACE_FEE   = 250; // 2.5% (basis points)

    // ── Structs ───────────────────────────────────────────────────────────

    struct MarketListing {
        uint256 tokenId;
        address seller;
        uint256 price;    // In BEAST tokens (wei)
        bool    active;
    }

    struct BattleRecord {
        uint256 tokenId;
        address player;
        bool    won;
        uint32  xpEarned;
        uint256 tokensEarned;
        uint256 timestamp;
    }

    // ── Storage ───────────────────────────────────────────────────────────
    mapping(uint256 => MarketListing) public listings;   // tokenId => listing
    mapping(address => uint256[])     public playerListings;

    BattleRecord[] public battleHistory;
    mapping(address => uint256) public playerWins;
    mapping(address => uint256) public playerBattles;

    // ── Events ────────────────────────────────────────────────────────────
    event BattleResult(address indexed player, uint256 indexed tokenId, bool won, uint32 xpEarned, uint256 tokensEarned);
    event CreatureBred(address indexed breeder, uint256 indexed childTokenId, uint256 parent1Id, uint256 parent2Id);
    event Listed(uint256 indexed tokenId, address indexed seller, uint256 price);
    event Delisted(uint256 indexed tokenId);
    event Sold(uint256 indexed tokenId, address indexed buyer, address indexed seller, uint256 price);

    // ── Constructor ───────────────────────────────────────────────────────
    constructor(address _nft, address _token) Ownable(msg.sender) {
        nftContract   = CryptoBeastNFT(_nft);
        tokenContract = BeastToken(_token);
    }

    // ─────────────────────────────────────────────────────────────────────
    // BATTLE SYSTEM
    // Called by the backend/server after validating off-chain battle result
    // ─────────────────────────────────────────────────────────────────────

    /**
     * @notice Record a battle result and distribute rewards + XP
     * @param player    Player's address
     * @param tokenId   NFT used in battle
     * @param won       Did player win?
     */
    function recordBattle(
        address player,
        uint256 tokenId,
        bool    won
    ) external onlyOwner nonReentrant {
        require(nftContract.ownerOf(tokenId) == player, "Not owner of NFT");

        uint32  xp     = won ? WIN_XP     : LOSS_XP;
        uint256 tokens = won ? WIN_TOKEN_REWARD : LOSS_TOKEN_REWARD;

        // Track before level
        (, , , uint8 levelBefore, ) = nftContract.getStats(tokenId);

        // Award XP on-chain
        nftContract.awardXP(tokenId, xp);

        // Check if leveled up
        (, , , uint8 levelAfter, ) = nftContract.getStats(tokenId);
        if (levelAfter > levelBefore) {
            tokens += LEVELUP_BONUS;
        }

        // Mint reward tokens
        tokenContract.mintReward(player, tokens / 10**18);

        // Record
        playerBattles[player]++;
        if (won) playerWins[player]++;

        battleHistory.push(BattleRecord({
            tokenId:      tokenId,
            player:       player,
            won:          won,
            xpEarned:     xp,
            tokensEarned: tokens,
            timestamp:    block.timestamp
        }));

        emit BattleResult(player, tokenId, won, xp, tokens);
    }

    // ─────────────────────────────────────────────────────────────────────
    // BREEDING SYSTEM
    // ─────────────────────────────────────────────────────────────────────

    /**
     * @notice Breed two creatures to create a new one
     * @param parent1Id  Token ID of first parent
     * @param parent2Id  Token ID of second parent
     * @param childName  Name for the new creature
     * @param childImageURI Image for new creature
     */
    function breed(
        uint256 parent1Id,
        uint256 parent2Id,
        string  calldata childName,
        string  calldata childImageURI
    ) external nonReentrant {
        require(parent1Id != parent2Id, "Cannot breed with itself");
        require(nftContract.ownerOf(parent1Id) == msg.sender, "Not owner of parent 1");
        require(nftContract.ownerOf(parent2Id) == msg.sender, "Not owner of parent 2");

        // Charge breeding cost
        require(
            tokenContract.balanceOf(msg.sender) >= BREEDING_COST,
            "Insufficient BEAST tokens for breeding"
        );
        tokenContract.burnFrom_(msg.sender, BREEDING_COST / 10**18);

        // Get parent stats to derive child stats
        (uint16 hp1, uint16 atk1, uint16 def1, , ) = nftContract.getStats(parent1Id);
        (uint16 hp2, uint16 atk2, uint16 def2, , ) = nftContract.getStats(parent2Id);

        // Child stats: average of parents (on-chain deterministic blend)
        uint16 childHP  = (hp1  + hp2)  / 2;
        uint16 childAtk = (atk1 + atk2) / 2;
        uint16 childDef = (def1 + def2) / 2;

        // Determine child element type (from parent1 for simplicity; randomness
        // in production should use Chainlink VRF)
        CryptoBeastNFT.ElementType childType;
        CryptoBeastNFT.Rarity      childRarity;

        {
            (,CryptoBeastNFT.ElementType e1, CryptoBeastNFT.Rarity r1,,,) = _getCreatureBasic(parent1Id);
            (,CryptoBeastNFT.ElementType e2, CryptoBeastNFT.Rarity r2,,,) = _getCreatureBasic(parent2Id);

            // Alternate element
            childType = (block.number % 2 == 0) ? e1 : e2;

            // Child rarity = min of parents, 20% pseudo-random upgrade
            uint8 r1i = uint8(r1);
            uint8 r2i = uint8(r2);
            uint8 minR = r1i < r2i ? r1i : r2i;
            // Pseudo-random upgrade (NOTE: use Chainlink VRF in production)
            bool upgrade = (uint256(keccak256(abi.encodePacked(block.timestamp, parent1Id, parent2Id))) % 5 == 0);
            uint8 childR = upgrade && minR < 3 ? minR + 1 : minR;
            childRarity = CryptoBeastNFT.Rarity(childR);
        }

        // Mint child NFT
        uint256 childId = nftContract.mint(
            msg.sender,
            childName,
            childType,
            childRarity,
            childImageURI,
            childHP,
            childAtk,
            childDef
        );

        emit CreatureBred(msg.sender, childId, parent1Id, parent2Id);
    }

    // Internal helper to read creature basics
    function _getCreatureBasic(uint256 tokenId) internal view returns (
        string memory name,
        CryptoBeastNFT.ElementType elementType,
        CryptoBeastNFT.Rarity rarity,
        string memory imageURI,
        uint8 level,
        uint32 xp
    ) {
        (
            name,
            elementType,
            rarity,
            imageURI,
            ,
            level,
            xp,

        ) = _unpackCreature(tokenId);
    }

    function _unpackCreature(uint256 tokenId) internal view returns (
        string memory name,
        CryptoBeastNFT.ElementType elementType,
        CryptoBeastNFT.Rarity rarity,
        string memory imageURI,
        CryptoBeastNFT.CreatureStats memory stats,
        uint8 level,
        uint32 xp,
        uint256 mintedAt
    ) {
        return nftContract.creatures(tokenId);
    }

    // ─────────────────────────────────────────────────────────────────────
    // MARKETPLACE
    // ─────────────────────────────────────────────────────────────────────

    /**
     * @notice List an NFT for sale on the marketplace
     * @param tokenId Token to list
     * @param price   Sale price in BEAST tokens (wei)
     */
    function listForSale(uint256 tokenId, uint256 price) external {
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not owner");
        require(price > 0, "Price must be > 0");
        require(
            nftContract.isApprovedForAll(msg.sender, address(this)) ||
            nftContract.getApproved(tokenId) == address(this),
            "Game contract not approved to transfer NFT"
        );

        listings[tokenId] = MarketListing({
            tokenId: tokenId,
            seller:  msg.sender,
            price:   price,
            active:  true
        });

        emit Listed(tokenId, msg.sender, price);
    }

    /**
     * @notice Cancel a marketplace listing
     */
    function delist(uint256 tokenId) external {
        MarketListing storage l = listings[tokenId];
        require(l.seller == msg.sender || msg.sender == owner(), "Not seller");
        l.active = false;
        emit Delisted(tokenId);
    }

    /**
     * @notice Buy a listed creature
     * @param tokenId Token to purchase
     */
    function buy(uint256 tokenId) external nonReentrant {
        MarketListing storage l = listings[tokenId];
        require(l.active, "Not listed for sale");
        require(l.seller != msg.sender, "Cannot buy your own listing");
        require(tokenContract.balanceOf(msg.sender) >= l.price, "Insufficient tokens");

        l.active = false;
        address seller = l.seller;
        uint256 price  = l.price;

        // Calculate marketplace fee
        uint256 fee         = (price * MARKETPLACE_FEE) / 10_000;
        uint256 sellerAmount = price - fee;

        // Transfer BEAST tokens: buyer → seller (minus fee)
        require(
            tokenContract.transferFrom(msg.sender, seller, sellerAmount),
            "Token transfer failed"
        );
        // Fee goes to contract owner (treasury)
        if (fee > 0) {
            require(
                tokenContract.transferFrom(msg.sender, owner(), fee),
                "Fee transfer failed"
            );
        }

        // Transfer NFT: seller → buyer
        nftContract.transferFrom(seller, msg.sender, tokenId);

        emit Sold(tokenId, msg.sender, seller, price);
    }

    // ── View helpers ──────────────────────────────────────────────────────

    function getPlayerStats(address player) external view returns (
        uint256 battles, uint256 wins, uint256 winRate
    ) {
        battles = playerBattles[player];
        wins    = playerWins[player];
        winRate = battles > 0 ? (wins * 100) / battles : 0;
    }

    function getBattleHistoryLength() external view returns (uint256) {
        return battleHistory.length;
    }
}
