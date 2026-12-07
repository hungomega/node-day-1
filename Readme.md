# Todo App – Fullstack Node.js

Ứng dụng quản lý công việc (Todo App) được xây dựng với Frontend sử dụng HTML, CSS, JavaScript và Backend sử dụng Node.js thuần với HTTP module.

Dự án cho phép người dùng quản lý danh sách công việc thông qua giao diện trực quan và giao tiếp với Backend thông qua REST API.

## 1. Demo

- **Frontend:** https://hungomega.github.io/node-day-1/
- **Backend API:** https://node-day-1-6wba.onrender.com
- **API Tasks:** https://node-day-1-6wba.onrender.com/api/tasks
- **GitHub Repository:** https://github.com/hungomega/node-day-1

## 2. Cấu trúc thư mục

```text
node-day-1/
│
├── frontend/                  # Mã nguồn giao diện người dùng
│   ├── public/                # Tài nguyên public
│   ├── index.html             # Cấu trúc giao diện
│   ├── main.js                # Xử lý logic Frontend và gọi API
│   ├── style.css              # Giao diện và responsive
│   ├── vite.config.js         # Cấu hình Vite
│   ├── package.json           # Dependencies và scripts
│   ├── .env.production        # Biến môi trường production
│   └── .env.local             # Biến môi trường local (nếu có)
│
├── todo-api/                  # Backend API
│   ├── server.js              # Khởi tạo HTTP Server và xử lý API
│   ├── package.json           # Dependencies và scripts
│   └── package-lock.json
│
├── .gitignore                 # Các file/thư mục không đưa lên Git
└── README.md                  # Tài liệu dự án
```

## 3. Công nghệ sử dụng

### Frontend
- **HTML5:** Xây dựng cấu trúc giao diện.
- **CSS3:** Thiết kế giao diện, bố cục và responsive.
- **JavaScript (ES6+):** Xử lý sự kiện, thao tác DOM và giao tiếp với Backend.
- **Vite:** Công cụ phát triển và build Frontend.
- **Font Awesome:** Cung cấp hệ thống biểu tượng.

### Backend
- **Node.js:** Môi trường chạy JavaScript phía Server.
- **HTTP Module:** Xây dựng HTTP Server bằng module có sẵn của Node.js, không sử dụng Express.
- **REST API:** Thiết kế các endpoint để Frontend giao tiếp với Backend.
- **CORS:** Kiểm soát quyền truy cập API từ các origin khác nhau.

### Deployment
- **GitHub Pages:** Hosting Frontend.
- **Render:** Hosting Backend.
- **Git & GitHub:** Quản lý mã nguồn.

## 4. Các chức năng chính

- Hiển thị danh sách công việc.
- Thêm công việc mới.
- Xóa công việc.
- Đánh dấu công việc đã hoàn thành hoặc chưa hoàn thành.
- Tìm kiếm công việc.
- Lọc công việc theo trạng thái Active và Completed.
- Quản lý thông tin công việc như tiêu đề, mô tả, danh mục và mức độ ưu tiên.

## 5. Backend API

Base URL:

```text
https://node-day-1-6wba.onrender.com
```

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | `/api/tasks` | Lấy danh sách công việc |
| POST | `/api/tasks` | Thêm công việc |
| PUT | `/api/tasks/:id` | Cập nhật công việc |
| DELETE | `/api/tasks/:id` | Xóa công việc |

## 6. Cài đặt và chạy dự án Local

### Yêu cầu
- Node.js và npm.
- Git.
- VS Code (khuyến nghị).

### Bước 1: Clone repository

```bash
git clone https://github.com/hungomega/node-day-1.git

cd node-day-1
```

### Bước 2: Khởi chạy Backend

```bash
cd todo-api

npm install

npm start
```

Backend mặc định chạy tại:

```text
http://localhost:3000
```

### Bước 3: Cấu hình và khởi chạy Frontend

Mở terminal mới:

```bash
cd frontend

npm install
```

Tạo file `.env.local`:

```env
VITE_BASE_API=http://localhost:3000
```

Chạy Frontend:

```bash
npm run dev
```

Truy cập địa chỉ Vite hiển thị trong terminal, mặc định:

```text
http://localhost:5173
```

## 7. Deploy Backend lên Render

### Bước 1: Tạo Web Service

- Truy cập https://render.com/
- Đăng nhập bằng GitHub.
- Chọn **New → Web Service**.
- Kết nối repository `node-day-1`.

### Bước 2: Cấu hình

| Thiết lập | Giá trị |
|---|---|
| Runtime | Node |
| Root Directory | `todo-api` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Branch | `main` |

### Bước 3: Kiểm tra Backend

Sau khi deploy thành công, truy cập:

```text
https://node-day-1-6wba.onrender.com/api/tasks
```

Nếu API trả về dữ liệu JSON, Backend đã hoạt động.

## 8. Deploy Frontend lên GitHub Pages

### Bước 1: Cấu hình Vite

Trong `frontend/vite.config.js`, cấu hình `base` theo tên repository:

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: '/node-day-1/',
})
```

### Bước 2: Cấu hình API production

Tạo file `frontend/.env.production`:

```env
VITE_BASE_API=https://node-day-1-6wba.onrender.com
```

Trong `main.js`, sử dụng biến môi trường:

```js
const BASE_API = import.meta.env.VITE_BASE_API;
```

### Bước 3: Cài đặt gh-pages

Trong thư mục `frontend`:

```bash
npm install -D gh-pages
```

Thêm các scripts sau vào `frontend/package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

Giữ nguyên các dependencies và scripts khác đang có trong dự án.

### Bước 4: Build và deploy

```bash
npm run build

npm run deploy
```

Lệnh `npm run build` tạo thư mục `dist` chứa phiên bản tối ưu dành cho production.

Lệnh `npm run deploy` đẩy nội dung thư mục `dist` lên nhánh `gh-pages`.

### Bước 5: Cấu hình GitHub Pages

Trong repository GitHub:

1. Chọn **Settings → Pages**.
2. Source: `Deploy from a branch`.
3. Branch: `gh-pages`.
4. Folder: `/ (root)`.
5. Nhấn **Save**.

Website sau khi deploy:

https://hungomega.github.io/node-day-1/

## 9. Luồng hoạt động của hệ thống

```text
User
  |
  v
Frontend (HTML, CSS, JavaScript)
  |
  | HTTP Request
  v
Backend (Node.js HTTP Server)
  |
  v
REST API (/api/tasks)
  |
  v
Xử lý dữ liệu công việc
  |
  v
HTTP Response (JSON)
  |
  v
Frontend cập nhật giao diện
```

## 10. Lưu ý

- Backend hiện lưu dữ liệu trong bộ nhớ RAM thông qua mảng JavaScript, chưa sử dụng Database.
- Dữ liệu có thể bị mất khi Server khởi động lại hoặc khởi tạo lại.
- Render có thể đưa dịch vụ vào trạng thái ngủ khi không có hoạt động, tùy gói dịch vụ.
- File `.env.local` chỉ dùng cho môi trường local; không đưa thông tin bí mật lên GitHub.

---

**Author:** Hung Omega

**Repository:** https://github.com/hungomega/node-day-1
