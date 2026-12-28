# ProofWork — Blockchain-Based Group Project Contribution Platform

> **Every Contribution Deserves Proof.**
> Build trust in every group project. Track contributions, record achievements, and verify your team's work using blockchain.

ProofWork solves a classic university and team collaboration problem: proving who completed which part of a group project. Off-chain metadata (titles, descriptions, evidence URLs) is stored in **MongoDB Atlas**, while a deterministic `keccak256` cryptographic proof is permanently anchored in a **Solidity** smart contract on an Ethereum-compatible blockchain.

---

## Architecture Overview

| Layer | Technology | Responsibility |
| --- | --- | --- |
| **Smart Contract** | Solidity `0.8.28`, Hardhat 3, Ethers.js v6 | Stores project ownership, authorized team members, and immutable `bytes32` contribution hashes |
| **Backend API** | Node.js, Express.js, Mongoose, JWT | Wallet signature authentication, canonical hashing, duplicate protection, REST API, public verification service |
| **Database** | MongoDB Atlas | Stores off-chain metadata (`User`, `Project`, `Contribution`, `Nonce` with TTL expiry) |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router, Recharts, Lucide React, Ethers.js v6 | Dark SaaS dashboard, MetaMask wallet integration, project management, contribution submission, and public verifier |

---

## Project Structure

```text
ProofWork/
├── contracts/
│   └── ProofWork.sol            # Solidity smart contract
├── scripts/
│   └── deploy.js                # Deploys contract & syncs ABI/address to frontend + backend
├── test/
│   └── ProofWork.js             # Hardhat 3 Mocha + Ethers smart contract tests
├── backend/
│   ├── src/
│   │   ├── config/              # env.js, db.js (MongoDB Atlas)
│   │   ├── models/              # User, Nonce, Project, Contribution
│   │   ├── controllers/         # auth, project, contribution, team, stats
│   │   ├── routes/              # REST API routes
│   │   ├── middleware/          # JWT auth, DB guard, centralized error handler
│   │   ├── services/            # blockchain.js (real RPC & contract calls)
│   │   ├── utils/               # hash.js (canonical keccak256), validation.js
│   │   ├── contracts/           # Synced ProofWork ABI + deployed address
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/          # Layout, Sidebar, Navbar, WalletModal, StatusBadge, etc.
│   │   ├── context/             # WalletContext, ToastContext
│   │   ├── hooks/               # useWallet
│   │   ├── pages/               # Landing, Dashboard, Projects, ProjectDetail, Submit, History, Detail, Verify, Team
│   │   ├── services/            # api.js, blockchain.js, hash.js
│   │   ├── contracts/           # Synced ProofWork ABI + deployed address
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── hardhat.config.js
├── .env.example
├── .gitignore
└── package.json
```

---

## Canonical Hashing & Tamper Detection

Both the backend and frontend use the exact same Solidity-compatible `keccak256(abi.encode(...))` format over 7 normalized fields:

1. `contributionId` (`string`, trimmed)
2. `projectId` (`string`, trimmed)
3. `contributorWallet` (`address`, checksummed)
4. `title` (`string`, trimmed)
5. `description` (`string`, trimmed, `\r\n` → `\n`)
6. `category` (`string`, trimmed)
7. `evidenceUrl` (`string`, trimmed)

The backend **always recalculates the hash** before storing metadata and before verifying. Changing even one character of any protected field in MongoDB immediately breaks the hash match during public verification.

---

## Quick Start Guide (Beginner-Friendly)

### 1. Install Dependencies

If you haven't already installed dependencies across all three folders:

```bash
npm run install:all
```

### 2. Configure MongoDB Atlas

1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with a username and password.
3. Under **Network Access**, add your IP address (or `0.0.0.0/0` for local development).
4. Click **Connect → Drivers → Node.js** and copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/proofwork?retryWrites=true&w=majority
   ```
5. Copy `.env.example` to `backend/.env` (or root `.env`) and fill in:
   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   PORT=5000
   JWT_SECRET=a_long_random_secret_string
   FRONTEND_URL=http://localhost:5173
   RPC_URL=http://127.0.0.1:8545
   ```
   > **Security note:** Never commit `.env` to Git and never put `DEPLOYER_PRIVATE_KEY` in `frontend/.env`.

