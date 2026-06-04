# 🏢 AVCCE Hostel Management System (avccehostelmanagement)

A premium Progressive Web Application (PWA) designed for hostel administration and wardens to track student room allocations, manage real-time attendance check-ins/check-outs, trigger automated WhatsApp alerts to parents/guardians, and export detailed CSV reports. 

Built on a modern serverless stack with **Vite**, **React 18**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL)**, featuring offline capability, strict security locks, and responsive UI components.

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
        React -->|Report Export| CSVExport[CSV Spreadsheet Generation]
    end
    
    React -->|Query Hooks| Supabase[Supabase Cloud Backend]
    
    subgraph Cloud Infrastructure
        Supabase -->|Database Store| Postgres[(PostgreSQL Database)]
        Supabase -->|Event Trigger| WA[WhatsApp Redirect API]
    end
    
    WA -->|Send Message| Parent[Parent / Guardian Mobile Phone]
```

### 1. Progressive Web App (PWA) Integration
* Caches UI assets via Service Workers, enabling quick load times and offline accessibility.
* Implements mobile-responsive designs with an "Add to Home Screen" prompt, tailored for wardens executing room-checks.

### 2. Warden Management Dashboard
* **Live Counters**: Real-time tracking of total registered students and live checked-in student counts.
* **Multidimensional Filters**: Refine list by Year, Department Branch, Batch Year, and Institution.
* **Actions Guard**: Includes a 15-second undo timer banner upon deleting a student to prevent accidental data loss.

### 3. Automated WhatsApp Messaging
* Generates check-in/out messages automatically.
* Formats date and time specifically in Tamil (`ta-IN`) locale for parent readability.
* Replaces dynamic placeholders `{student_name}` and `{time}` on the fly.
* Prompts a WhatsApp Web redirect to dispatch the notification directly to parents.

---

## 🛠️ Technology Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18, Vite | High-performance client compiling and SPA routing |
| **Language** | TypeScript | Type-safety, clean code interfaces |
| **Styling** | Tailwind CSS, Radix UI, Lucide Icons | Responsive UI elements and glassmorphic designs |
| **State & Fetching** | `@tanstack/react-query` | Automated server-state synchronization and cache validation |
| **Database & Auth** | Supabase | Serverless backend with PostgreSQL, RLS policies, and Auth hooks |
| **Storage** | Supabase Storage | Dynamic bucket (`avatars`) for student profile images |
| **PWA Provider** | `vite-plugin-pwa` | Auto-updating service workers |

---

## 💾 Database Schema

The backend uses a structured PostgreSQL schema with Row-Level Security (RLS) policies enforcing that wardens can only view and mutate data matching their `user_id`.

```mermaid
erDiagram
    users ||--|| profiles : "has profile"
    users ||--|| hostel_settings : "manages settings"
    users ||--o{ students : "manages students"
    users ||--o{ attendance_logs : "records logs"
    students ||--o{ attendance_logs : "has logs"

    profiles {
        uuid id PK
        uuid user_id FK
        text name
        text mobile_number
        text gender
        text institution_name
        text avatar_url
        timestamp created_at
    }

    hostel_settings {
        uuid id PK
        uuid user_id FK
        text hostel_name
        text warden_contact
        text hostel_address
        text app_pin
        boolean auto_lock_enabled
        text checkin_message_template
        text checkout_message_template
        boolean whatsapp_notifications_enabled
    }

    students {
        uuid id PK
        uuid user_id FK
        text name
        text year
        text branch
        text batch
        text register_number
        text institution_name
        text mobile_number
        text parent_name
        text parent_number
        text address
        text avatar_url
        boolean is_checked_in
        timestamp last_action_at
    }

    attendance_logs {
        uuid id PK
        uuid student_id FK
        uuid user_id FK
        text action_type "checkin/checkout"
        timestamp created_at
    }
```

### Table Definitions & RLS Rules
1. **`profiles`**: Tracks warden profile metadata.
   * *RLS*: Wardens can view, insert, or update their own profile records.
2. **`hostel_settings`**: Stores custom parameters for the system.
   * *RLS*: Wardens can manage their own settings config.
   * *Defaults*: Configured with default templates in Tamil.
3. **`students`**: Tracks student details, registration info, parents' phone numbers, and active check-in status.
   * *RLS*: Wardens can view, create, edit, or delete their own assigned student lists.
4. **`attendance_logs`**: Chronological log of check-in and check-out events.
   * *RLS*: Read, insert, and delete permissions limited to the authenticated warden.

---

## ⚙️ Configuration & Security Control

The app features a comprehensive settings drawer to fine-tune operations:

* **Hostel Information**: Set details like hostel name, address, and warden contact credentials.
* **Message Templates**: Customize localization templates with support for Tamil and placeholder tags:
  * `{student_name}`: Replaced by the student's full name.
  * `{time}`: Replaced by the formatted date/time (e.g., in `ta-IN` locale format).
* **Security (PIN/Password)**: Protect student records by locking the application behind a 4-to-8 digit PIN code, with a toggle to trigger Auto-Lock when the web app is minimized or hidden.
* **Log Purging**: Safe option to delete all historical check-in/out records from `attendance_logs` while keeping student profiles intact.

---

## 📂 Project Directory Structure

```bash
├── supabase/
│   ├── config.toml                 # Supabase configuration details
│   └── migrations/                 # PostgreSQL migrations and schema tables
├── src/
│   ├── assets/                     # Platform logos and static files
│   ├── components/                 # Shared React UI components
│   │   ├── ui/                     # Radix UI primitives (Accordion, Select, etc.)
│   │   ├── DownloadReport.tsx      # Export attendance logs as CSV
│   │   ├── FilterPanel.tsx         # Sidebar for filtering student records
│   │   ├── Header.tsx              # Application header navigation bar
│   │   ├── PhotoCapture.tsx        # Camera capture component for student avatars
│   │   ├── SideMenu.tsx            # Left navigation drawer
│   │   ├── StudentCard.tsx         # Student card layout with check-in button
│   │   └── StudentForm.tsx         # Reusable form for student registration
│   ├── contexts/                   # Context providers (e.g., AuthContext)
│   ├── hooks/                      # Custom hooks for querying server data
│   │   ├── use-mobile.tsx          # Mobile screen detector hook
│   │   ├── use-toast.ts            # Toast notifications notifier
│   │   ├── useSettings.ts          # Settings and profile management hook
│   │   └── useStudents.ts          # CRUD operations and attendance log actions hook
│   ├── integrations/               # Supabase Client connection options
│   ├── lib/                        # Formatting utilities (Tamil Date format, WhatsApp builder)
│   ├── pages/                      # Application views/screens
│   │   ├── settings/               # Sub-configuration pages (Activity, Hostel, Message, PIN)
│   │   ├── AddStudent.tsx          # New student registration page
│   │   ├── Auth.tsx                # Verification page (Login/Sign-up)
│   │   ├── EditStudent.tsx         # Student details editing form
│   │   ├── Index.tsx               # Warden management dashboard
│   │   ├── Profile.tsx             # Warden user profile view
│   │   └── StudentProfile.tsx      # Detailed student view with log history
│   ├── App.tsx                     # Main routes registry and providers
│   ├── index.css                   # Core styles and Tailwind directives
│   └── main.tsx                    # Main entry point for React mounting
├── package.json                    # Dependencies and scripts definitions
├── tsconfig.json                   # TypeScript configuration files
└── vite.config.ts                  # Vite server & PWA configurations
```

---

## 🚀 Setup & Installation Guide

To run the Hostel Management platform locally:

### 1. Prerequisites
- **Node.js** (v18.x or higher)
- **npm** or **Bun** compiler package manager
- **Supabase Account** (for database & storage hosting)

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

---

## 🧪 Verification & Testing

Verify that your changes have the desired effects:
1. **Auth & Setup**: Sign up a new user; confirm a default profile is created and empty `hostel_settings` are inserted via PostgreSQL triggers.
2. **Student CRUD**: Register a student. Test the phone validation rules (ensuring student and parent mobile numbers are distinct).
3. **PWA & Offline**: Test offline behavior. Use Chrome DevTools (Application tab) to inspect the active Service Worker.
4. **Attendance Logs**: Toggle check-in status. Ensure an entry is added to `attendance_logs` and a WhatsApp URL redirection occurs.
5. **CSV Export**: Trigger "Download Report" and select "All Records" or filter by month/year to verify download of correct CSV files.
