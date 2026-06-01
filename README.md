# Project Management MCP Server 🚀

A production-ready MCP server connecting AI assistants to MongoDB for project & task management.

## Features
- **Dual Transport:** `stdio` (Claude Desktop) + `SSE` (MCP Inspector debugging)
- **MongoDB Integration:** Persistent connection via Mongoose
- **AI Tools:** `create_task`, `update_task` with dynamic resources
- **Secure:** `@dotenvx/dotenvx` for safe env management
- **Production Ready:** TypeScript + Vitest tests

## Tech Stack
- Node.js & TypeScript
- `@modelcontextprotocol/sdk`
- MongoDB & Mongoose
- Express (SSE Gateway)
- Vitest & `mongodb-memory-server`

## Installation
```bash
npm install
```

## Setup

Create `.env` file:
```env
PORT=3000
API_KEY=your_secure_key (tự tạo)
MONGODB_URI=mongodb+srv://<username>:<password>@your-cluster.mongodb.net/mcp_db
```

## Usage

Build:
```bash
npm run build
```

Run (Stdio Mode - Claude Desktop):
```bash
npm start
```

Run (SSE Mode - MCP Inspector):
```bash
npm start -- --sse
```

## Claude Desktop Integration

Add to `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "project-manager": {
      "command": "npx",
      "args": ["-y", "<your-package-name>"],
      "env": {
        "API_KEY": "your_super_secret_key",
        "MONGODB_URI": "your_mongodb_uri"
      }
    }
  }
}
```

## Testing
```bash
npm test
```

Tests use isolated in-memory MongoDB - your production DB stays untouched.
