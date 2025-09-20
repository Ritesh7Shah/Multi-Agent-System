# 📁 **Complete Project File & Folder Structure**

## 🏗️ **Root Directory**
```
Dynamic-chatbot/
├── 📁 .git/                          # Git version control
├── 📁 .kiro/                         # Kiro IDE specifications
├── 📁 .vscode/                       # VS Code settings
├── 📁 backend/                       # Python FastAPI backend
├── 📁 frontend/                      # React TypeScript frontend
├── 📁 fresh-clone/                   # Backup/clone directory
├── 📄 .dockerignore                  # Docker ignore rules
├── 📄 .env.production                # Production environment variables
├── 📄 .gitignore                     # Git ignore rules
├── 📄 docker-compose.yml             # Docker container orchestration
├── 📄 LICENSE                        # Project license
├── 📄 README.md                      # Project documentation
└── 📄 RENDER_DEPLOYMENT.md           # Render deployment guide
```

## 🔧 **Kiro Specifications**
```
.kiro/
└── 📁 specs/
    └── 📁 microphone-recording/
        ├── 📄 design.md               # Feature design document
        ├── 📄 requirements.md         # Feature requirements
        └── 📄 tasks.md                # Implementation tasks
```

## 🐍 **Backend Structure (Python FastAPI)**
```
backend/
├── 📁 back/                          # Main application code
│   ├── 📁 app/                       # FastAPI application
│   │   ├── 📁 __pycache__/           # Python cache files
│   │   ├── 📄 __init__.py            # Package initializer
│   │   ├── 📄 advanced_agent.py     # Multi-agent system
│   │   ├── 📄 chat_logic.py         # Chat management
│   │   ├── 📄 main.py               # FastAPI main application
│   │   ├── 📄 rag_logic.py          # RAG (document processing)
│   │   └── 📄 tools.py              # AI tools & integrations
│   ├── 📁 chroma_store/             # Vector database storage
│   ├── 📁 temp_uploads/             # Temporary file uploads
│   ├── 📁 token.pickle/             # OAuth token storage
│   └── 📄 credentials.json          # Google API credentials
├── 📁 chroma_store/                 # ChromaDB vector storage
├── 📁 temp_uploads/                 # File upload directory
├── 📁 venv/                         # Python virtual environment
├── 📄 .env                          # Environment variables
├── 📄 .env.example                  # Environment template
├── 📄 .env.render                   # Render deployment config
├── 📄 credentials.json              # Google OAuth credentials
├── 📄 Dockerfile                    # Docker container config
├── 📄 render-env-vars.txt           # Render environment variables
├── 📄 requirements.txt              # Python dependencies
├── 📄 test_ddgs.py                  # DuckDuckGo search test
└── 📄 token.pickle                  # Google OAuth token
```

### 🧠 **Backend Application Files**
```
backend/back/app/
├── 📄 __init__.py                    # Package initializer
├── 📄 advanced_agent.py             # Multi-agent routing system
├── 📄 chat_logic.py                 # Chat chain management
├── 📄 main.py                       # FastAPI endpoints & server
├── 📄 rag_logic.py                  # PDF processing & embeddings
└── 📄 tools.py                      # AI tools (search, audio, email, etc.)
```

## ⚛️ **Frontend Structure (React TypeScript)**
```
frontend/
├── 📁 .bolt/                        # Bolt configuration
├── 📁 dist/                         # Built production files
├── 📁 node_modules/                 # NPM dependencies (1000+ packages)
├── 📁 src/                          # Source code
│   ├── 📁 components/               # React components
│   │   ├── 📁 ui/                   # UI utility components
│   │   ├── 📄 CalendarEvent.tsx     # Calendar event creation
│   │   ├── 📄 CSVQuery.tsx          # CSV data analysis
│   │   ├── 📄 PDFChat.tsx           # PDF document chat
│   │   ├── 📄 SmartChat.tsx         # Main chat interface
│   │   └── 📄 VoiceAssistant.tsx    # Voice recording & processing
│   ├── 📁 utils/                    # Utility functions
│   │   └── 📄 apiClient.ts          # API communication client
│   ├── 📄 App.tsx                   # Main application component
│   ├── 📄 index.css                 # Global styles
│   ├── 📄 main.tsx                  # Application entry point
│   └── 📄 vite-env.d.ts            # Vite type definitions
├── 📄 .env                          # Environment variables
├── 📄 .env.example                  # Environment template
├── 📄 .gitignore                    # Git ignore rules
├── 📄 Dockerfile                    # Docker container config
├── 📄 eslint.config.js              # ESLint configuration
├── 📄 index.html                    # HTML template
├── 📄 package-lock.json             # NPM lock file
├── 📄 package.json                  # NPM dependencies & scripts
├── 📄 postcss.config.js             # PostCSS configuration
├── 📄 tailwind.config.js            # Tailwind CSS config
├── 📄 tsconfig.app.json             # TypeScript app config
├── 📄 tsconfig.json                 # TypeScript main config
├── 📄 tsconfig.node.json            # TypeScript Node config
└── 📄 vite.config.ts                # Vite build configuration
```

