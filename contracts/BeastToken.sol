// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// ─────────────────────────────────────────────────────────────────────────────
// BeastToken — ERC-20 in-game currency
// Used for: breeding, marketplace purchases, rewards
// ─────────────────────────────────────────────────────────────────────────────

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract BeastToken is ERC20, Ownable {

    /// @dev Addresses allowed to mint (game contract, breeding contract)
    mapping(address => bool) public minters;

    // ── Events ──────────────────────────────────────────────────────────
    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);

    // ── Constructor ─────────────────────────────────────────────────────
    constructor() ERC20("Beast Token", "BEAST") Ownable(msg.sender) {
        // Mint 10,000 tokens to deployer for initial distribution
        _mint(msg.sender, 10_000 * 10 ** decimals());
    }

    // ── Minter management ────────────────────────────────────────────────

    function addMinter(address account) external onlyOwner {
        minters[account] = true;
        emit MinterAdded(account);
    }

    function removeMinter(address account) external onlyOwner {
        minters[account] = false;
        emit MinterRemoved(account);
    }

    modifier onlyMinter() {
        require(minters[msg.sender] || msg.sender == owner(), "Not a minter");
        _;
    }

    // ── Mint / Burn ───────────────────────────────────────────────────────

    /**
     * @notice Mint tokens to a player (called by game contract as reward)
     * @param to     Recipient address
     * @param amount Amount in token units (not Wei — the contract handles decimals)
     */
    function mintReward(address to, uint256 amount) external onlyMinter {
        _mint(to, amount * 10 ** decimals());
    }

    /**
     * @notice Burn tokens from a player (called for breeding, crafting)
     * @param from   Address to burn from (must have approved game contract)
     * @param amount Amount in token units
     */
    function burnFrom_(address from, uint256 amount) external onlyMinter {
        _burn(from, amount * 10 ** decimals());
    }

    // ── Faucet (testnet only) ─────────────────────────────────────────────

    /**
     * @notice Testnet faucet — any player can claim 200 BEAST once
     */
    mapping(address => bool) public faucetClaimed;

    function claimFaucet() external {
        require(!faucetClaimed[msg.sender], "Already claimed");
        faucetClaimed[msg.sender] = true;
        _mint(msg.sender, 200 * 10 ** decimals());
    }
}
