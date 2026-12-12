
/* =================================
   TASK 1: AJAX DELETE
================================= */

const modal = document.getElementById("task-modal");
let activeTaskRow = null;

if (modal) {
    const modalTitle = modal.querySelector(".modal-header h2");
    const modalBody = modal.querySelector(".modal-body");

    // Open delete confirmation modal
    async function openDeleteModal(button) {
        const id = button.dataset.id;

        activeTaskRow = button.closest("tr");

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

    // Make function available to Blade onclick
    window.openDeleteModal = openDeleteModal;

    // Delete task without refreshing the page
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

            activeTaskRow?.remove();
            modal.classList.remove("open");
            modalBody.innerHTML = "";

            // Reload current search results after deletion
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

    // Close modal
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

// Get search input and pagination container
const searchInput = document.getElementById("search");
const paginationContainer = document.getElementById("pagination");

let searchTimeoutId;
let searchController = null;
let currentPage = 1;

// Listen for search input
if (searchInput) {
    searchInput.addEventListener("input", () => {
        clearTimeout(searchTimeoutId);

        // Wait 300ms before searching
        searchTimeoutId = setTimeout(() => {
            searchTaskRequest(1);
        }, 300);
    });

    // Load first page when Tasks page opens
    searchTaskRequest(1);
}

// Send search and pagination request
async function searchTaskRequest(page = 1) {

    if (!searchInput) return;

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

        renderTable(result);

    } catch (error) {
        if (error.name === "AbortError") {
            console.log("Previous search request cancelled.");
        } else {
            console.error("Search error:", error);
        }
    }
}

// Display tasks in table
function renderTable(result) {

    const tbody = document.querySelector("table tbody");
    const tasks = result.data;

    tbody.innerHTML = "";

    if (tasks.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">
                    <div class="empty-state">
                        <h3>No tasks found</h3>
                        <p>Try a different search term.</p>
                    </div>
                </td>
            </tr>
        `;

        renderPagination(1, 1);
        return;
    }

    tasks.forEach((task) => {

        const statusLabel = formatTaskStatus(task.status);

        const dueDate = task.due_date
            ? formatTaskDate(task.due_date)
            : "Not set";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <strong>${escapeTaskHtml(task.title)}</strong>
            </td>

            <td>
                <span class="badge badge-${escapeTaskHtml(task.status)}">
                    ${escapeTaskHtml(statusLabel)}
                </span>
            </td>

            <td>${dueDate}</td>

            <td>
                <div class="actions">
                    <a href="/tasks/${task.id}" class="btn btn-outline">
                        View
                    </a>

                    ${task.can_manage ? `
                        <a href="/tasks/${task.id}/edit"
                           class="btn btn-secondary">
                            Edit
                        </a>

                        <button
                            type="button"
                            class="btn btn-danger"
                            data-id="${task.id}"
                            onclick="openDeleteModal(this)">
                            Delete
                        </button>
                    ` : ""}
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });

    renderPagination(result.current_page, result.last_page);
}

// Create pagination buttons
function renderPagination(currentPage, lastPage) {

    paginationContainer.innerHTML = "";

    if (lastPage <= 1) {
        return;
    }

    // Previous button
    const previousButton = document.createElement("button");

    previousButton.type = "button";
    previousButton.textContent = "Previous";
    previousButton.className = "btn btn-secondary";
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
            ? "btn btn-primary"
            : "btn btn-secondary";

        button.addEventListener("click", () => {
            searchTaskRequest(page);
        });

        paginationContainer.appendChild(button);
    }

    // Next button
    const nextButton = document.createElement("button");

    nextButton.type = "button";
    nextButton.textContent = "Next";
    nextButton.className = "btn btn-secondary";
    nextButton.disabled = currentPage === lastPage;

    nextButton.addEventListener("click", () => {
        searchTaskRequest(currentPage + 1);
    });

    paginationContainer.appendChild(nextButton);
}

// Format task status
function formatTaskStatus(status) {
    const text = status.replace(/_/g, " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
}

// Format due date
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

// Escape HTML
function escapeTaskHtml(value) {
    const div = document.createElement("div");
    div.textContent = value ?? "";
    return div.innerHTML;
}
