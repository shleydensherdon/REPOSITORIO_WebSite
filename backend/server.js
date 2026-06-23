// ============================================
// SERVIDOR COMPLETO - COM BCRYPT
// ============================================

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');

// ============================================
// CONFIGURAÇÃO CORS
// ============================================

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
    credentials: true
}));

// ============================================
// MIDDLEWARES
// ============================================

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use((req, res, next) => {
    console.log(`📝 ${req.method} ${req.url}`);
    console.log(`📡 Origem: ${req.headers.origin || 'Desconhecida'}`);
    next();
});

// ============================================
// CONFIGURAÇÃO DE UPLOAD
// ============================================

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, UPLOAD_DIR);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const uniqueName = `${uuidv4()}${ext}`;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Tipo de arquivo não permitido. Apenas imagens!'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: fileFilter
});

app.use('/uploads', express.static(UPLOAD_DIR));

// ============================================
// FUNÇÕES DO BANCO DE DADOS
// ============================================

function readDB() {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('❌ Erro ao ler banco de dados:', error);
        return { users: [], atividades: [], fotos: [] };
    }
}

function writeDB(data) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('❌ Erro ao escrever banco de dados:', error);
        return false;
    }
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// ============================================
// ROTA DE TESTE
// ============================================

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '🚀 API do Sistema de Login está rodando!',
        environment: process.env.NODE_ENV || 'development',
        cors: {
            status: '✅ CORS habilitado',
            origin: req.headers.origin || 'Desconhecida'
        },
        endpoints: {
            login: 'POST /api/login',
            cadastro: 'POST /api/cadastro',
            upload: 'POST /api/upload',
            fotos: 'GET /api/fotos',
            users: 'GET /api/users',
            atividades: 'GET /api/atividades',
            estatisticas: 'GET /api/estatisticas'
        }
    });
});

// ============================================
// ROTA DE LOGIN (COM BCRYPT)
// ============================================

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'E-mail e senha são obrigatórios'
            });
        }
        
        const db = readDB();
        const user = db.users.find(u => u.email === email);
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'E-mail não encontrado'
            });
        }
        
        // ✅ COMPARAR SENHA COM BCRYPT
        let passwordMatch = false;
        try {
            passwordMatch = await bcrypt.compare(password, user.password);
        } catch (error) {
            console.error('❌ Erro ao comparar senha:', error);
            passwordMatch = false;
        }
        
        // Fallback para senhas em texto puro (usuários antigos)
        if (!passwordMatch) {
            passwordMatch = (user.password === password);
        }
        
        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Senha incorreta'
            });
        }
        
        // Atualizar último acesso
        user.ultimoAcesso = new Date().toISOString();
        writeDB(db);
        
        // Registrar atividade
        db.atividades.push({
            id: generateId(),
            usuarioId: user.id,
            usuarioNome: user.nome,
            acao: 'Login realizado',
            data: new Date().toISOString()
        });
        writeDB(db);
        
        // Gerar token
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET || 'segredo-padrao',
            { expiresIn: '7d' }
        );
        
        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                nome: user.nome,
                email: user.email,
                cargo: user.cargo,
                avatar: user.avatar
            }
        });
        
    } catch (error) {
        console.error('❌ Erro no login:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// ============================================
// ROTA DE CADASTRO (COM BCRYPT)
// ============================================

app.post('/api/cadastro', async (req, res) => {
    try {
        const { nome, email, password } = req.body;
        
        if (!nome || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Todos os campos são obrigatórios'
            });
        }
        
        if (nome.length < 3) {
            return res.status(400).json({
                success: false,
                message: 'Nome deve ter pelo menos 3 caracteres'
            });
        }
        
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Senha deve ter pelo menos 6 caracteres'
            });
        }
        
        if (!email.includes('@') || !email.includes('.')) {
            return res.status(400).json({
                success: false,
                message: 'E-mail inválido'
            });
        }
        
        const db = readDB();
        const existingUser = db.users.find(u => u.email === email);
        
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'E-mail já cadastrado'
            });
        }
        
        // ✅ SEMPRE HASHEAR A SENHA
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = {
            id: generateId(),
            nome,
            email,
            password: hashedPassword,
            telefone: '',
            cargo: 'Usuário',
            bio: '',
            status: 'ativo',
            dataCadastro: new Date().toISOString(),
            ultimoAcesso: null,
            avatar: 'avatar_default.jpg'
        };
        
        db.users.push(newUser);
        writeDB(db);
        
        // Registrar atividade
        db.atividades.push({
            id: generateId(),
            usuarioId: newUser.id,
            usuarioNome: newUser.nome,
            acao: 'Cadastro realizado',
            data: new Date().toISOString()
        });
        writeDB(db);
        
        res.json({
            success: true,
            message: 'Cadastro realizado com sucesso',
            user: {
                id: newUser.id,
                nome: newUser.nome,
                email: newUser.email
            }
        });
        
    } catch (error) {
        console.error('❌ Erro no cadastro:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// ============================================
// ROTA DE UPLOAD DE FOTOS
// ============================================

app.post('/api/upload', upload.single('photo'), async (req, res) => {
    try {
        const { description, userId } = req.body;
        
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Nenhuma imagem enviada'
            });
        }

        const db = readDB();
        const newPhoto = {
            id: generateId(),
            userId: userId || 'anonymous',
            filename: req.file.filename,
            originalName: req.file.originalname,
            url: `${process.env.BASE_URL || 'http://localhost:3000'}/uploads/${req.file.filename}`,
            description: description || '',
            size: req.file.size,
            mimetype: req.file.mimetype,
            dataUpload: new Date().toISOString()
        };

        if (!db.fotos) {
            db.fotos = [];
        }

        db.fotos.push(newPhoto);
        writeDB(db);

        db.atividades.push({
            id: generateId(),
            usuarioId: userId || 'anonymous',
            usuarioNome: 'Usuário',
            acao: `Upload de foto: ${req.file.originalname}`,
            data: new Date().toISOString()
        });
        writeDB(db);

        res.json({
            success: true,
            message: 'Foto enviada com sucesso!',
            photo: newPhoto
        });

    } catch (error) {
        console.error('❌ Erro no upload:', error);
        res.status(500).json({
            success: false,
            message: 'Erro ao fazer upload: ' + error.message
        });
    }
});

