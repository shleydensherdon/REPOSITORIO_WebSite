// ============================================
// MAIN-PAGE.JS - COM RECARGA IMEDIATA
// ============================================

let currentUser = null;
let fotosGlobais = [];
let fotoSelecionada = null;
let uploadInterval = null;

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    const userData = sessionStorage.getItem('user');
    
    if (!userData) {
        window.location.href = 'login.html';
        return;
    }
    
    currentUser = JSON.parse(userData);
    
    // Atualizar nome do usuário
    document.getElementById('userName').textContent = currentUser.name;
    
    // Carregar página inicial (Dashboard)
    carregarPagina('dashboard');
    
    // Configurar logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            sessionStorage.removeItem('user');
            window.location.href = 'login.html';
        });
    }
    
    // Configurar upload
    configurarUpload();
    
    // Atualizar badge de fotos
    atualizarBadgeFotos();
});

// ============================================
// ATUALIZAR BADGE DE FOTOS
// ============================================

async function atualizarBadgeFotos() {
    try {
        const fotos = await API.getFotos();
        const badge = document.getElementById('fotosBadge');
        if (badge) {
            badge.textContent = fotos.length;
            badge.style.display = fotos.length > 0 ? 'inline' : 'none';
        }
    } catch (error) {
        console.error('Erro ao atualizar badge:', error);
    }
}

// ============================================
// FUNÇÃO PARA CARREGAR PÁGINAS
// ============================================

async function carregarPagina(pagina) {
    const contentArea = document.getElementById('contentArea');
    const pageTitle = document.getElementById('pageTitle');
    
    // Atualizar menu ativo
    document.querySelectorAll('.sidebar-menu li').forEach(li => {
        li.classList.remove('active');
    });
    
    const menuItem = document.querySelector(`.sidebar-menu li[data-page="${pagina}"]`);
    if (menuItem) {
        menuItem.classList.add('active');
    }
    
    // Atualizar título
    const titulos = {
        'dashboard': '📊 Dashboard',
        'galeria': '🖼️ Galeria de Fotos',
        'upload': '📤 Upload de Fotos'
    };
    pageTitle.textContent = titulos[pagina] || pagina;
    
    // Mostrar loading
    contentArea.innerHTML = `
        <div class="loading-shimmer">
            <div class="shimmer-card"></div>
            <div class="shimmer-card"></div>
            <div class="shimmer-card"></div>
        </div>
    `;
    
    // Carregar conteúdo
    switch(pagina) {
        case 'dashboard':
            await carregarDashboard(contentArea);
            break;
        case 'galeria':
            await carregarGaleria(contentArea);
            break;
        case 'upload':
            await carregarUpload(contentArea);
            break;
        default:
            contentArea.innerHTML = '<p>Página não encontrada</p>';
    }
    
    // Atualizar badge
    await atualizarBadgeFotos();
}

// ============================================
// DASHBOARD MELHORADO
// ============================================

