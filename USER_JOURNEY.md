# OpenClaw User Journey

Complete user flow from signup to using their personal OpenClaw instance.

## Journey Overview
```mermaid
journey
    title OpenClaw User Journey
    section Onboarding
      Land on homepage: 5: User
      Click Sign Up: 5: User
      Enter email/password: 3: User
      Verify email: 3: User
      Logged in: 5: User
    section Provisioning
      See empty dashboard: 3: User
      Enter subdomain: 4: User
      Click Create Instance: 5: User
      Wait for provisioning: 2: User
      See success: 5: User
    section Using OpenClaw
      Click Launch OpenClaw: 5: User
      Connect WhatsApp/Telegram: 4: User
      Start using AI assistant: 5: User
```

## Detailed Flow
```mermaid
flowchart TD
    subgraph Onboarding["1. Onboarding"]
        A[Landing Page] --> B[Click Sign Up]
        B --> C[Supabase Auth Modal]
        C --> D[Enter Email + Password]
        D --> E[Check Email for Verification]
        E --> F[Click Verify Link]
        F --> G[Redirected to Dashboard]
    end

    subgraph Dashboard["2. Dashboard - No Instance"]
        G --> H{Has Droplet?}
        H -->|No| I[Show Create Instance Card]
        I --> J[Enter Desired Subdomain]
        J --> K[Show Subdomain Preview<br/>drew.openclaw.io]
        K --> L[Click Create My Instance]
    end

    subgraph Provisioning["3. Provisioning"]
        L --> M[POST /api/droplets]
        M --> N[Show Provisioning Screen]
        N --> O[Progress Steps Animation]
        O --> P1[✓ Creating server...]
        P1 --> P2[✓ Installing OpenClaw...]
        P2 --> P3[✓ Configuring DNS...]
        P3 --> P4[✓ Almost ready...]
        P4 --> Q[Poll GET /api/droplets/me]
        Q -->|status: provisioning| Q
        Q -->|status: active| R[Show Success Screen]
        Q -->|status: error| S[Show Error + Retry]
    end

    subgraph Active["4. Active Instance"]
        R --> T[Dashboard Shows Instance Card]
        T --> U[Display: drew.openclaw.io]
        T --> V[Launch OpenClaw Button]
        T --> W[Instance Status: Active]
        T --> X[Destroy Instance Button]
        V --> Y[Open in New Tab or iFrame]
    end

    subgraph OpenClaw["5. OpenClaw Setup"]
        Y --> Z[OpenClaw Welcome Screen]
        Z --> AA[Connect Messaging App]
        AA --> AB{Choose Platform}
        AB -->|WhatsApp| AC[Scan QR Code]
        AB -->|Telegram| AD[Enter Bot Token]
        AC --> AE[Connected!]
        AD --> AE
        AE --> AF[Start Using OpenClaw]
    end

    subgraph Destroy["6. Destroy Flow"]
        X --> AG[Confirm Dialog]
        AG -->|Cancel| T
        AG -->|Confirm| AH[DELETE /api/droplets/me]
        AH --> AI[Show Destroyed Message]
        AI --> I
    end
```

## Screen 1: Landing Page
```mermaid
block-beta
    columns 3
    
    block:header:3
        logo["🦞 OpenClaw"]
        space
        buttons["[Login] [Sign Up]"]
    end
    
    space:3
    
    block:hero:3
        headline["The AI that actually does things."]
    end
    
    block:subhead:3
        sub["Clears your inbox, sends emails, manages your calendar, checks you in for flights."]
    end
    
    block:cta:3
        button["[ Get Started - It's Free ]"]
    end
    
    space:3
    
    email["📧 Email Management"]
    calendar["📅 Calendar Sync"]
    flights["✈️ Flight Check-in"]
```

## Screen 2: Auth Modal
```mermaid
flowchart TD
    subgraph Modal["Create Account"]
        E[Email Input<br/>drew@example.com]
        P[Password Input<br/>••••••••••••]
        B[Create Account Button]
        
        E --> P --> B
        
        D[── or continue with ──]
        B --> D
        
        O1[Google]
        O2[GitHub]
        O3[Discord]
        D --> O1
        D --> O2
        D --> O3
        
        L[Already have an account? Login]
    end
```

## Screen 3: Dashboard - No Instance
```mermaid
flowchart TD
    subgraph Dashboard["Dashboard"]
        Header["🦞 OpenClaw ──────────── [drew ▼]"]
        Welcome["Welcome, Drew! 👋"]
        
        subgraph Card["Create Your OpenClaw Instance"]
            Icon["🚀"]
            Desc["Get your own AI assistant that manages your inbox, calendar, and more."]
            Label["Choose your subdomain:"]
            Input["[ drew ] .openclaw.io"]
            Status["✓ Available!"]
            Button["[ Create My Instance ]"]
        end
        
        Header --> Welcome --> Card
    end
```

