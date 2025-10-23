# AWS AI Assistant

A web-based AI assistant for managing and understanding AWS environments using natural language queries.

## Features

- 🤖 Natural language interface powered by OpenAI
- 📊 AWS resource exploration and querying
- 🎨 Architecture diagram generation
- 💰 Cost analysis and forecasting
- 📝 Markdown and code rendering
- 🔄 **Multi-account AWS support** - Switch between multiple AWS accounts
- 🐳 Dockerized for easy deployment

## Architecture

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **AI**: OpenAI API integration
- **AWS Integration**: MCP (Model Context Protocol) servers
- **Deployment**: Docker + Docker Compose

## Prerequisites

- Docker and Docker Compose
- OpenAI API key
- AWS credentials (access key and secret)
- Node.js 20+ (for local development)

## Quick Start

1. Clone the repository and copy environment template:
```bash
cp .env.example .env
```

2. Edit `.env` and add your credentials:
```
OPENAI_API_KEY=your_openai_api_key_here
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
```

3. Start the application:
```bash
docker-compose up --build
```

4. Open your browser to `http://localhost:3000`

## Development

### Local Development (without Docker)

#### Backend
```bash
cd backend
npm install
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Multi-Account Support

Configure multiple AWS accounts and switch between them via the UI:

```bash
# Set the default account name
AWS_ACCOUNT=production

# Define multiple accounts with custom names
AWS_PRODUCTION_ACCESS_KEY_ID=your_production_key
AWS_PRODUCTION_SECRET_ACCESS_KEY=your_production_secret
AWS_PRODUCTION_REGION=us-east-1

AWS_STAGING_ACCESS_KEY_ID=your_staging_key
AWS_STAGING_SECRET_ACCESS_KEY=your_staging_secret
AWS_STAGING_REGION=us-east-1

AWS_DEV_ACCESS_KEY_ID=your_dev_key
AWS_DEV_SECRET_ACCESS_KEY=your_dev_secret
AWS_DEV_REGION=us-west-2
```

The account selector appears in the top-right of the application. All AWS operations will use the currently selected account's credentials.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| OPENAI_API_KEY | Your OpenAI API key | Yes |
| AWS_ACCOUNT | Default AWS account name | Yes |
| AWS_{NAME}_ACCESS_KEY_ID | AWS access key for account | Yes (per account) |
| AWS_{NAME}_SECRET_ACCESS_KEY | AWS secret key for account | Yes (per account) |
| AWS_{NAME}_REGION | AWS region for account | No (default: us-east-1) |
| PORT | Backend server port | No (default: 3001) |

## Project Structure

```
aws-ai-assistant/
├── frontend/          # React frontend
├── backend/           # Express backend
├── docker/           # Docker configurations
├── docker-compose.yml
├── .env.example
└── README.md
```

## Available Modules

### 1. Chat Interface
Natural language queries to interact with AWS resources.

### 2. Resource Explorer
Query and explore AWS resources using AWS CLI commands.

### 3. Diagram Generator
Generate architecture diagrams from your AWS infrastructure.

### 4. Cost Analysis
Analyze costs, view breakdowns, and generate cost reports.

## MCP Servers Used

- `aws-core-mcp-server`: Core AWS operations, documentation, cost analysis
- `aws-diagram-mcp-server`: Architecture diagram generation
- `firecrawl-mcp-server`: Web scraping for additional context

## License

MIT