### 3. Compile & Test the Smart Contract

```bash
npm run build:contracts
npm run test:contracts
```

### 4. Start the Local Hardhat Blockchain

Open **Terminal 1** and leave it running:

```bash
npm run node
```

This starts a local blockchain at `http://127.0.0.1:8545` with Chain ID `31337` and displays 20 pre-funded test accounts (with 10,000 fake ETH each).

### 5. Deploy ProofWork Locally

Open **Terminal 2**:

```bash
npm run deploy:local
```

This deploys `ProofWork.sol` and automatically writes the ABI and contract address to:
- `frontend/src/contracts/ProofWork.json` & `contractAddress.json`
- `backend/src/contracts/ProofWork.json` & `contractAddress.json`
- `CONTRACT_ADDRESS` inside `.env` / `backend/.env` (if present)

### 6. Start the Backend API

In **Terminal 2**:

```bash
npm run dev:backend
```

Check health status at `http://localhost:5000/api/health`.

### 7. Start the Frontend

Open **Terminal 3**:

```bash
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.

---

## Setting Up MetaMask for Local Development

1. Install the [MetaMask](https://metamask.io/download/) browser extension.
2. Add a custom network with these settings (or click **"Switch Network"** inside ProofWork):
   - **Network Name:** `Hardhat Local (ProofWork)`
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency Symbol:** `ETH`
3. Import one or two **test private keys** printed by `npm run node` into MetaMask (use these ONLY for local testing—never send real funds to Hardhat test accounts!).
4. When you click **Connect Wallet**, ProofWork asks you to sign a free gasless message to cryptographically verify wallet ownership with the backend.

---

## REST API Endpoints

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Backend, MongoDB Atlas, and blockchain status |
| `POST` | `/api/auth/nonce` | Public | Generate single-use wallet sign-in challenge |
| `POST` | `/api/auth/verify` | Public | Verify MetaMask signature & issue JWT |
| `GET` | `/api/auth/me` | JWT | Current authenticated wallet profile |
| `GET` | `/api/stats` | Public | Aggregated dashboard statistics & charts |
| `GET` | `/api/team` | Public | Team member directory & contribution counts |
| `POST` | `/api/projects` | JWT | Create a project |
| `GET` | `/api/projects` | Public | List projects with filters |
| `GET` | `/api/projects/:id` | Public | Project details, members, contributions & on-chain check |
| `PUT` | `/api/projects/:id` | Creator JWT | Edit allowed project metadata |
| `POST` | `/api/projects/:id/members` | Creator JWT | Add team member wallet |
| `POST` | `/api/contributions` | Member JWT | Validate, hash, and store pending contribution |
| `POST` | `/api/contributions/:id/confirm` | Contributor JWT | Verify tx receipt on-chain & mark confirmed |
| `GET` | `/api/contributions` | Public | Filterable contribution history |
| `GET` | `/api/contributions/:id` | Public | Contribution details & linked corrections |
| `POST` | `/api/contributions/:id/verify` | Public | Recalculate hash & verify directly on smart contract |

---

## Contribution Workflow & Immutability

1. Authorized member submits contribution form.
2. Backend validates inputs, rejects duplicate IDs, recalculates `keccak256` hash, and saves as `pending`.
3. MetaMask prompts the user to call `ProofWork.recordContribution(contributionId, projectId, contentHash)`.
4. After block confirmation, the backend checks the receipt directly on the RPC node and verifies the on-chain hash matches before setting status to `confirmed`.
5. Confirmed contributions **cannot be edited or deleted**. Corrections create a new record linked via `correctionOf`.

---

## Security Practices

- Wallet authentication uses single-use nonces with MongoDB TTL expiry and `ethers.verifyMessage`.
- Backend never trusts a wallet address or content hash sent from the frontend.
- Smart contract enforces creator-only membership management, member-only contribution recording, unique IDs, and immutable hashes.
- `DEPLOYER_PRIVATE_KEY` is never exposed to the frontend.
- Do not deploy to public testnets or mainnet without configuring a funded wallet and reviewing gas costs.

---

## Author

**Ruba KEDIR**

Designed & Developed ProofWork — a blockchain-based group project contribution tracking and verification platform.
