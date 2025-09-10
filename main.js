/**
 * main.js
 * - Minimal HTTP server that serves the UI and exposes two endpoints:
 *   GET  /chain          -> full chain JSON
 *   POST /add-property   -> add a PROPERTY_RECORD block from required fields only
 *
 * Required fields (UI + API):
 *   owner:   name, dob, gender
 *   parcel:  province, district, municipality, wardNo, kittaNo
 *
 * After mining, the server prints the FULL new block JSON to the terminal.
 */
const http = require("http");
const url = require("url");
const fs = require("fs");
const path = require("path");
const Blockchain = require("./blockchain");
const Block = require("./block");

const chain = new Blockchain();

/** Read a JSON request body */
function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", chunk => (data += chunk));
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); }
    });
  });
}

/** Build a PROPERTY_RECORD transaction from required fields */
function toPropertyTx(body) {
  const required = ["ownerName", "ownerDob", "ownerGender", "province", "district", "municipality", "wardNo", "kittaNo"];
  for (const k of required) {
    if (!body[k] || String(body[k]).trim() === "") {
      return { error: `Missing field: ${k}` };
    }
  }
  const tx = {
    type: "PROPERTY_RECORD",
    propertyId: `${body.district}-${body.wardNo}-${body.kittaNo}`,
    payload: {
      owner: { name: body.ownerName, dob: body.ownerDob, gender: body.ownerGender },
      province: body.province,
      district: body.district,
      municipality: body.municipality,
      wardNo: body.wardNo,
      kittaNo: body.kittaNo
    },
    actor: "Registry-Portal",
    timestamp: new Date().toISOString()
  };
  return { tx };
}

/** Create, mine, push the block; log full block JSON to console */
function addTxBlock(txs) {
  const newIndex = chain.chain.length;
  const block = new Block(newIndex, new Date().toISOString(), txs);
  chain.addBlock(block);
  // Print the entire block in JSON format as requested
  console.log(JSON.stringify(block, null, 2));
  return block;
}

const server = http.createServer(async (req, res) => {
  const { pathname } = url.parse(req.url, true);

  // Serve the UI
  if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    return fs.readFile(path.join(__dirname, "public", "index.html"), (err, html) => {
      if (err) { res.writeHead(500); return res.end("Error"); }
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(html);
    });
  }

  // Chain JSON
  if (req.method === "GET" && pathname === "/chain") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ valid: chain.isChainValid(), length: chain.chain.length, chain: chain.chain }, null, 2));
  }

  // Add property block (required fields only)
  if (req.method === "POST" && pathname === "/add-property") {
    try {
      const body = await readJson(req);
      const { tx, error } = toPropertyTx(body);
      if (error) { res.writeHead(400); return res.end(JSON.stringify({ error })); }
      const block = addTxBlock([tx]);
      res.writeHead(201, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, blockIndex: block.index, blockHash: block.hash }));
    } catch (e) {
      res.writeHead(400);
      return res.end(JSON.stringify({ error: "Bad JSON" }));
    }
  }

  res.writeHead(404);
  res.end("Not Found");
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log("Server listening at http://localhost:" + PORT);
  console.log("Chain JSON at http://localhost:" + PORT + "/chain");
});
