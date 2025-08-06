// ===== APPLICATION STATE =====
const AppState = {
    currentUser: null,
    isAnalyzing: false,
    currentResults: null,
    theme: 'light'
};

// ===== DOM ELEMENTS =====
const Elements = {
    // Navigation & Theme
    themeToggle: null,
    authButtons: null,
    
    // Hero Section
    heroSection: null,
    getStartedBtn: null,
    learnMoreBtn: null,
    
    // Analysis Section
    analysisSection: null,
    analysisForm: null,
    commentInput: null,
    charCount: null,
    analyzeBtn: null,
    spinner: null,
    
    // Results
    inputCard: null,
    resultsCard: null,
    resultsContainer: null,
    overallScore: null,
    languageBadge: null,
    
    // Action Buttons
    newAnalysisBtn: null,
    copyBtn: null,
    shareBtn: null,
    
    // Modals
    loginModal: null,
    registerModal: null,
    profileModal: null,
    closeModals: null,
    
    // Forms
    loginForm: null,
    registerForm: null,
    
    // Toast
    toastContainer: null
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    initializeEventListeners();
    initializeTheme();
    checkAuthStatus();
    
    // Show hero section by default
    showHeroSection();
});

function initializeElements() {
    // Cache all DOM elements
    Elements.themeToggle = document.getElementById('themeToggle');
    Elements.authButtons = document.getElementById('auth-buttons');
    
    Elements.heroSection = document.getElementById('heroSection');
    Elements.getStartedBtn = document.getElementById('getStartedBtn');
    Elements.learnMoreBtn = document.getElementById('learnMoreBtn');
    
    Elements.analysisSection = document.getElementById('analysisSection');
    Elements.analysisForm = document.getElementById('analysisForm');
    Elements.commentInput = document.getElementById('commentInput');
    Elements.charCount = document.getElementById('charCount');
    Elements.analyzeBtn = document.getElementById('analyzeBtn');
    Elements.spinner = document.getElementById('spinner');
    
    Elements.inputCard = document.getElementById('inputCard');
    Elements.resultsCard = document.getElementById('resultsCard');
    Elements.resultsContainer = document.getElementById('resultsContainer');
    Elements.overallScore = document.getElementById('overallScore');
    Elements.languageBadge = document.getElementById('languageBadge');
    
    Elements.newAnalysisBtn = document.getElementById('newAnalysisBtn');
    Elements.copyBtn = document.getElementById('copyBtn');
    Elements.shareBtn = document.getElementById('shareBtn');
    
    Elements.loginModal = document.getElementById('loginModal');
    Elements.registerModal = document.getElementById('registerModal');
    Elements.profileModal = document.getElementById('profileModal');
    Elements.closeModals = document.querySelectorAll('.close-modal');
    
    Elements.loginForm = document.getElementById('loginForm');
    Elements.registerForm = document.getElementById('registerForm');
    
    Elements.toastContainer = document.getElementById('toast-container');
}

function initializeEventListeners() {
    // Theme toggle
    if (Elements.themeToggle) {
        Elements.themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Hero section
    if (Elements.getStartedBtn) {
        Elements.getStartedBtn.addEventListener('click', showAnalysisSection);
    }
    
    if (Elements.learnMoreBtn) {
        Elements.learnMoreBtn.addEventListener('click', scrollToAnalysis);
    }
    
    // Analysis form
    if (Elements.analysisForm) {
        Elements.analysisForm.addEventListener('submit', handleAnalysisSubmit);
    }
    
    if (Elements.commentInput) {
        Elements.commentInput.addEventListener('input', updateCharCount);
        Elements.commentInput.addEventListener('input', validateInput);
    }
    
    // Action buttons
    if (Elements.newAnalysisBtn) {
        Elements.newAnalysisBtn.addEventListener('click', resetAnalysis);
    }
    
    if (Elements.copyBtn) {
        Elements.copyBtn.addEventListener('click', copyResults);
    }
    
    if (Elements.shareBtn) {
        Elements.shareBtn.addEventListener('click', shareResults);
    }
    
    // Modal controls
    Elements.closeModals.forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    
    // Modal overlay clicks
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
            closeAllModals();
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);
    
    // Form submissions
    if (Elements.loginForm) {
        Elements.loginForm.addEventListener('submit', handleLogin);
    }
    
    if (Elements.registerForm) {
        Elements.registerForm.addEventListener('submit', handleRegister);
    }
}

