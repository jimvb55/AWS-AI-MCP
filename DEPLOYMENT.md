# AWS AI Assistant - Deployment Guide

This guide provides step-by-step instructions for deploying the AWS AI Assistant application.

## Prerequisites

Before deploying, ensure you have:

1. **Docker & Docker Compose** installed
2. **OpenAI API Key** 
3. **AWS Credentials** (Access Key ID and Secret Access Key)
4. **Node.js 20+** (for local development)
5. **Python 3 with uvx** (for MCP servers)

## Quick Start (Docker)

### 1. Clone and Setup

```bash
# Navigate to project directory
cd aws-ai-assistant

# Copy environment template
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` file with your credentials:

```bash
# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview

# AWS Multi-Account Configuration
# Set the default account to use on startup
AWS_ACCOUNT=production

# Define your AWS accounts (you can use any names you want)
# Production Account
AWS_PRODUCTION_ACCESS_KEY_ID=your-aws-access-key-id
AWS_PRODUCTION_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_PRODUCTION_REGION=us-east-1

# Staging Account
AWS_STAGING_ACCESS_KEY_ID=your-staging-access-key-id
AWS_STAGING_SECRET_ACCESS_KEY=your-staging-secret-access-key
AWS_STAGING_REGION=us-east-1

# Development Account
AWS_DEV_ACCESS_KEY_ID=your-dev-access-key-id
AWS_DEV_SECRET_ACCESS_KEY=your-dev-secret-access-key
AWS_DEV_REGION=us-west-2

# Add more accounts as needed following the pattern:
# AWS_{YOUR_NAME}_ACCESS_KEY_ID=...
# AWS_{YOUR_NAME}_SECRET_ACCESS_KEY=...
# AWS_{YOUR_NAME}_REGION=...

# Application Configuration (defaults are fine for most cases)
NODE_ENV=production
BACKEND_PORT=3001
FRONTEND_PORT=3000
VITE_API_URL=http://localhost:3001
CORS_ORIGIN=http://localhost:3000
```

### 3. Build and Run

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

### 4. Access the Application

Open your browser to: **http://localhost:3000**

The application should now be running with:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- WebSocket: ws://localhost:3001/ws

## Local Development (without Docker)

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (or use root .env)
cp ../.env.example .env

# Run in development mode with hot reload
npm run dev

# Or build and run production
npm run build
npm start
```

Backend will run on http://localhost:3001

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run in development mode with hot reload
npm run dev

# Or build for production
npm run build
npm run preview
```

Frontend will run on http://localhost:3000

## Multi-Account Configuration

The application supports multiple AWS accounts with easy switching via the UI.

### Setting Up Multiple Accounts

1. **Choose Account Names**: Use any descriptive names (production, staging, dev, customer-demo, etc.)

2. **Define Credentials**: For each account, set three environment variables:
   ```bash
   AWS_{NAME}_ACCESS_KEY_ID=...
   AWS_{NAME}_SECRET_ACCESS_KEY=...
   AWS_{NAME}_REGION=...
   ```

3. **Set Default Account**: Specify which account to use on startup:
   ```bash
   AWS_ACCOUNT=production
   ```

### Example Multi-Account Setup

```bash
# Default account
AWS_ACCOUNT=production

# Production Account
AWS_PRODUCTION_ACCESS_KEY_ID=AKIA...
AWS_PRODUCTION_SECRET_ACCESS_KEY=...
AWS_PRODUCTION_REGION=us-east-1

# Staging Account
AWS_STAGING_ACCESS_KEY_ID=AKIA...
AWS_STAGING_SECRET_ACCESS_KEY=...
AWS_STAGING_REGION=us-east-1

# Customer Demo Account
AWS_DEMO_ACCESS_KEY_ID=AKIA...
AWS_DEMO_SECRET_ACCESS_KEY=...
AWS_DEMO_REGION=eu-west-1
```

### Using Multiple Accounts

- Account selector appears in the top-right corner of the application
- Click the dropdown to switch between configured accounts
- All AWS operations automatically use the selected account's credentials
- MCP connections are automatically updated when switching accounts

### Benefits

- **No restarts required**: Switch accounts instantly via UI
- **Flexible naming**: Use any account names that make sense for your organization
- **Per-account regions**: Each account can have a different default region
- **Secure**: Credentials never exposed to the frontend

