// Animações customizadas
const animations = {
    fadeIn(element, duration = 500) {
        element.style.opacity = '0';
        element.style.transition = `opacity ${duration}ms ease`;
        setTimeout(() => {
            element.style.opacity = '1';
        }, 50);
    },
    
    slideUp(element, duration = 500) {
        element.style.transform = 'translateY(50px)';
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ease`;
        setTimeout(() => {
            element.style.transform = 'translateY(0)';
            element.style.opacity = '1';
        }, 50);
    },
    
    pulse(element) {
        element.style.animation = 'pulse 1s ease infinite';
    }
};

// Adicionar keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
`;
document.head.appendChild(style);