<?php
/**
 * Online Library Management System - PHP API
 * This file provides backend API endpoints for database operations
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// Database configuration
$host = 'localhost';
$dbname = 'library_management';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$request = explode('/', trim($_SERVER['PATH_INFO'] ?? '', '/'));
$resource = $request[0] ?? '';

switch ($method) {
    case 'GET':
        handleGet($pdo, $resource, $request);
        break;
    case 'POST':
        handlePost($pdo, $resource);
        break;
    case 'PUT':
        handlePut($pdo, $resource, $request);
        break;
    case 'DELETE':
        handleDelete($pdo, $resource, $request);
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        break;
}

function handleGet($pdo, $resource, $request) {
    switch ($resource) {
        case 'books':
            getBooks($pdo, $request[1] ?? null);
            break;
        case 'members':
            getMembers($pdo, $request[1] ?? null);
            break;
        case 'transactions':
            getTransactions($pdo, $request[1] ?? null);
            break;
        case 'reports':
            getReports($pdo);
            break;
        case 'search':
            handleSearch($pdo, $_GET['type'] ?? '', $_GET['query'] ?? '');
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Resource not found']);
            break;
    }
}

function handlePost($pdo, $resource) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    switch ($resource) {
        case 'books':
            addBook($pdo, $data);
            break;
        case 'members':
            addMember($pdo, $data);
            break;
        case 'transactions':
            if (isset($data['action']) && $data['action'] === 'issue') {
                issueBook($pdo, $data);
            } elseif (isset($data['action']) && $data['action'] === 'return') {
                returnBook($pdo, $data);
            }
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Resource not found']);
            break;
    }
}

function handlePut($pdo, $resource, $request) {
    $data = json_decode(file_get_contents('php://input'), true);
    $id = $request[1] ?? null;
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'ID required for update']);
        return;
    }
    
    switch ($resource) {
        case 'books':
            updateBook($pdo, $id, $data);
            break;
        case 'members':
            updateMember($pdo, $id, $data);
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Resource not found']);
            break;
    }
}

function handleDelete($pdo, $resource, $request) {
    $id = $request[1] ?? null;
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'ID required for deletion']);
        return;
    }
    
    switch ($resource) {
        case 'books':
            deleteBook($pdo, $id);
            break;
        case 'members':
            deleteMember($pdo, $id);
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Resource not found']);
            break;
    }
}

// Book operations
function getBooks($pdo, $id = null) {
    try {
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM books WHERE id = ?");
            $stmt->execute([$id]);
            $book = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($book) {
                echo json_encode($book);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Book not found']);
            }
        } else {
            $stmt = $pdo->query("SELECT * FROM books ORDER BY title");
            $books = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($books);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function addBook($pdo, $data) {
    try {
        $stmt = $pdo->prepare("INSERT INTO books (title, author, isbn, category, quantity, available) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $data['title'],
            $data['author'],
            $data['isbn'],
            $data['category'],
            $data['quantity'],
            $data['quantity'] // Initially all books are available
        ]);
        
        $bookId = $pdo->lastInsertId();
        echo json_encode(['id' => $bookId, 'message' => 'Book added successfully']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to add book: ' . $e->getMessage()]);
    }
}

function updateBook($pdo, $id, $data) {
    try {
        $stmt = $pdo->prepare("UPDATE books SET title = ?, author = ?, isbn = ?, category = ?, quantity = ? WHERE id = ?");
        $stmt->execute([
            $data['title'],
            $data['author'],
            $data['isbn'],
            $data['category'],
            $data['quantity'],
            $id
        ]);
        
        echo json_encode(['message' => 'Book updated successfully']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update book: ' . $e->getMessage()]);
    }
}

function deleteBook($pdo, $id) {
    try {
        // Check if book has active transactions
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM transactions WHERE book_id = ? AND status = 'issued'");
        $stmt->execute([$id]);
        $activeTransactions = $stmt->fetchColumn();
        
        if ($activeTransactions > 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Cannot delete book with active transactions']);
            return;
        }
        
        $stmt = $pdo->prepare("DELETE FROM books WHERE id = ?");
        $stmt->execute([$id]);
        
        echo json_encode(['message' => 'Book deleted successfully']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete book: ' . $e->getMessage()]);
    }
}

// Member operations
function getMembers($pdo, $id = null) {
    try {
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM members WHERE id = ?");
            $stmt->execute([$id]);
            $member = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($member) {
                echo json_encode($member);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Member not found']);
            }
        } else {
            $stmt = $pdo->query("SELECT * FROM members ORDER BY name");
            $members = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($members);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function addMember($pdo, $data) {
    try {
        $stmt = $pdo->prepare("INSERT INTO members (name, email, phone, address) VALUES (?, ?, ?, ?)");
        $stmt->execute([
            $data['name'],
            $data['email'],
            $data['phone'],
            $data['address']
        ]);
        
        $memberId = $pdo->lastInsertId();
        echo json_encode(['id' => $memberId, 'message' => 'Member added successfully']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to add member: ' . $e->getMessage()]);
    }
}

function updateMember($pdo, $id, $data) {
    try {
        $stmt = $pdo->prepare("UPDATE members SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?");
        $stmt->execute([
            $data['name'],
            $data['email'],
            $data['phone'],
            $data['address'],
            $id
        ]);
        
        echo json_encode(['message' => 'Member updated successfully']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update member: ' . $e->getMessage()]);
    }
}

function deleteMember($pdo, $id) {
    try {
        // Check if member has active transactions
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM transactions WHERE member_id = ? AND status = 'issued'");
        $stmt->execute([$id]);
        $activeTransactions = $stmt->fetchColumn();
        
        if ($activeTransactions > 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Cannot delete member with active transactions']);
            return;
        }
        
        $stmt = $pdo->prepare("DELETE FROM members WHERE id = ?");
        $stmt->execute([$id]);
        
        echo json_encode(['message' => 'Member deleted successfully']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete member: ' . $e->getMessage()]);
    }
}

// Transaction operations
function getTransactions($pdo, $id = null) {
    try {
        if ($id) {
            $stmt = $pdo->prepare("
                SELECT t.*, m.name as member_name, b.title as book_title 
                FROM transactions t 
                JOIN members m ON t.member_id = m.id 
                JOIN books b ON t.book_id = b.id 
                WHERE t.id = ?
            ");
            $stmt->execute([$id]);
            $transaction = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($transaction) {
                echo json_encode($transaction);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Transaction not found']);
            }
        } else {
            $stmt = $pdo->query("
                SELECT t.*, m.name as member_name, b.title as book_title 
                FROM transactions t 
                JOIN members m ON t.member_id = m.id 
                JOIN books b ON t.book_id = b.id 
                ORDER BY t.issue_date DESC
            ");
            $transactions = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($transactions);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function issueBook($pdo, $data) {
    try {
        $pdo->beginTransaction();
        
        // Check book availability
        $stmt = $pdo->prepare("SELECT available FROM books WHERE id = ?");
        $stmt->execute([$data['book_id']]);
        $available = $stmt->fetchColumn();
        
        if ($available <= 0) {
            $pdo->rollBack();
            http_response_code(400);
            echo json_encode(['error' => 'Book is not available']);
            return;
        }
        
        // Create transaction
        $stmt = $pdo->prepare("INSERT INTO transactions (member_id, book_id, issue_date, due_date, status) VALUES (?, ?, CURDATE(), ?, 'issued')");
        $stmt->execute([$data['member_id'], $data['book_id'], $data['due_date']]);
        
        // Update book availability
        $stmt = $pdo->prepare("UPDATE books SET available = available - 1 WHERE id = ?");
        $stmt->execute([$data['book_id']]);
        
        $pdo->commit();
        echo json_encode(['message' => 'Book issued successfully']);
    } catch (PDOException $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Failed to issue book: ' . $e->getMessage()]);
    }
}

function returnBook($pdo, $data) {
    try {
        $pdo->beginTransaction();
        
        // Get transaction details
        $stmt = $pdo->prepare("SELECT book_id FROM transactions WHERE id = ? AND status = 'issued'");
        $stmt->execute([$data['transaction_id']]);
        $bookId = $stmt->fetchColumn();
        
        if (!$bookId) {
            $pdo->rollBack();
            http_response_code(400);
            echo json_encode(['error' => 'Transaction not found or already returned']);
            return;
        }
        
        // Update transaction
        $stmt = $pdo->prepare("UPDATE transactions SET status = 'returned', return_date = CURDATE() WHERE id = ?");
        $stmt->execute([$data['transaction_id']]);
        
        // Update book availability
        $stmt = $pdo->prepare("UPDATE books SET available = available + 1 WHERE id = ?");
        $stmt->execute([$bookId]);
        
        $pdo->commit();
        echo json_encode(['message' => 'Book returned successfully']);
    } catch (PDOException $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Failed to return book: ' . $e->getMessage()]);
    }
}

// Reports
function getReports($pdo) {
    try {
        $reports = [];
        
        // Total books
        $stmt = $pdo->query("SELECT COUNT(*) FROM books");
        $reports['total_books'] = $stmt->fetchColumn();
        
        // Total members
        $stmt = $pdo->query("SELECT COUNT(*) FROM members");
        $reports['total_members'] = $stmt->fetchColumn();
        
        // Books issued
        $stmt = $pdo->query("SELECT COUNT(*) FROM transactions WHERE status = 'issued'");
        $reports['books_issued'] = $stmt->fetchColumn();
        
        // Overdue books
        $stmt = $pdo->query("SELECT COUNT(*) FROM transactions WHERE status = 'issued' AND due_date < CURDATE()");
        $reports['overdue_books'] = $stmt->fetchColumn();
        
        echo json_encode($reports);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to generate reports: ' . $e->getMessage()]);
    }
}

// Search functionality
function handleSearch($pdo, $type, $query) {
    try {
        switch ($type) {
            case 'books':
                $stmt = $pdo->prepare("SELECT * FROM books WHERE title LIKE ? OR author LIKE ? OR isbn LIKE ?");
                $searchTerm = "%$query%";
                $stmt->execute([$searchTerm, $searchTerm, $searchTerm]);
                break;
            case 'members':
                $stmt = $pdo->prepare("SELECT * FROM members WHERE name LIKE ? OR email LIKE ?");
                $searchTerm = "%$query%";
                $stmt->execute([$searchTerm, $searchTerm]);
                break;
            default:
                http_response_code(400);
                echo json_encode(['error' => 'Invalid search type']);
                return;
        }
        
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($results);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Search failed: ' . $e->getMessage()]);
    }
}
?>