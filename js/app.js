// Recipe Finder AI - Main Application Logic
// Import configuration from config.js

// API Configuration
const apiUrl = `${CONFIG.API_BASE_URL}/${CONFIG.GEMINI_MODEL}:generateContent?key=${CONFIG.GEMINI_API_KEY}`;

// DOM Elements
const textInput = document.getElementById('text-input');
const fileInput = document.getElementById('file-input');
const findRecipesBtn = document.getElementById('find-recipes-btn');
const loadingDiv = document.getElementById('loading');
const resultsDiv = document.getElementById('results');
const errorMessage = document.getElementById('error-message');
const deleteImageBtn = document.getElementById('delete-image-btn');

// Show/hide delete button based on file input
fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) {
        deleteImageBtn.classList.remove('hidden');
    } else {
        deleteImageBtn.classList.add('hidden');
    }
});

// Clear the file input when delete button is clicked
deleteImageBtn.addEventListener('click', () => {
    fileInput.value = '';
    deleteImageBtn.classList.add('hidden');
});

// Main recipe finding logic
findRecipesBtn.addEventListener('click', async () => {
    const text = textInput.value.trim();
    const file = fileInput.files[0];

    if (!text && !file) {
        errorMessage.textContent = 'Please enter ingredients or upload an image.';
        return;
    }

    resultsDiv.innerHTML = '';
    errorMessage.textContent = '';
    loadingDiv.classList.remove('hidden');

    try {
        let payload;
        // Recipe generation prompt template
        const promptTemplate = "Generate 3 detailed recipes using the provided ingredients. **Compatibility Check: ABSOLUTELY check food compatibility according to basic food combining rules and avoid incompatible pairings (e.g., protein + starch, certain fruits).** IF you find the ingredients are highly incompatible or impossible to use in one dish, start your response with an explanatory paragraph enclosed in the markers `[WARNING_START]` and `[WARNING_END]`. Each recipe must be generated in a **Simplified Universal Recipe Prompt (SURP)** format, using Markdown. ABSOLUTELY start each recipe with the heading # Recipe Name. Blocks: Ingredients (with g/ml and prep notes), Cooking Instructions, and Additional Elements (Nutritional Value and Tips). To ensure the interface works, **AFTER** the main recipe content, add two separate lines: 1. Utility Score: [A-G] and 2. Macros: [Calories] kcal / [Fats] g / [Carbs] g. Separate recipes with '###'.";

        if (file) {
            const base64Data = await fileToBase64(file);
            const prompt = `Describe the food items in this image. Then ${promptTemplate}`;
            payload = {
                contents: [{
                    parts: [
                        { text: prompt },
                        {
                            inlineData: {
                                mimeType: file.type,
                                data: base64Data
                            }
                        }
                    ]
                }]
            };
        } else {
            const prompt = `${promptTemplate} Ingredients: ${text}`;
            payload = {
                contents: [{
                    parts: [{ text: prompt }]
                }]
            };
        }

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const result = await response.json();
        const recipeText = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (recipeText) {
            // Split the response into individual recipe blocks using '###' as the separator
            const recipeBlocks = recipeText.split('###').filter(r => r.trim() !== '');

            if (recipeBlocks.length > 0) {
                recipeBlocks.forEach(recipeBlock => {
                    recipeBlock = recipeBlock.trim();
                    if (!recipeBlock) return;

                    // 0. Extract potential Warning/Explanation (Warning Box)
                    const warningStart = recipeBlock.indexOf('[WARNING_START]');
                    const warningEnd = recipeBlock.indexOf('[WARNING_END]');
                    let warningText = '';

                    if (warningStart !== -1 && warningEnd !== -1 && warningEnd > warningStart) {
                        warningText = recipeBlock.substring(warningStart + '[WARNING_START]'.length, warningEnd).trim();
                        // Remove warning markers from the main block
                        recipeBlock = recipeBlock.replace(/\[WARNING_START\].*?\[WARNING_END\]/s, '').trim();
                    }

                    // 1. Extract Utility Grade
                    const utilityMatch = recipeBlock.match(/Utility Score:\s*([A-G])/i);
                    let utilityGrade = '';
                    let contentWithoutGrade = recipeBlock;

                    if (utilityMatch) {
                        utilityGrade = utilityMatch[1];
                        contentWithoutGrade = recipeBlock.replace(utilityMatch[0], '').trim();
                    }

                    // 2. Extract Nutrition Info (Macros)
                    const nutritionMatch = contentWithoutGrade.match(/Macros:\s*(\d+)\s*kcal\s*\/\s*(\d+)\s*g\s*\/\s*(\d+)\s*g/i);
                    let nutritionInfo = null;
                    let contentWithoutNutrition = contentWithoutGrade;

                    if (nutritionMatch) {
                        nutritionInfo = {
                            calories: nutritionMatch[1],
                            fats: nutritionMatch[2],
                            carbs: nutritionMatch[3],
                        };
                        contentWithoutNutrition = contentWithoutGrade.replace(nutritionMatch[0], '').trim();
                    }

                    // 3. Extract Title
                    const firstLineEnd = contentWithoutNutrition.indexOf('\n');
                    let recipeTitle = 'Unknown Recipe';
                    let formattedRecipeContent = contentWithoutNutrition;

                    if (firstLineEnd !== -1) {
                        recipeTitle = contentWithoutNutrition.substring(0, firstLineEnd).trim();
                        formattedRecipeContent = contentWithoutNutrition.substring(firstLineEnd).trim();
                    } else {
                        recipeTitle = contentWithoutNutrition.substring(0, Math.min(contentWithoutNutrition.length, 30)) + '...';
                        formattedRecipeContent = contentWithoutNutrition;
                    }

                    // Clean up markdown heading symbols from the title
                    recipeTitle = recipeTitle.replace(/^#+\s*/, '').trim();

                    // 4. Build the card
                    const recipeCard = document.createElement('div');
                    recipeCard.className = 'card p-6 recipe-card';

                    // A. Render Warning Text (if present)
                    if (warningText) {
                        const warningDiv = document.createElement('div');
                        warningDiv.className = 'warning-box';
                        warningDiv.innerHTML = `<p class="font-semibold mb-2">Attention:</p><p>${warningText}</p>`;
                        recipeCard.appendChild(warningDiv);
                    }

                    // B. Render Title and Markdown Content
                    recipeCard.innerHTML += `<h3>${recipeTitle}</h3>` + formatMarkdownToHtml(formattedRecipeContent);

                    // C. Render Nutrition Info (Macros)
                    if (nutritionInfo) {
                        const nutritionBar = document.createElement('div');
                        nutritionBar.className = 'nutrition-bar mt-4';
                        nutritionBar.innerHTML = `
                            <div class="nutrition-item">Calories:<br><span class="nutrition-value text-red-600">${nutritionInfo.calories} kcal</span></div>
                            <div class="nutrition-item">Fats:<br><span class="nutrition-value text-green-600">${nutritionInfo.fats} g</span></div>
                            <div class="nutrition-item">Carbs:<br><span class="nutrition-value text-blue-600">${nutritionInfo.carbs} g</span></div>
                        `;
                        recipeCard.appendChild(nutritionBar);
                    }

                    // D. Render Health Bar (Utility Score)
                    if (utilityGrade) {
                        const healthScoreSection = document.createElement('div');
                        healthScoreSection.className = 'health-score-section';
                        healthScoreSection.innerHTML = `
                            <div class="relative mb-6">
                                <div class="health-bar-container">
                                    <div class="health-bar-segment segment-A"></div>
                                    <div class="health-bar-segment segment-B"></div>
                                    <div class="health-bar-segment segment-C"></div>
                                    <div class="health-bar-segment segment-D"></div>
                                    <div class="health-bar-segment segment-E"></div>
                                    <div class="health-bar-segment segment-F"></div>
                                    <div class="health-bar-segment segment-G"></div>
                                </div>
                                ${createIndicator(utilityGrade)}
                                <div class="flex justify-between mt-2 text-sm font-semibold text-gray-500">
                                    <span>A</span>
                                    <span>B</span>
                                    <span>C</span>
                                    <span>D</span>
                                    <span>E</span>
                                    <span>F</span>
                                    <span>G</span>
                                </div>
                            </div>
                        `;
                        recipeCard.appendChild(healthScoreSection);
                    }

                    resultsDiv.appendChild(recipeCard);
                });
            } else {
                errorMessage.textContent = 'Could not find recipes. Try changing the ingredients.';
            }
        } else {
            errorMessage.textContent = 'Failed to retrieve recipes. Please try again.';
        }
    } catch (error) {
        console.error("Fetch error:", error);
        errorMessage.textContent = `An error occurred: ${error.message}. Check your input and try again.`;
    } finally {
        loadingDiv.classList.add('hidden');
    }
});

// Helper function to create health indicator
function createIndicator(grade) {
    const grades = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const index = grades.indexOf(grade);
    if (index === -1) return '';

    const leftPosition = ((index * 2 + 1) / (grades.length * 2)) * 100;

    const segmentColor = {
        'A': '#16a34a', 'B': '#22c55e', 'C': '#eab308', 'D': '#f97316',
        'E': '#ef4444', 'F': '#dc2626', 'G': '#b91c1c'
    };
    return `<div class="health-indicator-circle" style="left: ${leftPosition}%; border-color: ${segmentColor[grade]}; color: ${segmentColor[grade]};">${grade}</div>`;
}

// Helper function to convert markdown to HTML
function formatMarkdownToHtml(markdown) {
    let html = markdown;
    html = html.replace(/^#+\s(.*?)$/gm, '<h3>$1</h3>');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    const lines = html.split('\n');
    let formattedLines = [];
    let inList = false;
    let listType = '';

    for (const line of lines) {
        const trimmedLine = line.trim();
        const isListItem = trimmedLine.match(/^(\*|\d\.)\s/);

        if (isListItem) {
            if (!inList) {
                listType = trimmedLine.startsWith('*') ? 'ul' : 'ol';
                formattedLines.push(`<${listType}>`);
                inList = true;
            }
            formattedLines.push(`<li>${trimmedLine.substring(isListItem[0].length)}</li>`);
        } else {
            if (inList) {
                formattedLines.push(`</${listType}>`);
                inList = false;
            }
            if (trimmedLine) {
                if (trimmedLine.startsWith('|') && trimmedLine.lastIndexOf('|') > 0) {
                    continue;
                }

                if (!trimmedLine.match(/^<h\d>.*<\/h\d>$/)) {
                    formattedLines.push(`<p>${trimmedLine}</p>`);
                } else {
                    formattedLines.push(trimmedLine);
                }
            }
        }
    }
    if (inList) {
        formattedLines.push(`</${listType}>`);
    }
    html = formattedLines.join('');

    html = html.replace(/<p><h3>/g, '<h3>').replace(/<\/h3><\/p>/g, '</h3>');

    return html;
}

// Helper function to convert file to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
}
