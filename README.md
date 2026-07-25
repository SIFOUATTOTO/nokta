# Nokta (نقطة) - Enterprise-Grade Digital Loyalty PWA

Nokta is a modern, secure, and fully-featured Progressive Web App (PWA) designed to replace physical loyalty punch cards for local businesses like cafes, restaurants, and barbershops. 

Built with an enterprise-grade tech stack, Nokta ensures lightning-fast performance, real-time analytics, and fraud-proof digital loyalty tracking using dynamic Time-Based One-Time Passwords (TOTP).

## 🚀 Key Features

*   **Progressive Web App (PWA):** Fully installable on iOS and Android devices, providing a native app-like experience directly from the browser.
*   **Dynamic QR Code Security (Anti-Fraud):** Uses TOTP (Time-Based One-Time Password) hashing to generate dynamic QR codes that refresh every 60 seconds, preventing customers from using screenshots to claim fraudulent points.
*   **Role-Based Access Control (RBAC):** Strict Next.js Middleware security ensures that customers and businesses have completely isolated access to their respective portals.
*   **Supabase Backend Integration:**
    *   **Secure Authentication:** Powered by Supabase Auth (Email/Password, OAuth capable).
    *   **PostgreSQL Database:** Highly relational schema handling Profiles, Businesses, Loyalty Cards, and Scan History ledgers.
    *   **Row-Level Security (RLS):** Database-level security guarantees users can only access their own data.
*   **Built-in Rate Limiting:** The backend automatically tracks scan history to prevent businesses from awarding more than 2 points to the same customer within a 5-minute window.
*   **Hardware Integration:** Utilizes `html5-qrcode` to seamlessly access the device's environment-facing camera for instant QR validation.
*   **Premium Glassmorphism UI:** Built with Tailwind CSS v4, featuring a bespoke dark mode, micro-animations, and fluid responsive design.

## 🛠️ Tech Stack

*   **Framework:** Next.js 16 (App Router)
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS v4
*   **Database & Auth:** Supabase (PostgreSQL)
*   **QR Generation & Scanning:** `qrcode`, `html5-qrcode`
*   **Icons:** Lucide React

## 📦 Project Structure

*   `src/app/customer`: The Customer Wallet portal (Viewing points and dynamic QR code).
*   `src/app/business`: The Business Admin portal (Analytics Dashboard and Camera Scanner).
*   `src/app/api/award-point`: The secure backend API route that validates TOTP hashes and updates database points.
*   `src/lib/supabase`: Server and Client Supabase SDK initializers.
*   `src/components`: Reusable UI elements (`CustomerBottomNav`, `DynamicQRCode`, `Scanner`, etc.)
*   `supabase_schema.sql`: The database schema, triggers, and RLS policies required to deploy the backend.

## ⚙️ Getting Started

### 1. Database Setup
Create a new project in [Supabase](https://supabase.com/). Copy the contents of `supabase_schema.sql` and run it in the Supabase SQL Editor to generate the necessary tables, policies, and triggers.

### 2. Environment Variables
Create a `.env.local` file in the root directory and add your Supabase keys:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Installation
Install the project dependencies using npm:

```bash
npm install
```

### 4. Running the Development Server
Start the development server:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser. You can navigate between the Customer Wallet and the Business Portal to test the end-to-end scanning flow!

## 📄 License
This project is open-source and available under the MIT License.
