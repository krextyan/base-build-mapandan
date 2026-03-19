// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// ─────────────────────────────────────────────────────────────────────────────
// CryptoBeast NFT Contract — ERC-721 with on-chain creature metadata
// Deploy on Base Sepolia (chainId: 84532) or Ethereum Sepolia (11155111)
//
// Features:
//   • Mint creatures with metadata (name, type, rarity, stats, XP, level)
//   • Level-up mechanic triggered by the game contract
//   • Stat upgrades on level-up
//   • Owner-only transfers (standard ERC-721)
//   • tokenURI returns base64-encoded JSON metadata (no IPFS needed for testnet)
// ─────────────────────────────────────────────────────────────────────────────

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract CryptoBeastNFT is ERC721Enumerable, Ownable {
    using Strings for uint256;

    // ── Enums ──────────────────────────────────────────────────────────────
    enum ElementType { Fire, Water, Earth, Air }
    enum Rarity      { Common, Rare, Epic, Legendary }

    // ── Structs ────────────────────────────────────────────────────────────
    struct CreatureStats {
        uint16 baseHP;
        uint16 baseAttack;
        uint16 baseDefense;
        uint16 currentHP;      // tracks HP in active play (off-chain mostly)
    }

    struct Creature {
        string      name;
        ElementType elementType;
        Rarity      rarity;
        string      imageURI;   // IPFS URI or HTTP URL
        CreatureStats stats;
        uint8       level;      // 1–10
        uint32      xp;         // total accumulated XP
        uint256     mintedAt;
    }

    // ── Storage ────────────────────────────────────────────────────────────
    uint256 private _tokenIdCounter;
    mapping(uint256 => Creature) public creatures;

    /// @dev Address of the game contract allowed to update XP / level
    address public gameContract;

    // ── Events ─────────────────────────────────────────────────────────────
    event CreatureMinted(address indexed to, uint256 indexed tokenId, string name, Rarity rarity);
    event CreatureLevelUp(uint256 indexed tokenId, uint8 newLevel, uint32 xp);
    event XPAwarded(uint256 indexed tokenId, uint32 xpAdded, uint32 totalXP);

    // ── Constants ──────────────────────────────────────────────────────────
    uint8  public constant MAX_LEVEL = 10;

    /// XP required to reach each level (index = level - 1)
    uint32[10] public XP_THRESHOLDS = [0, 100, 250, 500, 900, 1400, 2100, 3000, 4200, 5800];

    // Stat increase per level (percentage × 10 for precision)
    uint16 public constant HP_BONUS_PER_LEVEL      = 80;  // 8.0%
    uint16 public constant ATTACK_BONUS_PER_LEVEL  = 60;  // 6.0%
    uint16 public constant DEFENSE_BONUS_PER_LEVEL = 50;  // 5.0%

    // ── Rarity mint price in tokens (Wei equivalent for mock token) ────────
    uint256[4] public RARITY_MINT_COST = [0, 50 ether, 150 ether, 500 ether];

    // ── Constructor ────────────────────────────────────────────────────────
    constructor() ERC721("CryptoBeast", "BEAST") Ownable(msg.sender) {}

    // ── Modifiers ──────────────────────────────────────────────────────────
    modifier onlyGameOrOwner() {
        require(msg.sender == gameContract || msg.sender == owner(), "Not authorized");
        _;
    }

    // ── Admin ──────────────────────────────────────────────────────────────
    function setGameContract(address _game) external onlyOwner {
        gameContract = _game;
    }

    // ── Minting ────────────────────────────────────────────────────────────

    /**
     * @notice Mint a new CryptoBeast NFT
     * @param to         Recipient address
     * @param name       Creature name
     * @param elemType   Element type (0=Fire, 1=Water, 2=Earth, 3=Air)
     * @param rarity     Rarity tier (0=Common … 3=Legendary)
     * @param imageURI   IPFS URI or HTTP image URL
     * @param baseHP     Base HP stat
     * @param baseAtk    Base Attack stat
     * @param baseDef    Base Defense stat
     */
    function mint(
        address to,
        string  calldata name,
        ElementType elemType,
        Rarity  rarity,
        string  calldata imageURI,
        uint16  baseHP,
        uint16  baseAtk,
        uint16  baseDef
    ) external onlyGameOrOwner returns (uint256) {
        _tokenIdCounter++;
        uint256 tokenId = _tokenIdCounter;

        creatures[tokenId] = Creature({
            name:      name,
            elementType: elemType,
            rarity:    rarity,
            imageURI:  imageURI,
            stats: CreatureStats({
                baseHP:      baseHP,
                baseAttack:  baseAtk,
                baseDefense: baseDef,
                currentHP:   baseHP
            }),
            level:     1,
            xp:        0,
            mintedAt:  block.timestamp
        });

        _safeMint(to, tokenId);
        emit CreatureMinted(to, tokenId, name, rarity);
        return tokenId;
    }

    // ── XP & Leveling ──────────────────────────────────────────────────────

    /**
     * @notice Award XP to a creature; triggers level-up if threshold reached
     * @param tokenId  NFT token ID
     * @param xpAmount XP to add
     */
    function awardXP(uint256 tokenId, uint32 xpAmount) external onlyGameOrOwner {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        Creature storage c = creatures[tokenId];

        if (c.level >= MAX_LEVEL) return; // Already max level

        c.xp += xpAmount;
        emit XPAwarded(tokenId, xpAmount, c.xp);

        // Check for level-up(s)
        while (c.level < MAX_LEVEL && c.xp >= XP_THRESHOLDS[c.level]) {
            c.level++;
            emit CreatureLevelUp(tokenId, c.level, c.xp);
        }
    }

    // ── Stat getters (adjusted for level) ─────────────────────────────────

    /**
     * @notice Get current stats for a creature accounting for level bonuses
     */
    function getStats(uint256 tokenId) external view returns (
        uint16 hp, uint16 attack, uint16 defense, uint8 level, uint32 xp
    ) {
        Creature memory c = creatures[tokenId];
        uint8 lvlBonus = c.level - 1;

        hp      = c.stats.baseHP      + uint16(c.stats.baseHP      * HP_BONUS_PER_LEVEL      * lvlBonus / 1000);
        attack  = c.stats.baseAttack  + uint16(c.stats.baseAttack  * ATTACK_BONUS_PER_LEVEL  * lvlBonus / 1000);
        defense = c.stats.baseDefense + uint16(c.stats.baseDefense * DEFENSE_BONUS_PER_LEVEL * lvlBonus / 1000);
        level   = c.level;
        xp      = c.xp;
    }

    // ── Token URI ──────────────────────────────────────────────────────────

    /**
     * @notice Returns base64-encoded JSON metadata for the creature
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        Creature memory c = creatures[tokenId];

        string memory elementStr = _elementName(c.elementType);
        string memory rarityStr  = _rarityName(c.rarity);

        string memory attrs = string(abi.encodePacked(
            '[',
            '{"trait_type":"Element","value":"',    elementStr,            '"},',
            '{"trait_type":"Rarity","value":"',     rarityStr,             '"},',
            '{"trait_type":"Level","value":',       uint256(c.level).toString(), '},',
            '{"trait_type":"XP","value":',          uint256(c.xp).toString(),    '},',
            '{"trait_type":"Base HP","value":',     uint256(c.stats.baseHP).toString(),      '},',
            '{"trait_type":"Base Attack","value":', uint256(c.stats.baseAttack).toString(),  '},',
            '{"trait_type":"Base Defense","value":',uint256(c.stats.baseDefense).toString(), '}',
            ']'
        ));

        string memory json = Base64.encode(bytes(string(abi.encodePacked(
            '{"name":"',        c.name,                         '",',
            '"description":"CryptoBeast #', tokenId.toString(), ' — ', rarityStr, ' ', elementStr, ' creature",',
            '"image":"',        c.imageURI,                     '",',
            '"attributes":',   attrs,
            '}'
        ))));

        return string(abi.encodePacked("data:application/json;base64,", json));
    }

    // ── Internal helpers ───────────────────────────────────────────────────

    function _elementName(ElementType e) internal pure returns (string memory) {
        if (e == ElementType.Fire)  return "Fire";
        if (e == ElementType.Water) return "Water";
        if (e == ElementType.Earth) return "Earth";
        return "Air";
    }

    function _rarityName(Rarity r) internal pure returns (string memory) {
        if (r == Rarity.Common)    return "Common";
        if (r == Rarity.Rare)      return "Rare";
        if (r == Rarity.Epic)      return "Epic";
        return "Legendary";
    }

    // ── View helpers ───────────────────────────────────────────────────────

    /// @notice Get all token IDs owned by an address
    function tokensOfOwner(address owner_) external view returns (uint256[] memory) {
        uint256 count = balanceOf(owner_);
        uint256[] memory ids = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            ids[i] = tokenOfOwnerByIndex(owner_, i);
        }
        return ids;
    }
}
