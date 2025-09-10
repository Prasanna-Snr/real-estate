/**
 * merkle.js
 * - Minimal SHA-256 helper and Merkle root computation.
 */
const crypto = require("crypto");

/** Hash any string/Buffer to hex SHA-256 */
function sha256Hex(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

/**
 * Compute a Merkle root of an array of items.
 * - Leaves: sha256(JSON.stringify(item))
 * - Odd nodes are duplicated (Bitcoin-style) to make pairs.
 */
function computeMerkleRoot(items) {
  if (!items || items.length === 0) return sha256Hex("");
  let level = items.map(x => sha256Hex(JSON.stringify(x)));
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i];
      const right = i + 1 < level.length ? level[i + 1] : level[i];
      next.push(sha256Hex(left + right));
    }
    level = next;
  }
  return level[0];
}

module.exports = { sha256Hex, computeMerkleRoot };