async function carregarDashboard(container) {
    try {
        const stats = await API.getEstatisticas();
        const fotos = await API.getFotos();
        const atividades = await API.getAtividadesRecentes();
        
        // Ícones por tipo de atividade
        const iconesAtividade = {
            'Login realizado': '🔑',
            'Cadastro realizado': '📝',
            'Upload de foto': '📸',
            'default': '📌'
        };
        
        container.innerHTML = `
            <div class="dashboard-cards">
                <div class="dashboard-card">
                    <span class="card-icon">👥</span>
                    <div class="card-header">
                        <h3>Total Usuários</h3>
                    </div>
                    <p class="card-number">${stats.totalUsers || 0}</p>
                    <span class="card-trend">↑ 12%</span>
                    <p class="card-subtitle">Últimos 30 dias</p>
                </div>
                <div class="dashboard-card">
                    <span class="card-icon">🖼️</span>
                    <div class="card-header">
                        <h3>Total Fotos</h3>
                    </div>
                    <p class="card-number">${fotos.length || 0}</p>
                    <span class="card-trend">↑ 8%</span>
                    <p class="card-subtitle">${fotos.length > 0 ? 'Última: ' + new Date(fotos[fotos.length-1]?.dataUpload).toLocaleDateString('pt-BR') : 'Nenhuma foto'}</p>
                </div>
                <div class="dashboard-card">
                    <span class="card-icon">📊</span>
                    <div class="card-header">
                        <h3>Atividades</h3>
                    </div>
                    <p class="card-number">${stats.totalAtividades || 0}</p>
                    <span class="card-trend">↑ 5%</span>
                    <p class="card-subtitle">${atividades.length > 0 ? 'Última: ' + new Date(atividades[0]?.data).toLocaleDateString('pt-BR') : 'Nenhuma atividade'}</p>
                </div>
            </div>
            
            <div class="activities-section">
                <div class="activities-header">
                    <h3>📝 Atividades Recentes</h3>
                    <span class="badge">${atividades.length} registros</span>
                </div>
                <div class="activity-list">
                    ${atividades && atividades.length > 0 ? 
                        atividades.map(act => {
                            const icone = Object.keys(iconesAtividade).find(key => act.acao.includes(key));
                            return `
                                <div class="activity-item">
                                    <div class="activity-icon ${act.acao.includes('Login') ? 'login' : act.acao.includes('Upload') ? 'upload' : 'cadastro'}">
                                        ${icone ? iconesAtividade[icone] : iconesAtividade.default}
                                    </div>
                                    <div class="activity-content">
                                        <div class="activity-title">${act.acao}</div>
                                        <div class="activity-user">👤 ${act.usuarioNome || 'Sistema'}</div>
                                    </div>
                                    <div class="activity-time">${new Date(act.data).toLocaleString('pt-BR')}</div>
                                </div>
                            `;
                        }).join('') 
                        : '<p style="color: #a0aec0; text-align: center; padding: 30px;">Nenhuma atividade recente</p>'
                    }
                </div>
            </div>
        `;
        
    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
        container.innerHTML = `
            <div class="error-message" style="background: #fed7d7; padding: 20px; border-radius: 12px; color: #c53030; text-align: center;">
                ⚠️ Erro ao carregar dados: ${error.message}
            </div>
        `;
    }
}

// ============================================
// GALERIA COM RECARGA IMEDIATA
// ============================================

