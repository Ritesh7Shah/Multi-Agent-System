# 🚀 Render Deployment Guide

## 📋 Prerequisites

1. **Render Account**: Sign up at [render.com](https://render.com)
2. **GitHub Repository**: Your code should be in a GitHub repo
3. **OpenAI API Key**: Required for AI functionality

## 🔧 Backend Deployment Steps

### Step 1: Create Web Service on Render

1. Go to Render Dashboard
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure the service:

```yaml
Name: ai-chatbot-backend
Environment: Python 3
Region: Oregon (US West) # or closest to your users
Branch: main
Root Directory: backend
Build Command: pip install -r requirements.txt
Start Command: uvicorn back.app.main:app --host 0.0.0.0 --port $PORT
```

### Step 2: Environment Variables

Copy these variables from `backend/.env.render` to Render's Environment Variables section:

#### 🔑 Required Variables:
```bash
OPENAI_API_KEY=your_openai_api_key_here
ENVIRONMENT=production
DEBUG=false
LOG_LEVEL=INFO
HOST=0.0.0.0
PYTHONPATH=/app/back
CHROMA_DIR=/tmp/chroma_store
UPLOAD_DIR=/tmp/temp_uploads
WHISPER_MODEL=base
MAX_AUDIO_SIZE_MB=25
DEFAULT_TIMEZONE=UTC
CORS_ORIGINS=https://your-frontend-domain.onrender.com
```

#### 🎛️ Optional Variables (for advanced features):
```bash
MAX_PDF_SIZE_MB=50
MAX_CSV_SIZE_MB=25
MAX_RECORDING_TIME_MINUTES=5
ENABLE_CALENDAR=false
ENABLE_EMAIL=false
WORKERS=1
TIMEOUT=300
```

### Step 3: Advanced Configuration

#### For Google Services (Calendar/Email):
1. Upload `credentials.json` as a **Secret File**
2. Add these environment variables:
```bash
CREDENTIALS_PATH=/etc/secrets/credentials.json
TOKEN_PATH=/tmp/token.pickle
ENABLE_CALENDAR=true
ENABLE_EMAIL=true
```

## 🌐 Frontend Deployment Steps

### Step 1: Create Static Site on Render

1. Click **"New +"** → **"Static Site"**
2. Connect your GitHub repository
3. Configure:

```yaml
Name: ai-chatbot-frontend
Environment: Static Site
Branch: main
Root Directory: frontend
Build Command: npm install && npm run build
Publish Directory: dist
```

### Step 2: Frontend Environment Variables

```bash
VITE_API_BASE_URL=https://your-backend-service.onrender.com
```

## 🔧 Render-Specific Optimizations

### Dockerfile Updates for Render

Update `backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app/back

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Create necessary directories
RUN mkdir -p /tmp/chroma_store /tmp/temp_uploads

COPY requirements.txt .
RUN pip install --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

COPY back/ ./back/

EXPOSE 8000

# Use environment PORT variable (Render requirement)
CMD uvicorn back.app.main:app --host 0.0.0.0 --port ${PORT:-8000}
```

### Memory Optimization

For Render's free tier (512MB RAM):

```bash
# Add to environment variables
MALLOC_TRIM_THRESHOLD_=100000
WHISPER_MODEL=base  # Use smallest model
MAX_AUDIO_SIZE_MB=10  # Reduce file size limits
```

## 🚨 Important Notes

### 🔒 Security
- **Never commit `.env.render`** to version control
- Use Render's Environment Variables UI for secrets
- Update CORS_ORIGINS with your actual frontend URL

### 💾 Storage Limitations
- Render uses **ephemeral storage** - files are deleted on restart
- Use `/tmp` directory for temporary files
- Consider external storage for persistent data

### 🔄 Auto-Deploy
- Render auto-deploys on git push to main branch
- Check build logs for any deployment issues
- Use Render's logs for debugging

## 🧪 Testing Deployment

### Health Check Endpoints
Your backend will be available at:
```
https://your-backend-service.onrender.com/
```

Test endpoints:
- `GET /` - Health check
- `POST /chat` - Smart chat functionality
- `POST /voice_chat` - Voice processing

### Frontend Testing
Your frontend will be available at:
```
https://your-frontend-site.onrender.com
```

## 🔧 Troubleshooting

### Common Issues:

1. **Build Failures**:
   - Check Python version compatibility
   - Verify requirements.txt is complete
   - Check build logs for missing dependencies

2. **Memory Issues**:
   - Upgrade to paid plan for more RAM
   - Use smaller AI models
   - Reduce file size limits

3. **CORS Errors**:
   - Update CORS_ORIGINS with correct frontend URL
   - Ensure both HTTP and HTTPS are included if needed

4. **Google Services**:
   - Upload credentials.json as Secret File
   - Verify OAuth redirect URLs include Render domain

## 💰 Cost Optimization

### Free Tier Limits:
- 750 hours/month compute time
- Services sleep after 15 minutes of inactivity
- 512MB RAM, 0.1 CPU

### Recommendations:
- Use **Starter Plan** ($7/month) for production
- Monitor usage in Render dashboard
- Optimize AI model sizes for memory constraints

## 🚀 Go Live Checklist

- [ ] Backend deployed and responding
- [ ] Frontend deployed and loading
- [ ] Environment variables configured
- [ ] CORS origins updated
- [ ] OpenAI API key working
- [ ] Test all major features
- [ ] Monitor logs for errors
- [ ] Set up custom domain (optional)

Your AI Chatbot is now live on Render! 🎉