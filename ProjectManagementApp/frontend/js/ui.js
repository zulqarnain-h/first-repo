// UI Functions for Modals

// Open Modal
function openModal() {
    document.getElementById('modal').classList.add('show');
}

function closeModal() {
    document.getElementById('modal').classList.remove('show');
    document.getElementById('modal-form').innerHTML = '';
    appState.currentEditingItem = null;
    appState.currentEditingType = null;
}

// Open Add Modal
function openAddModal() {
    if (appState.currentSection === 'projects') {
        appState.currentEditingItem = null;
        appState.currentEditingType = 'project';
        openProjectModal('Add New Project');
    } else if (appState.currentSection === 'tasks') {
        appState.currentEditingItem = null;
        appState.currentEditingType = 'task';
        openTaskModal('Add New Task');
    } else if (appState.currentSection === 'team') {
        appState.currentEditingItem = null;
        appState.currentEditingType = 'member';
        openTeamMemberModal('Add New Team Member');
    }
}

// Project Modal
function openProjectModal(title) {
    const form = document.getElementById('modal-form');
    const isEditing = !!appState.currentEditingItem;
    const item = appState.currentEditingItem || {};

    form.innerHTML = `
        <div class="form-group">
            <label>Title *</label>
            <input type="text" id="projectTitle" value="${item.title || ''}" required>
        </div>
        <div class="form-group">
            <label>Description</label>
            <textarea id="projectDescription">${item.description || ''}</textarea>
        </div>
        <div class="form-group">
            <label>Status</label>
            <select id="projectStatus">
                <option value="Planning" ${item.status === 'Planning' ? 'selected' : ''}>Planning</option>
                <option value="In Progress" ${item.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                <option value="On Hold" ${item.status === 'On Hold' ? 'selected' : ''}>On Hold</option>
                <option value="Completed" ${item.status === 'Completed' ? 'selected' : ''}>Completed</option>
                <option value="Cancelled" ${item.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
        </div>
        <div class="form-group">
            <label>Priority</label>
            <select id="projectPriority">
                <option value="Low" ${item.priority === 'Low' ? 'selected' : ''}>Low</option>
                <option value="Medium" ${item.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                <option value="High" ${item.priority === 'High' ? 'selected' : ''}>High</option>
                <option value="Critical" ${item.priority === 'Critical' ? 'selected' : ''}>Critical</option>
            </select>
        </div>
        <div class="form-group">
            <label>Budget</label>
            <input type="number" id="projectBudget" value="${item.budget || 0}" min="0" step="0.01">
        </div>
        <div class="form-group">
            <label>Owner *</label>
            <input type="text" id="projectOwner" value="${item.owner || ''}" required>
        </div>
        <div class="form-group">
            <label>Start Date</label>
            <input type="date" id="projectStartDate" value="${item.start_date ? item.start_date.split(' ')[0] : ''}">
        </div>
        <div class="form-group">
            <label>End Date</label>
            <input type="date" id="projectEndDate" value="${item.end_date ? item.end_date.split(' ')[0] : ''}">
        </div>
        ${isEditing ? `
            <div class="form-group">
                <label>Generated Requirements</label>
                <textarea id="projectRequirements" readonly style="background: #f5f5f5;">${item.requirements || ''}</textarea>
                <button type="button" class="btn btn-secondary" onclick="regenerateRequirements()" style="margin-top: 10px;">🔄 Regenerate Requirements</button>
            </div>
        ` : ''}
        <div class="form-actions">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEditing ? 'Update' : 'Create'} Project</button>
        </div>
    `;

    form.onsubmit = handleProjectSubmit;
    document.getElementById('modalTitle').textContent = title;
    openModal();
}

