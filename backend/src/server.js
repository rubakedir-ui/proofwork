import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { getBlockchainStatus } from "./services/blockchain.js";

async function startServer() {
  await connectDatabase();

  const chainStatus = await getBlockchainStatus();
  if (chainStatus.connected) {
    console.log(
      `[CHAIN] Connected to ProofWork contract at ${chainStatus.contractAddress} (Chain ID: ${chainStatus.chainId}, Block: ${chainStatus.blockNumber})`
    );
  } else {
    console.warn(`[CHAIN] ${chainStatus.message}`);
  }

  app.listen(env.port, () => {
    console.log(`[API] ProofWork backend running on http://localhost:${env.port}`);
  });
}

startServer();
