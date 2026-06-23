// ============================================
// LOGIN.JS - COM REDIRECIONAMENTO PARA MAIN
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Verificar se já está logado
    if (sessionStorage.getItem('user')) {
        window.location.href = 'main.html';  // ← MUDOU DE dashboard.html para main.html
        return;
    }

    // Verificar se existe usuário para lembrar
    const rememberUser = localStorage.getItem('rememberUser');
    if (rememberUser) {
        document.getElementById('email').value = rememberUser;
        document.getElementById('remember').checked = true;
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const inputs = document.querySelectorAll('#email, #password');
    inputs.forEach(input => {
        input.addEventListener('input', clearErrors);
    });
});

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    
    if (!email || !password) {
        showError('Por favor, preencha todos os campos');
        return;
    }
    
    try {
        const btn = document.querySelector('.btn-login');
        const originalText = btn.textContent;
        btn.textContent = '⏳ Entrando...';
        btn.disabled = true;
        
        const response = await API.login(email, password);
        
        if (response.success) {
            sessionStorage.setItem('user', JSON.stringify({
                id: response.user.id,
                email: response.user.email,
                name: response.user.nome,
                cargo: response.user.cargo
            }));
            
            if (remember) {
                localStorage.setItem('rememberUser', email);
            } else {
                localStorage.removeItem('rememberUser');
            }
            
            // ✅ REDIRECIONAR PARA MAIN.HTML
            window.location.href = 'main.html';
        }
    } catch (error) {
        showError(error.message || 'Erro ao fazer login');
        shakeForm();
    } finally {
        const btn = document.querySelector('.btn-login');
        btn.textContent = 'Entrar';
        btn.disabled = false;
    }
}

function showError(message) {
    const oldErrors = document.querySelectorAll('.login-error');
    oldErrors.forEach(el => el.remove());
    
    const form = document.getElementById('loginForm');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'login-error error-message';
    errorDiv.style.cssText = `
        background: #fed7d7;
        color: #c53030;
        padding: 12px 15px;
        border-radius: 8px;
        margin-bottom: 20px;
        border-left: 4px solid #fc8181;
        animation: fadeIn 0.3s ease;
    `;
    errorDiv.innerHTML = `<strong>⚠️ </strong> ${message}`;
    form.prepend(errorDiv);
    
    setTimeout(() => {
        errorDiv.style.opacity = '0';
        errorDiv.style.transition = 'opacity 0.5s';
        setTimeout(() => errorDiv.remove(), 500);
    }, 5000);
}

function shakeForm() {
    const form = document.getElementById('loginForm');
    form.style.animation = 'shake 0.5s';
    setTimeout(() => {
        form.style.animation = '';
    }, 500);
}

function clearErrors() {
    const errors = document.querySelectorAll('.error-message');
    errors.forEach(el => el.remove());
}

function logout() {
    sessionStorage.removeItem('user');
    localStorage.removeItem('rememberUser');
    window.location.href = 'login.html';
}

window.logout = logout;
window.clearErrors = clearErrors;

console.log('✅ login.js carregado com sucesso!');