// ============================================
// ROTA PARA LISTAR FOTOS
// ============================================

app.get('/api/fotos', (req, res) => {
    try {
        const db = readDB();
        const fotos = db.fotos || [];
        res.json(fotos);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ROTA PARA DELETAR FOTO
// ============================================

app.delete('/api/fotos/:id', (req, res) => {
    try {
        const db = readDB();
        const fotoIndex = (db.fotos || []).findIndex(f => f.id === req.params.id);
        
        if (fotoIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Foto não encontrada'
            });
        }

        const foto = db.fotos[fotoIndex];
        const filePath = path.join(UPLOAD_DIR, foto.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        db.fotos.splice(fotoIndex, 1);
        writeDB(db);

        res.json({
            success: true,
            message: 'Foto deletada com sucesso'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ROTA DE USUÁRIOS
// ============================================

app.get('/api/users', (req, res) => {
    try {
        const db = readDB();
        const users = db.users.map(u => ({
            id: u.id,
            nome: u.nome,
            email: u.email,
            cargo: u.cargo,
            status: u.status,
            dataCadastro: u.dataCadastro,
            ultimoAcesso: u.ultimoAcesso
        }));
        res.json(users);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.get('/api/users/:id', (req, res) => {
    try {
        const db = readDB();
        const user = db.users.find(u => u.id === req.params.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }
        
        res.json({
            id: user.id,
            nome: user.nome,
            email: user.email,
            telefone: user.telefone,
            cargo: user.cargo,
            bio: user.bio,
            status: user.status,
            dataCadastro: user.dataCadastro,
            ultimoAcesso: user.ultimoAcesso,
            avatar: user.avatar
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.put('/api/users/:id', (req, res) => {
    try {
        const db = readDB();
        const userIndex = db.users.findIndex(u => u.id === req.params.id);
        
        if (userIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }
        
        const { nome, telefone, cargo, bio } = req.body;
        db.users[userIndex] = {
            ...db.users[userIndex],
            nome: nome || db.users[userIndex].nome,
            telefone: telefone || db.users[userIndex].telefone,
            cargo: cargo || db.users[userIndex].cargo,
            bio: bio || db.users[userIndex].bio
        };
        
        writeDB(db);
        
        res.json({
            success: true,
            message: 'Usuário atualizado com sucesso'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ROTA DE ATIVIDADES
// ============================================

app.get('/api/atividades', (req, res) => {
    try {
        const db = readDB();
        const atividades = db.atividades.sort((a, b) => 
            new Date(b.data) - new Date(a.data)
        );
        res.json(atividades);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.get('/api/atividades/recentes', (req, res) => {
    try {
        const db = readDB();
        const atividades = db.atividades
            .sort((a, b) => new Date(b.data) - new Date(a.data))
            .slice(0, 10);
        res.json(atividades);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ROTA DE ESTATÍSTICAS
// ============================================

app.get('/api/estatisticas', (req, res) => {
    try {
        const db = readDB();
        const totalUsers = db.users.length;
        const totalFotos = (db.fotos || []).length;
        const totalAtividades = db.atividades.length;
        
        res.json({
            totalUsers,
            totalFotos,
            totalAtividades
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// INICIAR SERVIDOR
// ============================================

app.listen(PORT, () => {
    console.log('\n🚀 ========================================');
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    console.log('📊 ========================================');
    console.log(`📝 API disponível em http://localhost:${PORT}/api`);
    console.log(`📤 Upload: POST http://localhost:${PORT}/api/upload`);
    console.log(`🖼️ Fotos: GET http://localhost:${PORT}/api/fotos`);
    console.log('🚀 ========================================\n');
});

console.log('✅ Server.js carregado com sucesso!');
console.log('🔐 Senhas com bcrypt habilitado!');