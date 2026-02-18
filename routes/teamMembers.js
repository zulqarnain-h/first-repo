const express = require('express');
const router = express.Router();
const TeamMember = require('../models/TeamMember');

// GET all team members
router.get('/', async (req, res) => {
    try {
        const members = await TeamMember.find()
            .populate('projects', 'title')
            .sort({ firstName: 1 });
        res.json(members);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET single team member
router.get('/:id', async (req, res) => {
    try {
        const member = await TeamMember.findById(req.params.id)
            .populate('projects', 'title status');
        
        if (!member) {
            return res.status(404).json({ error: 'Team member not found' });
        }
        
        res.json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CREATE new team member
router.post('/', async (req, res) => {
    try {
        const { firstName, lastName, email, phone, role, skills, department, availability } = req.body;

        if (!firstName || !lastName || !email) {
            return res.status(400).json({ error: 'First name, last name, and email are required' });
        }

        const member = new TeamMember({
            firstName,
            lastName,
            email,
            phone,
            role,
            skills,
            department,
            availability
        });

        const savedMember = await member.save();
        res.status(201).json(savedMember);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// UPDATE team member
router.put('/:id', async (req, res) => {
    try {
        const { firstName, lastName, phone, role, skills, department, availability, projects } = req.body;

        const member = await TeamMember.findById(req.params.id);
        if (!member) {
            return res.status(404).json({ error: 'Team member not found' });
        }

        if (firstName) member.firstName = firstName;
        if (lastName) member.lastName = lastName;
        if (phone) member.phone = phone;
        if (role) member.role = role;
        if (skills) member.skills = skills;
        if (department) member.department = department;
        if (availability) member.availability = availability;
        if (projects) member.projects = projects;
        
        member.updatedAt = Date.now();

        const updatedMember = await member.save();
        const populatedMember = await updatedMember.populate('projects', 'title status');
        res.json(populatedMember);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE team member
router.delete('/:id', async (req, res) => {
    try {
        const member = await TeamMember.findByIdAndDelete(req.params.id);
        
        if (!member) {
            return res.status(404).json({ error: 'Team member not found' });
        }

        res.json({ message: 'Team member deleted successfully', member });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add member to project
router.post('/:id/add-project', async (req, res) => {
    try {
        const { projectId } = req.body;
        
        const member = await TeamMember.findById(req.params.id);
        if (!member) {
            return res.status(404).json({ error: 'Team member not found' });
        }

        if (!member.projects.includes(projectId)) {
            member.projects.push(projectId);
            await member.save();
        }

        const updatedMember = await member.populate('projects', 'title status');
        res.json(updatedMember);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
