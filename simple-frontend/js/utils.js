// Utility Functions

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add styles if not already added
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 4px;
                color: white;
                font-weight: 500;
                z-index: 3000;
                animation: slideIn 0.3s ease-out;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                max-width: 400px;
            }
            .notification-success {
                background: #2ecc71;
            }
            .notification-error {
                background: #e74c3c;
            }
            .notification-warning {
                background: #f39c12;
            }
            .notification-info {
                background: #3498db;
            }
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

/**
 * Show success notification
 */
function showSuccess(message) {
    showNotification(message, 'success');
}

/**
 * Show error notification
 */
function showError(message) {
    showNotification(message, 'error');
}

/**
 * Show warning notification
 */
function showWarning(message) {
    showNotification(message, 'warning');
}

/**
 * Show info notification
 */
function showInfo(message) {
    showNotification(message, 'info');
}

/**
 * Confirm dialog
 */
function confirmAction(message, callback) {
    if (confirm(message)) {
        callback();
    }
}

/**
 * Validate email
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Validate required fields
 */
function validateRequired(formData, requiredFields) {
    const errors = [];
    
    for (const field of requiredFields) {
        const value = formData[field];
        // Check if value is null, undefined, empty string, or NaN
        // But allow 0 and false as valid values
        if (value === null || value === undefined || value === '' || 
            (typeof value === 'string' && value.trim() === '') ||
            (typeof value === 'number' && isNaN(value))) {
            errors.push(`${field} is required`);
        }
    }
    
    return errors;
}

/**
 * Format error message from API
 */
function formatErrorMessage(error) {
    if (typeof error === 'string') {
        return error;
    }
    
    if (error.message) {
        return error.message;
    }
    
    if (error.error?.message) {
        return error.error.message;
    }
    
    if (error.error?.error?.message) {
        return error.error.error.message;
    }
    
    if (Array.isArray(error.error?.data?.errors)) {
        return error.error.data.errors.map(e => e.message || e).join(', ');
    }
    
    return 'An unexpected error occurred';
}

/**
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Format date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (e) {
        return dateString;
    }
}

/**
 * Format currency
 */
function formatCurrency(amount, currency = 'PLN') {
    if (amount === null || amount === undefined) return '0.00 ' + currency;
    return parseFloat(amount).toFixed(2) + ' ' + currency;
}

