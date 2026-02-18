// API Configuration
const API_BASE_URL = 'http://localhost/ProjectManagementApp/api/api.php';

// API Helper Functions
const api = {
    // Projects
    getProjects: async () => {
        return fetch(`${API_BASE_URL}?action=get_projects`)
            .then(res => res.json())
            .catch(err => console.error('Error fetching projects:', err));
    },

    getProject: async (id) => {
        return fetch(`${API_BASE_URL}?action=get_project`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(res => res.json())
        .catch(err => console.error('Error fetching project:', err));
    },

    createProject: async (data) => {
        return fetch(`${API_BASE_URL}?action=create_project`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .catch(err => console.error('Error creating project:', err));
    },

    updateProject: async (data) => {
        return fetch(`${API_BASE_URL}?action=update_project`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .catch(err => console.error('Error updating project:', err));
    },

    deleteProject: async (id) => {
        return fetch(`${API_BASE_URL}?action=delete_project`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(res => res.json())
        .catch(err => console.error('Error deleting project:', err));
    },

    generateRequirements: async (id) => {
        return fetch(`${API_BASE_URL}?action=generate_requirements`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(res => res.json())
        .catch(err => console.error('Error generating requirements:', err));
    },

    // Tasks
    getTasks: async (projectId = null) => {
        const url = projectId ? `${API_BASE_URL}?action=get_tasks&project_id=${projectId}` : `${API_BASE_URL}?action=get_tasks`;
        return fetch(url)
            .then(res => res.json())
            .catch(err => console.error('Error fetching tasks:', err));
    },

    getTask: async (id) => {
        return fetch(`${API_BASE_URL}?action=get_task`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(res => res.json())
        .catch(err => console.error('Error fetching task:', err));
    },

    createTask: async (data) => {
        return fetch(`${API_BASE_URL}?action=create_task`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .catch(err => console.error('Error creating task:', err));
    },

    updateTask: async (data) => {
        return fetch(`${API_BASE_URL}?action=update_task`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .catch(err => console.error('Error updating task:', err));
    },

    deleteTask: async (id) => {
        return fetch(`${API_BASE_URL}?action=delete_task`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(res => res.json())
        .catch(err => console.error('Error deleting task:', err));
    },

    // Team Members
    getTeamMembers: async () => {
        return fetch(`${API_BASE_URL}?action=get_team_members`)
            .then(res => res.json())
            .catch(err => console.error('Error fetching team members:', err));
    },

    getTeamMember: async (id) => {
        return fetch(`${API_BASE_URL}?action=get_team_member`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(res => res.json())
        .catch(err => console.error('Error fetching team member:', err));
    },

    createTeamMember: async (data) => {
        return fetch(`${API_BASE_URL}?action=create_team_member`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .catch(err => console.error('Error creating team member:', err));
    },

    updateTeamMember: async (data) => {
        return fetch(`${API_BASE_URL}?action=update_team_member`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .catch(err => console.error('Error updating team member:', err));
    },

    deleteTeamMember: async (id) => {
        return fetch(`${API_BASE_URL}?action=delete_team_member`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(res => res.json())
        .catch(err => console.error('Error deleting team member:', err));
    },

    assignMemberToProject: async (memberId, projectId) => {
        return fetch(`${API_BASE_URL}?action=assign_to_project`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ member_id: memberId, project_id: projectId })
        })
        .then(res => res.json())
        .catch(err => console.error('Error assigning member:', err));
    }
};