// ===== THEME MANAGEMENT =====
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 
                     (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    
    setTheme(savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    setTheme(newTheme);
    updateThemeIcon(newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Add smooth transition
    document.documentElement.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    setTimeout(() => {
        document.documentElement.style.transition = '';
    }, 300);
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    AppState.theme = theme;
}

function updateThemeIcon(theme) {
    if (!Elements.themeToggle) return;
    
    const moonIcon = Elements.themeToggle.querySelector('.fa-moon');
    const sunIcon = Elements.themeToggle.querySelector('.fa-sun');
    
    if (theme === 'dark') {
        moonIcon?.classList.add('hidden');
        sunIcon?.classList.remove('hidden');
        Elements.themeToggle.setAttribute('aria-label', 'Switch to light mode');
    } else {
        sunIcon?.classList.add('hidden');
        moonIcon?.classList.remove('hidden');
        Elements.themeToggle.setAttribute('aria-label', 'Switch to dark mode');
    }
}

// ===== NAVIGATION =====
function showHeroSection() {
    Elements.heroSection?.classList.remove('hidden');
    Elements.analysisSection?.classList.add('hidden');
    
    // Reset analysis state
    resetAnalysisState();
}

function showAnalysisSection() {
    Elements.heroSection?.classList.add('hidden');
    Elements.analysisSection?.classList.remove('hidden');
    
    // Focus on input for better UX
    setTimeout(() => {
        Elements.commentInput?.focus();
    }, 300);
}

function scrollToAnalysis() {
    showAnalysisSection();
    Elements.analysisSection?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
    });
}

// ===== INPUT HANDLING =====
function updateCharCount() {
    if (!Elements.commentInput || !Elements.charCount) return;
    
    const count = Elements.commentInput.value.length;
    const maxLength = 1000;
    
    Elements.charCount.textContent = count;
    
    // Update styling based on character count
    const percentage = (count / maxLength) * 100;
    
    if (percentage >= 90) {
        Elements.charCount.style.color = 'var(--error-color)';
    } else if (percentage >= 75) {
        Elements.charCount.style.color = 'var(--warning-color)';
    } else {
        Elements.charCount.style.color = 'var(--text-tertiary)';
    }
}

function validateInput() {
    if (!Elements.commentInput || !Elements.analyzeBtn) return;
    
    const text = Elements.commentInput.value.trim();
    const isValid = text.length > 0 && text.length <= 1000;
    
    Elements.analyzeBtn.disabled = !isValid;
    
    // Update input styling
    if (text.length > 1000) {
        Elements.commentInput.style.borderColor = 'var(--error-color)';
    } else {
        Elements.commentInput.style.borderColor = '';
    }
}

// ===== ANALYSIS HANDLING =====
async function handleAnalysisSubmit(e) {
    e.preventDefault();
    
    if (AppState.isAnalyzing) return;
    
    const comment = Elements.commentInput?.value.trim();
    
    if (!comment) {
        showToast('Please enter a comment to analyze', 'error');
        Elements.commentInput?.focus();
        return;
    }
    
    if (comment.length > 1000) {
        showToast('Comment is too long. Maximum 1000 characters allowed.', 'error');
        return;
    }
    
    await analyzeComment(comment);
}

