# RoadWise – Smart Traffic Violation & e-Challan Management Platform

RoadWise is an enterprise-grade digital civic traffic enforcement and compliance platform. It connects citizens, field traffic enforcement officers, and department administrators into a unified digital ecosystem for issuing digital challans, processing online penalty settlements, managing dispute appeals, and analyzing traffic data.

---

## 1. Project Overview

Manual traffic enforcement faces severe bottlenecks such as misplaced paper challans, lack of transparent photo evidence, delayed fee collection, and cumbersome citizen dispute processes. 

RoadWise resolves these challenges with:
- Automated digital notice generation with statutory Motor Vehicles Act penalty mappings.
- Cloud-hosted photo evidence capture with ANPR (Automatic Number Plate Recognition) metadata.
- Online dispute and appeal filing for citizens with transparent administrative review workflows.
- Real-time cloud persistence powered by MongoDB Atlas.
- Secure multi-tier authentication using Firebase Google OAuth and cryptographically signed JWT sessions.

---

## 2. Key Portals & Capabilities

### Citizen & Vehicle Owner Portal
- Instant Public e-Challan Search: Look up pending notices by vehicle registration number without exposing private owner details.
- Smart Digital Garage & Wallet: Manage registered vehicles, track PUC and insurance validity dates, and monitor compliance status.
- Instant Penalty Settlement: Settle pending challans through digital payment gateways (UPI, Debit/Credit Card, Net Banking) with downloadable receipts.
- Dispute & Appeal System: Submit formal appeals against incorrect violations with attached photographic proof.
- Citizen Driver Safety Score: Dynamic safety scoring based on violation frequency to encourage civic compliance.

### Traffic Officer Field Portal
- On-Duty Violation Registration: Log traffic offences in real time with auto-filled statutory penalty amounts and sections.
- Optical Evidence Vault: Link camera files, speed radar records, and sensor metadata to issued violations.
- Field Patrol Notice Log: View a comprehensive history of notices registered during patrol shifts.
- Appeal Review: Access citizen appeals, evaluate supporting evidence, and approve or reject disputes directly from the field console.

### Central Command & Control Admin Portal
- City Traffic Analytics: Monitor real-time fine collections, traffic hotspot zones, and repeat offending vehicles.
- Police Roster Management: Provision officer accounts, assign operational corridors, and inspect enforcement performance.
- Relational DBMS Architecture Hub: Interactive database design viewer demonstrating 3NF relational normalization proofs, ACID row-level locking mechanisms, database triggers, and advanced analytical SQL queries.

---

## 3. Technology Stack

### Frontend Architecture
- Framework: React 19 with TypeScript
- Build Tool: Vite with Hot Module Replacement (HMR)
- Styling: Tailwind CSS
- Component Icons: Lucide React
- Visual Effects: Canvas Confetti

### Backend Architecture
- Server Runtime: Node.js (v18+)
- Application Framework: Express.js (REST API architecture)
- Language & Execution: TypeScript with tsx runtime
- Security: Helmet-grade HTTP headers, timing-safe credential comparisons, and JWT session tokens

### Database & Storage
- Primary Database: MongoDB Atlas (Cloud Cluster)
- Object Data Modeling: Mongoose ODM
- Fallback Mechanism: Local file snapshot persistence for disconnected offline environments

### Authentication & Authorization
- Identity Provider: Firebase Google OAuth 2.0
- Session Management: Cryptographically signed JWT tokens (HMAC-SHA256) with role-based access control (Admin, Officer, Owner)

---

## 4. Cloud Database Collections (MongoDB Atlas)

The platform models 14 synchronized document collections inside MongoDB Atlas:

