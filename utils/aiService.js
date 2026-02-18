const axios = require('axios');

// Using OpenAI API - requires OPENAI_API_KEY
const generateProjectRequirements = async (projectTitle, projectDescription) => {
    try {
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            console.warn('OpenAI API key not configured. Falling back to template requirements.');
            return generateTemplateRequirements(projectTitle, projectDescription);
        }

        const prompt = `You are a professional project manager. Generate comprehensive project requirements for the following project:

Title: ${projectTitle}
Description: ${projectDescription || 'No description provided'}

Please provide:
1. Project Objectives (2-3 key objectives)
2. Scope (What is included and excluded)
3. Functional Requirements (Key features needed)
4. Non-Functional Requirements (Performance, security, scalability)
5. Success Criteria (How to measure project success)
6. Assumptions and Constraints
7. Timeline and Milestones

Format the response in a clear, structured manner suitable for project documentation.`;

        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a professional project manager skilled in creating detailed project requirements.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 1500,
                temperature: 0.7
            },
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data.choices[0].message.content;
    } catch (error) {
        console.error('Error calling OpenAI API:', error.message);
        // Fallback to template
        return generateTemplateRequirements(projectTitle, projectDescription);
    }
};

// Fallback template requirements generator
const generateTemplateRequirements = (projectTitle, projectDescription) => {
    return `PROJECT REQUIREMENTS FOR: ${projectTitle}

Description: ${projectDescription || 'No description provided'}

1. PROJECT OBJECTIVES
   - Complete project delivery on time and within budget
   - Ensure high quality deliverables
   - Maintain clear communication with stakeholders

2. SCOPE
   Included:
   - Full project analysis and planning
   - Development and implementation
   - Testing and quality assurance
   - Documentation
   
   Excluded:
   - Third-party integrations beyond specified
   - Post-launch support beyond agreed period

3. FUNCTIONAL REQUIREMENTS
   - User authentication and authorization
   - Core feature implementation
   - Data management and storage
   - Reporting and analytics

4. NON-FUNCTIONAL REQUIREMENTS
   - Performance: Response time < 2 seconds
   - Availability: 99.5% uptime
   - Security: Industry-standard encryption
   - Scalability: Handle 10,000 concurrent users

5. SUCCESS CRITERIA
   - All requirements met and tested
   - Zero critical bugs at launch
   - 95% test coverage
   - User acceptance testing passed

6. ASSUMPTIONS & CONSTRAINTS
   - Resources will be available as planned
   - Clear requirements and specifications provided
   - Budget constraints and timeline are fixed
   - Technology stack is predetermined

7. TIMELINE & MILESTONES
   - Week 1-2: Planning and design
   - Week 3-6: Development
   - Week 7-8: Testing and QA
   - Week 9: Deployment and launch`;
};

module.exports = {
    generateProjectRequirements,
    generateTemplateRequirements
};
