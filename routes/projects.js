const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { generateProjectRequirements } = require('../utils/aiService');

// GET all projects
router.get('/', async (req, res) => {
    try {
        const projects = await Project.find()
            .populate('teamMembers', 'firstName lastName email role')
            .sort({ createdAt: -1 });
        res.json(projects);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET single project
router.get('/:id', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('teamMembers', 'firstName lastName email role');
        
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        res.json(project);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CREATE new project
router.post('/', async (req, res) => {
    try {
        const { title, description, status, priority, startDate, endDate, budget, owner } = req.body;

        if (!title || !owner) {
            return res.status(400).json({ error: 'Title and owner are required' });
        }

        // Generate AI requirements
        let requirements = '';
        try {
            requirements = await generateProjectRequirements(title, description);
        } catch (aiError) {
            console.warn('AI generation failed, continuing without requirements:', aiError.message);
        }

        const project = new Project({
            title,
            description,
            status,
            priority,
            startDate,
            endDate,
            budget,
            owner,
            requirements
        });

        const savedProject = await project.save();
        res.status(201).json(savedProject);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// UPDATE project
router.put('/:id', async (req, res) => {
    try {
        const { title, description, status, priority, startDate, endDate, budget, teamMembers } = req.body;

        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        if (title) project.title = title;
        if (description) project.description = description;
        if (status) project.status = status;
        if (priority) project.priority = priority;
        if (startDate) project.startDate = startDate;
        if (endDate) project.endDate = endDate;
        if (budget !== undefined) project.budget = budget;
        if (teamMembers) project.teamMembers = teamMembers;
        
        project.updatedAt = Date.now();

        const updatedProject = await project.save();
        res.json(updatedProject);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE project
router.delete('/:id', async (req, res) => {
    try {
        const project = await Project.findByIdAndDelete(req.params.id);
        
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json({ message: 'Project deleted successfully', project });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Generate/Regenerate requirements using AI
router.post('/:id/generate-requirements', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        const requirements = await generateProjectRequirements(project.title, project.description);
        project.requirements = requirements;
        project.updatedAt = Date.now();

        const updatedProject = await project.save();
        res.json(updatedProject);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