async function carregarGaleria(container) {
    try {
        // Recarregar fotos da API
        fotosGlobais = await API.getFotos();
        
        // Atualizar badge
        await atualizarBadgeFotos();
        
        let html = `
            <div class="galeria-container">
                <div class="galeria-header">
                    <h2>
                        🖼️ Galeria
                        <span class="foto-count">${fotosGlobais.length} fotos</span>
                    </h2>
                    <div class="galeria-actions">
                        <button onclick="abrirModalUpload()" class="btn-upload-galeria">
                            <span>📤</span> Nova Foto
                        </button>
                        <button onclick="ordenarFotos()" class="btn-ordenar">
                            <span>🔄</span> Ordenar
                        </button>
                        <button onclick="carregarPagina('upload')" class="btn-ordenar">
                            <span>📤</span> Upload
                        </button>
                    </div>
                </div>
                <div class="galeria-grid" id="galeriaGrid">
        `;
        
        if (fotosGlobais.length === 0) {
            html += `
                <div class="empty-state">
                    <span class="empty-icon">🖼️</span>
                    <h3>Nenhuma foto na galeria</h3>
                    <p>Clique em "Nova Foto" ou vá para a página de Upload para adicionar imagens.</p>
                </div>
            `;
        } else {
            fotosGlobais.forEach(foto => {
                html += `
                    <div class="galeria-item" onclick="visualizarFoto('${foto.id}')">
                        <img src="${foto.url}" alt="${foto.description || 'Foto'}" loading="lazy" onerror="this.src='../assets/images/logo.svg'">
                        <div class="item-overlay">
                            <p>${foto.description || 'Sem descrição'}</p>
                            <span class="item-date">📅 ${new Date(foto.dataUpload).toLocaleDateString('pt-BR')}</span>
                        </div>
                    </div>
                `;
            });
        }
        
        html += `
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
    } catch (error) {
        console.error('Erro ao carregar galeria:', error);
        container.innerHTML = `
            <div class="error-message" style="background: #fed7d7; padding: 20px; border-radius: 12px; color: #c53030; text-align: center;">
                ⚠️ Erro ao carregar fotos: ${error.message}
            </div>
        `;
    }
}

// ============================================
// UPLOAD COM RECARGA AUTOMÁTICA
// ============================================

async function carregarUpload(container) {
    container.innerHTML = `
        <div style="max-width: 600px; margin: 0 auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="color: #1a202c; margin: 0;">📤 Upload de Fotos</h3>
                <button onclick="carregarPagina('galeria')" style="background: none; border: none; color: #667eea; cursor: pointer; font-weight: 600;">
                    ← Ver Galeria
                </button>
            </div>
            
            <p style="color: #718096; margin-bottom: 25px;">Selecione as fotos que deseja enviar. Elas aparecerão na galeria imediatamente após o upload.</p>
            
            <div class="upload-area" id="uploadAreaPage" style="border: 2px dashed #e2e8f0; border-radius: 14px; padding: 40px; text-align: center; cursor: pointer; transition: all 0.3s ease; background: #f7fafc;">
                <div class="upload-icon" style="font-size: 3rem; margin-bottom: 10px;">📸</div>
                <p style="color: #4a5568; font-weight: 500;">Arraste suas fotos aqui ou clique para selecionar</p>
                <p style="color: #a0aec0; font-size: 0.8rem;">Suporta JPG, PNG, GIF até 5MB</p>
                <input type="file" id="fileInputPage" accept="image/*" multiple hidden>
                <button type="button" class="btn-selecionar" onclick="document.getElementById('fileInputPage').click()">
                    Selecionar Fotos
                </button>
            </div>
            
            <div id="previewListPage" class="preview-list" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 12px; margin: 20px 0;"></div>
            
            <div style="margin: 20px 0;">
                <label style="display: flex; align-items: center; gap: 10px; color: #4a5568; cursor: pointer; padding: 8px 0;">
                    <input type="checkbox" id="compressImagePage" checked style="width: 18px; height: 18px; accent-color: #667eea; cursor: pointer;">
                    Comprimir imagem (reduz tamanho)
                </label>
                <div class="input-group" style="margin-top: 15px;">
                    <label style="display: block; color: #4a5568; font-weight: 500; margin-bottom: 5px; font-size: 0.9rem;">Descrição (opcional)</label>
                    <input type="text" id="photoDescriptionPage" placeholder="Digite uma descrição para a foto" style="width: 100%; padding: 10px 14px; border: 2px solid #e2e8f0; border-radius: 10px; font-size: 0.95rem; transition: border-color 0.3s ease;">
                </div>
            </div>
            
            <button type="button" onclick="enviarUploadPage()" class="btn-submit-upload" style="width: 100%; padding: 14px; background: linear-gradient(135deg, #48bb78, #38a169); color: white; border: none; border-radius: 12px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all 0.3s ease; display: flex; align-items: center; justify-content: center; gap: 10px;">
                <span>📤</span> Enviar Fotos
            </button>
            
            <div id="uploadProgress" style="display: none; margin-top: 20px;">
                <div style="background: #edf2f7; border-radius: 10px; height: 8px; overflow: hidden;">
                    <div id="progressBar" style="height: 100%; background: linear-gradient(90deg, #667eea, #764ba2); width: 0%; transition: width 0.3s ease;"></div>
                </div>
                <p id="progressText" style="text-align: center; color: #718096; font-size: 0.9rem; margin-top: 8px;">Enviando...</p>
            </div>
        </div>
    `;
    
    configurarUploadPage();
}

// ============================================
// FUNÇÕES DE UPLOAD COM PROGRESSO
// ============================================

function configurarUploadPage() {
    const fileInput = document.getElementById('fileInputPage');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const files = Array.from(this.files);
            previewFilesPage(files);
        });
    }
    
    const uploadArea = document.getElementById('uploadAreaPage');
    if (uploadArea) {
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
            const files = Array.from(e.dataTransfer.files);
            previewFilesPage(files);
        });
    }
}

function previewFilesPage(files) {
    const previewList = document.getElementById('previewListPage');
    if (!previewList) return;
    
    previewList.innerHTML = '';
    window.uploadFilesPage = files;
    
    files.forEach(file => {
        if (!file.type.startsWith('image/')) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `
                <img src="${e.target.result}" alt="${file.name}">
                <button class="preview-remove" onclick="this.parentElement.remove()">✕</button>
            `;
            previewList.appendChild(previewItem);
        };
        reader.readAsDataURL(file);
    });
}

async function enviarUploadPage() {
    const files = window.uploadFilesPage || [];
    
    if (files.length === 0) {
        showToast('⚠️ Selecione pelo menos uma foto!', 'error');
        return;
    }
    
    const userData = JSON.parse(sessionStorage.getItem('user'));
    const description = document.getElementById('photoDescriptionPage').value;
    const compress = document.getElementById('compressImagePage').checked;
    
    const btn = document.querySelector('.btn-submit-upload');
    const progressDiv = document.getElementById('uploadProgress');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    btn.disabled = true;
    btn.innerHTML = '<span>⏳</span> Enviando...';
    progressDiv.style.display = 'block';
    
    try {
        let enviadas = 0;
        const total = files.length;
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const formData = new FormData();
            let fileToUpload = file;
            
            if (compress) {
                fileToUpload = await compressImage(file);
            }
            
            formData.append('photo', fileToUpload);
            formData.append('userId', userData.id);
            formData.append('description', description || file.name);
            
            await API.uploadFoto(formData);
            enviadas++;
            
            // Atualizar progresso
            const percent = (enviadas / total) * 100;
            progressBar.style.width = percent + '%';
            progressText.textContent = `Enviando ${enviadas} de ${total} fotos...`;
        }
        
        progressText.textContent = '✅ Upload concluído!';
        progressBar.style.width = '100%';
        progressBar.style.background = 'linear-gradient(90deg, #48bb78, #38a169)';
        
        showToast(`✅ ${enviadas} foto(s) enviada(s) com sucesso!`, 'success');
        
        // Limpar e recarregar
        window.uploadFilesPage = [];
        document.getElementById('previewListPage').innerHTML = '';
        document.getElementById('fileInputPage').value = '';
        document.getElementById('photoDescriptionPage').value = '';
        
        // ✅ RECARREGAR GALERIA IMEDIATAMENTE
        setTimeout(() => {
            carregarPagina('galeria');
        }, 1000);
        
    } catch (error) {
        showToast('❌ Erro ao enviar fotos: ' + error.message, 'error');
        progressText.textContent = '❌ Erro no upload';
        progressBar.style.background = 'linear-gradient(90deg, #fc8181, #e53e3e)';
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>📤</span> Enviar Fotos';
    }
}

// ============================================
// TOAST / NOTIFICAÇÃO
// ============================================

function showToast(message, type = 'info') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.5s';
        setTimeout(() => toast.remove(), 500);
    }, 5000);
}

// ============================================
// FUNÇÕES DE VISUALIZAÇÃO
// ============================================

function visualizarFoto(id) {
    const foto = fotosGlobais.find(f => f.id === id);
    if (!foto) return;
    
    fotoSelecionada = foto;
    document.getElementById('viewImage').src = foto.url;
    document.getElementById('viewDescription').textContent = foto.description || 'Sem descrição';
    document.getElementById('viewDate').textContent = `📅 ${new Date(foto.dataUpload).toLocaleString('pt-BR')}`;
    const viewImageContainer = document.querySelector('#viewModal .view-image-container');
    if (viewImageContainer) viewImageContainer.classList.remove('zoomed');
    document.getElementById('viewModal').style.display = 'flex';
}

function fecharViewModal() {
    document.getElementById('viewModal').style.display = 'none';
    fotoSelecionada = null;
}

function baixarFoto() {
    if (!fotoSelecionada) return;
    window.open(fotoSelecionada.url, '_blank');
}

async function excluirFoto() {
    if (!fotoSelecionada) return;
    
    if (!confirm('Tem certeza que deseja excluir esta foto?')) return;
    
    try {
        await API.deleteFoto(fotoSelecionada.id);
        showToast('✅ Foto excluída com sucesso!', 'success');
        fecharViewModal();
        carregarPagina('galeria');
    } catch (error) {
        showToast('❌ Erro ao excluir foto: ' + error.message, 'error');
    }
}

// ============================================
// ORDENAR FOTOS
// ============================================

let ordemAtual = 'recentes';

function ordenarFotos() {
    const ordens = ['recentes', 'antigas', 'alfabetica'];
    const index = ordens.indexOf(ordemAtual);
    ordemAtual = ordens[(index + 1) % ordens.length];
    
    let fotosOrdenadas = [...fotosGlobais];
    
    switch(ordemAtual) {
        case 'recentes':
            fotosOrdenadas.sort((a, b) => new Date(b.dataUpload) - new Date(a.dataUpload));
            break;
        case 'antigas':
            fotosOrdenadas.sort((a, b) => new Date(a.dataUpload) - new Date(b.dataUpload));
            break;
        case 'alfabetica':
            fotosOrdenadas.sort((a, b) => (a.description || '').localeCompare(b.description || ''));
            break;
    }
    
    fotosGlobais = fotosOrdenadas;
    carregarPagina('galeria');
}

// ============================================
// TOGGLE SIDEBAR (MOBILE)
// ============================================

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.classList.toggle('sidebar-open');
    }
}

// ============================================
// FECHAR MODAIS
// ============================================

function fecharModalUpload() {
    document.getElementById('uploadModal').style.display = 'none';
    document.getElementById('fileInput').value = '';
    document.getElementById('previewList').innerHTML = '';
    window.uploadFilesModal = [];
}

function abrirModalUpload() {
    document.getElementById('uploadModal').style.display = 'flex';
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};

function visualizarPrev() {
    if (!fotoSelecionada || !fotosGlobais || fotosGlobais.length === 0) return;
    const idx = fotosGlobais.findIndex(f => f.id === fotoSelecionada.id);
    const prevIdx = (idx - 1 + fotosGlobais.length) % fotosGlobais.length;
    visualizarFoto(fotosGlobais[prevIdx].id);
}

function visualizarNext() {
    if (!fotoSelecionada || !fotosGlobais || fotosGlobais.length === 0) return;
    const idx = fotosGlobais.findIndex(f => f.id === fotoSelecionada.id);
    const nextIdx = (idx + 1) % fotosGlobais.length;
    visualizarFoto(fotosGlobais[nextIdx].id);
}

function toggleZoom() {
    const container = document.querySelector('#viewModal .view-image-container');
    if (!container) return;
    container.classList.toggle('zoomed');
}

document.addEventListener('keydown', function(e) {
    const modal = document.getElementById('viewModal');
    if (!modal || modal.style.display !== 'flex') return;
    if (e.key === 'ArrowLeft') visualizarPrev();
    else if (e.key === 'ArrowRight') visualizarNext();
    else if (e.key === 'Escape') fecharViewModal();
});

console.log('✅ main-page.js carregado com sucesso!');