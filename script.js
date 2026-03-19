// --- Predefined Data ---
const TOPICS_DATA = {
    "black hole": "A region of spacetime where gravity is so strong that nothing—no particles or even electromagnetic radiation such as light—can escape from it.",
    "gravity": "The force by which a planet or other body draws objects toward its center. The force of gravity keeps all of the planets in orbit around the sun.",
    "supernova": "A powerful and luminous stellar explosion. This transient astronomical event occurs during the last evolutionary stages of a massive star.",
    "nebula": "An enormous cloud of dust and gas in space. Some nebulae come from the gas and dust thrown out by the explosion of a dying star.",
    "galaxy": "A huge collection of gas, dust, and billions of stars and their solar systems, all held together by gravity.",
    "javascript": "A high-level, often just-in-time compiled language that conforms to the ECMAScript specification. It's the engine of the modern web!",
    "pomodoro": "A time management method that uses a timer to break work into intervals, traditionally 25 minutes in length, separated by short breaks."
};

const QUIZ_DATA = [
    {
        question: "Which force keeps the planets in orbit around the Sun?",
        options: ["Magnetism", "Gravity", "Friction", "Electricity"],
        correct: 1
    },
    {
        question: "What is a huge collection of stars, gas, and dust called?",
        options: ["Solar System", "Galaxy", "Nebula", "Black Hole"],
        correct: 1
    },
    {
        question: "In the Pomodoro technique, how long is a standard study session?",
        options: ["10 minutes", "50 minutes", "25 minutes", "60 minutes"],
        correct: 2
    },
    {
        question: "Which of these cannot escape a Black Hole?",
        options: ["Sound", "Rocks", "Light", "Radio waves"],
        correct: 2
    }
];

// --- App State ---
let state = {
    score: parseInt(localStorage.getItem('study-buddy-score')) || 0,
    topicsExplored: parseInt(localStorage.getItem('study-buddy-topics')) || 0,
    currentQuizIndex: 0,
    timerSeconds: 25 * 60,
    timerActive: false,
    timerInterval: null,
    isBreak: false
};

// --- DOM Elements ---
const overlay = document.getElementById('modal-overlay');
const modalBody = document.getElementById('modal-body');
const closeModal = document.getElementById('close-modal');
const miniScore = document.getElementById('mini-score');
const miniTopics = document.getElementById('mini-topics');

// --- Initialization ---
function init() {
    updateMiniStats();
    setupEventListeners();
    generateStars();
}

function updateMiniStats() {
    miniScore.innerText = state.score;
    miniTopics.innerText = state.topicsExplored;
    localStorage.setItem('study-buddy-score', state.score);
    localStorage.setItem('study-buddy-topics', state.topicsExplored);
}

function setupEventListeners() {
    document.getElementById('obj-explainer').addEventListener('click', () => openFeature('explainer'));
    document.getElementById('obj-quiz').addEventListener('click', () => openFeature('quiz'));
    document.getElementById('obj-timer').addEventListener('click', () => openFeature('timer'));
    document.getElementById('obj-tracker').addEventListener('click', () => openFeature('tracker'));

    closeModal.addEventListener('click', () => {
        overlay.classList.add('hidden');
    });

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.add('hidden');
    });
}

// Generate stars for the background
function generateStars() {
    const starContainers = ['stars', 'stars2', 'stars3'];
    starContainers.forEach((id, index) => {
        const container = document.getElementById(id);
        let shadows = [];
        const count = index === 0 ? 100 : (index === 1 ? 50 : 30);
        const size = index + 1;
        
        for (let i = 0; i < count; i++) {
            const x = Math.floor(Math.random() * 2000);
            const y = Math.floor(Math.random() * 2000);
            shadows.push(`${x}px ${y}px #FFF`);
        }
        
        container.style.boxShadow = shadows.join(', ');
        container.style.width = `${size}px`;
        container.style.height = `${size}px`;
    });
}

// --- Feature Controllers ---
function openFeature(feature) {
    overlay.classList.remove('hidden');
    modalBody.innerHTML = ''; // Clear previous content

    switch (feature) {
        case 'explainer':
            renderExplainer();
            break;
        case 'quiz':
            state.currentQuizIndex = 0;
            renderQuiz();
            break;
        case 'timer':
            renderTimer();
            break;
        case 'tracker':
            renderTracker();
            break;
    }
}

