const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CliffVesting integration", function () {
  it("allows beneficiary to claim after cliff and burns unclaimed after vesting", async function () {
    const [deployer, beneficiary, other] = await ethers.getSigners();

    // Deploy token
    const Maxtron = await ethers.getContractFactory("MaxtronToken");
    const token = await Maxtron.deploy();
    await token.deployed();

    // current block time
    const block = await ethers.provider.getBlock('latest');
    const now = block.timestamp;

    // Deploy vesting with startTime = now
    const Vest = await ethers.getContractFactory("CliffVesting");
    const vest = await Vest.deploy(token.address, beneficiary.address, now + 1);
    await vest.deployed();

    // fund vesting with 100 tokens
    const total = ethers.utils.parseUnits("100", 18);
    await token.transfer(vest.address, total);

    // Attempt to claim before cliff -> should revert
    await expect(vest.connect(beneficiary).claim()).to.be.revertedWith("No new claim").or.to.be.revertedWith("Not auth");

    // Increase time by CLIFF + 1 (contract testing constants: CLIFF = 10)
    await ethers.provider.send("evm_increaseTime", [11]);
    await ethers.provider.send("evm_mine", []);

    // Now beneficiary can claim first release
    const release = ethers.utils.parseUnits("8.333333333333333333", 18); // 100/12
    await expect(() => vest.connect(beneficiary).claim()).to.changeTokenBalance(token, beneficiary, release);

    // Advance to just before vesting end and attempt no-op
    await ethers.provider.send("evm_increaseTime", [350]); // move forward
    await ethers.provider.send("evm_mine", []);

    // Some intervals may have been claimed; compute remaining on-chain by reading vest.balance
    const vestBalanceBefore = await token.balanceOf(vest.address);

    // Advance to after VESTING_DURATION (contract testing constant VESTING_DURATION = 360)
    await ethers.provider.send("evm_increaseTime", [20]);
    await ethers.provider.send("evm_mine", []);

    // Burn unclaimed
    await expect(() => vest.connect(other).burnUnclaimed()).to.changeTokenBalances(
      token,
      [vest, token],
      [vestBalanceBefore.mul(-1), ethers.BigNumber.from(0)]
    );

    // vest contract balance should be 0
    expect(await token.balanceOf(vest.address)).to.equal(0);
  });
});
