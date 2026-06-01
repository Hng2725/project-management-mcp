import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { TaskModel } from '../src/database.js';

let mongoServer: MongoMemoryServer;

// Cấu hình chạy TRƯỚC KHI tất cả các test bắt đầu
beforeAll(async () => {
    // Khởi tạo một cụm MongoDB Server ảo chạy ngầm trên RAM
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    
    // Kết nối Mongoose vào Database ảo này thay vì kết nối tới Cloud Atlas
    await mongoose.connect(uri);
});

// Cấu hình dọn dẹp SAU KHI tất cả các test đã chạy xong
afterAll(async () => {
    // Ngắt kết nối Mongoose và tắt hẳn Server MongoDB ảo để giải phóng RAM
    await mongoose.disconnect();
    await mongoServer.stop();
});

// 3. Cấu hình reset dữ liệu TRƯỚC MỖI test case
beforeEach(async () => {
    // Xóa sạch toàn bộ tài liệu trong collection "tasks" để các bài test không bị ảnh hưởng lẫn nhau
    await TaskModel.deleteMany({});
});

describe('Project Management DB (Mongoose & In-Memory MongoDB Tests)', () => {
    
    it('Nên tạo được một Task mới hoàn chỉnh vào MongoDB', async () => {
        // Thực hiện ghi dữ liệu thử nghiệm
        const newTask = await TaskModel.create({ 
            title: 'Hoàn thành bài tập lớn MCP Server' 
        });

        // Kiểm tra các trường dữ liệu do MongoDB và Mongoose tự sinh ra
        expect(newTask._id).toBeDefined();
        expect(newTask.title).toBe('Hoàn thành bài tập lớn MCP Server');
        expect(newTask.status).toBe('todo');
        
        // Đảm bảo số lượng bản ghi trong database ảo lúc này chính xác là 1
        const count = await TaskModel.countDocuments();
        expect(count).toBe(1);
    });

    it('Nên cập nhật được trạng thái của Task thông qua ID', async () => {
        // Tạo sẵn một bản ghi mẫu
        const task = await TaskModel.create({ title: 'Test tính năng update' });
        
        // Gọi hàm update trạng thái sang 'done'
        const updatedTask = await TaskModel.findByIdAndUpdate(
            task._id,
            { status: 'done' },
            { new: true } // Yêu cầu trả về object mới nhất sau khi sửa
        );

        expect(updatedTask).not.toBeNull();
        expect(updatedTask?.status).toBe('done');
    });

    it('Nên trả về null nếu cập nhật một mã ID không tồn tại', async () => {
        // Tạo một mã ObjectId ngẫu nhiên không có trong database
        const fakeId = new mongoose.Types.ObjectId();
        
        const result = await TaskModel.findByIdAndUpdate(fakeId, { status: 'in-progress' });
        
        expect(result).toBeNull();
    });
});