# Case Management POC

A proof-of-concept case management application demonstrating a document workflow through 11 stages.

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 16 (via Postgres.app, Homebrew, or Docker)

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start PostgreSQL and create the database:
   ```bash
   # If using Docker:
   docker compose up -d

   # If using Postgres.app or Homebrew, create the database:
   createdb case_mgmt
   ```

3. Configure environment:
   ```bash
   cp .env.example .env
   ```

4. Run migrations and seed:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Start development servers:
   ```bash
   npm run dev
   ```

   - Frontend: http://localhost:5173
   - Backend: http://localhost:3001

### Testing

```bash
npm test
```

## Workflow Stages

| # | Stage | Type | Assigned To |
|---|-------|------|-------------|
| 1 | Data Collation & Verification | In-App | Case Officer |
| 2 | Voucher for External Services | In-App | Case Officer + Supervisor |
| 3 | Online Search Request | External System | Search Team 1 & 2 |
| 4 | Document Retrieval | Manual | Document Team |
| 5 | Document Creation | In-App | Case Officer |
| 6 | Supervisor Review | In-App | Supervisor |
| 7 | Supervisor E-Signature | In-App (mock) | Supervisor |
| 8 | Customer Signature | Manual | Customer |
| 9 | Storage Payment Voucher | In-App | Case Officer + Supervisor |
| 10 | Document Storage | Manual/External | Case Officer |
| 11 | Case Closure | In-App | Case Officer |

Stages 2, 3, and 4 run in parallel. The case gates at stage 5 until all three complete.

## Roles

Use the role switcher in the top bar to switch between:
- **Case Officer** — Primary workflow driver
- **Supervisor** — Approvals and e-signatures
- **Document Team** — Physical document retrieval
- **Search Team 1** — Initial online searches
- **Search Team 2** — Thorough verification searches
- **Customer** — Document signing