async function analyzeComment(comment) {
    try {
        setAnalyzingState(true);
        
        // Detect language
        const detectedLanguage = detectLanguage(comment);
        updateLanguageBadge(detectedLanguage);
        
        // Make API request
        const response = await fetch('/api/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ comment }),
            credentials: 'include'
        });
        
        if (response.status === 401) {
            showToast('You must be logged in to analyze comments.', 'error');
            showModal('login');
            return;
        }
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Store results and display
        AppState.currentResults = data;
        displayResults(data);
        
        showToast('Analysis complete!', 'success');
        
    } catch (error) {
        console.error('Analysis error:', error);
        showToast('Analysis failed. Please try again.', 'error');
    } finally {
        setAnalyzingState(false);
    }
}

function setAnalyzingState(isAnalyzing) {
    AppState.isAnalyzing = isAnalyzing;
    
    if (!Elements.analyzeBtn || !Elements.spinner) return;
    
    const btnText = Elements.analyzeBtn.querySelector('.btn-text');
    
    if (isAnalyzing) {
        Elements.analyzeBtn.disabled = true;
        Elements.spinner.classList.remove('hidden');
        if (btnText) btnText.textContent = 'Analyzing...';
        Elements.analyzeBtn.setAttribute('aria-busy', 'true');
    } else {
        Elements.analyzeBtn.disabled = false;
        Elements.spinner.classList.add('hidden');
        if (btnText) btnText.textContent = 'Analyze Comment';
        Elements.analyzeBtn.setAttribute('aria-busy', 'false');
    }
}

function detectLanguage(text) {
    // Enhanced language detection
    const scriptRanges = {
        'Hindi': /[\u0900-\u097F]/,
        'Tamil': /[\u0B80-\u0BFF]/,
        'Telugu': /[\u0C00-\u0C7F]/,
        'Kannada': /[\u0C80-\u0CFF]/,
        'Malayalam': /[\u0D00-\u0D7F]/,
        'Bengali': /[\u0980-\u09FF]/,
        'Gujarati': /[\u0A80-\u0AFF]/,
        'Punjabi': /[\u0A00-\u0A7F]/,
        'Arabic': /[\u0600-\u06FF]/,
        'Chinese': /[\u4e00-\u9fff]/,
        'Japanese': /[\u3040-\u309f\u30a0-\u30ff]/,
        'Korean': /[\uac00-\ud7af]/,
        'Russian': /[\u0400-\u04FF]/,
        'Greek': /[\u0370-\u03FF]/,
        'Hebrew': /[\u0590-\u05FF]/
    };
    
    for (const [lang, regex] of Object.entries(scriptRanges)) {
        if (regex.test(text)) {
            return lang;
        }
    }
    
    return 'English';
}

function updateLanguageBadge(language) {
    if (!Elements.languageBadge) return;
    
    const icon = Elements.languageBadge.querySelector('i');
    const text = Elements.languageBadge.querySelector('span') || Elements.languageBadge;
    
    if (icon && text !== Elements.languageBadge) {
        text.textContent = `Detected: ${language}`;
    } else {
        Elements.languageBadge.innerHTML = `
            <i class="fas fa-language" aria-hidden="true"></i>
            <span>Detected: ${language}</span>
        `;
    }
}

// ===== RESULTS DISPLAY =====
function displayResults(data) {
    if (!Elements.resultsContainer || !Elements.overallScore) return;
    
    // Clear previous results
    Elements.resultsContainer.innerHTML = '';
    
    // Categories to display as progress bars
    const scoreCategories = ['toxic', 'severe_toxic', 'obscene', 'insult', 'identity_hate'];
    const metaFields = ['language_detected', 'model_used', 'binary_abuse_probability', 'binary_safe_probability'];
    
    let totalScore = 0;
    let scoreCount = 0;
    
    // Display score categories
    scoreCategories.forEach(category => {
        if (data[category]) {
            const percentString = data[category];
            const percentValue = parseFloat(percentString.replace('%', ''));
            
            totalScore += percentValue;
            scoreCount++;
            
            const resultItem = createResultItem(category, percentString, percentValue);
            Elements.resultsContainer.appendChild(resultItem);
        }
    });
    
    // Display metadata
    metaFields.forEach(field => {
        if (data[field]) {
            const metaItem = createMetaItem(field, data[field]);
            Elements.resultsContainer.appendChild(metaItem);
        }
    });
    
    // Calculate and display overall score
    const averageScore = scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;
    updateScoreCircle(averageScore);
    
    // Show results
    showResults();
}

