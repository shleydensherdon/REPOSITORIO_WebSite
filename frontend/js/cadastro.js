// ============================================
// CADASTRO - VERSÃO COM API
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Se já estiver logado, redirecionar
    if (sessionStorage.getItem('user')) {
        window.location.href = 'dashboard.html';
        return;
    }

    // Configurar formulário
    const cadastroForm = document.getElementById('cadastroForm');
    if (cadastroForm) {
        cadastroForm.addEventListener('submit', handleCadastro);
    }

    // Configurar validações em tempo real
    setupValidacoesRealtime();
});

async function handleCadastro(e) {
    e.preventDefault();
    
    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms = document.getElementById('terms').checked;
    
    // Validações
    let errors = [];
    
    if (nome.length < 3) {
        errors.push('Nome deve ter pelo menos 3 caracteres');
    }
    
    if (!validarEmail(email)) {
        errors.push('E-mail inválido');
    }
    
    if (password.length < 6) {
        errors.push('Senha deve ter pelo menos 6 caracteres');
    }
    
    if (password !== confirmPassword) {
        errors.push('As senhas não coincidem');
    }
    
    if (!terms) {
        errors.push('Você precisa aceitar os termos de uso');
    }
    
    if (errors.length > 0) {
        showErrors(errors);
        return;
    }
    
    try {
        // Mostrar loading
        const btn = document.querySelector('.btn-login');
        btn.textContent = '⏳ Cadastrando...';
        btn.disabled = true;
        
        // Chamar API
        const response = await API.cadastro(nome, email, password);
        
        if (response.success) {
            showSuccess(nome, email);
        }
    } catch (error) {
        showErrors([error.message || 'Erro ao cadastrar. Tente novamente.']);
    } finally {
        const btn = document.querySelector('.btn-login');
        btn.textContent = 'Criar Conta';
        btn.disabled = false;
    }
}

function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showErrors(errors) {
    const form = document.getElementById('cadastroForm');
    
    // Remover mensagens de erro antigas
    const oldErrors = form.querySelectorAll('.error-message');
    oldErrors.forEach(el => el.remove());
    
    // Criar nova mensagem de erro
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.cssText = `
        background: #fed7d7;
        color: #c53030;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
        border-left: 4px solid #fc8181;
        animation: fadeIn 0.3s ease;
    `;
    
    errorDiv.innerHTML = `
        <strong>⚠️ Erro no cadastro:</strong>
        <ul style="margin: 10px 0 0 20px; padding-left: 20px;">
            ${errors.map(err => `<li style="margin-bottom: 5px;">${err}</li>`).join('')}
        </ul>
    `;
    
    form.prepend(errorDiv);
    
    // Scroll para o erro
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Animação de shake
    form.style.animation = 'shake 0.5s';
    setTimeout(() => {
        form.style.animation = '';
    }, 500);
}

function showSuccess(nome, email) {
    const form = document.getElementById('cadastroForm');
    
    // Substituir formulário pela mensagem de sucesso
    form.innerHTML = `
        <div class="success-message" style="text-align: center; padding: 30px 0; animation: fadeIn 0.6s ease;">
            <div style="font-size: 70px; margin-bottom: 20px;">✅</div>
            <h3 style="color: #48bb78; margin-bottom: 10px; font-size: 1.5rem;">
                Cadastro Realizado com Sucesso!
            </h3>
            <p style="color: #4a5568; margin-bottom: 20px; font-size: 1.1rem;">
                Olá, <strong>${nome}</strong>!<br>
                Sua conta foi criada com sucesso.
            </p>
            
            <div style="background: #f0fff4; padding: 15px; border-radius: 8px; margin-bottom: 25px; border: 1px solid #48bb78; text-align: left;">
                <p style="color: #2d3748; font-size: 0.95rem; margin: 5px 0;">
                    📧 <strong>E-mail:</strong> ${email}
                </p>
                <p style="color: #2d3748; font-size: 0.95rem; margin: 5px 0;">
                    ⏰ <strong>Cadastrado em:</strong> ${new Date().toLocaleString('pt-BR')}
                </p>
            </div>
            
            <a href="login.html" class="btn btn-login" style="display: inline-block; text-decoration: none; width: auto; padding: 14px 40px;">
                Ir para o Login
            </a>
            
            <p style="margin-top: 15px; font-size: 0.85rem; color: #718096;">
                🔄 Você será redirecionado em 5 segundos...
            </p>
        </div>
    `;
    
    // Redirecionar automaticamente após 5 segundos
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 5000);
}

function setupValidacoesRealtime() {
    // Validação da confirmação de senha
    const confirmPassword = document.getElementById('confirmPassword');
    if (confirmPassword) {
        confirmPassword.addEventListener('input', function() {
            const password = document.getElementById('password').value;
            const confirm = this.value;
            const hint = document.querySelector('.password-hint');
            
            if (confirm.length > 0) {
                if (password === confirm) {
                    this.style.borderColor = '#48bb78';
                    this.style.background = '#f0fff4';
                    hint.textContent = '✅ Senhas coincidem';
                    hint.style.color = '#48bb78';
                } else {
                    this.style.borderColor = '#fc8181';
                    this.style.background = '#fff5f5';
                    hint.textContent = '❌ Senhas não coincidem';
                    hint.style.color = '#fc8181';
                }
            } else {
                this.style.borderColor = '#e2e8f0';
                this.style.background = 'white';
                hint.textContent = '🔒 Mínimo 6 caracteres';
                hint.style.color = '#718096';
            }
        });
    }

    // Validação da força da senha
    const password = document.getElementById('password');
    if (password) {
        password.addEventListener('input', function() {
            const pass = this.value;
            const hint = document.querySelector('.password-hint');
            
            if (pass.length === 0) {
                hint.textContent = '🔒 Mínimo 6 caracteres';
                hint.style.color = '#718096';
                this.style.borderColor = '#e2e8f0';
                return;
            }
            
            // Avaliar força da senha
            let strength = 0;
            if (pass.length >= 6) strength++;
            if (pass.length >= 8) strength++;
            if (/[A-Z]/.test(pass)) strength++;
            if (/[0-9]/.test(pass)) strength++;
            if (/[^A-Za-z0-9]/.test(pass)) strength++;
            
            const strengthMap = {
                0: { text: '🔴 Muito fraca', color: '#fc8181' },
                1: { text: '🟠 Fraca', color: '#f6ad55' },
                2: { text: '🟡 Média', color: '#f6e05e' },
                3: { text: '🟢 Forte', color: '#48bb78' },
                4: { text: '🟢 Muito forte', color: '#38a169' },
                5: { text: '🟢 Excelente', color: '#2f855a' }
            };
            
            const result = strengthMap[Math.min(strength, 5)];
            hint.textContent = result.text;
            hint.style.color = result.color;
            this.style.borderColor = ['#fc8181', '#f6ad55', '#f6e05e', '#48bb78', '#38a169', '#2f855a'][Math.min(strength, 5)];
        });
    }
}

console.log('✅ cadastro.js carregado com sucesso!');