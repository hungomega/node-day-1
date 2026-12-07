const http = require("http");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    // Xử lý CORS

    // những origin được phép truy cập vào server
    const allowedOrigins = [
        "http://localhost:5173",
        "https://hungomega.github.io",
    ];

    // req.headers : chứa thông tin header của request
    // origin: cho biết request được gửi đến từ website nào
    const origin = req.headers.origin;

    // Nếu origin nằm trong danh sách cho phép thì Backend trả về header:
    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    }

    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS",
    );

    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    // Xử lý preflight request
    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }
    // viết endpoint 1: GET /api/tasks để trả về danh sách các task
    if (req.method === "GET" && req.url === "/api/tasks") {
        // Thiết lập HTTP Response
        res.writeHead(200, { "Content-Type": "application/json" }); // Thiết lập HTTP Response
        res.end(JSON.stringify(tasks));
        return;
    }

    // viết endpoint 2: GET /api/tasks/:id để trả về task theo id

    if (req.method === "GET" && req.url.startsWith("/api/tasks/")) {
        const id = Number(req.url.split("/")[3]);
        const task = tasks.find((item) => item.id === id);
        if (!task) {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Task not found" }));
            return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(task));
        return; // Thêm dòng này
    }

    // Endpoint 3: POST /api/tasks
    if (req.method === "POST" && req.url === "/api/tasks") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", () => {
            const data = JSON.parse(body);

            const newTask = {
                id: Math.max(...tasks.map((item) => item.id)) + 1,
                title: data.title,
                isCompleted: false,
            };
            // Bước 2: Thêm task vào mảng
            tasks.push(newTask);

            // Bước 3: Trả response
            res.writeHead(201, {
                "Content-Type": "application/json",
            });

            res.end(JSON.stringify(newTask));
        });

        return; // Ngăn chạy xuống phần 404
    }

    // Endpoint 4: PUT /api/tasks/:id
    if (req.method === "PUT" && req.url.startsWith("/api/tasks/")) {
        const id = Number(req.url.split("/")[3]);
        const task = tasks.find((item) => item.id === id);
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", () => {
            if (!task) {
                res.writeHead(404, {
                    "Content-Type": "application/json",
                });

                res.end(JSON.stringify({ error: "Task not found" }));
                return;
            }
            const data = JSON.parse(body);

            task.title = data.title;
            task.isCompleted = data.isCompleted;

            res.writeHead(200, {
                "Content-Type": "application/json",
            });

            res.end(JSON.stringify(task));
        });
        return;
    }
    // Endpoint 5: DELETE /api/tasks/:id
    if (req.method === "DELETE" && req.url.startsWith("/api/tasks/")) {
        const id = Number(req.url.split("/")[3]);

        const index = tasks.findIndex((item) => item.id === id);

        if (index === -1) {
            res.writeHead(404, {
                // Thiết lập HTTP status là 404 và kiểu dữ liệu trả về là JSON
                "Content-Type": "application/json",
            });

            res.end(JSON.stringify({ error: "Task not found" }));
            return;
        }

        tasks.splice(index, 1);

        res.writeHead(200, {
            "Content-Type": "application/json",
        });

        res.end(JSON.stringify({ message: "Task deleted successfully" }));
        return;
    }

    // 7. Endpoint /bypass-cors
    if (req.url.startsWith("/bypass-cors")) {
        const fullUrl = new URL(req.url, `http://${req.headers.host}`);

        const queryParams = fullUrl.searchParams;

        const targetUrl = queryParams.get("url");

        console.log(targetUrl);

        // Kiểm tra targetUrl ở đây
        if (!targetUrl) {
            res.writeHead(400, {
                "Content-Type": "application/json",
            });

            res.end(
                JSON.stringify({
                    error: "Missing target URL",
                }),
            );

            return;
        }

        let body = "";

        for await (const chunk of req) {
            body += chunk;
        }
        try {
            const response = await fetch(targetUrl, {
                method: req.method,
                headers: req.headers["content-type"]
                    ? { "Content-Type": req.headers["content-type"] }
                    : {},

                body: ["GET", "HEAD"].includes(req.method)
                    ? undefined
                    : body || undefined,
            });

            const data = await response.text();

            console.log(data);

            res.writeHead(response.status, {
                "Content-Type":
                    response.headers.get("content-type") || "text/plain",
            });

            res.end(data);
        } catch (error) {
            console.log(error);

            res.writeHead(502, {
                "Content-Type": "application/json",
            });

            res.end(
                JSON.stringify({
                    error: "Failed to fetch target API",
                }),
            );
        }

        return;
    }

    res.writeHead(404);
    res.end("Not Found");
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});

let tasks = [
    {
        id: 1,
        title: "Task 1",
        isCompleted: false,
    },
    {
        id: 2,
        title: "Task 2",
        isCompleted: true,
    },
];