### 🎨 **Frontend Components**
```
frontend/src/components/
├── 📁 ui/                           # Reusable UI components
│   ├── 📄 ErrorMessage.tsx          # Error display component
│   └── 📄 LoadingSpinner.tsx        # Loading indicator
├── 📄 CalendarEvent.tsx             # Google Calendar integration
├── 📄 CSVQuery.tsx                  # CSV file analysis interface
├── 📄 PDFChat.tsx                   # PDF upload & chat interface
├── 📄 SmartChat.tsx                 # Main conversational AI interface
└── 📄 VoiceAssistant.tsx            # Voice recording & processing
```

## 🐳 **Docker Configuration**
```
📄 docker-compose.yml                # Multi-container orchestration
📄 backend/Dockerfile                # Backend container config
📄 frontend/Dockerfile               # Frontend container config
📄 .dockerignore                     # Docker ignore rules
```

## 🔐 **Environment & Configuration Files**
```
📄 .env.production                   # Production environment
📄 backend/.env                      # Backend environment variables
📄 backend/.env.example              # Backend environment template
📄 backend/.env.render               # Render deployment config
📄 frontend/.env                     # Frontend environment variables
📄 frontend/.env.example             # Frontend environment template
```

## 📊 **Data Storage**
```
backend/chroma_store/                # Vector database storage
├── 📄 chroma.sqlite3                # ChromaDB database file
└── 📁 [collection-ids]/             # Vector collections per user

backend/temp_uploads/                # Temporary file storage
├── 📄 data.csv                      # Uploaded CSV files
├── 📄 tts_output.mp3               # Generated audio files
└── 📄 [temp-files]                 # Other temporary uploads
```

## 🔑 **Authentication & Credentials**
```
📄 backend/credentials.json          # Google OAuth credentials
📄 backend/token.pickle              # Google OAuth tokens
📁 backend/back/token.pickle/        # Token storage directory
```

## 🧪 **Testing & Development**
```
📄 backend/test_ddgs.py              # DuckDuckGo search testing
📄 backend/render-env-vars.txt       # Render deployment variables
📄 RENDER_DEPLOYMENT.md             # Deployment documentation
```

## 📦 **Dependencies & Package Management**
```
📄 backend/requirements.txt          # Python dependencies
📄 frontend/package.json             # NPM dependencies & scripts
📄 frontend/package-lock.json        # NPM lock file
📁 frontend/node_modules/            # NPM packages (1000+ packages)
📁 backend/venv/                     # Python virtual environment
```

## 🎯 **Key File Purposes**

### **🔥 Critical Backend Files**
- `main.py` - FastAPI server & API endpoints
- `tools.py` - AI integrations (OpenAI, Google, DuckDuckGo)
- `advanced_agent.py` - Multi-agent routing system
- `rag_logic.py` - Document processing & embeddings
- `requirements.txt` - Python dependencies

### **⚛️ Critical Frontend Files**
- `App.tsx` - Main application & navigation
- `VoiceAssistant.tsx` - Voice recording & microphone features
- `SmartChat.tsx` - Conversational AI interface
- `apiClient.ts` - Backend API communication
- `package.json` - Dependencies & build scripts

### **🐳 Deployment Files**
- `docker-compose.yml` - Container orchestration
- `Dockerfile` (backend/frontend) - Container configurations
- `.env` files - Environment configuration
- `RENDER_DEPLOYMENT.md` - Production deployment guide

### **🔧 Configuration Files**
- `vite.config.ts` - Frontend build configuration
- `tailwind.config.js` - CSS framework setup
- `tsconfig.json` - TypeScript configuration
- `eslint.config.js` - Code linting rules

## 📈 **Project Statistics**
- **Total Files**: ~2000+ (including node_modules)
- **Core Application Files**: ~50
- **Languages**: Python, TypeScript, JavaScript, CSS, HTML
- **Frameworks**: FastAPI, React, Tailwind CSS
- **AI Integrations**: OpenAI, Whisper, ChromaDB, LangChain
- **External APIs**: Google Calendar, Gmail, DuckDuckGo, Wikipedia

## 🚀 **Quick Navigation**
- **Start Backend**: `cd backend && uvicorn back.app.main:app --reload`
- **Start Frontend**: `cd frontend && npm run dev`
- **Docker Deploy**: `docker-compose up --build`
- **Environment Setup**: Copy `.env.example` files and configure
- **Production Deploy**: Follow `RENDER_DEPLOYMENT.md` guide

This structure represents a full-stack AI chatbot application with microphone recording, document processing, data analysis, and calendar integration capabilities!