# 🏢 AVCCE Hostel Management System (avccehostelmanagement)

A Progressive Web Application (PWA) designed for hostel wardens to track student room allocations, monitor live attendance check-ins, generate administrative Excel reports, and trigger automated WhatsApp notifications to parents. Built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

---

## 🏗️ System Architecture & Workflow

The platform maps warden-level operations through responsive React hooks down to a real-time cloud database:

```mermaid
graph TD
    Warden[Hostel Warden] -->|Manage Profiles| React[Vite + React Client]
    
    subgraph PWA Client Features
        React -->|Offline Cache| SW[Service Workers & LocalStorage]
        React -->|Attendance| CheckIn[Toggle Check-In/Out Status]
        React -->|Actions Guard| Undo[15s Delete Undo Countdown]
        React -->|Excel Export| Excel[XLSX Spreadsheet Generation]
    end
    
    React -->|Query Hooks| Supabase[Supabase Cloud Backend]
    
    subgraph Cloud Infrastructure
        Supabase -->|Database Store| Postgres[(PostgreSQL Database)]
        Supabase -->|Event Trigger| WA[Automated WhatsApp Notify API]
    end
    
    WA -->|Send Message| Parent[Parent / Guardian Mobile Phone]
```

### 1. Progressive Web App (PWA) Offline Synchronization
- Service workers cache assets locally, enabling offline operations and loading during connection dropouts.
- Home screen installation prompts adapt to mobile browsers, optimized for hand-held warden diagnostics.

### 2. Warden Management Dashboard (`/`)
- Aggregate statistics tracking **Total Registered Students** and **Live Checked-in Counts**.
- Multidimensional filters (Year, Department Branch, Batch year, Institution name) and instant text-search filters.
- **Undo Actions Guard**: Student deletions trigger a 15-second visual countdown toast, allowing the warden to undo the deletion.

### 3. Automated WhatsApp Notifications
- Integrated triggers dynamically construct and dispatch check-in/check-out confirmations.
- Notifies parent/guardian mobile contacts when a student enters or leaves the hostel.

### 4. Custom Excel Reporting
- Evaluates active filters and searches in the student table.
- Generates and downloads formatted Excel spreadsheets containing matching records for administrative reports.

---

## 🛠️ Technology Stack
- **Frontend Core**: React 18, Vite, TypeScript
- **Styling Framework**: Tailwind CSS, Shadcn UI (Radix UI)
- **Database Backend**: Supabase (Postgres Database, Auth, Edge Functions)
- **State Management**: `@tanstack/react-query`
- **Routing**: React Router DOM v6
- **Real-time Notifications**: WhatsApp Cloud API
- **Icons**: Lucide React

---

## 📂 Project Directory Structure
```bash
├── src/
│   ├── assets/                     # App logo and static media assets
│   ├── components/                 # Shared React layout components
│   │   ├── ui/                     # Low-level buttons, cards, sheets (Radix primitives)
│   │   ├── Header.tsx              # Platform top navbar with user profiling
│   │   ├── StudentCard.tsx         # Student card layout with delete & check-in buttons
│   │   ├── FilterPanel.tsx         # Sidebar drawer panel for multi-variable filters
│   │   └── DownloadReport.tsx      # Excel sheet generation button
│   ├── contexts/                   # Global state (AuthContext)
│   ├── hooks/                      # Data connectors (useStudents, useToast)
│   ├── integrations/               # API clients
│   │   └── supabase/
│   │       ├── client.ts           # Configured Supabase connection client
│   │       └── types.ts            # Generated database schemas
│   ├── lib/                        # Formatting utilities
│   ├── pages/                      # Target screens
│   │   ├── settings/               # System configurations
│   │   ├── AddStudent.tsx          # Student registration form
│   │   ├── EditStudent.tsx         # Student details editor
│   │   ├── Auth.tsx                # Verification entry (Login/Signup)
│   │   ├── Index.tsx               # Warden dashboard dashboard layout
│   │   ├── Profile.tsx             # Warden details profiles
│   │   ├── StudentProfile.tsx      # Deep details & history of a student
│   │   └── NotFound.tsx            # Custom 404 error page
│   ├── App.tsx                     # Main routes registry and providers
│   ├── index.css                   # Tailwind CSS configuration imports
│   └── main.tsx                    # App mount bootstrap entrypoint
├── tailwind.config.ts              # Tailwind CSS stylesheet options
├── tsconfig.json                   # TypeScript compiling options
└── vite.config.ts                  # Vite server & bundler configuration
```

---

## 🚀 Setup & Installation Guide

To run the Hostel Management platform locally:

### 1. Prerequisites
- **Node.js** (v18.x or higher)
- **npm** or **Bun** compiler package manager
- **Supabase Account** (for cloud database)

### 2. Configure Environment Variables
1. Clone the repository:
   ```bash
   git clone https://github.com/Balakumaran2022/avccehostelmanagement.git
   cd avccehostelmanagement
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set your project key details inside a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### 3. Run the Development Server
Launch the application:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.
