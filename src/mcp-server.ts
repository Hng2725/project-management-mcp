import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { ListResourcesRequestSchema, ReadResourceRequestSchema, CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { TaskModel } from "./database.js"; // Sử dụng TaskModel từ database.ts

export const mcpServer = new Server(
    { name: "ProjectManager", version: "1.0.0" },
    { capabilities: { tools: {}, resources: { subscribe: true } } }
);

// Cung cấp Resource
mcpServer.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: [{
        uri: "project://tasks/list",
        name: "Project Task List",
        mimeType: "application/json",
        description: "Danh sách toàn bộ công việc trong dự án lấy từ MongoDB thật"
    }]
}));

mcpServer.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    if (request.params.uri === "project://tasks/list") {
        // Truy vấn toàn bộ tài liệu từ MongoDB bằng hàm .find()
        const tasks = await TaskModel.find({}).lean();
        
        return {
            contents: [{
                uri: request.params.uri,
                mimeType: "application/json",
                text: JSON.stringify(tasks, null, 2)
            }]
        };
    }
    throw new Error("Resource not found");
});

// Cung cấp tools
mcpServer.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
        {
            name: "create_task",
            description: "Tạo một công việc mới vào MongoDB",
            inputSchema: {
                type: "object",
                properties: { title: { type: "string" } },
                required: ["title"]
            }
        },
        {
            name: "update_task",
            description: "Cập nhật trạng thái công việc dựa trên ID",
            inputSchema: {
                type: "object",
                properties: { 
                    id: { type: "string", description: "ID (_id) của tài liệu trong MongoDB" }, 
                    status: { type: "string", enum: ["todo", "in-progress", "done"] } 
                },
                required: ["id", "status"]
            }
        }
    ]
}));

mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
    let resultText = "";

    if (request.params.name === "create_task") {
        const args = request.params.arguments as { title: string };
        
        // Tiến hành ghi tài liệu mới vào cơ sở dữ liệu thật
        const newTask = await TaskModel.create({ title: args.title });
        resultText = `Đã tạo thành công task trên MongoDB: ${JSON.stringify(newTask)}`;
        
    } else if (request.params.name === "update_task") {
        const args = request.params.arguments as { id: string, status: "todo" | "in-progress" | "done" };
        
        // Tìm và cập nhật theo ID do MongoDB tự sinh ra (_id)
        const updated = await TaskModel.findByIdAndUpdate(
            args.id,
            { status: args.status },
            { new: true } // Trả về object sau khi đã sửa đổi hoàn chỉnh
        );
        
        resultText = updated 
            ? `Đã cập nhật trạng thái trên MongoDB: ${JSON.stringify(updated)}` 
            : "Lỗi: Không thể tìm thấy mã Task ID tương ứng trên cơ sở dữ liệu";
    } else {
        throw new Error("Tool not found");
    }

    // Phát tín hiệu thông báo thời gian thực về tài nguyên đã thay đổi cho AI Client
    mcpServer.notification({
        method: "notifications/resources/updated",
        params: { uri: "project://tasks/list" }
    });

    return { content: [{ type: "text", text: resultText }] };
});