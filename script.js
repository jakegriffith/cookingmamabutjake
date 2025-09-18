// Game state
let gameState = {
    currentQuestion: 0,
    selectedChoice: 0,
    ingredients: [],
    isGameStarted: false,
    isGameComplete: false
};

// Voice recipe questions with filler content
const voiceRecipeQuestions = [
    {
        question: "Tempo: the rate or speed at which Jake speaks.",
        choices: ["Typically fast, his words are often trying to catch up with his thoughts.", "Slow as molasses"]
    },
    {
        question: "Rhythm: the beat of Jake's speech and his stress patterns.",
        choices: ["Jake's rhythm when telling stories often operates like a wave, the info and tension build slowly before rolling over into a lot of energy and action and it is slowly pulled back to a state of tension again.", "BOOM BAP TI TI TI DUM DUM DUM BOOM SLAM KACHOW"]
    },
    {
        question: "Articulation",
        choices: ["A bit lazy at times, people often tell him that he is mumbling. Jake used to have a hard time getting his lips better involved in forming words.", "It's typically pretty clear, it often goes in and out like rhythm. He will often let the words run into each other in order to reach the end of the thought."]
    },
    {
        question: "Select as many as apply:",
        type: "checkbox",
        choices: [
            "Say's Want like Won't (something)",
            "Struggles a bit with I/e substitutions in words like pen. (Southern)",
            "Florida (indistinguishable dialect)",
            "Orange (indistinguishable dialect)",
            "Long Island (indistinguishable)",
            "Cooking Jake is French",
            "Massachusetts",
            "SIAS SIERE SIAS SIERE"
        ],
        selectedChoices: []
    },
    {
        question: "Pitch",
        choices: ["The pitch at which he talks sits a little higher in his range.", "His voice is a little higher, and his voice sits in the middle of his range."]
    },
    {
        question: "Volume",
        choices: ["His voice fills the space and adapts fairly well to other environments.", "That dude just yells and yells."]
    },
    {
        question: "Quality: the \"core\" of your sound",
        choices: ["Somewhere between a viola and a trumpet.", "Words float atop the water and bob like their in a wave pool"]
    },
    {
        question: "Word Choice - your own unique vocabulary",
        type: "checkbox",
        choices: [
            "Word",
            "I don't know (bad habit!)",
            "Fun idioms and analogies",
            "A bad British accent that appears from time to time",
            "Harry Potter spells but as slang words",
            "Sailer talk",
            "The Devil's Beating His Wife",
            "Blimme!"
        ],
        selectedChoices: []
    },
    {
        question: "Non-Verbals - Noises and Sounds",
        choices: ["Tennis Player grunts to indicate things", "Little hums to fill the silence"]
    },
    {
        question: "Oral Posture",
        choices: ["Still a bit confused by this, but when he is around his parents he slips into more a southern accent.", "The energy of telling a story and speaking in his family brings them all up in their higher register. His family loves to live higher in pitch and just throw the words out to the world."]
    }
];

// DOM elements
const questionText = document.getElementById('questionText');
const choicesContainer = document.getElementById('choices');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const cookingPot = document.getElementById('cookingPot');
const potContents = document.getElementById('potContents');
const ingredientList = document.querySelector('.ingredient-list');
const btnA = document.getElementById('btnA');
const btnB = document.getElementById('btnB');
const dPadUp = document.querySelector('.d-pad-up');
const dPadDown = document.querySelector('.d-pad-down');

// Initialize game
function initGame() {
    updateDisplay();
    setupEventListeners();
    playStartSound();
}

// Setup event listeners
function setupEventListeners() {
    // A button - select/confirm
    btnA.addEventListener('click', handleAButton);
    
    // B button - back/cancel (for future use)
    btnB.addEventListener('click', handleBButton);
    
    // D-pad navigation
    dPadUp.addEventListener('click', () => navigateChoices(-1));
    dPadDown.addEventListener('click', () => navigateChoices(1));
    
    // Keyboard controls
    document.addEventListener('keydown', handleKeyboard);
    
    // Choice clicking
    choicesContainer.addEventListener('click', handleChoiceClick);
}

