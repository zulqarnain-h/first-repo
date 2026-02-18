const mongoose = require('mongoose');

const TeamMemberSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    phone: {
        type: String
    },
    role: {
        type: String,
        enum: ['Project Manager', 'Developer', 'Designer', 'QA', 'DevOps', 'Business Analyst', 'Other'],
        default: 'Other'
    },
    skills: [String],
    department: {
        type: String
    },
    availability: {
        type: String,
        enum: ['Available', 'Busy', 'On Leave', 'Inactive'],
        default: 'Available'
    },
    projects: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('TeamMember', TeamMemberSchema);
