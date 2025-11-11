// Configuration file for Online Library Management System

const CONFIG = {
    // API Configuration
    API_BASE_URL: 'http://localhost/library-management/api.php',
    
    // Application Settings
    DEFAULT_DUE_DAYS: 30,
    MAX_BOOKS_PER_MEMBER: 5,
    FINE_PER_DAY: 1.00,
    
    // UI Settings
    ITEMS_PER_PAGE: 10,
    SEARCH_DELAY: 300, // milliseconds
    
    // Book Categories
    BOOK_CATEGORIES: [
        'Fiction',
        'Non-Fiction',
        'Science',
        'Technology',
        'History',
        'Biography',
        'Children',
        'Reference',
        'Mystery',
        'Romance',
        'Thriller',
        'Fantasy',
        'Science Fiction'
    ],
    
    // Member Status Options
    MEMBER_STATUS: [
        'active',
        'inactive',
        'suspended'
    ],
    
    // Transaction Status Options
    TRANSACTION_STATUS: [
        'issued',
        'returned',
        'overdue'
    ],
    
    // Date Formats
    DATE_FORMAT: 'YYYY-MM-DD',
    DISPLAY_DATE_FORMAT: 'MMM DD, YYYY',
    
    // Validation Rules
    VALIDATION: {
        ISBN: {
            pattern: /^(?:ISBN(?:-1[03])?:? )?(?=[0-9X]{10}$|(?=(?:[0-9]+[- ]){3})[- 0-9X]{13}$|97[89][0-9]{10}$|(?=(?:[0-9]+[- ]){4})[- 0-9]{17}$)(?:97[89][- ]?)?[0-9]{1,5}[- ]?[0-9]+[- ]?[0-9]+[- ]?[0-9X]$/,
            message: 'Please enter a valid ISBN'
        },
        EMAIL: {
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Please enter a valid email address'
        },
        PHONE: {
            pattern: /^[\+]?[1-9][\d]{0,15}$/,
            message: 'Please enter a valid phone number'
        }
    },
    
    // Error Messages
    MESSAGES: {
        SUCCESS: {
            BOOK_ADDED: 'Book added successfully',
            BOOK_UPDATED: 'Book updated successfully',
            BOOK_DELETED: 'Book deleted successfully',
            MEMBER_ADDED: 'Member registered successfully',
            MEMBER_UPDATED: 'Member updated successfully',
            MEMBER_DELETED: 'Member deleted successfully',
            BOOK_ISSUED: 'Book issued successfully',
            BOOK_RETURNED: 'Book returned successfully'
        },
        ERROR: {
            NETWORK_ERROR: 'Network error. Please check your connection.',
            SERVER_ERROR: 'Server error. Please try again later.',
            VALIDATION_ERROR: 'Please check your input and try again.',
            BOOK_NOT_AVAILABLE: 'This book is currently not available.',
            MEMBER_HAS_OVERDUE: 'Member has overdue books. Please return them first.',
            INVALID_DATA: 'Invalid data provided.',
            UNAUTHORIZED: 'You are not authorized to perform this action.'
        }
    },
    
    // Chart Colors for Reports
    CHART_COLORS: {
        PRIMARY: '#667eea',
        SECONDARY: '#764ba2',
        SUCCESS: '#28a745',
        WARNING: '#ffc107',
        DANGER: '#dc3545',
        INFO: '#17a2b8'
    },
    
    // Local Storage Keys
    STORAGE_KEYS: {
        BOOKS: 'library_books',
        MEMBERS: 'library_members',
        TRANSACTIONS: 'library_transactions',
        SETTINGS: 'library_settings'
    },
    
    // Feature Flags
    FEATURES: {
        ENABLE_FINES: true,
        ENABLE_RESERVATIONS: false,
        ENABLE_EMAIL_NOTIFICATIONS: false,
        ENABLE_BARCODE_SCANNING: false,
        ENABLE_ADVANCED_SEARCH: true
    }
};

// Utility functions for configuration
const ConfigUtils = {
    // Get API endpoint URL
    getApiUrl: (endpoint) => {
        return `${CONFIG.API_BASE_URL}/${endpoint}`;
    },
    
    // Format date according to configuration
    formatDate: (date, format = CONFIG.DISPLAY_DATE_FORMAT) => {
        const d = new Date(date);
        const options = {
            year: 'numeric',
            month: 'short',
            day: '2-digit'
        };
        return d.toLocaleDateString('en-US', options);
    },
    
    // Calculate due date
    calculateDueDate: (issueDate = new Date(), days = CONFIG.DEFAULT_DUE_DAYS) => {
        const dueDate = new Date(issueDate);
        dueDate.setDate(dueDate.getDate() + days);
        return dueDate.toISOString().split('T')[0];
    },
    
    // Calculate fine amount
    calculateFine: (dueDate, returnDate = new Date()) => {
        if (!CONFIG.FEATURES.ENABLE_FINES) return 0;
        
        const due = new Date(dueDate);
        const returned = new Date(returnDate);
        
        if (returned <= due) return 0;
        
        const daysOverdue = Math.ceil((returned - due) / (1000 * 60 * 60 * 24));
        return daysOverdue * CONFIG.FINE_PER_DAY;
    },
    
    // Validate input based on type
    validate: (value, type) => {
        const rule = CONFIG.VALIDATION[type];
        if (!rule) return { valid: true };
        
        const valid = rule.pattern.test(value);
        return {
            valid,
            message: valid ? '' : rule.message
        };
    },
    
    // Get storage data
    getStorageData: (key) => {
        try {
            const data = localStorage.getItem(CONFIG.STORAGE_KEYS[key]);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    },
    
    // Set storage data
    setStorageData: (key, data) => {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS[key], JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error writing to localStorage:', error);
            return false;
        }
    },
    
    // Check if feature is enabled
    isFeatureEnabled: (feature) => {
        return CONFIG.FEATURES[feature] || false;
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, ConfigUtils };
}