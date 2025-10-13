// API Configuration for your specific Spring Boot backend
const API_CONFIG = {
    baseUrl: 'http://localhost:8080',
    currentUsername: 'user123' // Default username
};

// DOM Elements
const elements = {
    // Form elements
    todoForm: document.getElementById('todo-form'),
    todoId: document.getElementById('todo-id'),
    usernameInput: document.getElementById('username'),
    descriptionInput: document.getElementById('description'),
    targetDateInput: document.getElementById('targetDate'),
    doneCheckbox: document.getElementById('done'),
    submitBtn: document.getElementById('submit-btn'),
    cancelBtn: document.getElementById('cancel-btn'),
    formTitle: document.getElementById('form-title'),
    btnText: document.querySelector('.btn-text'),
    btnSpinner: document.querySelector('.btn-spinner'),

    // List elements
    todoList: document.getElementById('todo-list'),
    loadingIndicator: document.getElementById('loading-indicator'),
    emptyState: document.getElementById('empty-state'),
    errorState: document.getElementById('error-state'),
    errorMessage: document.getElementById('error-message'),
    refreshBtn: document.getElementById('refresh-btn'),
    filterSelect: document.getElementById('filter-select'),
    retryBtn: document.getElementById('retry-btn'),

    // Status elements
    connectionStatus: document.getElementById('connection-status'),
    notification: document.getElementById('notification'),
    apiUrl: document.getElementById('api-url')
};

// Application State
const state = {
    isEditing: false,
    currentEditId: null,
    allTodos: []
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Todo App with Spring Boot...');
    setupEventListeners();
    initializeApp();
});

function setupEventListeners() {
    elements.todoForm.addEventListener('submit', handleFormSubmit);
    elements.cancelBtn.addEventListener('click', resetForm);
    elements.refreshBtn.addEventListener('click', loadTodos);
    elements.retryBtn.addEventListener('click', initializeApp);
    elements.filterSelect.addEventListener('change', handleFilterChange);
    elements.usernameInput.addEventListener('change', loadTodos);
}

async function initializeApp() {
    updateConnectionStatus('checking', '🔍 Connecting to Spring Boot...');
    elements.apiUrl.textContent = API_CONFIG.baseUrl;

    try {
        // Test connection by trying to access the root endpoint
        const response = await fetch(API_CONFIG.baseUrl, {
            method: 'GET'
        });

        if (response.status !== 404) {
            updateConnectionStatus('connected', '✅ Connected to Spring Boot!');
            await loadTodos();
        } else {
            // If root gives 404, try the todos endpoint directly
            await testTodosEndpoint();
        }
    } catch (error) {
        console.error('Connection test failed:', error);
        await testTodosEndpoint();
    }
}

async function testTodosEndpoint() {
    const testUrl = ${API_CONFIG.baseUrl}/users/${API_CONFIG.currentUsername}/todos;

    try {
        const response = await fetch(testUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });

        if (response.ok || response.status === 404) {
            // 404 is okay - it means the endpoint exists but no todos
            updateConnectionStatus('connected', '✅ Connected to Spring Boot!');
            await loadTodos();
        } else {
            throw new Error(HTTP ${response.status});
        }
    } catch (error) {
        console.error('Todos endpoint test failed:', error);
        showError('Cannot connect to Spring Boot backend. Make sure it\'s running on port 8080.');
    }
}

function updateConnectionStatus(status, message) {
    elements.connectionStatus.textContent = message;
    elements.connectionStatus.className = connection-status status-${status};
}

async function handleFormSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
        showNotification('Please fill in all required fields', 'warning');
        return;
    }

    setButtonLoading(true);

    const todoData = {
        description: elements.descriptionInput.value.trim(),
        done: elements.doneCheckbox.checked,
        targetDate: elements.targetDateInput.value || null,
        username: elements.usernameInput.value.trim()
    };

    try {
        if (state.isEditing) {
            await updateTodo(state.currentEditId, todoData);
        } else {
            await createTodo(todoData);
        }

        await loadTodos();
        resetForm();
    } catch (error) {
        console.error('Error saving todo:', error);
        showNotification('Error saving todo. Please try again.', 'error');
    } finally {
        setButtonLoading(false);
    }
}

function validateForm() {
    const description = elements.descriptionInput.value.trim();
    const username = elements.usernameInput.value.trim();

    return description.length > 0 && username.length > 0;
}

async function createTodo(todoData) {
    const url = ${API_CONFIG.baseUrl}/users/${todoData.username}/todos;

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            description: todoData.description,
            done: todoData.done,
            targetDate: todoData.targetDate,
            username: todoData.username
        })
    });

    if (response.ok) {
        const createdTodo = await response.json();
        showNotification('Todo created successfully!', 'success');
        return createdTodo;
    } else {
        throw new Error(Failed to create todo: ${response.status});
    }
}

async function updateTodo(id, todoData) {
    const url = ${API_CONFIG.baseUrl}/users/${todoData.username}/todos/${id};

    const response = await fetch(url, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            description: todoData.description,
            done: todoData.done,
            targetDate: todoData.targetDate,
            username: todoData.username
        })
    });

    if (response.ok) {
        const updatedTodo = await response.json();
        showNotification('Todo updated successfully!', 'success');
        return updatedTodo;
    } else {
        throw new Error(Failed to update todo: ${response.status});
    }
}

async function loadTodos() {
    const username = elements.usernameInput.value.trim() || API_CONFIG.currentUsername;
    const url = ${API_CONFIG.baseUrl}/users/${username}/todos;

    showLoading();

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });

        if (response.ok) {
            state.allTodos = await response.json();
            console.log(✅ Loaded ${state.allTodos.length} todos for user: ${username});
            applyFilter();
        } else if (response.status === 404) {
            // No todos found - this is okay
            state.allTodos = [];
            applyFilter();
        } else {
            throw new Error(HTTP ${response.status}: ${response.statusText});
        }
    } catch (error) {
        console.error('Error loading todos:', error);
        showError(Failed to load todos: ${error.message});
    }
}