function createResultItem(category, percentString, percentValue) {
    const resultItem = document.createElement('div');
    resultItem.className = 'result-item';
    resultItem.setAttribute('role', 'progressbar');
    resultItem.setAttribute('aria-valuenow', percentValue);
    resultItem.setAttribute('aria-valuemin', '0');
    resultItem.setAttribute('aria-valuemax', '100');
    resultItem.setAttribute('aria-label', `${formatCategoryName(category)}: ${percentString}`);
    
    resultItem.innerHTML = `
        <span class="result-label">${formatCategoryName(category)}</span>
        <div class="result-bar-container">
            <div class="result-bar" style="width: 0%; background-color: ${getScoreColor(percentValue)};"></div>
        </div>
        <span class="result-percent">${percentString}</span>
    `;
    
    // Animate the bar
    setTimeout(() => {
        const bar = resultItem.querySelector('.result-bar');
        if (bar) {
            bar.style.width = `${percentValue}%`;
        }
    }, 100);
    
    return resultItem;
}

function createMetaItem(field, value) {
    const metaItem = document.createElement('div');
    metaItem.className = 'result-item';
    metaItem.innerHTML = `
        <span class="result-label">${formatCategoryName(field)}</span>
        <span class="result-percent">${value}</span>
    `;
    return metaItem;
}

function formatCategoryName(category) {
    return category
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function getScoreColor(score) {
    if (score >= 70) return 'var(--error-color)';
    if (score >= 40) return 'var(--warning-color)';
    return 'var(--success-color)';
}

function updateScoreCircle(score) {
    if (!Elements.overallScore) return;
    
    const circleFill = document.querySelector('.circle-fill');
    if (!circleFill) return;
    
    const circumference = 2 * Math.PI * 15.9155;
    const offset = circumference - (score / 100) * circumference;
    
    circleFill.style.strokeDasharray = `${circumference}`;
    circleFill.style.strokeDashoffset = `${circumference}`;
    circleFill.style.stroke = getScoreColor(score);
    
    // Animate the circle
    setTimeout(() => {
        circleFill.style.strokeDashoffset = `${offset}`;
    }, 100);
    
    // Animate the score number
    animateScore(score);
}

function animateScore(targetScore) {
    if (!Elements.overallScore) return;
    
    let currentScore = 0;
    const duration = 1500;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = targetScore / steps;
    
    const timer = setInterval(() => {
        currentScore = Math.min(Math.ceil(currentScore + increment), targetScore);
        Elements.overallScore.textContent = `${currentScore}%`;
        
        if (currentScore >= targetScore) {
            clearInterval(timer);
        }
    }, stepTime);
}

function showResults() {
    Elements.inputCard?.classList.add('hidden');
    Elements.resultsCard?.classList.remove('hidden');
    
    // Scroll to results
    setTimeout(() => {
        Elements.resultsCard?.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }, 100);
}

// ===== RESULT ACTIONS =====
function resetAnalysis() {
    // Reset form
    if (Elements.commentInput) {
        Elements.commentInput.value = '';
        Elements.commentInput.style.borderColor = '';
    }
    
    updateCharCount();
    validateInput();
    
    // Reset state
    resetAnalysisState();
    
    // Show input card
    Elements.inputCard?.classList.remove('hidden');
    Elements.resultsCard?.classList.add('hidden');
    
    // Focus input
    setTimeout(() => {
        Elements.commentInput?.focus();
    }, 100);
}

function resetAnalysisState() {
    AppState.currentResults = null;
    AppState.isAnalyzing = false;
    
    if (Elements.overallScore) {
        Elements.overallScore.textContent = '0%';
    }
    
    if (Elements.resultsContainer) {
        Elements.resultsContainer.innerHTML = '';
    }
}

async function copyResults() {
    if (!AppState.currentResults) {
        showToast('No results to copy', 'error');
        return;
    }
    
    try {
        const results = [];
        const resultItems = document.querySelectorAll('.result-item');
        
        resultItems.forEach(item => {
            const label = item.querySelector('.result-label')?.textContent;
            const percent = item.querySelector('.result-percent')?.textContent;
            if (label && percent) {
                results.push(`${label}: ${percent}`);
            }
        });
        
        const textToCopy = results.join('\n');
        
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(textToCopy);
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = textToCopy;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            textArea.remove();
        }
        
        showToast('Results copied to clipboard!', 'success');
    } catch (error) {
        console.error('Copy failed:', error);
        showToast('Failed to copy results', 'error');
    }
}

