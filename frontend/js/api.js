// ============================================
// CLIENTE API - VERSÃO CORRIGIDA
// ============================================

// ============================================
// DETECÇÃO DE AMBIENTE MELHORADA
// ============================================

function detectarAmbiente() {
    const hostname = window.location.hostname;
    
    // Lista de hostnames considerados "local"
    const localHosts = [
        'localhost',
        '127.0.0.1',
        '::1',
        '',  // ← IMPORTANTE: arquivo aberto localmente
        '0.0.0.0'
    ];
    
    // Verificar se está em um ambiente local
    const isLocal = localHosts.includes(hostname) || hostname.startsWith('192.168.') || hostname.startsWith('10.');
    
    // Verificar se está em produção (domínio real)
    const isProduction = !isLocal && hostname.length > 0;
    
    return {
        isProduction,
        isLocal,
        hostname,
        isFileProtocol: window.location.protocol === 'file:'
    };
}

const ambiente = detectarAmbiente();

console.log('🔍 Ambiente detectado:', {
    hostname: ambiente.hostname,
    isLocal: ambiente.isLocal,
    isProduction: ambiente.isProduction,
    isFileProtocol: ambiente.isFileProtocol,
    protocol: window.location.protocol
});

// ============================================
// CONFIGURAÇÃO DA API
// ============================================

const API = {
    // URL base - agora com detecção robusta
    baseURL: ambiente.isProduction 
        ? 'https://seu-dominio.com/api'  // ← MUDE PARA SEU DOMÍNIO EM PRODUÇÃO
        : 'http://localhost:3000/api',   // ← LOCAL (desenvolvimento)
    
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    
    // ============================================
    // MÉTODO PRINCIPAL DE REQUISIÇÃO
    // ============================================
    
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        const config = {
            ...options,
            headers: {
                ...this.headers,
                ...options.headers
            },
            mode: 'cors',
            credentials: 'omit'
        };
        
        try {
            console.log(`📡 ${options.method || 'GET'} ${url}`);
            
            const response = await fetch(url, config);
            
            // Verificar se a resposta é JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                throw new Error(`Resposta não é JSON: ${text.substring(0, 100)}`);
            }
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `Erro ${response.status}: ${response.statusText}`);
            }
            
            return data;
            
        } catch (error) {
            console.error('❌ Erro na requisição:', error);
            
            // Mensagens amigáveis
            if (error.message === 'Failed to fetch' || error.message.includes('Failed to fetch')) {
                throw new Error(
                    '❌ Não foi possível conectar ao servidor.\n\n' +
                    'Verifique:\n' +
                    '1. O backend está rodando? (npm run dev na pasta backend)\n' +
                    '2. A porta é 3000? (http://localhost:3000)\n' +
                    '3. O firewall está bloqueando?\n\n' +
                    `📡 URL tentada: ${url}`
                );
            }
            
            throw error;
        }
    },
    
    // ============================================
    // AUTENTICAÇÃO
    // ============================================
    
    async login(email, password) {
        return this.request('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    },
    
    async cadastro(nome, email, password) {
        return this.request('/cadastro', {
            method: 'POST',
            body: JSON.stringify({ nome, email, password })
        });
    },
    
    // ============================================
    // FOTOS
    // ============================================
    
    async uploadFoto(formData) {
        const url = `${this.baseURL}/upload`;
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                body: formData,
                mode: 'cors'
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Erro no upload');
            }
            
            return await response.json();
            
        } catch (error) {
            console.error('❌ Erro no upload:', error);
            throw error;
        }
    },
    
    async getFotos() {
        return this.request('/fotos');
    },
    
    async deleteFoto(id) {
        return this.request(`/fotos/${id}`, {
            method: 'DELETE'
        });
    },
    
    // ============================================
    // USUÁRIOS
    // ============================================
    
    async getUsers() {
        return this.request('/users');
    },
    
    async getUser(id) {
        return this.request(`/users/${id}`);
    },
    
    async updateUser(id, data) {
        return this.request(`/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    // ============================================
    // ATIVIDADES
    // ============================================
    
    async getAtividadesRecentes() {
        return this.request('/atividades/recentes');
    },
    
    async getAtividades() {
        return this.request('/atividades');
    },
    
    // ============================================
    // ESTATÍSTICAS
    // ============================================
    
    async getEstatisticas() {
        return this.request('/estatisticas');
    }
};

// ============================================
// EXPORTAÇÃO
// ============================================

window.API = API;

console.log(`✅ API Client carregado (${ambiente.isProduction ? '🌍 PRODUÇÃO' : '💻 DESENVOLVIMENTO'})`);
console.log(`📡 API URL: ${API.baseURL}`);
console.log(`📂 Protocolo: ${window.location.protocol}`);
console.log(`🏠 Hostname: ${ambiente.hostname || '(vazio)'}`);