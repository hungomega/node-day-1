const BASE_API = import.meta.env.VITE_BASE_API;
// ==================================================
// 1. KHAI BÁO CÁC PHẦN TỬ HTML VÀ BIẾN TOÀN CỤC
// Lấy các phần tử giao diện và khai báo trạng thái của ứng dụng.
// ==================================================

const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);


const addBtn = $(".add-btn");
const addTaskModal = $("#addTaskModal");
const modalCloseBtn = $(".modal-close");
const todoAppForm = $(".todo-app-form");
const tasksList = $("#tasksList");
const cancelBtn = $("#cancelBtn");
const searchInput = $(".search-input");
const tabsContainer = $(".tab-list");
const taskTitle = $("#taskTitle");

let todoTasks = [];
let editTaskId = null;
let currentFilter = "active";

// ==================================================
// 2. CÁC HÀM GỌI REST API
// Gửi request đến Backend để lấy, thêm, sửa và xóa task.
// ==================================================

async function getTasks() {
    const response = await fetch(`${BASE_API}/api/tasks`);

    if (!response.ok) {
        throw new Error("Không thể tải danh sách công việc.");
    }

    todoTasks = await response.json();
    displayTasks();
}

async function createTask(title) {
    const response = await fetch(`${BASE_API}/api/tasks`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ title }),
    });

    if (!response.ok) {
        throw new Error("Không thể thêm công việc.");
    }

    return response.json();
}