// Handle A button press
function handleAButton() {
    if (!gameState.isGameStarted) {
        startGame();
    } else if (gameState.isGameComplete) {
        resetGame();
    } else {
        const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
        if (currentQ.type === 'checkbox') {
            // For checkbox questions, A toggles the current selection
            toggleCheckboxChoice(gameState.selectedChoice);
        } else {
            // For regular questions, A selects and proceeds
            selectCurrentChoice();
        }
    }
    playButtonSound();
}

// Handle B button press
function handleBButton() {
    const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
    if (currentQ && currentQ.type === 'checkbox') {
        // For checkbox questions, B proceeds to next question
        proceedFromCheckbox();
    }
    playButtonSound();
}

// Handle keyboard input
function handleKeyboard(event) {
    switch(event.key) {
        case 'Enter':
        case ' ':
            handleAButton();
            break;
        case 'ArrowUp':
            navigateChoices(-1);
            break;
        case 'ArrowDown':
            navigateChoices(1);
            break;
        case 'Escape':
            handleBButton();
            break;
    }
}

// Navigate through choices
function navigateChoices(direction) {
    if (!gameState.isGameStarted || gameState.isGameComplete) return;
    
    const choices = document.querySelectorAll('.choice');
    if (choices.length === 0) return;
    
    // Remove current selection
    choices[gameState.selectedChoice].classList.remove('selected');
    
    // Update selection
    gameState.selectedChoice += direction;
    if (gameState.selectedChoice < 0) {
        gameState.selectedChoice = choices.length - 1;
    } else if (gameState.selectedChoice >= choices.length) {
        gameState.selectedChoice = 0;
    }
    
    // Add new selection
    choices[gameState.selectedChoice].classList.add('selected');
    
    // Scroll the selected choice into view
    choices[gameState.selectedChoice].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
    });
    
    playNavigateSound();
}

// Handle choice clicking
function handleChoiceClick(event) {
    // Find the closest choice element (handles clicking on child elements)
    const choiceElement = event.target.closest('.choice');
    if (choiceElement) {
        const choiceData = choiceElement.dataset.choice;
        
        // Handle continue button specially
        if (choiceData === 'continue') {
            const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
            if (currentQ.type === 'checkbox') {
                proceedFromCheckbox();
            }
            return;
        }
        
        const choiceIndex = parseInt(choiceData);
        const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
        
        if (currentQ.type === 'checkbox') {
            // Toggle checkbox selection
            toggleCheckboxChoice(choiceIndex);
        } else {
            // Regular single choice selection
            gameState.selectedChoice = choiceIndex;
            updateChoiceSelection();
            selectCurrentChoice();
        }
    }
}

// Start the game
function startGame() {
    gameState.isGameStarted = true;
    gameState.currentQuestion = 0; // Start from question 1
    gameState.ingredients = [];
    gameState.selectedChoice = 0;
    updateDisplay();
    startCooking();
}

// Select current choice and move to next question
function selectCurrentChoice() {
    if (gameState.currentQuestion >= voiceRecipeQuestions.length) return;
    
    const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
    const selectedIngredient = currentQ.choices[gameState.selectedChoice];
    
    // Add ingredient to the pot
    addIngredient(selectedIngredient);
    
    // Move to next question
    gameState.currentQuestion++;
    gameState.selectedChoice = 0;
    
    // Check if game is complete
    if (gameState.currentQuestion >= voiceRecipeQuestions.length) {
        completeGame();
    } else {
        updateDisplay();
    }
    
    playSelectSound();
}

// Add ingredient to the cooking pot
function addIngredient(ingredient) {
    gameState.ingredients.push(ingredient);
    
    // Update ingredient list display
    const ingredientItem = document.createElement('div');
    ingredientItem.className = 'ingredient-item';
    ingredientItem.textContent = ingredient;
    ingredientList.appendChild(ingredientItem);
    
    // Update progress
    updateProgress();
    
    // Trigger p5.js animation
    if (typeof onIngredientAdded === 'function') {
        onIngredientAdded(ingredient);
    }
}

