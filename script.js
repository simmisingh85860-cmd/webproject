// Library Management System JavaScript

// Data Storage (In a real application, this would be connected to a database)
let books = [
    {
        id: 1,
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        isbn: "978-0-7432-7356-5",
        category: "Fiction",
        quantity: 3,
        available: 2
    },
    {
        id: 2,
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        isbn: "978-0-06-112008-4",
        category: "Fiction",
        quantity: 2,
        available: 1
    },
    {
        id: 3,
        title: "1984",
        author: "George Orwell",
        isbn: "978-0-452-28423-4",
        category: "Fiction",
        quantity: 4,
        available: 4
    },
    {
        id: 4,
        title: "The Catcher in the Rye",
        author: "J.D. Salinger",
        isbn: "978-0-316-76948-0",
        category: "Fiction",
        quantity: 2,
        available: 0
    }
];

let members = [
    {
        id: 1,
        name: "John Doe",
        email: "john.doe@email.com",
        phone: "123-456-7890",
        address: "123 Main St, City, State"
    },
    {
        id: 2,
        name: "Jane Smith",
        email: "jane.smith@email.com",
        phone: "098-765-4321",
        address: "456 Oak Ave, City, State"
    }
];

let transactions = [
    {
        id: 1,
        memberId: 1,
        bookId: 1,
        memberName: "John Doe",
        bookTitle: "The Great Gatsby",
        issueDate: "2024-10-15",
        dueDate: "2024-11-15",
        returnDate: null,
        status: "issued"
    },
    {
        id: 2,
        memberId: 2,
        bookId: 2,
        memberName: "Jane Smith",
        bookTitle: "To Kill a Mockingbird",
        issueDate: "2024-10-20",
        dueDate: "2024-11-20",
        returnDate: null,
        status: "issued"
    }
];

let nextBookId = 5;
let nextMemberId = 3;
let nextTransactionId = 3;

// DOM Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    loadBooks();
    loadMembers();
    loadTransactions();
    updateReports();
    initializeEventListeners();
});

// Tab functionality
function initializeTabs() {
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Remove active class from all tabs and contents
    tabBtns.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Add active class to selected tab and content
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    // Update data when switching tabs
    if (tabName === 'reports') {
        updateReports();
    }
}

// Event Listeners
function initializeEventListeners() {
    // Book management
    document.getElementById('addBookBtn').addEventListener('click', () => openBookModal());
    document.getElementById('bookForm').addEventListener('submit', handleBookSubmit);
    document.getElementById('bookSearch').addEventListener('input', searchBooks);
    
    // Member management
    document.getElementById('addMemberBtn').addEventListener('click', () => openMemberModal());
    document.getElementById('memberForm').addEventListener('submit', handleMemberSubmit);
    document.getElementById('memberSearch').addEventListener('input', searchMembers);
    
    // Transaction management
    document.getElementById('issueBookBtn').addEventListener('click', () => openTransactionModal('issue'));
    document.getElementById('returnBookBtn').addEventListener('click', () => openTransactionModal('return'));
    document.getElementById('transactionForm').addEventListener('submit', handleTransactionSubmit);
    
    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            closeModal(modal.id);
        });
    });
    
    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// Book Management Functions
function loadBooks() {
    const booksGrid = document.getElementById('booksGrid');
    booksGrid.innerHTML = '';
    
    books.forEach(book => {
        const bookCard = createBookCard(book);
        booksGrid.appendChild(bookCard);
    });
}

function createBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
        <h3>${book.title}</h3>
        <p><strong>Author:</strong> ${book.author}</p>
        <p><strong>ISBN:</strong> ${book.isbn}</p>
        <p><strong>Category:</strong> ${book.category}</p>
        <p><strong>Available:</strong> ${book.available}/${book.quantity}</p>
        <span class="book-status ${book.available > 0 ? 'available' : 'issued'}">
            ${book.available > 0 ? 'Available' : 'All Issued'}
        </span>
        <div class="book-actions">
            <button class="btn btn-primary" onclick="editBook(${book.id})">
                <i class="fas fa-edit"></i> Edit
            </button>
            <button class="btn btn-danger" onclick="deleteBook(${book.id})">
                <i class="fas fa-trash"></i> Delete
            </button>
        </div>
    `;
    return card;
}

function openBookModal(bookId = null) {
    const modal = document.getElementById('bookModal');
    const title = document.getElementById('bookModalTitle');
    const form = document.getElementById('bookForm');
    
    if (bookId) {
        const book = books.find(b => b.id === bookId);
        title.textContent = 'Edit Book';
        document.getElementById('bookId').value = book.id;
        document.getElementById('bookTitle').value = book.title;
        document.getElementById('bookAuthor').value = book.author;
        document.getElementById('bookISBN').value = book.isbn;
        document.getElementById('bookCategory').value = book.category;
        document.getElementById('bookQuantity').value = book.quantity;
    } else {
        title.textContent = 'Add Book';
        form.reset();
        document.getElementById('bookId').value = '';
    }
    
    modal.style.display = 'block';
}

function handleBookSubmit(e) {
    e.preventDefault();
    
    const bookData = {
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        isbn: document.getElementById('bookISBN').value,
        category: document.getElementById('bookCategory').value,
        quantity: parseInt(document.getElementById('bookQuantity').value)
    };
    
    const bookId = document.getElementById('bookId').value;
    
    if (bookId) {
        // Edit existing book
        const bookIndex = books.findIndex(b => b.id === parseInt(bookId));
        const oldQuantity = books[bookIndex].quantity;
        const oldAvailable = books[bookIndex].available;
        
        books[bookIndex] = {
            ...books[bookIndex],
            ...bookData,
            available: oldAvailable + (bookData.quantity - oldQuantity)
        };
    } else {
        // Add new book
        const newBook = {
            id: nextBookId++,
            ...bookData,
            available: bookData.quantity
        };
        books.push(newBook);
    }
    
    loadBooks();
    closeModal('bookModal');
    updateReports();
}

function editBook(bookId) {
    openBookModal(bookId);
}

function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book?')) {
        books = books.filter(b => b.id !== bookId);
        loadBooks();
        updateReports();
    }
}

function searchBooks() {
    const searchTerm = document.getElementById('bookSearch').value.toLowerCase();
    const filteredBooks = books.filter(book => 
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm) ||
        book.isbn.toLowerCase().includes(searchTerm)
    );
    
    const booksGrid = document.getElementById('booksGrid');
    booksGrid.innerHTML = '';
    
    filteredBooks.forEach(book => {
        const bookCard = createBookCard(book);
        booksGrid.appendChild(bookCard);
    });
}

// Member Management Functions
function loadMembers() {
    const membersList = document.getElementById('membersList');
    membersList.innerHTML = '';
    
    members.forEach(member => {
        const memberCard = createMemberCard(member);
        membersList.appendChild(memberCard);
    });
}

function createMemberCard(member) {
    const card = document.createElement('div');
    card.className = 'member-card';
    card.innerHTML = `
        <div class="member-info">
            <h3>${member.name}</h3>
            <p><strong>Email:</strong> ${member.email}</p>
            <p><strong>Phone:</strong> ${member.phone}</p>
            <p><strong>Address:</strong> ${member.address}</p>
        </div>
        <div class="member-actions">
            <button class="btn btn-primary" onclick="editMember(${member.id})">
                <i class="fas fa-edit"></i> Edit
            </button>
            <button class="btn btn-danger" onclick="deleteMember(${member.id})">
                <i class="fas fa-trash"></i> Delete
            </button>
        </div>
    `;
    return card;
}

function openMemberModal(memberId = null) {
    const modal = document.getElementById('memberModal');
    const title = document.getElementById('memberModalTitle');
    const form = document.getElementById('memberForm');
    
    if (memberId) {
        const member = members.find(m => m.id === memberId);
        title.textContent = 'Edit Member';
        document.getElementById('memberId').value = member.id;
        document.getElementById('memberName').value = member.name;
        document.getElementById('memberEmail').value = member.email;
        document.getElementById('memberPhone').value = member.phone;
        document.getElementById('memberAddress').value = member.address;
    } else {
        title.textContent = 'Add Member';
        form.reset();
        document.getElementById('memberId').value = '';
    }
    
    modal.style.display = 'block';
}

function handleMemberSubmit(e) {
    e.preventDefault();
    
    const memberData = {
        name: document.getElementById('memberName').value,
        email: document.getElementById('memberEmail').value,
        phone: document.getElementById('memberPhone').value,
        address: document.getElementById('memberAddress').value
    };
    
    const memberId = document.getElementById('memberId').value;
    
    if (memberId) {
        // Edit existing member
        const memberIndex = members.findIndex(m => m.id === parseInt(memberId));
        members[memberIndex] = { ...members[memberIndex], ...memberData };
    } else {
        // Add new member
        const newMember = {
            id: nextMemberId++,
            ...memberData
        };
        members.push(newMember);
    }
    
    loadMembers();
    closeModal('memberModal');
    updateReports();
}

function editMember(memberId) {
    openMemberModal(memberId);
}

function deleteMember(memberId) {
    if (confirm('Are you sure you want to delete this member?')) {
        members = members.filter(m => m.id !== memberId);
        loadMembers();
        updateReports();
    }
}

function searchMembers() {
    const searchTerm = document.getElementById('memberSearch').value.toLowerCase();
    const filteredMembers = members.filter(member => 
        member.name.toLowerCase().includes(searchTerm) ||
        member.email.toLowerCase().includes(searchTerm) ||
        member.id.toString().includes(searchTerm)
    );
    
    const membersList = document.getElementById('membersList');
    membersList.innerHTML = '';
    
    filteredMembers.forEach(member => {
        const memberCard = createMemberCard(member);
        membersList.appendChild(memberCard);
    });
}

// Transaction Management Functions
function loadTransactions() {
    const transactionsList = document.getElementById('transactionsList');
    transactionsList.innerHTML = '';
    
    transactions.forEach(transaction => {
        const transactionCard = createTransactionCard(transaction);
        transactionsList.appendChild(transactionCard);
    });
}

function createTransactionCard(transaction) {
    const card = document.createElement('div');
    card.className = 'transaction-card';
    
    const today = new Date();
    const dueDate = new Date(transaction.dueDate);
    const isOverdue = today > dueDate && transaction.status === 'issued';
    const isDueSoon = (dueDate - today) / (1000 * 60 * 60 * 24) <= 3 && transaction.status === 'issued';
    
    let statusClass = '';
    let statusText = transaction.status;
    
    if (transaction.status === 'returned') {
        statusClass = 'status-returned';
        statusText = 'Returned';
    } else if (isOverdue) {
        statusClass = 'status-overdue';
        statusText = 'Overdue';
    } else if (isDueSoon) {
        statusClass = 'status-due-soon';
        statusText = 'Due Soon';
    }
    
    card.innerHTML = `
        <div><strong>Member:</strong> ${transaction.memberName}</div>
        <div><strong>Book:</strong> ${transaction.bookTitle}</div>
        <div><strong>Issue Date:</strong> ${transaction.issueDate}</div>
        <div><strong>Due Date:</strong> ${transaction.dueDate}</div>
        <div class="${statusClass}"><strong>Status:</strong> ${statusText}</div>
        ${transaction.status === 'issued' ? 
            `<button class="btn btn-warning" onclick="returnBook(${transaction.id})">
                <i class="fas fa-undo"></i> Return
            </button>` : 
            `<span class="status-returned">Returned: ${transaction.returnDate}</span>`
        }
    `;
    return card;
}

function openTransactionModal(type) {
    const modal = document.getElementById('transactionModal');
    const title = document.getElementById('transactionModalTitle');
    const memberSelect = document.getElementById('transactionMember');
    const bookSelect = document.getElementById('transactionBook');
    
    // Populate member dropdown
    memberSelect.innerHTML = '<option value="">Select Member</option>';
    members.forEach(member => {
        memberSelect.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    });
    
    // Populate book dropdown (only available books)
    bookSelect.innerHTML = '<option value="">Select Book</option>';
    books.filter(book => book.available > 0).forEach(book => {
        bookSelect.innerHTML += `<option value="${book.id}">${book.title}</option>`;
    });
    
    // Set due date to 30 days from today
    const today = new Date();
    const dueDate = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));
    document.getElementById('dueDate').value = dueDate.toISOString().split('T')[0];
    
    title.textContent = type === 'issue' ? 'Issue Book' : 'Return Book';
    modal.style.display = 'block';
}

function handleTransactionSubmit(e) {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('transactionMember').value);
    const bookId = parseInt(document.getElementById('transactionBook').value);
    const dueDate = document.getElementById('dueDate').value;
    
    const member = members.find(m => m.id === memberId);
    const book = books.find(b => b.id === bookId);
    
    if (!member || !book || book.available <= 0) {
        alert('Invalid selection or book not available');
        return;
    }
    
    // Create new transaction
    const newTransaction = {
        id: nextTransactionId++,
        memberId: memberId,
        bookId: bookId,
        memberName: member.name,
        bookTitle: book.title,
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: dueDate,
        returnDate: null,
        status: 'issued'
    };
    
    transactions.push(newTransaction);
    
    // Update book availability
    book.available--;
    
    loadTransactions();
    loadBooks();
    closeModal('transactionModal');
    updateReports();
}

function returnBook(transactionId) {
    const transaction = transactions.find(t => t.id === transactionId);
    const book = books.find(b => b.id === transaction.bookId);
    
    transaction.status = 'returned';
    transaction.returnDate = new Date().toISOString().split('T')[0];
    book.available++;
    
    loadTransactions();
    loadBooks();
    updateReports();
}

// Reports and Statistics
function updateReports() {
    document.getElementById('totalBooks').textContent = books.length;
    document.getElementById('totalMembers').textContent = members.length;
    document.getElementById('booksIssued').textContent = transactions.filter(t => t.status === 'issued').length;
    
    const today = new Date();
    const overdueCount = transactions.filter(t => {
        if (t.status !== 'issued') return false;
        const dueDate = new Date(t.dueDate);
        return today > dueDate;
    }).length;
    
    document.getElementById('overdueBooks').textContent = overdueCount;
}

// Modal Management
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
}