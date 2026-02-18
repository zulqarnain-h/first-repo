<?php
// Database initialization script
// Run this script once to create all required tables

require_once 'config.php';

// SQL statements to create tables
$sql_statements = [
    // Projects table
    "CREATE TABLE IF NOT EXISTS projects (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        requirements LONGTEXT,
        status ENUM('Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled') DEFAULT 'Planning',
        priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
        start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        end_date DATETIME,
        budget DECIMAL(15, 2) DEFAULT 0,
        owner VARCHAR(255) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )",

    // Team Members table
    "CREATE TABLE IF NOT EXISTS team_members (
        id INT PRIMARY KEY AUTO_INCREMENT,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(20),
        role ENUM('Project Manager', 'Developer', 'Designer', 'QA', 'DevOps', 'Business Analyst', 'Other') DEFAULT 'Other',
        skills TEXT,
        department VARCHAR(100),
        availability ENUM('Available', 'Busy', 'On Leave', 'Inactive') DEFAULT 'Available',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )",

    // Tasks table
    "CREATE TABLE IF NOT EXISTS tasks (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        project_id INT NOT NULL,
        assignee_id INT,
        status ENUM('To Do', 'In Progress', 'In Review', 'Completed') DEFAULT 'To Do',
        priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
        due_date DATETIME,
        estimated_hours INT DEFAULT 0,
        completed_percentage INT DEFAULT 0 CHECK (completed_percentage >= 0 AND completed_percentage <= 100),
        tags TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (assignee_id) REFERENCES team_members(id) ON DELETE SET NULL
    )",

    // Project Team Members (Many-to-Many relationship)
    "CREATE TABLE IF NOT EXISTS project_team_members (
        id INT PRIMARY KEY AUTO_INCREMENT,
        project_id INT NOT NULL,
        member_id INT NOT NULL,
        assigned_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (member_id) REFERENCES team_members(id) ON DELETE CASCADE,
        UNIQUE KEY unique_project_member (project_id, member_id)
    )"
];

// Execute all SQL statements
$errors = [];
$success = [];

foreach ($sql_statements as $sql) {
    try {
        $conn->query($sql);
        $success[] = "Table created/verified successfully";
    } catch (Exception $e) {
        $errors[] = $e->getMessage();
    }
}

// Return results
header('Content-Type: application/json');
echo json_encode([
    'status' => count($errors) === 0 ? 'success' : 'partial',
    'success_count' => count($success),
    'error_count' => count($errors),
    'errors' => $errors,
    'message' => count($errors) === 0 ? 'Database initialized successfully!' : 'Database initialization completed with errors'
]);

$conn->close();
?>