// --- Topic Explainer ---
function renderExplainer() {
    modalBody.innerHTML = `
        <div class="feature-container">
            <h2>Topic Explainer 📖</h2>
            <div class="search-group">
                <input type="text" id="topic-input" placeholder="Type a topic (e.g. Gravity, Nebula)...">
                <button class="primary" id="search-btn">Explore</button>
            </div>
            <div id="explainer-result" class="result-area">
                <p class="placeholder">Search for a topic to learn more about the universe.</p>
            </div>
        </div>
    `;

    document.getElementById('search-btn').addEventListener('click', handleSearch);
    document.getElementById('topic-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
}

function handleSearch() {
    const input = document.getElementById('topic-input').value.toLowerCase().trim();
    const resultArea = document.getElementById('explainer-result');
    
    if (TOPICS_DATA[input]) {
        resultArea.innerHTML = `
            <div class="card anima-fade-in">
                <h3>${input.toUpperCase()}</h3>
                <p>${TOPICS_DATA[input]}</p>
            </div>
        `;
        state.topicsExplored++;
        updateMiniStats();
    } else {
        resultArea.innerHTML = `<p class='error'>Topic not found. Try 'Gravity', 'Nebula', or 'Black Hole'.</p>`;
    }
}

// --- Quiz Planet ---
function renderQuiz() {
    const q = QUIZ_DATA[state.currentQuizIndex];
    if (!q) {
        modalBody.innerHTML = `
            <div class="feature-container text-center">
                <h2>Quiz Complete! 🪐</h2>
                <p>Great job explorer! You've finished this round.</p>
                <div class="final-score">${state.score}</div>
                <button class="primary" onclick="openFeature('quiz')">Restart Quiz</button>
            </div>
        `;
        return;
    }

    modalBody.innerHTML = `
        <div class="feature-container">
            <h2>Quiz Planet 🪐</h2>
            <p class="quiz-info">Question ${state.currentQuizIndex + 1} of ${QUIZ_DATA.length}</p>
            <h3 class="quiz-question">${q.question}</h3>
            <div class="quiz-options">
                ${q.options.map((opt, i) => `
                    <button class="option-btn" data-index="${i}">${opt}</button>
                `).join('')}
            </div>
        </div>
    `;

    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const selected = parseInt(e.target.dataset.index);
            if (selected === q.correct) {
                e.target.classList.add('correct');
                state.score += 10;
                updateMiniStats();
            } else {
                e.target.classList.add('wrong');
            }
            
            setTimeout(() => {
                state.currentQuizIndex++;
                renderQuiz();
            }, 1000);
        });
    });
}

// --- Study Timer ---
function renderTimer() {
    modalBody.innerHTML = `
        <div class="feature-container text-center">
            <h2>Study Timer ⏲️</h2>
            <div class="timer-display" id="timer-text">${formatTime(state.timerSeconds)}</div>
            <p id="timer-status">${state.isBreak ? 'Break Time!' : 'Focus Session'}</p>
            <div class="timer-controls">
                <button class="primary" id="timer-toggle">${state.timerActive ? 'Pause' : 'Start'}</button>
                <button class="primary" id="timer-reset">Reset</button>
            </div>
        </div>
    `;

    document.getElementById('timer-toggle').addEventListener('click', toggleTimer);
    document.getElementById('timer-reset').addEventListener('click', resetTimer);
}

function formatTime(s) {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function toggleTimer() {
    if (state.timerActive) {
        clearInterval(state.timerInterval);
        state.timerActive = false;
    } else {
        state.timerActive = true;
        state.timerInterval = setInterval(() => {
            state.timerSeconds--;
            document.getElementById('timer-text').innerText = formatTime(state.timerSeconds);
            if (state.timerSeconds <= 0) {
                clearInterval(state.timerInterval);
                state.timerActive = false;
                state.isBreak = !state.isBreak;
                state.timerSeconds = state.isBreak ? 5 * 60 : 25 * 60;
                alert(state.isBreak ? "Time for a break!" : "Back to work!");
                renderTimer();
            }
        }, 1000);
    }
    renderTimer();
}

function resetTimer() {
    clearInterval(state.timerInterval);
    state.timerActive = false;
    state.isBreak = false;
    state.timerSeconds = 25 * 60;
    renderTimer();
}

// --- Progress Tracker ---
function renderTracker() {
    modalBody.innerHTML = `
        <div class="feature-container">
            <h2>Progress Tracker ⭐</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <span class="label">Knowledge Points</span>
                    <span class="value">${state.score}</span>
                </div>
                <div class="stat-card">
                    <span class="label">Topics Explored</span>
                    <span class="value">${state.topicsExplored}</span>
                </div>
            </div>
            <button class="primary" id="reset-progress" style="margin-top: 2rem; background: #e74c3c;">Reset All Progress</button>
        </div>
    `;

    document.getElementById('reset-progress').addEventListener('click', () => {
        if (confirm("Are you sure you want to reset your space journey?")) {
            state.score = 0;
            state.topicsExplored = 0;
            updateMiniStats();
            renderTracker();
        }
    });
}

// Init call
init();



