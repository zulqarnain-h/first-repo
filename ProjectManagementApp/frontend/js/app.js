// Global State
const appState = {
    currentSection: 'dashboard',
    projects: [],
    tasks: [],
    teamMembers: [],
    currentEditingItem: null,
    currentEditingType: null // 'project', 'task', or 'member'
};

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
    initializeEventListeners();
    await loadAllData();
    renderDashboard();
});

// Event Listeners
function initializeEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            switchSection(link.dataset.section);
        });
    });

    // Add New Button
    document.getElementById('addNewBtn').addEventListener('click', openAddModal);

    // Modal
    document.querySelector('.modal-close').addEventListener('click', closeModal);
    document.getElementById('modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal') closeModal();
    });

    // Search and Filters
    document.getElementById('projectSearch').addEventListener('input', filterProjects);
    document.getElementById('teamSearch').addEventListener('input', filterTeamMembers);
    document.getElementById('projectFilter').addEventListener('change', filterTasks);
    document.getElementById('taskStatusFilter').addEventListener('change', filterTasks);
}

// Load All Data
async function loadAllData() {
    try {
        appState.projects = await api.getProjects() || [];
        appState.tasks = await api.getTasks() || [];
        appState.teamMembers = await api.getTeamMembers() || [];
        
        // Populate project filter in tasks section
        const projectFilter = document.getElementById('projectFilter');
        appState.projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.title;
            projectFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading data:', error);
        showNotification('Error loading data', 'error');
    }
}

// Switch Section
function switchSection(section) {
    appState.currentSection = section;

    // Update sidebar
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');

    // Hide all sections
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });

    // Show selected section
    document.getElementById(section).classList.add('active');

    // Update header title
    const titles = {
        dashboard: 'Dashboard',
        projects: 'Projects Management',
        tasks: 'Tasks Management',
        team: 'Team Members'
    };
    document.getElementById('section-title').textContent = titles[section];

    // Render section
    if (section === 'dashboard') {
        renderDashboard();
    } else if (section === 'projects') {
        renderProjects();
    } else if (section === 'tasks') {
        renderTasks();
    } else if (section === 'team') {
        renderTeamMembers();
    }
}

// ==================== DASHBOARD ====================
async function renderDashboard() {
    // Update stats
    const completedTasks = appState.tasks.filter(t => t.status === 'Completed').length;
    
    document.getElementById('totalProjects').textContent = appState.projects.length;
    document.getElementById('totalTasks').textContent = appState.tasks.length;
    document.getElementById('totalTeam').textContent = appState.teamMembers.length;
    document.getElementById('completedTasks').textContent = completedTasks;

    // Recent Projects
    const recentProjects = appState.projects.slice(0, 3);
    const projectsHtml = recentProjects.length > 0 
        ? recentProjects.map(p => `
            <div class="list-item">
                <div class="list-item-title">${p.title}</div>
                <div class="list-item-meta">Status: ${p.status} | Budget: $${p.budget}</div>
            </div>
        `).join('')
        : '<p style="text-align: center; color: #999;">No projects yet</p>';
    
    document.getElementById('recentProjects').innerHTML = projectsHtml;

    // Upcoming Tasks
    const upcomingTasks = appState.tasks
        .filter(t => t.status !== 'Completed')
        .slice(0, 3);
    const tasksHtml = upcomingTasks.length > 0
        ? upcomingTasks.map(t => `
            <div class="list-item">
                <div class="list-item-title">${t.title}</div>
                <div class="list-item-meta">Project: ${t.project_title} | Due: ${t.due_date || 'N/A'}</div>
            </div>
        `).join('')
        : '<p style="text-align: center; color: #999;">No upcoming tasks</p>';
    
    document.getElementById('upcomingTasks').innerHTML = tasksHtml;
}

// ==================== PROJECTS ====================
function renderProjects() {
    const projects = appState.projects;
    
    if (projects.length === 0) {
        document.getElementById('projectsList').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No projects found</p>';
        return;
    }

    const html = `
        <table>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Budget</th>
                    <th>Owner</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${projects.map(p => `
                    <tr>
                        <td>${p.title}</td>
                        <td><span class="status-badge status-${p.status.toLowerCase().replace(' ', '')}">${p.status}</span></td>
                        <td><span class="priority-${p.priority.toLowerCase()}">${p.priority}</span></td>
                        <td>$${parseFloat(p.budget).toFixed(2)}</td>
                        <td>${p.owner}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-icon btn-view" onclick="viewProjectDetails(${p.id})">👁️</button>
                                <button class="btn-icon btn-edit" onclick="editProject(${p.id})">✏️</button>
                                <button class="btn-icon btn-delete" onclick="deleteProjectConfirm(${p.id})">🗑️</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    document.getElementById('projectsList').innerHTML = html;
}