async function shareResults() {
    if (!AppState.currentResults) {
        showToast('No results to share', 'error');
        return;
    }
    
    try {
        const results = [];
        const resultItems = document.querySelectorAll('.result-item');
        
        resultItems.forEach(item => {
            const label = item.querySelector('.result-label')?.textContent;
            const percent = item.querySelector('.result-percent')?.textContent;
            if (label && percent) {
                results.push(`${label}: ${percent}`);
            }
        });
        
        const shareData = {
            title: 'ToxiGuard Analysis Results',
            text: `Toxicity Analysis Results:\n\n${results.join('\n')}`,
            url: window.location.href
        };
        
        if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
            await navigator.share(shareData);
        } else {
            // Fallback to copying
            await copyResults();
        }
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error('Share failed:', error);
            showToast('Share failed, results copied instead', 'info');
            await copyResults();
        }
    }
}

// ===== AUTHENTICATION =====
async function checkAuthStatus() {
    try {
        const response = await fetch('/api/auth/status', { 
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.authenticated && data.user) {
            AppState.currentUser = data.user;
            updateAuthUI(true, data.user);
        } else {
            AppState.currentUser = null;
            updateAuthUI(false);
        }
    } catch (error) {
        console.error('Auth status check failed:', error);
        AppState.currentUser = null;
        updateAuthUI(false);
    }
}

function updateAuthUI(isAuthenticated, user = null) {
    if (!Elements.authButtons) return;
    
    if (isAuthenticated && user) {
        Elements.authButtons.innerHTML = `
            <button id="profileBtn" class="btn btn-outline" aria-label="View profile">
                <i class="fas fa-user-circle" aria-hidden="true"></i>
                ${user.name || 'Profile'}
            </button>
            <button id="logoutBtn" class="btn btn-secondary" aria-label="Logout">
                <i class="fas fa-sign-out-alt" aria-hidden="true"></i>
                Logout
            </button>
        `;
        
        // Attach new event listeners
        const profileBtn = document.getElementById('profileBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        
        if (profileBtn) {
            profileBtn.addEventListener('click', () => showModal('profile'));
        }
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }
    } else {
        Elements.authButtons.innerHTML = `
            <button id="loginBtn" class="btn btn-outline">
                <i class="fas fa-sign-in-alt" aria-hidden="true"></i>
                Login
            </button>
            <button id="registerBtn" class="btn btn-primary">
                <i class="fas fa-user-plus" aria-hidden="true"></i>
                Register
            </button>
        `;
        
        // Attach new event listeners
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');
        
        if (loginBtn) {
            loginBtn.addEventListener('click', () => showModal('login'));
        }
        
        if (registerBtn) {
            registerBtn.addEventListener('click', () => showModal('register'));
        }
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    
    if (!emailInput || !passwordInput) return;
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    if (!email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
            credentials: 'include'
        });
        
        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
            showToast('Login successful!', 'success');
            closeAllModals();
            await checkAuthStatus();
            
            // Clear form
            Elements.loginForm?.reset();
        } else {
            showToast(data.message || 'Login failed. Please check your credentials.', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Login failed. Please try again.', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('registerName');
    const emailInput = document.getElementById('registerEmail');
    const passwordInput = document.getElementById('registerPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (!nameInput || !emailInput || !passwordInput || !confirmPasswordInput) return;
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 8) {
        showToast('Password must be at least 8 characters long', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, password }),
            credentials: 'include'
        });
        
        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
            showToast('Registration successful! Please log in.', 'success');
            Elements.registerForm?.reset();
            showModal('login');
        } else {
            showToast(data.message || 'Registration failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Registration failed. Please try again.', 'error');
    }
}

