const hre = require("hardhat");

async function main() {
  const [deployer, beneficiary] = await hre.ethers.getSigners();

  console.log("Deploying with:", deployer.address);

  const Maxtron = await hre.ethers.getContractFactory("MaxtronToken");
  const token = await Maxtron.deploy();
  await token.deployed();

  const now = (await hre.ethers.provider.getBlock('latest')).timestamp;

  const Vesting = await hre.ethers.getContractFactory("CliffVesting");
  const vesting = await Vesting.deploy(token.address, beneficiary.address, now + 1);
  await vesting.deployed();

  // fund vesting contract with 100 tokens
  const amount = hre.ethers.utils.parseUnits("100", 18);
  const tx = await token.transfer(vesting.address, amount);
  await tx.wait();

  console.log("MaxtronToken deployed to:", token.address);
  console.log("CliffVesting deployed to:", vesting.address);
  console.log("Beneficiary:", beneficiary.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
