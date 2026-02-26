// Game themes
const themes = {
    animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦'],
    fruits: ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🍍', '🥝', '🥥', '🥑', '🍆', '🥕'],
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗']
};

// Game state
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let timer = 0;
let timerInterval = null;
let isGameActive = false;
let currentGridSize = 4;
let currentTheme = 'animals';

// DOM elements
const gameBoard = document.getElementById('gameBoard');
const timerDisplay = document.getElementById('timer');
const movesDisplay = document.getElementById('moves');
const bestScoreDisplay = document.getElementById('bestScore');
const themeSelect = document.getElementById('theme');
const gridSizeSelect = document.getElementById('gridSize');
const newGameBtn = document.getElementById('newGameBtn');
const winModal = document.getElementById('winModal');
const playAgainBtn = document.getElementById('playAgainBtn');
const finalTimeDisplay = document.getElementById('finalTime');
const finalMovesDisplay = document.getElementById('finalMoves');

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    loadBestScore();
    initGame();
});

// Event listeners
newGameBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', () => {
    hideWinModal();
    initGame();
});

themeSelect.addEventListener('change', (e) => {
    currentTheme = e.target.value;
    initGame();
});

gridSizeSelect.addEventListener('change', (e) => {
    currentGridSize = parseInt(e.target.value);
    initGame();
});

function initGame() {
    // Reset game state
    clearInterval(timerInterval);
    timer = 0;
    moves = 0;
    matchedPairs = 0;
    flippedCards = [];
    isGameActive = true;
    
    // Update display
    updateTimerDisplay();
    movesDisplay.textContent = '0';
    loadBestScore();
    
    // Setup grid
    gameBoard.className = `game-board grid-${currentGridSize}`;
    
    // Generate cards
    const totalCards = currentGridSize * currentGridSize;
    const pairsNeeded = totalCards / 2;
    const themeIcons = themes[currentTheme];
    
    // Select random icons for the pairs
    const selectedIcons = [];
    const shuffledTheme = [...themeIcons].sort(() => Math.random() - 0.5);
    for (let i = 0; i < pairsNeeded; i++) {
        selectedIcons.push(shuffledTheme[i % shuffledTheme.length]);
    }
    
    // Create pairs and shuffle
    cards = [...selectedIcons, ...selectedIcons]
        .sort(() => Math.random() - 0.5)
        .map((icon, index) => ({
            id: index,
            icon: icon,
            isFlipped: false,
            isMatched: false
        }));
    
    // Render cards
    renderCards();
    
    // Start timer
    startTimer();
}

function renderCards() {
    gameBoard.innerHTML = '';
    cards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.dataset.index = index;
        cardElement.innerHTML = `<span class="card-content">${card.icon}</span>`;
        cardElement.addEventListener('click', () => handleCardClick(index));
        gameBoard.appendChild(cardElement);
    });
}

function handleCardClick(index) {
    const card = cards[index];
    const cardElement = gameBoard.children[index];
    
    // Ignore if card is already flipped, matched, or two cards are already flipped
    if (!isGameActive || card.isFlipped || card.isMatched || flippedCards.length >= 2) {
        return;
    }
    
    // Flip the card
    card.isFlipped = true;
    cardElement.classList.add('flipped');
    flippedCards.push({ index, card, element: cardElement });
    
    // Check if two cards are flipped
    if (flippedCards.length === 2) {
        moves++;
        movesDisplay.textContent = moves;
        checkMatch();
    }
}

function checkMatch() {
    const [first, second] = flippedCards;
    
    if (first.card.icon === second.card.icon) {
        // Match found
        first.card.isMatched = true;
        second.card.isMatched = true;
        first.element.classList.add('matched');
        second.element.classList.add('matched');
        first.element.classList.remove('flipped');
        second.element.classList.remove('flipped');
        
        matchedPairs++;
        flippedCards = [];
        
        // Check win condition
        if (matchedPairs === cards.length / 2) {
            handleWin();
        }
    } else {
        // No match - flip back after delay
        setTimeout(() => {
            first.card.isFlipped = false;
            second.card.isFlipped = false;
            first.element.classList.remove('flipped');
            second.element.classList.remove('flipped');
            flippedCards = [];
        }, 1000);
    }
}

function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        updateTimerDisplay();
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timer / 60).toString().padStart(2, '0');
    const seconds = (timer % 60).toString().padStart(2, '0');
    timerDisplay.textContent = `${minutes}:${seconds}`;
}

function handleWin() {
    clearInterval(timerInterval);
    isGameActive = false;
    
    // Save best score
    saveBestScore();
    
    // Show win modal
    finalTimeDisplay.textContent = timerDisplay.textContent;
    finalMovesDisplay.textContent = moves;
    showWinModal();
}

function showWinModal() {
    winModal.classList.remove('hidden');
}

function hideWinModal() {
    winModal.classList.add('hidden');
}

function getBestScoreKey() {
    return `memoryGame_best_${currentTheme}_${currentGridSize}x${currentGridSize}`;
}

function saveBestScore() {
    const key = getBestScoreKey();
    const currentBest = localStorage.getItem(key);
    const score = { moves, time: timer, date: new Date().toISOString() };
    
    if (!currentBest) {
        localStorage.setItem(key, JSON.stringify(score));
    } else {
        const best = JSON.parse(currentBest);
        // Better score = fewer moves, or same moves but less time
        if (moves < best.moves || (moves === best.moves && timer < best.time)) {
            localStorage.setItem(key, JSON.stringify(score));
        }
    }
}

function loadBestScore() {
    const key = getBestScoreKey();
    const best = localStorage.getItem(key);
    
    if (best) {
        const score = JSON.parse(best);
        bestScoreDisplay.textContent = `${score.moves} moves`;
    } else {
        bestScoreDisplay.textContent = '-';
    }
}