// Update progress bar
function updateProgress() {
    const progress = (gameState.ingredients.length / voiceRecipeQuestions.length) * 100;
    progressFill.style.width = `${progress}%`;
    progressText.textContent = `Ingredients: ${gameState.ingredients.length}/10`;
}

// Update display based on current game state
function updateDisplay() {
    if (!gameState.isGameStarted) {
        showWelcomeScreen();
    } else if (gameState.isGameComplete) {
        showCompletionScreen();
    } else {
        showCurrentQuestion();
    }
}

// Show welcome screen
function showWelcomeScreen() {
    questionText.textContent = "Welcome to Cooking Jake! Ready to cook up a new voice?";
    choicesContainer.innerHTML = '<div class="choice selected" data-choice="0">Press A to Start!</div>';
    progressText.textContent = "Ingredients: 0/10";
    progressFill.style.width = "0%";
}

// Show current question
function showCurrentQuestion() {
    const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
    questionText.textContent = currentQ.question;
    
    // Create choice elements
    choicesContainer.innerHTML = '';
    
    if (currentQ.type === 'checkbox') {
        // Special handling for checkbox questions
        choicesContainer.classList.add('checkbox-grid');
        
        currentQ.choices.forEach((choice, index) => {
            const choiceElement = document.createElement('div');
            choiceElement.className = 'choice checkbox-choice';
            choiceElement.dataset.choice = index;
            
            // Add checkbox indicator
            const checkbox = document.createElement('span');
            checkbox.className = 'checkbox';
            checkbox.textContent = currentQ.selectedChoices.includes(index) ? '☑' : '☐';
            
            const text = document.createElement('span');
            text.className = 'choice-text';
            text.textContent = choice;
            
            choiceElement.appendChild(checkbox);
            choiceElement.appendChild(text);
            
            if (index === gameState.selectedChoice) {
                choiceElement.classList.add('selected');
            }
            
            if (currentQ.selectedChoices.includes(index)) {
                choiceElement.classList.add('checked');
            }
            
            choicesContainer.appendChild(choiceElement);
        });
        
        // Add continue button for checkbox questions
        const continueButton = document.createElement('div');
        continueButton.className = 'choice continue-btn';
        continueButton.dataset.choice = 'continue';
        continueButton.textContent = 'Continue (Press B)';
        choicesContainer.appendChild(continueButton);
        
    } else {
        // Regular single choice questions
        choicesContainer.classList.remove('checkbox-grid');
        
        currentQ.choices.forEach((choice, index) => {
            const choiceElement = document.createElement('div');
            choiceElement.className = 'choice';
            choiceElement.dataset.choice = index;
            choiceElement.textContent = choice;
            
            if (index === gameState.selectedChoice) {
                choiceElement.classList.add('selected');
            }
            
            choicesContainer.appendChild(choiceElement);
        });
    }
}

// Show completion screen
function showCompletionScreen() {
    questionText.textContent = "🎉 Jake's voice is ready! The perfect recipe has been cooked!";
    choicesContainer.innerHTML = '<div class="choice selected" data-choice="0">Press A to Cook Again!</div>';
    
    // Show final cooking effect
    cookingPot.classList.add('pot-bubbling');
    potContents.style.background = 'linear-gradient(45deg, #ff6b35, #f7931e, #ffeb3b, #4caf50)';
}

// Complete the game
function completeGame() {
    gameState.isGameComplete = true;
    updateDisplay();
    playCompletionSound();
    
    // Celebrate with extra effects
    setTimeout(() => {
        const jakeImage = document.getElementById('jakeImage');
        jakeImage.style.transform = 'scale(1.2) rotate(5deg)';
        jakeImage.style.filter = 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3)) brightness(1.2) saturate(1.3)';
        setTimeout(() => {
            jakeImage.style.transform = 'scale(1) rotate(0deg)';
            jakeImage.style.filter = 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))';
        }, 3000);
    }, 500);
}

