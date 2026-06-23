// ============================================
// GALERIA DE FOTOS - VERSÃO COMPLETA
// ============================================

let fotos = [];
let fotoSelecionada = null;

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    const userData = sessionStorage.getItem('user');
    if (!userData) {
        window.location.href = 'login.html';
        return;
    }
    
    carregarGaleria();
    configurarUpload();
});

// ============================================
// CARREGAR GALERIA
// ============================================

async function carregarGaleria() {
    const grid = document.getElementById('galeriaGrid');
    if (!grid) return;
    
    grid.innerHTML = `
        <div class="loading-spinner" style="grid-column: 1/-1; text-align: center; padding: 40px;">
            <div class="spinner"></div>
            <p style="margin-top: 10px; color: #718096;">Carregando fotos...</p>
        </div>
    `;
    
    try {
        fotos = await API.getFotos();
        
        if (fotos.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                    <div class="empty-icon" style="font-size: 4rem;">🖼️</div>
                    <h3 style="color: #2d3748; margin-bottom: 10px;">Nenhuma foto ainda</h3>
                    <p style="color: #718096;">Clique em "Upload de Fotos" para adicionar imagens</p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = fotos.map(foto => `
            <div class="galeria-item" onclick="visualizarFoto('${foto.id}')">
                <img src="${foto.url}" alt="${foto.description || 'Foto'}" loading="lazy">
                <div class="item-overlay">
                    <p>${foto.description || 'Sem descrição'}</p>
                    <span class="item-date">${new Date(foto.dataUpload).toLocaleDateString('pt-BR')}</span>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Erro ao carregar galeria:', error);
        grid.innerHTML = `
            <div class="error-message" style="grid-column: 1/-1; background: #fed7d7; padding: 20px; border-radius: 8px; color: #c53030; text-align: center;">
                ⚠️ Erro ao carregar fotos: ${error.message}
            </div>
        `;
    }
}

// ============================================
// UPLOAD DE FOTOS
// ============================================

function configurarUpload() {
    const fileInput = document.getElementById('fileInput');
    if (!fileInput) return;
    
    fileInput.addEventListener('change', function(e) {
        const files = Array.from(this.files);
        previewFiles(files);
    });
    
    // Drag and Drop
    const uploadArea = document.getElementById('uploadArea');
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
            previewFiles(files);
        });
    }
}

function previewFiles(files) {
    const previewList = document.getElementById('previewList');
    if (!previewList) return;
    
    previewList.innerHTML = '';
    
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
    
    // Salvar arquivos para upload
    window.uploadFiles = files;
}

// ============================================
// SUBMETER UPLOAD
// ============================================

document.addEventListener('submit', async function(e) {
    if (e.target.id === 'uploadForm') {
        e.preventDefault();
        
        const fileInput = document.getElementById('fileInput');
        const files = fileInput.files;
        
        if (files.length === 0) {
            alert('Selecione pelo menos uma foto!');
            return;
        }
        
        const userData = JSON.parse(sessionStorage.getItem('user'));
        const description = document.getElementById('photoDescription').value;
        const compress = document.getElementById('compressImage').checked;
        
        const btn = e.target.querySelector('.btn-submit-upload');
        btn.textContent = '⏳ Enviando...';
        btn.disabled = true;
        
        try {
            for (let file of files) {
                const formData = new FormData();
                formData.append('photo', file);
                formData.append('userId', userData.id);
                formData.append('description', description || file.name);
                
                if (compress) {
                    const compressed = await compressImage(file);
                    formData.set('photo', compressed, file.name);
                }
                
                await API.uploadFoto(formData);
            }
            
            alert('✅ Fotos enviadas com sucesso!');
            fecharModal();
            carregarGaleria();
            
        } catch (error) {
            alert('❌ Erro ao enviar fotos: ' + error.message);
        } finally {
            btn.textContent = '📤 Enviar Fotos';
            btn.disabled = false;
        }
    }
});

// ============================================
// COMPRIMIR IMAGEM
// ============================================

async function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 1200;
                const MAX_HEIGHT = 1200;
                
                let width = img.width;
                let height = img.height;
                
                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height = (height * MAX_WIDTH) / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width = (width * MAX_HEIGHT) / height;
                        height = MAX_HEIGHT;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob(function(blob) {
                    resolve(new File([blob], file.name, { type: 'image/jpeg' }));
                }, 'image/jpeg', 0.8);
            };
            img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ============================================
// FUNÇÕES DE MODAL
// ============================================

function abrirUpload() {
    const modal = document.getElementById('uploadModal');
    if (modal) modal.style.display = 'flex';
}

function fecharModal() {
    const modal = document.getElementById('uploadModal');
    if (modal) modal.style.display = 'none';
    
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
    
    const previewList = document.getElementById('previewList');
    if (previewList) previewList.innerHTML = '';
}

function visualizarFoto(id) {
    const foto = fotos.find(f => f.id === id);
    if (!foto) return;
    
    fotoSelecionada = foto;
    
    const viewImage = document.getElementById('viewImage');
    const viewDescription = document.getElementById('viewDescription');
    const viewDate = document.getElementById('viewDate');
    const viewModal = document.getElementById('viewModal');
    const viewImageContainer = document.querySelector('#viewModal .view-image-container');
    if (viewImageContainer) viewImageContainer.classList.remove('zoomed');
    
    if (viewImage) {
        viewImage.src = foto.url;
        viewImage.alt = foto.description || 'Foto';
    }
    if (viewDescription) viewDescription.textContent = foto.description || 'Sem descrição';
    if (viewDate) viewDate.textContent = `📅 ${new Date(foto.dataUpload).toLocaleString('pt-BR')}`;
    if (viewModal) viewModal.style.display = 'flex';
}

function fecharViewModal() {
    const modal = document.getElementById('viewModal');
    if (modal) modal.style.display = 'none';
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
        alert('✅ Foto excluída com sucesso!');
        fecharViewModal();
        carregarGaleria();
    } catch (error) {
        alert('❌ Erro ao excluir foto: ' + error.message);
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
    
    let fotosOrdenadas = [...fotos];
    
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
    
    fotos = fotosOrdenadas;
    
    // Recarregar a galeria com a nova ordem
    const grid = document.getElementById('galeriaGrid');
    if (grid) {
        grid.innerHTML = fotos.map(foto => `
            <div class="galeria-item" onclick="visualizarFoto('${foto.id}')">
                <img src="${foto.url}" alt="${foto.description || 'Foto'}" loading="lazy">
                <div class="item-overlay">
                    <p>${foto.description || 'Sem descrição'}</p>
                    <span class="item-date">${new Date(foto.dataUpload).toLocaleDateString('pt-BR')}</span>
                </div>
            </div>
        `).join('');
    }
    
    // Feedback
    const btn = document.querySelector('.btn-ordenar');
    if (btn) {
        const labels = {
            'recentes': '🔄 Mais Recentes',
            'antigas': '🔄 Mais Antigas',
            'alfabetica': '🔄 Alfabética'
        };
        btn.textContent = labels[ordemAtual];
    }
}

// Fechar modais ao clicar fora
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};

// Navegação entre fotos no modal
function visualizarPrev() {
    if (!fotoSelecionada || !fotos || fotos.length === 0) return;
    const idx = fotos.findIndex(f => f.id === fotoSelecionada.id);
    const prevIdx = (idx - 1 + fotos.length) % fotos.length;
    visualizarFoto(fotos[prevIdx].id);
}

function visualizarNext() {
    if (!fotoSelecionada || !fotos || fotos.length === 0) return;
    const idx = fotos.findIndex(f => f.id === fotoSelecionada.id);
    const nextIdx = (idx + 1) % fotos.length;
    visualizarFoto(fotos[nextIdx].id);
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

console.log('✅ galeria.js carregado com sucesso!');