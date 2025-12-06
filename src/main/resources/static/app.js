// Zero Trust Architecture - Client Implementation
// All requests require valid JWT token

const API_BASE_URL = 'http://localhost:8080/api';

// State management - token stored in memory only (not localStorage for security)
let authToken = null;
let currentUsername = null;

// DOM Elements
const loginSection = document.getElementById('login-section');
const appSection = document.getElementById('app-section');
const loginForm = document.getElementById('login-form');
const messageForm = document.getElementById('message-form');
const loginError = document.getElementById('login-error');
const messageError = document.getElementById('message-error');
const messagesContainer = document.getElementById('messages-container');
const usernameDisplay = document.getElementById('username-display');
const logoutBtn = document.getElementById('logout-btn');
const refreshBtn = document.getElementById('refresh-btn');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    checkAuthStatus();
});

function setupEventListeners() {
    loginForm.addEventListener('submit', handleLogin);
    messageForm.addEventListener('submit', handleSendMessage);
    logoutBtn.addEventListener('click', handleLogout);
    refreshBtn.addEventListener('click', loadMessages);
}

function checkAuthStatus() {
    if (authToken) {
        showAppSection();
        loadMessages();
    } else {
        showLoginSection();
    }
}

function showLoginSection() {
    loginSection.classList.remove('hidden');
    appSection.classList.add('hidden');
}

function showAppSection() {
    loginSection.classList.add('hidden');
    appSection.classList.remove('hidden');
    usernameDisplay.textContent = currentUsername;
}

async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            throw new Error('Credenciales incorrectas');
        }

        const data = await response.json();
        authToken = data.token;
        currentUsername = data.username;

        loginForm.reset();
        hideError(loginError);
        showAppSection();
        loadMessages();

    } catch (error) {
        showError(loginError, error.message || 'Error al iniciar sesión');
    }
}

async function handleSendMessage(e) {
    e.preventDefault();

    const messageInput = document.getElementById('message-input');
    const message = messageInput.value.trim();

    if (!message) {
        showError(messageError, 'El mensaje no puede estar vacío');
        return;
    }

    try {
        // Zero Trust: Always include authentication token
        const response = await fetch(`${API_BASE_URL}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ message })
        });

        if (response.status === 401 || response.status === 403) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error('Error al enviar mensaje');
        }

        const messages = await response.json();
        displayMessages(messages);
        messageInput.value = '';
        hideError(messageError);

    } catch (error) {
        showError(messageError, error.message || 'Error al enviar mensaje');
    }
}

async function loadMessages() {
    try {
        // Zero Trust: Always verify authentication
        const response = await fetch(`${API_BASE_URL}/messages`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error('Error al cargar mensajes');
        }

        const messages = await response.json();
        displayMessages(messages);

    } catch (error) {
        messagesContainer.innerHTML = `
            <p class="error-message show">Error al cargar mensajes: ${error.message}</p>
        `;
    }
}

function displayMessages(messages) {
    if (!messages || messages.length === 0) {
        messagesContainer.innerHTML = '<p class="empty-state">No hay mensajes aún. ¡Sé el primero en escribir!</p>';
        return;
    }

    const html = messages.map(msg => `
        <div class="message-item">
            <div class="message-text">${escapeHtml(msg.message)}</div>
            <div class="message-meta">
                <span class="message-ip">IP: ${escapeHtml(msg.clientIp)}</span>
                <span class="message-time">${formatTimestamp(msg.timestamp)}</span>
            </div>
        </div>
    `).join('');

    messagesContainer.innerHTML = html;
}

function handleUnauthorized() {
    authToken = null;
    currentUsername = null;
    showError(loginError, 'Sesión expirada. Por favor, inicia sesión nuevamente.');
    showLoginSection();
}

function handleLogout() {
    authToken = null;
    currentUsername = null;
    messageForm.reset();
    showLoginSection();
}

function showError(element, message) {
    element.textContent = message;
    element.classList.add('show');
}

function hideError(element) {
    element.textContent = '';
    element.classList.remove('show');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) {
        return 'Hace un momento';
    } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `Hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
    } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
    } else {
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}