async function handleLogout() {
    try {
        await fetch('/api/auth/logout', { 
            method: 'POST', 
            credentials: 'include' 
        });
        
        showToast('Logged out successfully', 'success');
        AppState.currentUser = null;
        updateAuthUI(false);
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Logout failed', 'error');
    }
}

// ===== MODAL MANAGEMENT =====
function showModal(modalType) {
    closeAllModals();
    
    let modal = null;
    
    switch (modalType) {
        case 'login':
            modal = Elements.loginModal;
            break;
        case 'register':
            modal = Elements.registerModal;
            break;
        case 'profile':
            modal = Elements.profileModal;
            loadProfileData();
            break;
    }
    
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('show');
        
        // Focus management
        const firstInput = modal.querySelector('input, button');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
        
        // Set up modal-specific event listeners
        setupModalEventListeners(modalType);
    }
}

function closeAllModals() {
    const modals = [Elements.loginModal, Elements.registerModal, Elements.profileModal];
    
    modals.forEach(modal => {
        if (modal) {
            modal.classList.remove('show');
            modal.classList.add('hidden');
        }
    });
    
    // Restore body scroll
    document.body.style.overflow = '';
}

function setupModalEventListeners(modalType) {
    if (modalType === 'login' || modalType === 'register') {
        const showRegisterBtn = document.getElementById('showRegister');
        const showLoginBtn = document.getElementById('showLogin');
        
        if (showRegisterBtn) {
            showRegisterBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showModal('register');
            });
        }
        
        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showModal('login');
            });
        }
    }
}

async function loadProfileData() {
    const profileDetails = document.getElementById('profileDetails');
    if (!profileDetails) return;
    
    if (AppState.currentUser) {
        profileDetails.innerHTML = `
            <div class="profile-info">
                <div class="profile-field">
                    <strong>Name:</strong> ${AppState.currentUser.name || 'N/A'}
                </div>
                <div class="profile-field">
                    <strong>Email:</strong> ${AppState.currentUser.email || 'N/A'}
                </div>
                <div class="profile-field">
                    <strong>User ID:</strong> ${AppState.currentUser.id || 'N/A'}
                </div>
            </div>
        `;
    } else {
        profileDetails.innerHTML = '<div class="profile-info">Not logged in.</div>';
    }
}

// ===== KEYBOARD NAVIGATION =====
function handleKeyboardNavigation(e) {
    // Escape key closes modals
    if (e.key === 'Escape') {
        closeAllModals();
        return;
    }
    
    // Enter key on buttons
    if (e.key === 'Enter' && e.target.tagName === 'BUTTON') {
        e.target.click();
        return;
    }
    
    // Ctrl/Cmd + Enter submits forms
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (Elements.analysisForm && document.activeElement === Elements.commentInput) {
            e.preventDefault();
            Elements.analysisForm.dispatchEvent(new Event('submit'));
        }
    }
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'info', duration = 4000) {
    if (!Elements.toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toastify toastify-${type}`;
    toast.textContent = message;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    
    Elements.toastContainer.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, duration);
    
    // Manual close on click
    toast.addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    });
}

// ===== UTILITY FUNCTIONS =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ===== ERROR HANDLING =====
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    showToast('An unexpected error occurred', 'error');
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    showToast('An unexpected error occurred', 'error');
});

// ===== PERFORMANCE MONITORING =====
if ('performance' in window) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
        }, 0);
    });
}

// ===== EXPORT FOR TESTING =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AppState,
        detectLanguage,
        formatCategoryName,
        getScoreColor
    };
}