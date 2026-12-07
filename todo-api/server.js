const http = require("http");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    // Lấy riêng pathname, không bao gồm query string.
    // Phải đặt bên trong callback vì req chỉ tồn tại ở đây.
    const pathname = new URL(req.url, `http://${req.headers.host}`).pathname;

    // Xử lý CORS
    const allowedOrigins = [
        "http://localhost:5173",
        "https://hungomega.github.io",
    ];

    const origin = req.headers.origin;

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

    // Endpoint 1: GET /api/tasks
    if (req.method === "GET" && pathname === "/api/tasks") {
        res.writeHead(200, {
            "Content-Type": "application/json",
        });

        res.end(JSON.stringify(tasks));
        return;
    }

    // Endpoint 2: GET /api/tasks/:id
    if (req.method === "GET" && pathname.startsWith("/api/tasks/")) {
        const id = Number(pathname.split("/")[3]);
        const task = tasks.find((item) => item.id === id);

        if (!task) {
            res.writeHead(404, {
                "Content-Type": "application/json",
            });

            res.end(JSON.stringify({ error: "Task not found" }));
            return;
        }

        res.writeHead(200, {
            "Content-Type": "application/json",
        });

        res.end(JSON.stringify(task));
        return;
    }

    // Endpoint 3: POST /api/tasks
    if (req.method === "POST" && pathname === "/api/tasks") {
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

            tasks.push(newTask);

            res.writeHead(201, {
                "Content-Type": "application/json",
            });

            res.end(JSON.stringify(newTask));
        });

        return;
    }

    // Endpoint 4: PUT /api/tasks/:id
    if (req.method === "PUT" && pathname.startsWith("/api/tasks/")) {
        const id = Number(pathname.split("/")[3]);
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
    if (req.method === "DELETE" && pathname.startsWith("/api/tasks/")) {
        const id = Number(pathname.split("/")[3]);

        const index = tasks.findIndex((item) => item.id === id);

        if (index === -1) {
            res.writeHead(404, {
                "Content-Type": "application/json",
            });

            res.end(JSON.stringify({ error: "Task not found" }));
            return;
        }

        tasks.splice(index, 1);

        res.writeHead(200, {
            "Content-Type": "application/json",
        });

        res.end(
            JSON.stringify({
                message: "Task deleted successfully",
            }),
        );

        return;
    }

    // Endpoint 6: /bypass-cors
    if (req.url.startsWith("/bypass-cors")) {
        const fullUrl = new URL(req.url, `http://${req.headers.host}`);

        const targetUrl = fullUrl.searchParams.get("url");

        console.log(targetUrl);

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
                    ? {
                          "Content-Type": req.headers["content-type"],
                      }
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

    // Không tìm thấy endpoint
    res.writeHead(404, {
        "Content-Type": "text/plain",
    });

    res.end("Not Found");
});

// Khởi chạy server
server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});

// Dữ liệu mẫu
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