function filterProjects() {
    const searchTerm = document.getElementById('projectSearch').value.toLowerCase();
    const filtered = appState.projects.filter(p => 
        p.title.toLowerCase().includes(searchTerm) || 
        p.description.toLowerCase().includes(searchTerm)
    );
    
    appState.projects.forEach(p => p.visible = filtered.includes(p));
    
    const filteredProjects = appState.projects.filter(p => p.visible);
    const projects = filteredProjects.length > 0 ? filteredProjects : appState.projects;
    
    if (projects.length === 0) {
        document.getElementById('projectsList').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No matching projects found</p>';
        return;
    }

    const html = `
        <table>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Budget</th>
                    <th>Owner</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${projects.map(p => `
                    <tr>
                        <td>${p.title}</td>
                        <td><span class="status-badge status-${p.status.toLowerCase().replace(' ', '')}">${p.status}</span></td>
                        <td><span class="priority-${p.priority.toLowerCase()}">${p.priority}</span></td>
                        <td>$${parseFloat(p.budget).toFixed(2)}</td>
                        <td>${p.owner}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-icon btn-view" onclick="viewProjectDetails(${p.id})">👁️</button>
                                <button class="btn-icon btn-edit" onclick="editProject(${p.id})">✏️</button>
                                <button class="btn-icon btn-delete" onclick="deleteProjectConfirm(${p.id})">🗑️</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    document.getElementById('projectsList').innerHTML = html;
}

async function viewProjectDetails(id) {
    const project = appState.projects.find(p => p.id === id);
    if (!project) return;

    // Show requirements in an alert for now
    alert(`Project Requirements:\n\n${project.requirements}`);
}

function editProject(id) {
    appState.currentEditingItem = appState.projects.find(p => p.id === id);
    appState.currentEditingType = 'project';
    openProjectModal('Edit Project');
}

async function deleteProjectConfirm(id) {
    if (confirm('Are you sure you want to delete this project?')) {
        await api.deleteProject(id);
        appState.projects = appState.projects.filter(p => p.id !== id);
        showNotification('Project deleted successfully', 'success');
        renderProjects();
    }
}

// ==================== TASKS ====================
function renderTasks() {
    const tasks = appState.tasks;

    if (tasks.length === 0) {
        document.getElementById('tasksList').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No tasks found</p>';
        return;
    }

    const html = `
        <table>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Project</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Assignee</th>
                    <th>Due Date</th>
                    <th>Progress</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${tasks.map(t => `
                    <tr>
                        <td>${t.title}</td>
                        <td>${t.project_title}</td>
                        <td><span class="status-badge status-${t.status.toLowerCase().replace(' ', '')}">${t.status}</span></td>
                        <td><span class="priority-${t.priority.toLowerCase()}">${t.priority}</span></td>
                        <td>${t.assignee_name || 'Unassigned'}</td>
                        <td>${t.due_date ? new Date(t.due_date).toLocaleDateString() : 'N/A'}</td>
                        <td>
                            <div style="width: 60px; height: 6px; background: #e0e0e0; border-radius: 3px; overflow: hidden;">
                                <div style="width: ${t.completed_percentage}%; height: 100%; background: #667eea;"></div>
                            </div>
                        </td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-icon btn-edit" onclick="editTask(${t.id})">✏️</button>
                                <button class="btn-icon btn-delete" onclick="deleteTaskConfirm(${t.id})">🗑️</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    document.getElementById('tasksList').innerHTML = html;
}

