// scripts/deploy.js
// ─────────────────────────────────────────────────────────────────────────────
// Deploys all three CryptoBeast contracts in sequence:
//   1. BeastToken (ERC-20)
//   2. CryptoBeastNFT (ERC-721)
//   3. CryptoBeastGame (master game contract)
// Then wires them together via setGameContract() and addMinter()
// ─────────────────────────────────────────────────────────────────────────────

const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("\n🚀 Deploying CryptoBeast contracts...");
  console.log("   Deployer:", deployer.address);
  console.log("   Network: ", hre.network.name);
  console.log("   Balance: ", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

  // ── 1. Deploy BeastToken ──────────────────────────────────────────────
  console.log("1️⃣  Deploying BeastToken...");
  const BeastToken = await hre.ethers.getContractFactory("BeastToken");
  const token = await BeastToken.deploy();
  await token.waitForDeployment();
  const tokenAddr = await token.getAddress();
  console.log("   ✅ BeastToken deployed to:", tokenAddr);

  // ── 2. Deploy CryptoBeastNFT ──────────────────────────────────────────
  console.log("\n2️⃣  Deploying CryptoBeastNFT...");
  const CryptoBeastNFT = await hre.ethers.getContractFactory("CryptoBeastNFT");
  const nft = await CryptoBeastNFT.deploy();
  await nft.waitForDeployment();
  const nftAddr = await nft.getAddress();
  console.log("   ✅ CryptoBeastNFT deployed to:", nftAddr);

  // ── 3. Deploy CryptoBeastGame ─────────────────────────────────────────
  console.log("\n3️⃣  Deploying CryptoBeastGame...");
  const CryptoBeastGame = await hre.ethers.getContractFactory("CryptoBeastGame");
  const game = await CryptoBeastGame.deploy(nftAddr, tokenAddr);
  await game.waitForDeployment();
  const gameAddr = await game.getAddress();
  console.log("   ✅ CryptoBeastGame deployed to:", gameAddr);

  // ── 4. Wire contracts ─────────────────────────────────────────────────
  console.log("\n4️⃣  Wiring contracts...");

  const tx1 = await nft.setGameContract(gameAddr);
  await tx1.wait();
  console.log("   ✅ NFT game contract set to:", gameAddr);

  const tx2 = await token.addMinter(gameAddr);
  await tx2.wait();
  console.log("   ✅ Game contract added as token minter");

  // ── 5. Mint a few starter creatures to deployer ───────────────────────
  console.log("\n5️⃣  Minting starter creatures to deployer...");

  const starters = [
    { name: "Ignar",   type: 0 /* Fire  */, rarity: 0 /* Common    */, hp: 120, atk: 65, def: 40 },
    { name: "Aquon",   type: 1 /* Water */, rarity: 0 /* Common    */, hp: 130, atk: 55, def: 50 },
    { name: "Nepthos", type: 1 /* Water */, rarity: 3 /* Legendary */, hp: 180, atk: 100,def: 80 },
  ];

  for (const s of starters) {
    const imageURI = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${s.name.toLowerCase()}`;
    const tx = await nft.mint(deployer.address, s.name, s.type, s.rarity, imageURI, s.hp, s.atk, s.def);
    await tx.wait();
    console.log(`   ✅ Minted ${s.name}`);
  }

  // ── 6. Output summary ─────────────────────────────────────────────────
  console.log("\n" + "═".repeat(60));
  console.log("🎉 Deployment complete!");
  console.log("═".repeat(60));
  console.log("BEAST Token:  ", tokenAddr);
  console.log("NFT Contract: ", nftAddr);
  console.log("Game Contract:", gameAddr);
  console.log("═".repeat(60));
  console.log("\n📋 Add these to your .env.local:\n");
  console.log(`VITE_TOKEN_ADDRESS=${tokenAddr}`);
  console.log(`VITE_NFT_ADDRESS=${nftAddr}`);
  console.log(`VITE_GAME_ADDRESS=${gameAddr}`);
  console.log();

  // ── 7. Verify on Basescan (if not localhost) ──────────────────────────
  if (hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
    console.log("\n🔍 Verifying contracts on block explorer...");
    try {
      await hre.run("verify:verify", { address: tokenAddr, constructorArguments: [] });
      await hre.run("verify:verify", { address: nftAddr,   constructorArguments: [] });
      await hre.run("verify:verify", { address: gameAddr,  constructorArguments: [nftAddr, tokenAddr] });
      console.log("✅ All contracts verified");
    } catch (e) {
      console.log("⚠️  Verification failed (may need to wait a few seconds and retry):", e.message);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
