// Animação de entrada
document.addEventListener('DOMContentLoaded', function() {
    const container = document.querySelector('.container');
    if (container) {
        container.style.opacity = '0';
        container.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            container.style.transition = 'all 0.6s ease';
            container.style.opacity = '1';
            container.style.transform = 'translateY(0)';
        }, 100);
    }
});

// Carregar componentes HTML
document.querySelectorAll('[component]').forEach(element => {
    const src = element.getAttribute('src');
    fetch(src)
        .then(response => response.text())
        .then(html => {
            element.outerHTML = html;
        })
        .catch(error => console.error('Erro ao carregar componente:', error));
});