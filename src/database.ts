import mongoose from "mongoose";

// 1. Định nghĩa thuộc tính cho Task thông qua Interface
export interface ITask {
    title: string;
    status: "todo" | "in-progress" | "done";
}

// 2. Thiết lập Mongoose Schema
const TaskSchema = new mongoose.Schema<ITask>({
    title: { type: String, required: true, trim: true },
    status: { type: String, enum: ["todo", "in-progress", "done"], default: "todo" }
}, { 
    timestamps: true // Tự động sinh ra trường createdAt và updatedAt cho công việc
});

// 3. Khởi tạo Model để thực hiện các thao tác CRUD
export const TaskModel = mongoose.model<ITask>("Task", TaskSchema);

// 4. Hàm thiết lập kết nối đến Database
export const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            throw new Error("Chưa cấu hình biến MONGODB_URI trong file .env");
        }
        
        await mongoose.connect(uri);
        console.error("[Database] Kết nối thành công tới MongoDB Cluster!");
    } catch (error) {
        console.error(" [Database] Lỗi kết nối MongoDB:", error);
        process.exit(1); // Dừng hệ thống nếu không kết nối được DB
    }
};