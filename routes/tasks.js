const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// GET all tasks
router.get('/', async (req, res) => {
    try {
        const { projectId } = req.query;
        const filter = projectId ? { project: projectId } : {};

        const tasks = await Task.find(filter)
            .populate('project', 'title')
            .populate('assignee', 'firstName lastName email')
            .sort({ dueDate: 1, priority: -1 });
        
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET single task
router.get('/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('project', 'title')
            .populate('assignee', 'firstName lastName email');
        
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        
        res.json(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CREATE new task
router.post('/', async (req, res) => {
    try {
        const { title, description, project, assignee, status, priority, dueDate, estimatedHours, tags } = req.body;

        if (!title || !project) {
            return res.status(400).json({ error: 'Title and project are required' });
        }

        const task = new Task({
            title,
            description,
            project,
            assignee,
            status,
            priority,
            dueDate,
            estimatedHours,
            tags
        });

        const savedTask = await task.save();
        const populatedTask = await savedTask.populate('project assignee');
        res.status(201).json(populatedTask);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// UPDATE task
router.put('/:id', async (req, res) => {
    try {
        const { title, description, assignee, status, priority, dueDate, estimatedHours, completedPercentage, tags } = req.body;

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        if (title) task.title = title;
        if (description) task.description = description;
        if (assignee) task.assignee = assignee;
        if (status) task.status = status;
        if (priority) task.priority = priority;
        if (dueDate) task.dueDate = dueDate;
        if (estimatedHours !== undefined) task.estimatedHours = estimatedHours;
        if (completedPercentage !== undefined) task.completedPercentage = completedPercentage;
        if (tags) task.tags = tags;
        
        task.updatedAt = Date.now();

        const updatedTask = await task.save();
        const populatedTask = await updatedTask.populate('project assignee');
        res.json(populatedTask);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE task
router.delete('/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully', task });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get tasks by project
router.get('/project/:projectId', async (req, res) => {
    try {
        const tasks = await Task.find({ project: req.params.projectId })
            .populate('assignee', 'firstName lastName email')
            .sort({ dueDate: 1 });
        
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