## Screen 4: Provisioning
```mermaid
flowchart TD
    subgraph Provisioning["Setting Up Your Instance"]
        Header["🦞 OpenClaw ──────────── [drew ▼]"]
        
        Spinner["🔄 Setting up your instance..."]
        Domain["drew.openclaw.io"]
        Progress["████████████░░░░░░░░ 45%"]
        
        S1["✓ Creating server"]
        S2["✓ Installing OpenClaw"]
        S3["◐ Configuring DNS..."]
        S4["○ Final checks"]
        
        Time["Estimated time: 2-3 minutes"]
        
        Header --> Spinner --> Domain --> Progress
        Progress --> S1 --> S2 --> S3 --> S4 --> Time
    end
```

## Screen 5: Dashboard - Active Instance
```mermaid
flowchart TD
    subgraph Dashboard["Dashboard - Active"]
        Header["🦞 OpenClaw ──────────── [drew ▼]"]
        Title["Your OpenClaw Instance"]
        
        subgraph Card["Instance Card"]
            Status["🟢 Active"]
            URL["https://drew.openclaw.io"]
            Region["Region: New York nyc3"]
            Created["Created: Feb 1, 2025"]
            
            subgraph Buttons
                Launch["[ Launch OpenClaw ]"]
                Destroy["[ Destroy ]"]
            end
        end
        
        subgraph Stats["Quick Stats"]
            Emails["0 emails processed"]
            Events["0 events scheduled"]
            Tasks["0 tasks completed"]
        end
        
        Header --> Title --> Card --> Stats
    end
```

## Screen 6: Destroy Confirmation
```mermaid
flowchart TD
    subgraph Modal["⚠️ Destroy Instance?"]
        Warning["This will permanently delete:"]
        
        L1["• Your OpenClaw server"]
        L2["• All connected accounts"]
        L3["• All data and configurations"]
        L4["• The subdomain drew.openclaw.io"]
        
        Note["This action cannot be undone."]
        
        Confirm["Type 'drew' to confirm:"]
        Input["[ _____________ ]"]
        
        subgraph Buttons
            Cancel["[ Cancel ]"]
            Delete["[ Destroy Forever ]"]
        end
        
        Warning --> L1 --> L2 --> L3 --> L4 --> Note --> Confirm --> Input --> Buttons
    end
```

## Auth Flow
```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant SB as Supabase Auth
    participant API as ZeroSetup API
    participant DB as Supabase DB

    U->>FE: Click Sign Up
    FE->>SB: supabase.auth.signUp()
    SB-->>U: Send verification email
    U->>SB: Click verification link
    SB-->>FE: Redirect with session
    FE->>FE: Store session token
    
    Note over FE,API: All subsequent requests include JWT
    
    FE->>API: GET /api/droplets/me<br/>Authorization: Bearer {jwt}
    API->>API: Verify JWT
    API->>DB: Query droplet
    API-->>FE: Return droplet or 404
```

## API Integration Points
```mermaid
flowchart LR
    subgraph Screens
        S1[Dashboard Load]
        S2[Create Instance]
        S3[Provisioning]
        S4[Launch]
        S5[Destroy]
    end
    
    subgraph API
        A1[GET /api/droplets/me]
        A2[POST /api/droplets]
        A3[GET /api/droplets/me poll]
        A4[Redirect to subdomain]
        A5[DELETE /api/droplets/me]
    end
    
    S1 --> A1
    S2 --> A2
    S3 --> A3
    S4 --> A4
    S5 --> A5
```

## State Management
```mermaid
stateDiagram-v2
    [*] --> Loading: Page Load
    Loading --> NoAuth: No Session
    Loading --> Authenticated: Has Session
    
    NoAuth --> Authenticated: Login/Signup
    Authenticated --> NoAuth: Logout
    
    Authenticated --> NoDroplet: GET returns 404
    Authenticated --> HasDroplet: GET returns droplet
    
    NoDroplet --> Provisioning: POST /api/droplets
    Provisioning --> HasDroplet: status: active
    Provisioning --> Error: status: error
    
    HasDroplet --> Destroying: DELETE confirmed
    Destroying --> NoDroplet: Success
    
    Error --> NoDroplet: Retry
```

## FE Tech Recommendations
```mermaid
mindmap
    root((Frontend Stack))
        Auth
            @supabase/auth-helpers-nextjs
            @supabase/auth-helpers-react
        State
            React Query
            SWR
        UI
            Tailwind CSS
            shadcn/ui
        Routing
            Next.js App Router
            React Router
```

## Environment Variables (FE)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `NEXT_PUBLIC_API_URL` | ZeroSetup API URL |
