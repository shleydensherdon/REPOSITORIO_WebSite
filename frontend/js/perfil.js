// ============================================
// PERFIL - VERSÃO COM API
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    const userData = sessionStorage.getItem('user');
    
    if (!userData) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = JSON.parse(userData);
    
    // Atualizar nome do usuário no header
    document.getElementById('userName').textContent = user.name;
    
    // Carregar dados do perfil
    carregarPerfil(user);
    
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

async function carregarPerfil(user) {
    try {
        // Buscar dados do usuário na API
        const userData = await API.getUser(user.id);
        
        if (userData) {
            document.getElementById('profileNome').value = userData.nome || '';
            document.getElementById('profileEmail').value = userData.email || '';
            document.getElementById('profileTelefone').value = userData.telefone || '';
            document.getElementById('profileCargo').value = userData.cargo || '';
            document.getElementById('profileBio').value = userData.bio || '';
        }
    } catch (error) {
        console.error('❌ Erro ao carregar perfil:', error);
        alert('Erro ao carregar dados do perfil');
    }
    
    // Configurar formulário para salvar
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            try {
                const btn = this.querySelector('.btn-primary');
                btn.textContent = '⏳ Salvando...';
                btn.disabled = true;
                
                const data = {
                    nome: document.getElementById('profileNome').value,
                    telefone: document.getElementById('profileTelefone').value,
                    cargo: document.getElementById('profileCargo').value,
                    bio: document.getElementById('profileBio').value
                };
                
                await API.updateUser(user.id, data);
                
                // Atualizar nome na sessão
                const sessionUser = JSON.parse(sessionStorage.getItem('user'));
                sessionUser.name = data.nome;
                sessionStorage.setItem('user', JSON.stringify(sessionUser));
                document.getElementById('userName').textContent = data.nome;
                
                // Feedback de sucesso
                alert('✅ Perfil atualizado com sucesso!');
            } catch (error) {
                console.error('❌ Erro ao atualizar perfil:', error);
                alert('❌ Erro ao atualizar perfil. Tente novamente.');
            } finally {
                const btn = this.querySelector('.btn-primary');
                btn.textContent = 'Salvar Alterações';
                btn.disabled = false;
            }
        });
    }
}

console.log('✅ perfil.js carregado com sucesso!');