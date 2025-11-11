-- Online Library Management System Database Schema
-- This SQL script creates the database structure for the library management system

-- Create database
CREATE DATABASE IF NOT EXISTS library_management;
USE library_management;

-- Books table
CREATE TABLE books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(20) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    available INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Members table
CREATE TABLE members (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    membership_date DATE DEFAULT (CURRENT_DATE),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE NULL,
    status ENUM('issued', 'returned', 'overdue') DEFAULT 'issued',
    fine_amount DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Categories table (for better organization)
CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Authors table (for better organization)
CREATE TABLE authors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    biography TEXT,
    birth_date DATE,
    nationality VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Book_Authors junction table (many-to-many relationship)
CREATE TABLE book_authors (
    book_id INT,
    author_id INT,
    PRIMARY KEY (book_id, author_id),
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE CASCADE
);

-- Reservations table
CREATE TABLE reservations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    reservation_date DATE DEFAULT (CURRENT_DATE),
    status ENUM('active', 'fulfilled', 'cancelled') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Fines table
CREATE TABLE fines (
    id INT PRIMARY KEY AUTO_INCREMENT,
    transaction_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    paid BOOLEAN DEFAULT FALSE,
    paid_date DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
);

-- Insert sample categories
INSERT INTO categories (name, description) VALUES
('Fiction', 'Fictional literature including novels and short stories'),
('Non-Fiction', 'Factual books including biographies, history, and educational content'),
('Science', 'Scientific literature and research publications'),
('Technology', 'Books about technology, programming, and engineering'),
('History', 'Historical books and documentaries'),
('Biography', 'Life stories and autobiographies'),
('Children', 'Books for children and young adults'),
('Reference', 'Dictionaries, encyclopedias, and reference materials');

-- Insert sample authors
INSERT INTO authors (name, biography, nationality) VALUES
('F. Scott Fitzgerald', 'American novelist and short story writer, known for The Great Gatsby', 'American'),
('Harper Lee', 'American novelist known for To Kill a Mockingbird', 'American'),
('George Orwell', 'English novelist and essayist, known for 1984 and Animal Farm', 'British'),
('J.D. Salinger', 'American writer known for The Catcher in the Rye', 'American'),
('Jane Austen', 'English novelist known for Pride and Prejudice', 'British'),
('Mark Twain', 'American writer known for The Adventures of Tom Sawyer', 'American');

-- Insert sample books
INSERT INTO books (title, author, isbn, category, quantity, available) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', '978-0-7432-7356-5', 'Fiction', 3, 2),
('To Kill a Mockingbird', 'Harper Lee', '978-0-06-112008-4', 'Fiction', 2, 1),
('1984', 'George Orwell', '978-0-452-28423-4', 'Fiction', 4, 4),
('The Catcher in the Rye', 'J.D. Salinger', '978-0-316-76948-0', 'Fiction', 2, 0),
('Pride and Prejudice', 'Jane Austen', '978-0-14-143951-8', 'Fiction', 3, 3),
('The Adventures of Tom Sawyer', 'Mark Twain', '978-0-486-40077-6', 'Fiction', 2, 2),
('Animal Farm', 'George Orwell', '978-0-452-28424-1', 'Fiction', 3, 2),
('Sense and Sensibility', 'Jane Austen', '978-0-14-143966-2', 'Fiction', 2, 1);

-- Insert sample members
INSERT INTO members (name, email, phone, address) VALUES
('Simmi ', 'simmisingh85860@gmail.com', '123-456-7890', '123 Main St, City, State 12345'),
('Jane Smith', 'jane.smith@email.com', '098-765-4321', '456 Oak Ave, City, State 12345'),
('Mike Johnson', 'mike.johnson@email.com', '555-123-4567', '789 Pine Rd, City, State 12345'),
('Sarah Wilson', 'sarah.wilson@email.com', '444-987-6543', '321 Elm St, City, State 12345'),
('David Brown', 'david.brown@email.com', '777-555-1234', '654 Maple Dr, City, State 12345');

-- Insert sample transactions
INSERT INTO transactions (member_id, book_id, issue_date, due_date, status) VALUES
(1, 1, '2024-10-15', '2024-11-15', 'issued'),
(2, 2, '2024-10-20', '2024-11-20', 'issued'),
(3, 7, '2024-10-10', '2024-11-10', 'issued'),
(1, 5, '2024-09-15', '2024-10-15', 'returned'),
(4, 8, '2024-10-25', '2024-11-25', 'issued');

-- Update return date for returned transaction
UPDATE transactions SET return_date = '2024-10-12' WHERE id = 4;

-- Create indexes for better performance
CREATE INDEX idx_books_title ON books(title);
CREATE INDEX idx_books_author ON books(author);
CREATE INDEX idx_books_isbn ON books(isbn);
CREATE INDEX idx_members_email ON members(email);
CREATE INDEX idx_transactions_member_id ON transactions(member_id);
CREATE INDEX idx_transactions_book_id ON transactions(book_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_due_date ON transactions(due_date);

-- Create views for common queries
CREATE VIEW active_transactions AS
SELECT 
    t.id,
    t.member_id,
    t.book_id,
    m.name as member_name,
    m.email as member_email,
    b.title as book_title,
    b.author as book_author,
    t.issue_date,
    t.due_date,
    t.status,
    CASE 
        WHEN t.due_date < CURDATE() AND t.status = 'issued' THEN 'overdue'
        WHEN DATEDIFF(t.due_date, CURDATE()) <= 3 AND t.status = 'issued' THEN 'due_soon'
        ELSE t.status
    END as transaction_status
FROM transactions t
JOIN members m ON t.member_id = m.id
JOIN books b ON t.book_id = b.id
WHERE t.status = 'issued';

CREATE VIEW book_availability AS
SELECT 
    b.id,
    b.title,
    b.author,
    b.isbn,
    b.category,
    b.quantity,
    b.available,
    (b.quantity - b.available) as issued_count,
    CASE 
        WHEN b.available > 0 THEN 'available'
        ELSE 'not_available'
    END as availability_status
FROM books b;

CREATE VIEW member_statistics AS
SELECT 
    m.id,
    m.name,
    m.email,
    COUNT(t.id) as total_transactions,
    COUNT(CASE WHEN t.status = 'issued' THEN 1 END) as current_issues,
    COUNT(CASE WHEN t.status = 'returned' THEN 1 END) as returned_books,
    COUNT(CASE WHEN t.due_date < CURDATE() AND t.status = 'issued' THEN 1 END) as overdue_books
FROM members m
LEFT JOIN transactions t ON m.id = t.member_id
GROUP BY m.id, m.name, m.email;

-- Stored procedures for common operations
DELIMITER //

CREATE PROCEDURE IssueBook(
    IN p_member_id INT,
    IN p_book_id INT,
    IN p_due_date DATE
)
BEGIN
    DECLARE book_available INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Check if book is available
    SELECT available INTO book_available FROM books WHERE id = p_book_id;
    
    IF book_available > 0 THEN
        -- Insert transaction
        INSERT INTO transactions (member_id, book_id, issue_date, due_date, status)
        VALUES (p_member_id, p_book_id, CURDATE(), p_due_date, 'issued');
        
        -- Update book availability
        UPDATE books SET available = available - 1 WHERE id = p_book_id;
        
        COMMIT;
    ELSE
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Book is not available';
    END IF;
END //

CREATE PROCEDURE ReturnBook(
    IN p_transaction_id INT
)
BEGIN
    DECLARE book_id INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Get book ID from transaction
    SELECT book_id INTO book_id FROM transactions WHERE id = p_transaction_id;
    
    -- Update transaction
    UPDATE transactions 
    SET status = 'returned', return_date = CURDATE() 
    WHERE id = p_transaction_id;
    
    -- Update book availability
    UPDATE books SET available = available + 1 WHERE id = book_id;
    
    COMMIT;
END //

DELIMITER ;

-- Create triggers for automatic updates
DELIMITER //

CREATE TRIGGER update_book_availability_after_issue
AFTER INSERT ON transactions
FOR EACH ROW
BEGIN
    IF NEW.status = 'issued' THEN
        UPDATE books SET available = available - 1 WHERE id = NEW.book_id;
    END IF;
END //

CREATE TRIGGER update_book_availability_after_return
AFTER UPDATE ON transactions
FOR EACH ROW
BEGIN
    IF OLD.status = 'issued' AND NEW.status = 'returned' THEN
        UPDATE books SET available = available + 1 WHERE id = NEW.book_id;
    END IF;
END //

DELIMITER ;