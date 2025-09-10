/**
 * blockchain.js
 * - Minimal in-memory blockchain with PoW-like mining (for demo only).
 * - createGenesisBlock(), addBlock(), isChainValid().
 */
const Block = require("./block");

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    // Keep difficulty low for quick demo mining.
    this.difficulty = 2;
  }

  /** First block of the chain */
  createGenesisBlock() {
    return new Block(
      0,
      new Date().toISOString(),
      [{ type: "GENESIS", note: "Nepal Real Estate Ledger" }],
      "0"
    );
  }

  /** Convenience: latest block reference */
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  /** Add a mined block to the chain */
  addBlock(newBlock) {
    newBlock.previousHash = this.getLatestBlock().hash;
    newBlock.recalcMerkleRoot();
    newBlock.hash = newBlock.calculateHash();
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
  }

  /** Validate links and hashes for the entire chain */
  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const curr = this.chain[i], prev = this.chain[i - 1];
      const prevMerkle = curr.merkleRoot;
      curr.recalcMerkleRoot();
      if (prevMerkle !== curr.merkleRoot) return false;
      if (curr.hash !== curr.calculateHash()) return false;
      if (curr.previousHash !== prev.hash) return false;
    }
    return true;
  }
}

module.exports = Blockchain;