function applyFilter() {
    const filter = elements.filterSelect.value;
    let filteredTodos = state.allTodos;

    if (filter === 'done') {
        filteredTodos = state.allTodos.filter(todo => todo.done);
    } else if (filter === 'pending') {
        filteredTodos = state.allTodos.filter(todo => !todo.done);
    }

    renderTodos(filteredTodos);
}

function handleFilterChange() {
    applyFilter();
}

function renderTodos(todos) {
    hideLoading();

    if (todos.length === 0) {
        showEmptyState();
        return;
    }

    hideEmptyState();
    hideErrorState();

    elements.todoList.innerHTML = '';

    todos.forEach(todo => {
        const todoElement = createTodoElement(todo);
        elements.todoList.appendChild(todoElement);
    });
}

function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = todo-item ${todo.done ? 'done' : ''};
    li.dataset.id = todo.id;

    const targetDate = todo.targetDate ? new Date(todo.targetDate).toLocaleDateString() : 'No date';

    li.innerHTML = `
        <div class="todo-header">
            <div class="todo-description">${escapeHtml(todo.description)}</div>
            <span class="todo-status ${todo.done ? 'status-done' : 'status-pending'}">
                ${todo.done ? '✅ Done' : '⏳ Pending'}
            </span>
        </div>
        
        <div class="todo-details">
            <strong>Username:</strong> ${escapeHtml(todo.username)}<br>
            <strong>Target Date:</strong> ${targetDate}<br>
            <strong>ID:</strong> ${todo.id}
        </div>
        
        <div class="todo-footer">
            <div class="todo-date">
                Created/Updated: ${new Date().toLocaleDateString()}
            </div>
            <div class="todo-actions">
                <button class="btn btn-warning edit-btn" title="Edit todo">
                    ✏️ Edit
                </button>
                <button class="btn btn-danger delete-btn" title="Delete todo">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `;

    li.querySelector('.edit-btn').addEventListener('click', () => editTodo(todo));
    li.querySelector('.delete-btn').addEventListener('click', () => deleteTodo(todo.id, todo.username));

    return li;
}

function editTodo(todo) {
    state.isEditing = true;
    state.currentEditId = todo.id;

    elements.formTitle.textContent = 'Edit Todo';
    elements.submitBtn.querySelector('.btn-text').textContent = 'Update Todo';
    elements.cancelBtn.style.display = 'block';

    elements.todoId.value = todo.id;
    elements.usernameInput.value = todo.username;
    elements.descriptionInput.value = todo.description;
    elements.doneCheckbox.checked = todo.done;
    elements.targetDateInput.value = todo.targetDate || '';

    showNotification(Editing: "${todo.description}", 'warning');
    elements.todoForm.scrollIntoView({ behavior: 'smooth' });
}

async function deleteTodo(id, username) {
    const todo = state.allTodos.find(t => t.id === id);
    if (!todo) return;

    const confirmed = confirm(Are you sure you want to delete "${todo.description}"?);
    if (!confirmed) return;

    try {
        const response = await fetch(${API_CONFIG.baseUrl}/users/${username}/todos/${id}, {
            method: 'DELETE'
        });

        if (response.ok) {
            showNotification('Todo deleted successfully!', 'success');
            await loadTodos();
        } else {
            throw new Error(HTTP ${response.status});
        }
    } catch (error) {
        console.error('Error deleting todo:', error);
        showNotification('Error deleting todo. Please try again.', 'error');
    }
}

function resetForm() {
    state.isEditing = false;
    state.currentEditId = null;

    elements.todoForm.reset();
    elements.usernameInput.value = API_CONFIG.currentUsername;
    elements.formTitle.textContent = 'Add New Todo';
    elements.submitBtn.querySelector('.btn-text').textContent = 'Add Todo';
    elements.cancelBtn.style.display = 'none';
}

function setButtonLoading(isLoading) {
    if (isLoading) {
        elements.submitBtn.disabled = true;
        elements.btnText.textContent = state.isEditing ? 'Updating...' : 'Creating...';
        elements.btnSpinner.classList.remove('hidden');
    } else {
        elements.submitBtn.disabled = false;
        elements.btnText.textContent = state.isEditing ? 'Update Todo' : 'Add Todo';
        elements.btnSpinner.classList.add('hidden');
    }
}

function showNotification(message, type) {
    elements.notification.textContent = message;
    elements.notification.className = notification ${type};
    elements.notification.classList.add('show');

    setTimeout(() => {
        elements.notification.classList.remove('show');
    }, 4000);
}

function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorState.classList.remove('hidden');
    elements.todoList.classList.add('hidden');
    elements.emptyState.classList.add('hidden');
    elements.loadingIndicator.classList.add('hidden');
    updateConnectionStatus('disconnected', '❌ Connection Failed');
}

function showLoading() {
    elements.loadingIndicator.classList.remove('hidden');
    elements.todoList.classList.add('hidden');
    elements.emptyState.classList.add('hidden');
    elements.errorState.classList.add('hidden');
}

function hideLoading() {
    elements.loadingIndicator.classList.add('hidden');
}

function showEmptyState() {
    elements.emptyState.classList.remove('hidden');
    elements.todoList.classList.add('hidden');
    elements.errorState.classList.add('hidden');
    elements.loadingIndicator.classList.add('hidden');
}

function hideEmptyState() {
    elements.emptyState.classList.add('hidden');
}

function hideErrorState() {
    elements.errorState.classList.add('hidden');
}

function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
localhost