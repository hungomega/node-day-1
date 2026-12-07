### DELETE `/api/tasks/:id` – Xóa công việc

- Kiểm tra request có phương thức `DELETE` và URL bắt đầu bằng `/api/tasks/`.
- `req.url.split("/")[3]`: Lấy ID từ URL, sau đó dùng `Number()` chuyển thành kiểu số.
- `tasks.findIndex()`: Tìm vị trí của task có ID tương ứng trong mảng `tasks`. Nếu không tìm thấy, trả về `-1`.
- Nếu `index === -1`: Trả về status `404` cùng thông báo JSON `"Task not found"`.
- Nếu tìm thấy task: Sử dụng `tasks.splice(index, 1)` để xóa một phần tử tại vị trí `index`.
- Sau khi xóa thành công, trả về status `200` cùng thông báo JSON `"Task deleted successfully"`.
- `return`: Kết thúc xử lý request, tránh chạy xuống phần trả về `404 Not Found` mặc định.