async function updateTask(id, title, isCompleted) {
    const response = await fetch(`${BASE_API}/api/tasks/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            title,
            isCompleted,
        }),
    });

    if (!response.ok) {
        throw new Error("Không thể cập nhật công việc.");
    }

    return response.json();
}

async function deleteTask(id) {
    const response = await fetch(`${BASE_API}/api/tasks/${id}`, {
        method: "DELETE",
    });

    if (!response.ok) {
        throw new Error("Không thể xóa công việc.");
    }

    return true;
}

// ==================================================
// 3. KIỂM TRA TIÊU ĐỀ TRÙNG LẶP
// Kiểm tra title trước khi thêm hoặc sửa task, tránh trùng tên.
// ==================================================

function isTitleDuplicate(title, ignoreId = null) {
    const normalizedTitle = title.trim().toLowerCase();

    return todoTasks.some((task) => {
        if (task.id === ignoreId) {
            return false;
        }

        return task.title.trim().toLowerCase() === normalizedTitle;
    });
}

// ==================================================
// 4. MỞ VÀ ĐÓNG MODAL
// Hiển thị hoặc ẩn form thêm/sửa task bằng class "show".
// ==================================================

function openForm() {
    addTaskModal.classList.add("show");

    setTimeout(() => {
        taskTitle.focus();
    }, 100);
}

function closeForm() {
    addTaskModal.classList.remove("show");

    const formTitle = addTaskModal.querySelector(".modal-title");

    if (formTitle) {
        formTitle.textContent = formTitle.dataset.original || "Add New Task";

        delete formTitle.dataset.original;
    }

    const submitBtn = addTaskModal.querySelector(".btn-submit");

    if (submitBtn) {
        submitBtn.textContent = submitBtn.dataset.original || "Create Task";

        delete submitBtn.dataset.original;
    }

    const modal = addTaskModal.querySelector(".modal");

    if (modal) {
        setTimeout(() => {
            modal.scrollTop = 0;
        }, 300);
    }

    todoAppForm.reset();
    editTaskId = null;
}

// Gắn sự kiện mở và đóng modal.
addBtn.addEventListener("click", openForm);
cancelBtn.addEventListener("click", closeForm);
modalCloseBtn.addEventListener("click", closeForm);

// ==================================================
// 5. XỬ LÝ SUBMIT FORM THÊM VÀ SỬA TASK
// Nếu đang sửa thì gọi PUT, nếu không thì gọi POST.
// ==================================================

todoAppForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Vui lòng nhập tiêu đề công việc.");
        return;
    }

    if (isTitleDuplicate(title, editTaskId)) {
        alert("Tiêu đề công việc đã tồn tại!");
        return;
    }

    try {
        if (editTaskId !== null) {
            // Tìm task đang sửa để giữ nguyên trạng thái completed.
            const originalTask = todoTasks.find(
                (task) => task.id === editTaskId,
            );

            if (!originalTask) {
                throw new Error("Không tìm thấy công việc cần sửa.");
            }

            await updateTask(editTaskId, title, originalTask.isCompleted);

            toast({
                title: "Thành công!",
                message: "Đã cập nhật công việc.",
                type: "success",
            });
        } else {
            // Gửi title lên Backend để tạo task mới.
            await createTask(title);

            toast({
                title: "Thành công!",
                message: "Đã thêm một công việc mới.",
                type: "success",
            });
        }

        closeForm();

        // Lấy lại danh sách mới nhất từ Backend.
        await getTasks();
    } catch (error) {
        console.error(error);

        toast({
            title: "Có lỗi xảy ra!",
            message: error.message,
            type: "error",
        });
    }
});

// ==================================================
// 6. XỬ LÝ NÚT EDIT VÀ DELETE
// Dùng event delegation vì các nút được tạo động khi render task.
// ==================================================

tasksList.addEventListener("click", async function (event) {
    const editBtn = event.target.closest(".edit-btn");
    const deleteBtn = event.target.closest(".delete-btn");

    // Xử lý khi người dùng nhấn Edit.
    if (editBtn) {
        const taskId = Number(editBtn.dataset.id);

        const task = todoTasks.find((item) => item.id === taskId);

        if (!task) return;

        editTaskId = task.id;
        taskTitle.value = task.title;

        const formTitle = addTaskModal.querySelector(".modal-title");

        if (formTitle) {
            formTitle.dataset.original = formTitle.textContent;
            formTitle.textContent = "Edit Task";
        }

        const submitBtn = addTaskModal.querySelector(".btn-submit");

        if (submitBtn) {
            submitBtn.dataset.original = submitBtn.textContent;
            submitBtn.textContent = "Save Task";
        }

        openForm();
        return;
    }

    // Xử lý khi người dùng nhấn Delete.
    if (deleteBtn) {
        const taskId = Number(deleteBtn.dataset.id);

        const task = todoTasks.find((item) => item.id === taskId);

        if (!task) return;

        const isConfirmed = confirm(
            `Bạn chắc chắn muốn xóa công việc "${task.title}"?`,
        );

        if (!isConfirmed) return;

        try {
            await deleteTask(taskId);
            await getTasks();

            toast({
                title: "Đã xóa!",
                message: `Đã xóa công việc "${task.title}".`,
                type: "success",
            });
        } catch (error) {
            console.error(error);

            toast({
                title: "Có lỗi xảy ra!",
                message: error.message,
                type: "error",
            });
        }
    }
});

// ==================================================
// 7. XỬ LÝ CHECKBOX HOÀN THÀNH TASK
// Khi checkbox thay đổi, gọi PUT để cập nhật isCompleted trên Backend.
// ==================================================

tasksList.addEventListener("change", async function (event) {
    const checkbox = event.target.closest(".task-checkbox");

    if (!checkbox) return;

    const taskId = Number(checkbox.dataset.id);

    const task = todoTasks.find((item) => item.id === taskId);

    if (!task) return;

    try {
        await updateTask(task.id, task.title, checkbox.checked);

        await getTasks();
    } catch (error) {
        console.error(error);

        // Nếu API lỗi, đưa checkbox về trạng thái ban đầu.
        checkbox.checked = task.isCompleted;

        toast({
            title: "Có lỗi xảy ra!",
            message: error.message,
            type: "error",
        });
    }
});

// ==================================================
// 8. HÀM HIỂN THỊ DANH SÁCH TASK
// Chuyển dữ liệu nhận từ Backend thành các thẻ HTML.
// ==================================================

function renderTasks(tasksToRender) {
    const searchQuery = searchInput.value.trim();

    if (tasksToRender.length === 0) {
        if (searchQuery) {
            tasksList.innerHTML = `
                <li>
                    Không tìm thấy công việc nào khớp với từ khóa
                    "${escapeHTML(searchQuery)}".
                </li>
            `;
        } else {
            tasksList.innerHTML = `
                <li>Không có công việc nào trong mục này.</li>
            `;
        }

        return;
    }

    const tasksHTML = tasksToRender
        .map((task) => {
            return `
                <li class="task-card ${task.isCompleted ? "completed" : ""}">
                    <div class="task-header">

                        <label class="task-checkbox-label">
                            <input
                                type="checkbox"
                                class="task-checkbox"
                                data-id="${task.id}"
                                ${task.isCompleted ? "checked" : ""}
                            />
                        </label>

                        <h3 class="task-title">
                            ${escapeHTML(task.title)}
                        </h3>

                        <button type="button" class="task-menu">
                            <i class="fa-solid fa-ellipsis fa-icon"></i>
                        </button>

                        <div class="dropdown-menu">
                            <div
                                class="dropdown-item edit-btn"
                                data-id="${task.id}"
                            >
                                <i class="fa-solid fa-pen-to-square fa-icon"></i>
                                Edit
                            </div>

                            <div
                                class="dropdown-item delete delete-btn"
                                data-id="${task.id}"
                            >
                                <i class="fa-solid fa-trash fa-icon"></i>
                                Delete
                            </div>
                        </div>
                    </div>

                    <p class="task-status">
                        ${task.isCompleted ? "Completed" : "Active"}
                    </p>
                </li>
            `;
        })
        .join("");

    tasksList.innerHTML = tasksHTML;
}

// ==================================================
// 9. TÌM KIẾM VÀ LỌC TASK
// Lọc danh sách theo từ khóa tìm kiếm hoặc trạng thái Active/Completed.
// ==================================================

function displayTasks() {
    let filteredTasks = [...todoTasks];

    const searchQuery = searchInput.value.trim().toLowerCase();

    if (searchQuery) {
        filteredTasks = todoTasks.filter((task) =>
            task.title.toLowerCase().includes(searchQuery),
        );
    } else if (currentFilter === "active") {
        filteredTasks = todoTasks.filter((task) => !task.isCompleted);
    } else if (currentFilter === "completed") {
        filteredTasks = todoTasks.filter((task) => task.isCompleted);
    }

    renderTasks(filteredTasks);
}

// Xử lý khi người dùng nhập từ khóa tìm kiếm.
searchInput.addEventListener("input", function () {
    const query = searchInput.value.trim();

    if (query) {
        tabsContainer
            .querySelectorAll(".tab-button")
            .forEach((btn) => btn.classList.remove("active"));
    } else {
        tabsContainer
            .querySelector(`[data-filter="${currentFilter}"]`)
            ?.classList.add("active");
    }

    displayTasks();
});

// Xử lý khi người dùng chuyển tab Active/Completed.
tabsContainer.addEventListener("click", function (event) {
    const clickedTab = event.target.closest(".tab-button");

    if (!clickedTab) return;

    searchInput.value = "";

    tabsContainer
        .querySelectorAll(".tab-button")
        .forEach((btn) => btn.classList.remove("active"));

    clickedTab.classList.add("active");

    currentFilter = clickedTab.dataset.filter;

    displayTasks();
});

// ==================================================
// 10. HÀM BẢO VỆ NỘI DUNG HTML
// Chuyển ký tự đặc biệt thành HTML entity trước khi đưa vào innerHTML.
// ==================================================

function escapeHTML(value = "") {
    const div = document.createElement("div");

    div.textContent = String(value);

    return div.innerHTML;
}

// ==================================================
// 11. HÀM HIỂN THỊ TOAST
// Tạo thông báo thành công hoặc thất bại sau khi gọi API.
// ==================================================

function toast({ title = "", message = "", type = "info", duration = 3000 }) {
    const main = $("#toast");

    if (!main) return;

    const toastElement = document.createElement("div");

    const icons = {
        success: "fas fa-check-circle",
        info: "fas fa-info-circle",
        warning: "fas fa-exclamation-circle",
        error: "fas fa-exclamation-circle",
    };

    const icon = icons[type] || icons.info;
    const delay = (duration / 1000).toFixed(2);

    toastElement.classList.add("toast", `toast--${type}`);

    toastElement.style.animation = `
        slideInLeft ease .3s,
        fadeOut linear 1s ${delay}s forwards
    `;

    toastElement.innerHTML = `
        <div class="toast__icon">
            <i class="${icon}"></i>
        </div>

        <div class="toast__body">
            <h3 class="toast__title">${escapeHTML(title)}</h3>
            <p class="toast__msg">${escapeHTML(message)}</p>
        </div>

        <div class="toast__close">
            <i class="fas fa-times"></i>
        </div>
    `;

    main.appendChild(toastElement);

    const autoRemoveId = setTimeout(() => {
        toastElement.remove();
    }, duration + 1000);

    toastElement.addEventListener("click", function (event) {
        if (event.target.closest(".toast__close")) {
            toastElement.remove();
            clearTimeout(autoRemoveId);
        }
    });
}

// ==================================================
// 12. KHỞI TẠO ỨNG DỤNG
// Gọi GET khi mở trang để lấy dữ liệu từ Backend và hiển thị.
// ==================================================

getTasks().catch((error) => {
    console.error(error);

    tasksList.innerHTML = `
        <li>Không thể tải danh sách công việc. Vui lòng thử lại.</li>
    `;
});
