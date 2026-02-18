<?php
// AI Service for generating project requirements
// Uses OpenAI or fallback to template-based generation

// Configuration
define('OPENAI_API_KEY', ''); // Set your OpenAI API key here
define('USE_AI', false); // Set to true if you have OPENAI_API_KEY

function generateAIRequirements($projectTitle, $projectDescription = '') {
    if (USE_AI && !empty(OPENAI_API_KEY)) {
        return generateWithOpenAI($projectTitle, $projectDescription);
    } else {
        return generateTemplateRequirements($projectTitle, $projectDescription);
    }
}

function generateWithOpenAI($projectTitle, $projectDescription) {
    $apiKey = OPENAI_API_KEY;
    
    $prompt = "You are a professional project manager. Generate comprehensive project requirements for:\n\n";
    $prompt .= "Title: $projectTitle\n";
    $prompt .= "Description: " . (!empty($projectDescription) ? $projectDescription : "No description provided") . "\n\n";
    $prompt .= "Provide:\n";
    $prompt .= "1. Project Objectives\n";
    $prompt .= "2. Scope\n";
    $prompt .= "3. Functional Requirements\n";
    $prompt .= "4. Non-Functional Requirements\n";
    $prompt .= "5. Success Criteria\n";
    $prompt .= "6. Assumptions and Constraints\n";
    $prompt .= "7. Timeline and Milestones\n\n";
    $prompt .= "Format the response clearly and professionally.";

    $data = [
        'model' => 'gpt-3.5-turbo',
        'messages' => [
            [
                'role' => 'system',
                'content' => 'You are a professional project manager skilled in creating detailed project requirements.'
            ],
            [
                'role' => 'user',
                'content' => $prompt
            ]
        ],
        'max_tokens' => 1500,
        'temperature' => 0.7
    ];

    $ch = curl_init('https://api.openai.com/v1/chat/completions');
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode !== 200) {
        error_log("OpenAI API Error: $response");
        return generateTemplateRequirements($projectTitle, $projectDescription);
    }

    $result = json_decode($response, true);
    
    if (isset($result['choices'][0]['message']['content'])) {
        return $result['choices'][0]['message']['content'];
    }

    return generateTemplateRequirements($projectTitle, $projectDescription);
}

function generateTemplateRequirements($projectTitle, $projectDescription = '') {
    $requirements = "PROJECT REQUIREMENTS FOR: $projectTitle\n\n";
    
    if (!empty($projectDescription)) {
        $requirements .= "Description: $projectDescription\n\n";
    }

    $requirements .= "=" . str_repeat("=", 50) . "\n\n";

    $requirements .= "1. PROJECT OBJECTIVES\n";
    $requirements .= "   • Complete project delivery on time and within budget\n";
    $requirements .= "   • Ensure high quality deliverables meeting all specifications\n";
    $requirements .= "   • Maintain clear communication with all stakeholders\n\n";

    $requirements .= "2. SCOPE\n";
    $requirements .= "   Included:\n";
    $requirements .= "   • Full project planning and analysis\n";
    $requirements .= "   • Development and implementation\n";
    $requirements .= "   • Testing and quality assurance\n";
    $requirements .= "   • Documentation\n\n";
    $requirements .= "   Excluded:\n";
    $requirements .= "   • Post-launch support beyond agreed period\n";
    $requirements .= "   • Third-party integrations beyond specified\n\n";

    $requirements .= "3. FUNCTIONAL REQUIREMENTS\n";
    $requirements .= "   • User authentication and authorization\n";
    $requirements .= "   • Core functionality implementation\n";
    $requirements .= "   • Data management and storage\n";
    $requirements .= "   • Reporting and analytics capabilities\n\n";

    $requirements .= "4. NON-FUNCTIONAL REQUIREMENTS\n";
    $requirements .= "   • Performance: Response time < 2 seconds\n";
    $requirements .= "   • Availability: 99.5% uptime\n";
    $requirements .= "   • Security: Industry-standard encryption\n";
    $requirements .= "   • Scalability: Handle 10,000 concurrent users\n\n";

    $requirements .= "5. SUCCESS CRITERIA\n";
    $requirements .= "   • All requirements met and tested\n";
    $requirements .= "   • Zero critical bugs at launch\n";
    $requirements .= "   • 95% test coverage\n";
    $requirements .= "   • User acceptance testing passed\n\n";

    $requirements .= "6. ASSUMPTIONS & CONSTRAINTS\n";
    $requirements .= "   • Resources available as planned\n";
    $requirements .= "   • Clear requirements provided\n";
    $requirements .= "   • Budget and timeline are fixed\n";
    $requirements .= "   • Technology stack predetermined\n\n";

    $requirements .= "7. TIMELINE & MILESTONES\n";
    $requirements .= "   • Week 1-2: Planning and design\n";
    $requirements .= "   • Week 3-6: Development\n";
    $requirements .= "   • Week 7-8: Testing and QA\n";
    $requirements .= "   • Week 9: Deployment and launch\n";

    return $requirements;
}
?>
