// ============================================
// DASHBOARD - VERSÃO COM API
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    const userData = sessionStorage.getItem('user');
    
    if (!userData) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = JSON.parse(userData);
    
    // Atualizar nome do usuário
    document.getElementById('userName').textContent = user.name;
    
    // Carregar dados da API
    carregarDados();
    
    // Configurar logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            sessionStorage.removeItem('user');
            window.location.href = 'login.html';
        });
    }
});

async function carregarDados() {
    try {
        // Mostrar loading
        mostrarLoading(true);
        
        // Carregar estatísticas
        const estatisticas = await API.getEstatisticas();
        atualizarCards(estatisticas);
        
        // Carregar atividades recentes
        const atividades = await API.getAtividadesRecentes();
        atualizarTabela(atividades);
        
        // Animar números
        animarNumeros();
        
    } catch (error) {
        console.error('❌ Erro ao carregar dados:', error);
        mostrarErro('Erro ao carregar dados do servidor');
    } finally {
        mostrarLoading(false);
    }
}

function atualizarCards(estatisticas) {
    const cards = document.querySelectorAll('.card-number');
    if (cards.length >= 3) {
        cards[0].textContent = estatisticas.totalUsers || 0;
        cards[1].textContent = estatisticas.totalProjetos || 0;
        cards[2].textContent = estatisticas.totalTarefas || 0;
    }
}

function atualizarTabela(atividades) {
    const tbody = document.getElementById('activityTable');
    if (!tbody) return;
    
    if (atividades.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; color: #718096; padding: 20px;">
                    Nenhuma atividade recente
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = atividades.map(atividade => `
        <tr>
            <td>${atividade.usuarioNome || 'Sistema'}</td>
            <td>${atividade.acao}</td>
            <td>${new Date(atividade.data).toLocaleString('pt-BR')}</td>
        </tr>
    `).join('');
}

function animarNumeros() {
    const numbers = document.querySelectorAll('.card-number');
    numbers.forEach(number => {
        const target = parseInt(number.textContent.replace(/,/g, ''));
        if (isNaN(target)) return;
        
        let current = 0;
        const increment = target / 50;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                number.textContent = target.toLocaleString();
                clearInterval(timer);
            } else {
                number.textContent = Math.floor(current).toLocaleString();
            }
        }, 30);
    });
}

function mostrarLoading(show) {
    const cards = document.querySelector('.dashboard-cards');
    if (!cards) return;
    
    if (show) {
        const loading = document.createElement('div');
        loading.id = 'loadingDados';
        loading.style.cssText = `
            grid-column: 1 / -1;
            text-align: center;
            padding: 40px;
            color: #718096;
        `;
        loading.innerHTML = '⏳ Carregando dados...';
        cards.prepend(loading);
    } else {
        const loading = document.getElementById('loadingDados');
        if (loading) loading.remove();
    }
}

function mostrarErro(mensagem) {
    const container = document.querySelector('.dashboard-cards');
    if (container) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            grid-column: 1 / -1;
            background: #fed7d7;
            color: #c53030;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
            border-left: 4px solid #fc8181;
        `;
        errorDiv.textContent = `⚠️ ${mensagem}`;
        container.prepend(errorDiv);
        
        // Remover após 5 segundos
        setTimeout(() => {
            errorDiv.style.opacity = '0';
            errorDiv.style.transition = 'opacity 0.5s';
            setTimeout(() => errorDiv.remove(), 500);
        }, 5000);
    }
}

console.log('✅ dashboard.js carregado com sucesso!');