- users: Authentication accounts, role designations, and profile metadata.
- owners: Registered vehicle owners, residential addresses, and contact records.
- vehicles: Registered motor vehicles, registration numbers, engine numbers, chassis numbers, and insurance dates.
- drivers: Licensed drivers, personal demographics, and linked primary vehicle IDs.
- licenses: Driver license numbers, vehicle class authorizations (LMV, MCWG, HMV), and issuing authorities.
- violation_types: Statutory offences, Motor Vehicles Act section codes, and penalty schedules.
- locations: City zones, GPS coordinates, statutory speed limits, and hotspot flags.
- officers: Police roster, badge numbers, designations, and assigned duty sectors.
- evidence_metadata: ANPR camera snapshots, optical sensor information, and AI confidence scores.
- violations: Real-time incident logs connecting vehicle, officer, location, and statutory offence.
- challans: Legal payment notices, issue dates, grace periods, and outstanding amounts.
- payments: Transaction audit logs, gateway transaction IDs, and settlement receipts.
- appeals: Citizen dispute petitions, claimed grounds, and adjudication remarks.
- notifications: Real-time user notification events for dues, settlements, and dispute updates.

---

## 5. Default Demonstration Accounts

The database comes pre-seeded with authorized accounts for evaluation:

### Vehicle Owner Account
- Email: komaljamui26@gmail.com
- Password: owner123
- Alternative: Click "Continue with Google" or "Quick Demo Login"

### Traffic Enforcement Officer
- Email: officer@roadwise.gov.in
- Passcode: officer123
- Profile: Inspector Vikramaditya Rathore (Central Zone - Connaught Place)

### System Administrator
- Email: admin@roadwise.gov.in
- Passcode: admin123
- Profile: Director General, National Traffic Command & Control

*New vehicle owners can also register custom accounts directly using the "Register Account" portal.*

---

## 6. Installation & Execution Guide

### Prerequisites
- Node.js (version 18.0.0 or higher)
- npm package manager
- Internet access for MongoDB Atlas cloud connectivity

### Step 1: Navigate to Project Directory
Open your terminal in the root folder of the project:
```bash
cd RoadWise_capstone-main
```

### Step 2: Install Project Dependencies
Run the following command to install all packages cleanly:
```bash
npm install --legacy-peer-deps
```

### Step 3: Configure Environment Variables
Ensure a `.env` file exists in the root folder with the following variables:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/roadwise?retryWrites=true&w=majority
JWT_SECRET=super_secret_roadwise_capstone_jwt_key_2026
ADMIN_PASSCODE=admin123
OFFICER_PASSCODE=officer123
OWNER_PASSCODE=owner123
DEMO_MODE=true
```

### Step 4: Start the Development Server
```bash
npm run dev
```

### Step 5: Open the Application
Launch your web browser and open:
http://localhost:3000

---

## 7. Core REST API Endpoints

### Public Endpoints
- GET /api/health: System health check and database connection confirmation.
- GET /api/mongo/status: Real-time document count matrix across all MongoDB Atlas collections.
- GET /api/public/stats: Public statistics displaying settled fines, registered vehicles, and notices.
- GET /api/public/challans/search?q=: Search notices by plate number with masked PII.

### Authentication Endpoints
- POST /api/auth/login: Standard email and passcode authentication.
- POST /api/auth/register: Citizen self-registration for vehicle owners.
- POST /api/auth/firebase: Google OAuth identity verification and token exchange.

### Operations & Enforcement Endpoints
- GET /api/bootstrap: Full authenticated state synchronization for dashboards.
- POST /api/violations: Issue a new traffic violation notice with attached evidence.
- POST /api/payments: Process fine settlement and issue payment transaction receipts.
- POST /api/appeals: Submit a legal citizen dispute against an issued challan.
- PUT /api/appeals/:id/review: Adjudicate dispute petitions (Approve or Reject).

---

## 8. Academic & Engineering Scope
Developed as a Major Computer Science Engineering Capstone Project. It demonstrates modern full-stack web application engineering, cloud NoSQL database schema design with MongoDB Atlas, relational normalization proofs (3NF/BCNF), ACID transaction concurrency control, and role-based access security