async function handleProjectSubmit(e) {
    e.preventDefault();

    const data = {
        title: document.getElementById('projectTitle').value,
        description: document.getElementById('projectDescription').value,
        status: document.getElementById('projectStatus').value,
        priority: document.getElementById('projectPriority').value,
        budget: document.getElementById('projectBudget').value,
        owner: document.getElementById('projectOwner').value,
        start_date: document.getElementById('projectStartDate').value,
        end_date: document.getElementById('projectEndDate').value
    };

    try {
        if (appState.currentEditingItem) {
            data.id = appState.currentEditingItem.id;
            await api.updateProject(data);
            showNotification('Project updated successfully', 'success');
            appState.projects = appState.projects.map(p => p.id === data.id ? { ...p, ...data } : p);
        } else {
            const result = await api.createProject(data);
            showNotification('Project created successfully with AI requirements', 'success');
            appState.projects.push(result);
        }
        closeModal();
        renderProjects();
    } catch (error) {
        showNotification('Error saving project', 'error');
    }
}

async function regenerateRequirements() {
    if (!appState.currentEditingItem) return;

    try {
        const result = await api.generateRequirements(appState.currentEditingItem.id);
        document.getElementById('projectRequirements').value = result.requirements;
        showNotification('Requirements regenerated successfully', 'success');
    } catch (error) {
        showNotification('Error regenerating requirements', 'error');
    }
}

