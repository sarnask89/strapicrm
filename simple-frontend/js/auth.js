// Authentication Functions

/**
 * Login user
 */
async function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
        alert('Please enter email and password');
        return;
    }

    showLoading(true);

    try {
        const response = await apiRequest(CONFIG.ENDPOINTS.auth.login, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                identifier: email,
                password: password,
            }),
        });

        // Store token and user
        localStorage.setItem(CONFIG.STORAGE_KEYS.token, response.jwt);
        localStorage.setItem(CONFIG.STORAGE_KEYS.user, JSON.stringify(response.user));

        // Update UI
        updateAuthUI(response.user);
        showLoading(false);
        
        // Reload data
        loadAllData();
    } catch (error) {
        showLoading(false);
        alert('Login failed: ' + error.message);
    }
}

/**
 * Logout user
 */
function handleLogout() {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.token);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.user);
    
    document.getElementById('login-form').style.display = 'flex';
    document.getElementById('user-info').style.display = 'none';
    
    // Clear all data
    clearAllSections();
}

/**
 * Update authentication UI
 */
function updateAuthUI(user) {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('user-info').style.display = 'flex';
    document.getElementById('user-email').textContent = user.email || user.username;
}

/**
 * Check if user is logged in
 */
function isAuthenticated() {
    return !!localStorage.getItem(CONFIG.STORAGE_KEYS.token);
}

/**
 * Get current user
 */
function getCurrentUser() {
    const userStr = localStorage.getItem(CONFIG.STORAGE_KEYS.user);
    return userStr ? JSON.parse(userStr) : null;
}

/**
 * Initialize auth on page load
 */
function initAuth() {
    const user = getCurrentUser();
    if (user && isAuthenticated()) {
        updateAuthUI(user);
    } else {
        document.getElementById('login-form').style.display = 'flex';
        document.getElementById('user-info').style.display = 'none';
    }
}

