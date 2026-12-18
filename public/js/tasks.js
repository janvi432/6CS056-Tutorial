/* =================================
   TASK 1: AJAX DELETE
================================= */

const modal = document.getElementById("task-modal");
let activeTaskCard = null;

if (modal) {
    const modalTitle = modal.querySelector(".modal-header h2");
    const modalBody = modal.querySelector(".modal-body");

    async function openDeleteModal(button) {
        const id = button.dataset.id;

        activeTaskCard = button.closest(".task-card");

        modalTitle.textContent = "Confirm Deletion?";
        modalBody.innerHTML = "<p>Loading...</p>";
        modal.classList.add("open");

        try {
            const response = await fetch(`/tasks/${id}/delete`, {
                headers: {
                    "X-Requested-With": "XMLHttpRequest"
                }
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }

            modalBody.innerHTML = await response.text();

        } catch (error) {
            console.error(error);
            modalBody.innerHTML =
                "<p>Failed to load confirmation. Please try again.</p>";
        }
    }

    window.openDeleteModal = openDeleteModal;

    window.confirmDelete = async function (button) {
        const id = button.dataset.id;
        const form = document.getElementById("delete-confirmation");

        if (!form) {
            alert("Delete confirmation form not found.");
            return;
        }

        const token = form.querySelector('input[name="_token"]').value;

        button.disabled = true;
        button.textContent = "Deleting...";

        try {
            const response = await fetch(`/tasks/${id}`, {
                method: "DELETE",
                headers: {
                    "X-CSRF-TOKEN": token,
                    "X-Requested-With": "XMLHttpRequest",
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }

            activeTaskCard?.remove();

            modal.classList.remove("open");
            modalBody.innerHTML = "";

            if (typeof searchTaskRequest === "function") {
                searchTaskRequest(currentPage);
            }

        } catch (error) {
            console.error(error);
            alert("Could not delete the task. Please try again.");

            button.disabled = false;
            button.textContent = "Yes, Delete";
        }
    };

    document.addEventListener("click", function (event) {
        if (
            event.target.closest(".modal-close, [data-modal-close]") ||
            event.target === modal
        ) {
            modal.classList.remove("open");
            modalBody.innerHTML = "";
        }
    });
}


/* =================================
   TASK 2: DEBOUNCED SEARCH + PAGINATION
================================= */

const searchInput = document.getElementById("search");
const paginationContainer = document.getElementById("pagination");
const taskList = document.getElementById("task-list");

let searchTimeoutId;
let searchController = null;
let currentPage = 1;

if (searchInput) {
    searchInput.addEventListener("input", () => {
        clearTimeout(searchTimeoutId);

        searchTimeoutId = setTimeout(() => {
            searchTaskRequest(1);
        }, 300);
    });

    searchTaskRequest(1);
}


/* =================================
   SEND SEARCH REQUEST
================================= */

async function searchTaskRequest(page = 1) {

    if (!searchInput || !taskList) return;

    if (searchController) {
        searchController.abort();
    }

    searchController = new AbortController();

    const params = new URLSearchParams({
        search: searchInput.value,
        page: page
    });

    const options = {
        headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest"
        },
        signal: searchController.signal
    };

    try {
        const response = await fetch(`/tasks?${params}`, options);

        if (!response.ok) {
            throw new Error(`Server responded with: ${response.status}`);
        }

        const result = await response.json();

        currentPage = result.current_page;

        renderTaskCards(result);

    } catch (error) {
        if (error.name === "AbortError") {
            console.log("Previous search request cancelled.");
        } else {
            console.error("Search error:", error);
        }
    }
}


/* =================================
   DISPLAY TASK CARDS
================================= */

function renderTaskCards(result) {

    const tasks = result.data;

    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="col-span-full text-center py-10">
                <h3 class="text-lg font-semibold text-gray-700">
                    No tasks found
                </h3>
                <p class="text-sm text-gray-500 mt-2">
                    Try a different search term.
                </p>
            </div>
        `;

        renderPagination(1, 1);
        return;
    }

    tasks.forEach((task) => {

        const statusLabel = formatTaskStatus(task.status);

        const dueDate = task.due_date
            ? formatTaskDate(task.due_date)
            : "Not set";

        const card = document.createElement("div");

        card.className =
            "task-card bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col";

        card.innerHTML = `
            <h3 class="text-lg font-semibold text-gray-800 mb-3">
                ${escapeTaskHtml(task.title)}
            </h3>

            <div class="mb-3">
                <span class="text-sm text-gray-500">Status:</span>

                <span class="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    ${escapeTaskHtml(statusLabel)}
                </span>
            </div>

            <p class="text-sm text-gray-500 mb-5">
                Due date:
                <span class="text-gray-700">
                    ${escapeTaskHtml(dueDate)}
                </span>
            </p>

            <div class="flex flex-wrap gap-2 mt-auto">

                <a href="/tasks/${task.id}"
                   class="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
                    View
                </a>

                ${task.can_manage ? `
                    <a href="/tasks/${task.id}/edit"
                       class="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        Edit
                    </a>

                    <button
                        type="button"
                        class="px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                        data-id="${task.id}"
                        onclick="openDeleteModal(this)">
                        Delete
                    </button>
                ` : ""}

            </div>
        `;

        taskList.appendChild(card);
    });

    renderPagination(result.current_page, result.last_page);
}


/* =================================
   PAGINATION
================================= */

function renderPagination(currentPage, lastPage) {

    paginationContainer.innerHTML = "";

    if (lastPage <= 1) {
        return;
    }

    const paginationButtons =
        "px-4 py-2 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed";

    // Previous button
    const previousButton = document.createElement("button");

    previousButton.type = "button";
    previousButton.textContent = "Previous";
    previousButton.className =
        `${paginationButtons} bg-gray-100 text-gray-700 hover:bg-gray-200`;

    previousButton.disabled = currentPage === 1;

    previousButton.addEventListener("click", () => {
        searchTaskRequest(currentPage - 1);
    });

    paginationContainer.appendChild(previousButton);

    // Numbered page buttons
    for (let page = 1; page <= lastPage; page++) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = page;

        button.className = page === currentPage
            ? `${paginationButtons} bg-blue-600 text-white`
            : `${paginationButtons} bg-gray-100 text-gray-700 hover:bg-gray-200`;

        button.addEventListener("click", () => {
            searchTaskRequest(page);
        });

        paginationContainer.appendChild(button);
    }

    // Next button
    const nextButton = document.createElement("button");

    nextButton.type = "button";
    nextButton.textContent = "Next";
    nextButton.className =
        `${paginationButtons} bg-gray-100 text-gray-700 hover:bg-gray-200`;

    nextButton.disabled = currentPage === lastPage;

    nextButton.addEventListener("click", () => {
        searchTaskRequest(currentPage + 1);
    });

    paginationContainer.appendChild(nextButton);
}


/* =================================
   HELPER FUNCTIONS
================================= */

function formatTaskStatus(status) {
    const text = status.replace(/_/g, " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatTaskDate(dateString) {

    if (!dateString) {
        return "Not set";
    }

    const dateOnly = String(dateString).substring(0, 10);
    const [year, month, day] = dateOnly.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    if (isNaN(date.getTime())) {
        return "Not set";
    }

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric"
    });
}

function escapeTaskHtml(value) {
    const div = document.createElement("div");
    div.textContent = value ?? "";
    return div.innerHTML;
}
