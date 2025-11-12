# maxtron-test — deploy & test

This repository contains two contracts:

- `MaxtronToken` (ERC20) — in `contracts/token.sol`
- `CliffVesting` — in `contracts/vesting.sol`

What I added:

- `scripts/deploy.js` — simple script to deploy `MaxtronToken`, deploy `CliffVesting` (with the second signer as beneficiary), and fund the vesting contract with 100 tokens.
- `test/vesting.test.js` — integration test that:
  - deploys token and vesting
  - funds vesting with 100 tokens
  - advances time past the cliff and claims first release as beneficiary
  - advances time to after vesting duration and calls `burnUnclaimed`, asserting the vesting contract balance becomes zero

How to run tests (Windows PowerShell):

1. Install dependencies (if not already present):

```powershell
npm install
```

2. Run the Hardhat test suite:

```powershell
npx hardhat test
```

3. To run the deploy script locally on a Hardhat node:

```powershell
# start a local node in a terminal
npx hardhat node

# in another terminal run the deploy script, pointing to the local network
npx hardhat run scripts/deploy.js --network localhost
```

Notes:
- The contracts in `contracts/vesting.sol` are currently configured with short testing constants (10s cliff, 30s interval, 360s vesting duration) so the tests run quickly.
- If `npm install` is missing Hardhat or ethers, add them with `npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox`.


// testnet verification code 
token : https://testnet.bscscan.com/address/0xD822fb7169672C4E6ecBceE3A8221ab36D102662

vesting : https://testnet.bscscan.com/address/0xC4627424eBaed96939e88fF116EbCd1db1019C28#code



//testing screenshot 


![alt text](image.png)

// function test claim and burnt

![alt text](image-1.png)