// Task Modal
function openTaskModal(title) {
    const form = document.getElementById('modal-form');
    const isEditing = !!appState.currentEditingItem;
    const item = appState.currentEditingItem || {};

    form.innerHTML = `
        <div class="form-group">
            <label>Title *</label>
            <input type="text" id="taskTitle" value="${item.title || ''}" required>
        </div>
        <div class="form-group">
            <label>Description</label>
            <textarea id="taskDescription">${item.description || ''}</textarea>
        </div>
        <div class="form-group">
            <label>Project *</label>
            <select id="taskProject" required>
                <option value="">Select Project</option>
                ${appState.projects.map(p => `<option value="${p.id}" ${item.project_id == p.id ? 'selected' : ''}>${p.title}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label>Assignee</label>
            <select id="taskAssignee">
                <option value="">Unassigned</option>
                ${appState.teamMembers.map(m => `<option value="${m.id}" ${item.assignee_id == m.id ? 'selected' : ''}>${m.first_name} ${m.last_name}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label>Status</label>
            <select id="taskStatus">
                <option value="To Do" ${item.status === 'To Do' ? 'selected' : ''}>To Do</option>
                <option value="In Progress" ${item.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                <option value="In Review" ${item.status === 'In Review' ? 'selected' : ''}>In Review</option>
                <option value="Completed" ${item.status === 'Completed' ? 'selected' : ''}>Completed</option>
            </select>
        </div>
        <div class="form-group">
            <label>Priority</label>
            <select id="taskPriority">
                <option value="Low" ${item.priority === 'Low' ? 'selected' : ''}>Low</option>
                <option value="Medium" ${item.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                <option value="High" ${item.priority === 'High' ? 'selected' : ''}>High</option>
                <option value="Critical" ${item.priority === 'Critical' ? 'selected' : ''}>Critical</option>
            </select>
        </div>
        <div class="form-group">
            <label>Due Date</label>
            <input type="date" id="taskDueDate" value="${item.due_date ? item.due_date.split(' ')[0] : ''}">
        </div>
        <div class="form-group">
            <label>Estimated Hours</label>
            <input type="number" id="taskEstimatedHours" value="${item.estimated_hours || 0}" min="0">
        </div>
        <div class="form-group">
            <label>Completed %</label>
            <input type="number" id="taskCompletedPercentage" value="${item.completed_percentage || 0}" min="0" max="100">
        </div>
        <div class="form-actions">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEditing ? 'Update' : 'Create'} Task</button>
        </div>
    `;

    form.onsubmit = handleTaskSubmit;
    document.getElementById('modalTitle').textContent = title;
    openModal();
}

async function handleTaskSubmit(e) {
    e.preventDefault();

    const data = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        project_id: document.getElementById('taskProject').value,
        assignee_id: document.getElementById('taskAssignee').value || null,
        status: document.getElementById('taskStatus').value,
        priority: document.getElementById('taskPriority').value,
        due_date: document.getElementById('taskDueDate').value,
        estimated_hours: document.getElementById('taskEstimatedHours').value,
        completed_percentage: document.getElementById('taskCompletedPercentage').value
    };

    try {
        if (appState.currentEditingItem) {
            data.id = appState.currentEditingItem.id;
            await api.updateTask(data);
            showNotification('Task updated successfully', 'success');
            appState.tasks = appState.tasks.map(t => t.id === data.id ? { ...t, ...data } : t);
        } else {
            const result = await api.createTask(data);
            showNotification('Task created successfully', 'success');
            appState.tasks.push(result);
        }
        closeModal();
        renderTasks();
    } catch (error) {
        showNotification('Error saving task', 'error');
    }
}

// Team Member Modal
function openTeamMemberModal(title) {
    const form = document.getElementById('modal-form');
    const isEditing = !!appState.currentEditingItem;
    const item = appState.currentEditingItem || {};

    form.innerHTML = `
        <div class="form-group">
            <label>First Name *</label>
            <input type="text" id="memberFirstName" value="${item.first_name || ''}" required>
        </div>
        <div class="form-group">
            <label>Last Name *</label>
            <input type="text" id="memberLastName" value="${item.last_name || ''}" required>
        </div>
        <div class="form-group">
            <label>Email *</label>
            <input type="email" id="memberEmail" value="${item.email || ''}" required>
        </div>
        <div class="form-group">
            <label>Phone</label>
            <input type="tel" id="memberPhone" value="${item.phone || ''}">
        </div>
        <div class="form-group">
            <label>Role</label>
            <select id="memberRole">
                <option value="Other" ${item.role === 'Other' ? 'selected' : ''}>Other</option>
                <option value="Project Manager" ${item.role === 'Project Manager' ? 'selected' : ''}>Project Manager</option>
                <option value="Developer" ${item.role === 'Developer' ? 'selected' : ''}>Developer</option>
                <option value="Designer" ${item.role === 'Designer' ? 'selected' : ''}>Designer</option>
                <option value="QA" ${item.role === 'QA' ? 'selected' : ''}>QA</option>
                <option value="DevOps" ${item.role === 'DevOps' ? 'selected' : ''}>DevOps</option>
                <option value="Business Analyst" ${item.role === 'Business Analyst' ? 'selected' : ''}>Business Analyst</option>
            </select>
        </div>
        <div class="form-group">
            <label>Skills</label>
            <input type="text" id="memberSkills" value="${item.skills || ''}" placeholder="Comma separated">
        </div>
        <div class="form-group">
            <label>Department</label>
            <input type="text" id="memberDepartment" value="${item.department || ''}">
        </div>
        <div class="form-group">
            <label>Availability</label>
            <select id="memberAvailability">
                <option value="Available" ${item.availability === 'Available' ? 'selected' : ''}>Available</option>
                <option value="Busy" ${item.availability === 'Busy' ? 'selected' : ''}>Busy</option>
                <option value="On Leave" ${item.availability === 'On Leave' ? 'selected' : ''}>On Leave</option>
                <option value="Inactive" ${item.availability === 'Inactive' ? 'selected' : ''}>Inactive</option>
            </select>
        </div>
        <div class="form-actions">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEditing ? 'Update' : 'Create'} Team Member</button>
        </div>
    `;

    form.onsubmit = handleTeamMemberSubmit;
    document.getElementById('modalTitle').textContent = title;
    openModal();
}

async function handleTeamMemberSubmit(e) {
    e.preventDefault();

    const data = {
        first_name: document.getElementById('memberFirstName').value,
        last_name: document.getElementById('memberLastName').value,
        email: document.getElementById('memberEmail').value,
        phone: document.getElementById('memberPhone').value,
        role: document.getElementById('memberRole').value,
        skills: document.getElementById('memberSkills').value,
        department: document.getElementById('memberDepartment').value,
        availability: document.getElementById('memberAvailability').value
    };

    try {
        if (appState.currentEditingItem) {
            data.id = appState.currentEditingItem.id;
            await api.updateTeamMember(data);
            showNotification('Team member updated successfully', 'success');
            appState.teamMembers = appState.teamMembers.map(m => m.id === data.id ? { ...m, ...data } : m);
        } else {
            const result = await api.createTeamMember(data);
            showNotification('Team member created successfully', 'success');
            appState.teamMembers.push(result);
        }
        closeModal();
        renderTeamMembers();
    } catch (error) {
        showNotification('Error saving team member', 'error');
    }
}
