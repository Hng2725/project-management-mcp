#!/usr/bin/env node
import express from "express";
import cors from "cors";
import dotenvx from "@dotenvx/dotenvx";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { mcpServer } from "./mcp-server.js";
import { connectDB } from "./database.js";
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as fs from 'fs';

// Tắt debug và ép im lặng (quiet: true) để không in rác ra stdout
dotenvx.config({ debug: false, quiet: true }); 

const loadEnv = () => {
    const cwdEnvPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(cwdEnvPath)) {
        dotenvx.config({ path: cwdEnvPath, quiet: true });
        return;
    }
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    dotenvx.config({ path: path.resolve(__dirname, '../.env'), quiet: true });
};

async function startServer() {
    loadEnv();
    await connectDB();

    // KIỂM TRA ĐỐI SỐ DÒNG LỆNH (CLI Arguments)
    // Nếu khi gõ lệnh có kèm chữ "--sse" thì bật Express
    const useSSE = process.argv.includes("--sse");

    if (useSSE) {
        // 1. CHẾ ĐỘ EXPRESS GATEWAY (Cho Inspector)
        const app = express();
        app.use(cors());
        
        let transport: SSEServerTransport;

        app.get("/sse", async (req, res) => {
            transport = new SSEServerTransport("/messages", res);
            await mcpServer.connect(transport);
        });

        app.post("/messages", async (req, res) => {
            if (!transport) return res.status(500).send("Chưa khởi tạo SSE");
            await transport.handlePostMessage(req, res);
        });

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.error(`Express Gateway (SSE) đang chạy tại http://localhost:${PORT}/sse`);
        });

    } else {
        // 2. CHẾ ĐỘ STDIO (Mặc định cho Claude Desktop)
        const transport = new StdioServerTransport();
        await mcpServer.connect(transport);
        console.error("MCP Server đang kết nối qua luồng Stdio!");
    }
}

startServer();