/**
 * block.js
 * - Block structure for the chain.
 * - Includes: index, timestamp, data[], previousHash, merkleRoot, nonce, hash.
 * - Hash = SHA256(index + timestamp + previousHash + merkleRoot + nonce).
 */
const { sha256Hex, computeMerkleRoot } = require("./merkle");

class Block {
  constructor(index, timestamp, data, previousHash = "0") {
    this.index = index;
    this.timestamp = timestamp;
    this.data = Array.isArray(data) ? data : [data]; // store array of transactions
    this.previousHash = previousHash;
    this.merkleRoot = computeMerkleRoot(this.data);
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  /** Recompute Merkle root from current data array */
  recalcMerkleRoot() {
    this.merkleRoot = computeMerkleRoot(this.data);
  }

  /** Deterministic block hash based on core fields */
  calculateHash() {
    const preimage = this.index + this.timestamp + this.previousHash + this.merkleRoot + this.nonce;
    return sha256Hex(preimage);
  }

  /**
   * Simple Proof-of-Work: find a hash with leading zeros based on difficulty.
   * No console output here. Server prints the full block JSON after it is mined.
   */
  mineBlock(difficulty) {
    const target = "0".repeat(difficulty);
    while (!this.hash.startsWith(target)) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

module.exports = Block;