## Environment Configuration

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key | `sk-proj-...` |
| `AWS_ACCESS_KEY_ID` | AWS access key | `AKIA...` |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | `wJalrXUtn...` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_MODEL` | OpenAI model to use | `gpt-4-turbo-preview` |
| `AWS_REGION` | Default AWS region | `us-east-1` |
| `BACKEND_PORT` | Backend server port | `3001` |
| `FRONTEND_PORT` | Frontend server port | `3000` |
| `NODE_ENV` | Environment mode | `production` |

## Troubleshooting

### Docker Issues

**Problem**: Containers fail to start
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Restart services
docker-compose restart

# Rebuild from scratch
docker-compose down -v
docker-compose up --build
```

**Problem**: Port conflicts
```bash
# Change ports in .env file
BACKEND_PORT=3002
FRONTEND_PORT=3001

# Restart
docker-compose down
docker-compose up
```

### MCP Server Issues

**Problem**: MCP tools not working
- Ensure Python 3 and uvx are installed in the backend container
- Check backend logs for MCP connection errors
- Verify AWS credentials are correctly set

**Problem**: Diagram generation fails
- Check that the aws-diagram-mcp-server is properly installed
- Verify workspace directory permissions
- Check backend logs for Python errors

### Connection Issues

**Problem**: WebSocket connection fails
```bash
# Check CORS settings in .env
CORS_ORIGIN=http://localhost:3000

# Verify backend is running
curl http://localhost:3001/health

# Check WebSocket endpoint
wscat -c ws://localhost:3001/ws
```

**Problem**: API calls fail
- Verify `VITE_API_URL` matches backend URL
- Check CORS configuration
- Ensure backend is running and healthy

### AWS Credentials

**Problem**: AWS API calls fail
- Verify credentials are correctly set in `.env`
- Check IAM permissions for the AWS user
- Ensure credentials have necessary permissions:
  - Cost Explorer read access
  - EC2/Service read access
  - Any other services you want to query

## Production Deployment

### Security Considerations

1. **Never commit `.env` file** to version control
2. **Use strong, unique API keys**
3. **Limit AWS IAM permissions** to minimum required
4. **Use HTTPS** in production
5. **Set appropriate CORS origins**
6. **Enable rate limiting** on backend API
7. **Use secrets management** (AWS Secrets Manager, etc.)

### Recommended Setup

1. **Use a reverse proxy** (Nginx/Traefik) for HTTPS
2. **Set up monitoring** (CloudWatch, Prometheus)
3. **Configure log aggregation**
4. **Implement health checks**
5. **Set up automated backups**
6. **Use container orchestration** (ECS, Kubernetes)

### Example Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # WebSocket
    location /ws {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## Monitoring

### Health Checks

```bash
# Backend health
curl http://localhost:3001/health

# Expected response:
# {"status":"healthy","timestamp":"2024-01-01T00:00:00.000Z"}
```

### Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# View last 100 lines
docker-compose logs --tail=100 backend
```

### Metrics to Monitor

- Backend API response times
- WebSocket connection count
- MCP tool execution times
- OpenAI API usage and costs
- AWS API call volumes
- Error rates
- Memory and CPU usage

## Scaling

### Horizontal Scaling

The backend can be scaled horizontally with a load balancer:

```yaml
# docker-compose.yml
services:
  backend:
    # ... existing config
    deploy:
      replicas: 3
```

### Performance Optimization

1. **Enable caching** for AWS API responses
2. **Implement rate limiting** for OpenAI calls
3. **Use connection pooling** for database/API connections
4. **Optimize Docker images** (multi-stage builds)
5. **Use CDN** for frontend static assets

## Backup and Recovery

### Data to Backup

1. Environment configuration (`.env`)
2. Generated diagrams (`/diagrams` volume)
3. Application logs
4. User preferences (if stored)

### Backup Commands

```bash
# Backup volumes
docker run --rm -v diagrams_output:/data -v $(pwd):/backup \
  alpine tar czf /backup/diagrams-backup.tar.gz -C /data .

# Restore volumes
docker run --rm -v diagrams_output:/data -v $(pwd):/backup \
  alpine tar xzf /backup/diagrams-backup.tar.gz -C /data
```

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review backend and frontend logs
3. Verify environment configuration
4. Check AWS MCP server documentation
5. Review OpenAI API status

## Next Steps

After successful deployment:

1. Test all features (Chat, Resources, Diagrams, Costs)
2. Configure monitoring and alerting
3. Set up regular backups
4. Review and optimize costs
5. Implement additional security measures
6. Add custom features as needed
