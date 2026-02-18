<?php
require_once 'config.php';
require_once 'aiService.php';

// Handle different request methods
$method = $_SERVER['REQUEST_METHOD'];
$request = isset($_GET['action']) ? $_GET['action'] : '';

// Parse JSON input for PUT and POST requests
$input_data = [];
if ($method === 'POST' || $method === 'PUT' || $method === 'DELETE') {
    $json_input = file_get_contents('php://input');
    $input_data = json_decode($json_input, true) ?? [];
}

try {
    switch ($request) {
        // ==================== PROJECTS ====================
        case 'get_projects':
            getProjects($conn);
            break;

        case 'get_project':
            getProject($conn, $input_data);
            break;

        case 'create_project':
            createProject($conn, $input_data);
            break;

        case 'update_project':
            updateProject($conn, $input_data);
            break;

        case 'delete_project':
            deleteProject($conn, $input_data);
            break;

        case 'generate_requirements':
            generateRequirements($conn, $input_data);
            break;

        // ==================== TASKS ====================
        case 'get_tasks':
            getTasks($conn, $input_data);
            break;

        case 'get_task':
            getTask($conn, $input_data);
            break;

        case 'create_task':
            createTask($conn, $input_data);
            break;

        case 'update_task':
            updateTask($conn, $input_data);
            break;

        case 'delete_task':
            deleteTask($conn, $input_data);
            break;

        // ==================== TEAM MEMBERS ====================
        case 'get_team_members':
            getTeamMembers($conn);
            break;

        case 'get_team_member':
            getTeamMember($conn, $input_data);
            break;

        case 'create_team_member':
            createTeamMember($conn, $input_data);
            break;

        case 'update_team_member':
            updateTeamMember($conn, $input_data);
            break;

        case 'delete_team_member':
            deleteTeamMember($conn, $input_data);
            break;

        case 'assign_to_project':
            assignMemberToProject($conn, $input_data);
            break;

        default:
            http_response_code(400);
            echo json_encode(['error' => 'Invalid action']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();

// ==================== PROJECT FUNCTIONS ====================

function getProjects($conn) {
    $sql = "SELECT p.*, 
            GROUP_CONCAT(DISTINCT CONCAT(tm.first_name, ' ', tm.last_name)) as team_members,
            COUNT(DISTINCT t.id) as task_count
            FROM projects p
            LEFT JOIN project_team_members ptm ON p.id = ptm.project_id
            LEFT JOIN team_members tm ON ptm.member_id = tm.id
            LEFT JOIN tasks t ON p.id = t.project_id
            GROUP BY p.id
            ORDER BY p.created_at DESC";

    $result = $conn->query($sql);
    $projects = [];

    while ($row = $result->fetch_assoc()) {
        $projects[] = $row;
    }

    echo json_encode($projects);
}

function getProject($conn, $data) {
    if (!isset($data['id'])) {
        throw new Exception('Project ID required');
    }

    $id = intval($data['id']);
    $sql = "SELECT p.*, 
            GROUP_CONCAT(DISTINCT CONCAT(tm.first_name, ' ', tm.last_name)) as team_members
            FROM projects p
            LEFT JOIN project_team_members ptm ON p.id = ptm.project_id
            LEFT JOIN team_members tm ON ptm.member_id = tm.id
            WHERE p.id = $id
            GROUP BY p.id";

    $result = $conn->query($sql);

    if ($result->num_rows === 0) {
        throw new Exception('Project not found');
    }

    echo json_encode($result->fetch_assoc());
}

function createProject($conn, $data) {
    if (empty($data['title']) || empty($data['owner'])) {
        throw new Exception('Title and owner are required');
    }

    $title = $conn->real_escape_string($data['title']);
    $description = $conn->real_escape_string($data['description'] ?? '');
    $status = $data['status'] ?? 'Planning';
    $priority = $data['priority'] ?? 'Medium';
    $budget = floatval($data['budget'] ?? 0);
    $owner = $conn->real_escape_string($data['owner']);
    $start_date = $data['start_date'] ?? date('Y-m-d H:i:s');
    $end_date = $data['end_date'] ?? null;

    // Generate AI requirements
    $requirements = generateAIRequirements($title, $description);

    $sql = "INSERT INTO projects (title, description, requirements, status, priority, budget, owner, start_date, end_date)
            VALUES ('$title', '$description', '$requirements', '$status', '$priority', $budget, '$owner', '$start_date', " . ($end_date ? "'$end_date'" : "NULL") . ")";

    $conn->query($sql);

    echo json_encode([
        'id' => $conn->insert_id,
        'message' => 'Project created successfully',
        'requirements' => $requirements
    ]);
}

function updateProject($conn, $data) {
    if (empty($data['id'])) {
        throw new Exception('Project ID required');
    }

    $id = intval($data['id']);
    $updates = [];

    if (isset($data['title'])) {
        $updates[] = "title = '" . $conn->real_escape_string($data['title']) . "'";
    }
    if (isset($data['description'])) {
        $updates[] = "description = '" . $conn->real_escape_string($data['description']) . "'";
    }
    if (isset($data['status'])) {
        $updates[] = "status = '" . $conn->real_escape_string($data['status']) . "'";
    }
    if (isset($data['priority'])) {
        $updates[] = "priority = '" . $conn->real_escape_string($data['priority']) . "'";
    }
    if (isset($data['budget'])) {
        $updates[] = "budget = " . floatval($data['budget']);
    }
    if (isset($data['end_date'])) {
        $updates[] = "end_date = '" . $conn->real_escape_string($data['end_date']) . "'";
    }

    if (empty($updates)) {
        throw new Exception('No fields to update');
    }

    $updates[] = "updated_at = NOW()";
    $sql = "UPDATE projects SET " . implode(', ', $updates) . " WHERE id = $id";

    $conn->query($sql);
    echo json_encode(['message' => 'Project updated successfully']);
}

function deleteProject($conn, $data) {
    if (empty($data['id'])) {
        throw new Exception('Project ID required');
    }

    $id = intval($data['id']);
    $sql = "DELETE FROM projects WHERE id = $id";
    $conn->query($sql);

    echo json_encode(['message' => 'Project deleted successfully']);
}

function generateRequirements($conn, $data) {
    if (empty($data['id'])) {
        throw new Exception('Project ID required');
    }

    $id = intval($data['id']);
    
    // Get project details
    $sql = "SELECT title, description FROM projects WHERE id = $id";
    $result = $conn->query($sql);
    
    if ($result->num_rows === 0) {
        throw new Exception('Project not found');
    }

    $project = $result->fetch_assoc();
    $requirements = generateAIRequirements($project['title'], $project['description']);

    // Update project with new requirements
    $requirements_escaped = $conn->real_escape_string($requirements);
    $sql = "UPDATE projects SET requirements = '$requirements_escaped', updated_at = NOW() WHERE id = $id";
    $conn->query($sql);

    echo json_encode(['requirements' => $requirements, 'message' => 'Requirements generated successfully']);
}

// ==================== TASK FUNCTIONS ====================

function getTasks($conn, $data) {
    $filter = '';
    if (isset($data['project_id'])) {
        $filter = "WHERE t.project_id = " . intval($data['project_id']);
    }

    $sql = "SELECT t.*, 
            p.title as project_title,
            CONCAT(tm.first_name, ' ', tm.last_name) as assignee_name, tm.email as assignee_email
            FROM tasks t
            LEFT JOIN projects p ON t.project_id = p.id
            LEFT JOIN team_members tm ON t.assignee_id = tm.id
            $filter
            ORDER BY t.due_date ASC, t.priority DESC";

    $result = $conn->query($sql);
    $tasks = [];

    while ($row = $result->fetch_assoc()) {
        $tasks[] = $row;
    }

    echo json_encode($tasks);
}

function getTask($conn, $data) {
    if (!isset($data['id'])) {
        throw new Exception('Task ID required');
    }

    $id = intval($data['id']);
    $sql = "SELECT t.*, 
            p.title as project_title,
            CONCAT(tm.first_name, ' ', tm.last_name) as assignee_name
            FROM tasks t
            LEFT JOIN projects p ON t.project_id = p.id
            LEFT JOIN team_members tm ON t.assignee_id = tm.id
            WHERE t.id = $id";

    $result = $conn->query($sql);

    if ($result->num_rows === 0) {
        throw new Exception('Task not found');
    }

    echo json_encode($result->fetch_assoc());
}

function createTask($conn, $data) {
    if (empty($data['title']) || empty($data['project_id'])) {
        throw new Exception('Title and project ID are required');
    }

    $title = $conn->real_escape_string($data['title']);
    $description = $conn->real_escape_string($data['description'] ?? '');
    $project_id = intval($data['project_id']);
    $assignee_id = isset($data['assignee_id']) ? intval($data['assignee_id']) : null;
    $status = $data['status'] ?? 'To Do';
    $priority = $data['priority'] ?? 'Medium';
    $due_date = $data['due_date'] ?? null;
    $estimated_hours = intval($data['estimated_hours'] ?? 0);
    $tags = $conn->real_escape_string($data['tags'] ?? '');

    $sql = "INSERT INTO tasks (title, description, project_id, assignee_id, status, priority, due_date, estimated_hours, tags)
            VALUES ('$title', '$description', $project_id, " . ($assignee_id ? $assignee_id : "NULL") . ", '$status', '$priority', " 
            . ($due_date ? "'$due_date'" : "NULL") . ", $estimated_hours, '$tags')";

    $conn->query($sql);

    echo json_encode([
        'id' => $conn->insert_id,
        'message' => 'Task created successfully'
    ]);
}

function updateTask($conn, $data) {
    if (empty($data['id'])) {
        throw new Exception('Task ID required');
    }

    $id = intval($data['id']);
    $updates = [];

    if (isset($data['title'])) {
        $updates[] = "title = '" . $conn->real_escape_string($data['title']) . "'";
    }
    if (isset($data['description'])) {
        $updates[] = "description = '" . $conn->real_escape_string($data['description']) . "'";
    }
    if (isset($data['status'])) {
        $updates[] = "status = '" . $conn->real_escape_string($data['status']) . "'";
    }
    if (isset($data['priority'])) {
        $updates[] = "priority = '" . $conn->real_escape_string($data['priority']) . "'";
    }
    if (isset($data['assignee_id'])) {
        $updates[] = "assignee_id = " . ($data['assignee_id'] ? intval($data['assignee_id']) : "NULL");
    }
    if (isset($data['due_date'])) {
        $updates[] = "due_date = " . ($data['due_date'] ? "'" . $conn->real_escape_string($data['due_date']) . "'" : "NULL");
    }
    if (isset($data['estimated_hours'])) {
        $updates[] = "estimated_hours = " . intval($data['estimated_hours']);
    }
    if (isset($data['completed_percentage'])) {
        $updates[] = "completed_percentage = " . min(100, max(0, intval($data['completed_percentage'])));
    }

    if (empty($updates)) {
        throw new Exception('No fields to update');
    }

    $updates[] = "updated_at = NOW()";
    $sql = "UPDATE tasks SET " . implode(', ', $updates) . " WHERE id = $id";

    $conn->query($sql);
    echo json_encode(['message' => 'Task updated successfully']);
}

function deleteTask($conn, $data) {
    if (empty($data['id'])) {
        throw new Exception('Task ID required');
    }

    $id = intval($data['id']);
    $sql = "DELETE FROM tasks WHERE id = $id";
    $conn->query($sql);

    echo json_encode(['message' => 'Task deleted successfully']);
}

// ==================== TEAM MEMBER FUNCTIONS ====================

function getTeamMembers($conn) {
    $sql = "SELECT tm.*, 
            GROUP_CONCAT(p.title) as projects
            FROM team_members tm
            LEFT JOIN project_team_members ptm ON tm.id = ptm.member_id
            LEFT JOIN projects p ON ptm.project_id = p.id
            GROUP BY tm.id
            ORDER BY tm.first_name ASC";

    $result = $conn->query($sql);
    $members = [];

    while ($row = $result->fetch_assoc()) {
        $members[] = $row;
    }

    echo json_encode($members);
}

function getTeamMember($conn, $data) {
    if (!isset($data['id'])) {
        throw new Exception('Team member ID required');
    }

    $id = intval($data['id']);
    $sql = "SELECT tm.*, 
            GROUP_CONCAT(p.title) as projects
            FROM team_members tm
            LEFT JOIN project_team_members ptm ON tm.id = ptm.member_id
            LEFT JOIN projects p ON ptm.project_id = p.id
            WHERE tm.id = $id
            GROUP BY tm.id";

    $result = $conn->query($sql);

    if ($result->num_rows === 0) {
        throw new Exception('Team member not found');
    }

    echo json_encode($result->fetch_assoc());
}

function createTeamMember($conn, $data) {
    if (empty($data['first_name']) || empty($data['last_name']) || empty($data['email'])) {
        throw new Exception('First name, last name, and email are required');
    }

    $first_name = $conn->real_escape_string($data['first_name']);
    $last_name = $conn->real_escape_string($data['last_name']);
    $email = $conn->real_escape_string($data['email']);
    $phone = $conn->real_escape_string($data['phone'] ?? '');
    $role = $data['role'] ?? 'Other';
    $skills = $conn->real_escape_string($data['skills'] ?? '');
    $department = $conn->real_escape_string($data['department'] ?? '');
    $availability = $data['availability'] ?? 'Available';

    $sql = "INSERT INTO team_members (first_name, last_name, email, phone, role, skills, department, availability)
            VALUES ('$first_name', '$last_name', '$email', '$phone', '$role', '$skills', '$department', '$availability')";

    $conn->query($sql);

    echo json_encode([
        'id' => $conn->insert_id,
        'message' => 'Team member created successfully'
    ]);
}

function updateTeamMember($conn, $data) {
    if (empty($data['id'])) {
        throw new Exception('Team member ID required');
    }

    $id = intval($data['id']);
    $updates = [];

    if (isset($data['first_name'])) {
        $updates[] = "first_name = '" . $conn->real_escape_string($data['first_name']) . "'";
    }
    if (isset($data['last_name'])) {
        $updates[] = "last_name = '" . $conn->real_escape_string($data['last_name']) . "'";
    }
    if (isset($data['phone'])) {
        $updates[] = "phone = '" . $conn->real_escape_string($data['phone']) . "'";
    }
    if (isset($data['role'])) {
        $updates[] = "role = '" . $conn->real_escape_string($data['role']) . "'";
    }
    if (isset($data['skills'])) {
        $updates[] = "skills = '" . $conn->real_escape_string($data['skills']) . "'";
    }
    if (isset($data['department'])) {
        $updates[] = "department = '" . $conn->real_escape_string($data['department']) . "'";
    }
    if (isset($data['availability'])) {
        $updates[] = "availability = '" . $conn->real_escape_string($data['availability']) . "'";
    }

    if (empty($updates)) {
        throw new Exception('No fields to update');
    }

    $updates[] = "updated_at = NOW()";
    $sql = "UPDATE team_members SET " . implode(', ', $updates) . " WHERE id = $id";

    $conn->query($sql);
    echo json_encode(['message' => 'Team member updated successfully']);
}

function deleteTeamMember($conn, $data) {
    if (empty($data['id'])) {
        throw new Exception('Team member ID required');
    }

    $id = intval($data['id']);
    $sql = "DELETE FROM team_members WHERE id = $id";
    $conn->query($sql);

    echo json_encode(['message' => 'Team member deleted successfully']);
}

function assignMemberToProject($conn, $data) {
    if (empty($data['member_id']) || empty($data['project_id'])) {
        throw new Exception('Member ID and Project ID are required');
    }

    $member_id = intval($data['member_id']);
    $project_id = intval($data['project_id']);

    $sql = "INSERT IGNORE INTO project_team_members (project_id, member_id) VALUES ($project_id, $member_id)";
    $conn->query($sql);

    echo json_encode(['message' => 'Team member assigned to project successfully']);
}
?>