function filterTasks() {
    const projectId = document.getElementById('projectFilter').value;
    const status = document.getElementById('taskStatusFilter').value;

    let filtered = appState.tasks;

    if (projectId) {
        filtered = filtered.filter(t => t.project_id == projectId);
    }

    if (status) {
        filtered = filtered.filter(t => t.status === status);
    }

    const html = filtered.length > 0 ? `
        <table>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Project</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Assignee</th>
                    <th>Due Date</th>
                    <th>Progress</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${filtered.map(t => `
                    <tr>
                        <td>${t.title}</td>
                        <td>${t.project_title}</td>
                        <td><span class="status-badge status-${t.status.toLowerCase().replace(' ', '')}">${t.status}</span></td>
                        <td><span class="priority-${t.priority.toLowerCase()}">${t.priority}</span></td>
                        <td>${t.assignee_name || 'Unassigned'}</td>
                        <td>${t.due_date ? new Date(t.due_date).toLocaleDateString() : 'N/A'}</td>
                        <td>
                            <div style="width: 60px; height: 6px; background: #e0e0e0; border-radius: 3px; overflow: hidden;">
                                <div style="width: ${t.completed_percentage}%; height: 100%; background: #667eea;"></div>
                            </div>
                        </td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-icon btn-edit" onclick="editTask(${t.id})">✏️</button>
                                <button class="btn-icon btn-delete" onclick="deleteTaskConfirm(${t.id})">🗑️</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    ` : '<p style="padding: 20px; text-align: center; color: #999;">No matching tasks found</p>';

    document.getElementById('tasksList').innerHTML = html;
}

function editTask(id) {
    appState.currentEditingItem = appState.tasks.find(t => t.id === id);
    appState.currentEditingType = 'task';
    openTaskModal('Edit Task');
}

async function deleteTaskConfirm(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        await api.deleteTask(id);
        appState.tasks = appState.tasks.filter(t => t.id !== id);
        showNotification('Task deleted successfully', 'success');
        renderTasks();
    }
}

// ==================== TEAM MEMBERS ====================
function renderTeamMembers() {
    const members = appState.teamMembers;

    if (members.length === 0) {
        document.getElementById('teamList').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No team members found</p>';
        return;
    }

    const html = members.map(m => `
        <div class="card">
            <div class="card-header">
                <div class="card-title">${m.first_name} ${m.last_name}</div>
                <div class="card-meta">${m.role}</div>
            </div>
            <div class="card-content">
                <div class="card-info">
                    <label>Email:</label>
                    <span>${m.email}</span>
                </div>
                <div class="card-info">
                    <label>Phone:</label>
                    <span>${m.phone || 'N/A'}</span>
                </div>
                <div class="card-info">
                    <label>Status:</label>
                    <span>${m.availability}</span>
                </div>
                <div class="card-info">
                    <label>Department:</label>
                    <span>${m.department || 'N/A'}</span>
                </div>
                <div class="card-info">
                    <label>Skills:</label>
                    <span>${m.skills || 'N/A'}</span>
                </div>
            </div>
            <div class="card-actions">
                <button class="btn-icon btn-edit" onclick="editTeamMember(${m.id})">✏️</button>
                <button class="btn-icon btn-delete" onclick="deleteTeamMemberConfirm(${m.id})">🗑️</button>
            </div>
        </div>
    `).join('');

    document.getElementById('teamList').innerHTML = html;
}

function filterTeamMembers() {
    const searchTerm = document.getElementById('teamSearch').value.toLowerCase();
    const filtered = appState.teamMembers.filter(m => 
        m.first_name.toLowerCase().includes(searchTerm) ||
        m.last_name.toLowerCase().includes(searchTerm) ||
        m.email.toLowerCase().includes(searchTerm)
    );

    if (filtered.length === 0) {
        document.getElementById('teamList').innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No matching team members found</p>';
        return;
    }

    const html = filtered.map(m => `
        <div class="card">
            <div class="card-header">
                <div class="card-title">${m.first_name} ${m.last_name}</div>
                <div class="card-meta">${m.role}</div>
            </div>
            <div class="card-content">
                <div class="card-info">
                    <label>Email:</label>
                    <span>${m.email}</span>
                </div>
                <div class="card-info">
                    <label>Phone:</label>
                    <span>${m.phone || 'N/A'}</span>
                </div>
                <div class="card-info">
                    <label>Status:</label>
                    <span>${m.availability}</span>
                </div>
                <div class="card-info">
                    <label>Department:</label>
                    <span>${m.department || 'N/A'}</span>
                </div>
                <div class="card-info">
                    <label>Skills:</label>
                    <span>${m.skills || 'N/A'}</span>
                </div>
            </div>
            <div class="card-actions">
                <button class="btn-icon btn-edit" onclick="editTeamMember(${m.id})">✏️</button>
                <button class="btn-icon btn-delete" onclick="deleteTeamMemberConfirm(${m.id})">🗑️</button>
            </div>
        </div>
    `).join('');

    document.getElementById('teamList').innerHTML = html;
}

function editTeamMember(id) {
    appState.currentEditingItem = appState.teamMembers.find(m => m.id === id);
    appState.currentEditingType = 'member';
    openTeamMemberModal('Edit Team Member');
}

async function deleteTeamMemberConfirm(id) {
    if (confirm('Are you sure you want to delete this team member?')) {
        await api.deleteTeamMember(id);
        appState.teamMembers = appState.teamMembers.filter(m => m.id !== id);
        showNotification('Team member deleted successfully', 'success');
        renderTeamMembers();
    }
}

// Utility functions
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.classList.add('show', type);
    
    setTimeout(() => {
        notification.classList.remove('show', type);
    }, 3000);
}
