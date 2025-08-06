// Theme Toggle Functionality
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;
    
    // Check for saved user preference, if any, on load
    const savedTheme = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    // Toggle theme on button click
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            // Add transition class for smooth theme change
            html.classList.add('theme-transition');
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
            
            // Remove transition class after animation completes
            setTimeout(() => {
                html.classList.remove('theme-transition');
            }, 300);
        });
    }
    
    // Update the theme icon based on current theme
    function updateThemeIcon(theme) {
        if (!themeToggle) return;
        
        const moonIcon = themeToggle.querySelector('.fa-moon');
        const sunIcon = themeToggle.querySelector('.fa-sun');
        
        if (theme === 'dark') {
            moonIcon.classList.add('hidden');
            sunIcon.classList.remove('hidden');
            themeToggle.setAttribute('aria-label', 'Switch to light mode');
        } else {
            sunIcon.classList.add('hidden');
            moonIcon.classList.remove('hidden');
            themeToggle.setAttribute('aria-label', 'Switch to dark mode');
        }
    }
    
    // Add fade-in animation to cards when they come into view
    const animateOnScroll = () => {
        const cards = document.querySelectorAll('.card:not(.visible)');
        
        cards.forEach(card => {
            const cardTop = card.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (cardTop < windowHeight - 100) {
                card.classList.add('visible');
            }
        });
    };
    
    // Initial check for cards in viewport
    animateOnScroll();
    
    // Add scroll event listener for cards
    window.addEventListener('scroll', animateOnScroll);
    
    // Add loading state to buttons with spinner
    document.querySelectorAll('button[type="submit"]').forEach(button => {
        button.addEventListener('click', function() {
            this.classList.add('loading');
            this.setAttribute('disabled', 'disabled');
        });
    });
});