// Reset game for replay
function resetGame() {
    gameState = {
        currentQuestion: 0,
        selectedChoice: 0,
        ingredients: [],
        isGameStarted: false,
        isGameComplete: false
    };
    
    // Reset visual elements
    ingredientList.innerHTML = '';
    cookingPot.classList.remove('pot-bubbling');
    potContents.style.background = '#ffeb3b';
    const jakeImage = document.getElementById('jakeImage');
    if (jakeImage) {
        jakeImage.style.transform = 'scale(1) rotate(0deg)';
        jakeImage.style.filter = 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))';
    }
    
    updateDisplay();
}

// Update choice selection visual
function updateChoiceSelection() {
    const choices = document.querySelectorAll('.choice');
    choices.forEach((choice, index) => {
        choice.classList.toggle('selected', index === gameState.selectedChoice);
    });
}

// Toggle checkbox choice selection
function toggleCheckboxChoice(choiceIndex) {
    const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
    const selectedChoices = currentQ.selectedChoices;
    
    // Toggle the choice
    const existingIndex = selectedChoices.indexOf(choiceIndex);
    if (existingIndex > -1) {
        selectedChoices.splice(existingIndex, 1);
    } else {
        selectedChoices.push(choiceIndex);
    }
    
    // Update visual display
    updateCheckboxDisplay();
    playNavigateSound();
}

// Update checkbox display
function updateCheckboxDisplay() {
    const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
    const choices = document.querySelectorAll('.choice');
    
    choices.forEach((choice, index) => {
        const isChecked = currentQ.selectedChoices.includes(index);
        choice.classList.toggle('checked', isChecked);
        
        // Update checkbox visual indicator
        const checkbox = choice.querySelector('.checkbox');
        if (checkbox) {
            checkbox.textContent = isChecked ? '☑' : '☐';
        }
    });
}

// Handle A button for checkbox questions
function handleCheckboxAButton() {
    const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
    
    if (currentQ.type === 'checkbox') {
        // Toggle current selection
        toggleCheckboxChoice(gameState.selectedChoice);
    }
}

// Proceed to next question from checkbox
function proceedFromCheckbox() {
    const currentQ = voiceRecipeQuestions[gameState.currentQuestion];
    const selectedChoices = currentQ.selectedChoices;
    
    // Add all selected ingredients
    selectedChoices.forEach(choiceIndex => {
        const ingredient = currentQ.choices[choiceIndex];
        addIngredient(ingredient);
    });
    
    // Move to next question
    gameState.currentQuestion++;
    gameState.selectedChoice = 0;
    
    // Check if game is complete
    if (gameState.currentQuestion >= voiceRecipeQuestions.length) {
        completeGame();
    } else {
        updateDisplay();
    }
    
    playSelectSound();
}

// Start cooking animation
function startCooking() {
    cookingPot.classList.add('pot-bubbling');
    setTimeout(() => {
        cookingPot.classList.remove('pot-bubbling');
    }, 1000);
}

// Sound effects (simple beep sounds using Web Audio API)
function playButtonSound() {
    playTone(800, 100);
}

function playNavigateSound() {
    playTone(600, 50);
}

function playSelectSound() {
    playTone(1000, 150);
}

function playStartSound() {
    playTone(400, 200);
    setTimeout(() => playTone(600, 200), 100);
    setTimeout(() => playTone(800, 200), 200);
}

function playCompletionSound() {
    const notes = [523, 659, 784, 1047]; // C, E, G, C
    notes.forEach((note, index) => {
        setTimeout(() => playTone(note, 300), index * 150);
    });
}

function playTone(frequency, duration) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (error) {
        // Fallback for browsers that don't support Web Audio API
        console.log('Audio not supported');
    }
}

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', initGame);
