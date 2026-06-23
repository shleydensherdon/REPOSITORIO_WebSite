// ============================================
// SCRIPT PARA LIMPAR USUÁRIOS
// ============================================

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const DB_PATH = path.join(__dirname, 'db.json');

// Configurar interface de linha de comando
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// ============================================
// FUNÇÕES
// ============================================

function readDB() {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('❌ Erro ao ler banco de dados:', error);
        return null;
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

function listarUsuarios(users) {
    console.log('\n📋 ========================================');
    console.log('          LISTA DE USUÁRIOS');
    console.log('========================================\n');
    
    users.forEach((user, index) => {
        console.log(`${index + 1}. ID: ${user.id}`);
        console.log(`   Nome: ${user.nome}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Cargo: ${user.cargo}`);
        console.log(`   Status: ${user.status}`);
        console.log(`   Cadastro: ${new Date(user.dataCadastro).toLocaleString('pt-BR')}`);
        console.log('   ----------------------------------------');
    });
    
    console.log(`\n📊 Total: ${users.length} usuários`);
    console.log('========================================\n');
}

function mostrarMenu() {
    console.log('\n🔧 ========================================');
    console.log('         GERENCIAR USUÁRIOS');
    console.log('========================================');
    console.log('1. 📋 Listar todos os usuários');
    console.log('2. 🗑️  Deletar usuário por ID');
    console.log('3. 🗑️  Deletar usuário por email');
    console.log('4. 🧹 Limpar todos os usuários (exceto admin)');
    console.log('5. 🔄 Resetar banco de dados (usuários padrão)');
    console.log('0. ❌ Sair');
    console.log('========================================\n');
}

// ============================================
// FUNÇÕES DE AÇÃO
// ============================================

function deletarPorId(db, id) {
    const userIndex = db.users.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
        console.log(`❌ Usuário com ID "${id}" não encontrado!`);
        return false;
    }
    
    const usuario = db.users[userIndex];
    console.log(`\n🗑️  Deletando usuário:`);
    console.log(`   Nome: ${usuario.nome}`);
    console.log(`   Email: ${usuario.email}`);
    
    // Confirmar
    rl.question('\nTem certeza? (s/N): ', (answer) => {
        if (answer.toLowerCase() === 's') {
            db.users.splice(userIndex, 1);
            writeDB(db);
            console.log(`✅ Usuário "${usuario.nome}" deletado com sucesso!`);
        } else {
            console.log('❌ Operação cancelada.');
        }
        mostrarMenu();
        perguntarAcao();
    });
}

function deletarPorEmail(db, email) {
    const userIndex = db.users.findIndex(u => u.email === email);
    
    if (userIndex === -1) {
        console.log(`❌ Usuário com email "${email}" não encontrado!`);
        return false;
    }
    
    const usuario = db.users[userIndex];
    console.log(`\n🗑️  Deletando usuário:`);
    console.log(`   Nome: ${usuario.nome}`);
    console.log(`   Email: ${usuario.email}`);
    
    rl.question('\nTem certeza? (s/N): ', (answer) => {
        if (answer.toLowerCase() === 's') {
            db.users.splice(userIndex, 1);
            writeDB(db);
            console.log(`✅ Usuário "${usuario.nome}" deletado com sucesso!`);
        } else {
            console.log('❌ Operação cancelada.');
        }
        mostrarMenu();
        perguntarAcao();
    });
}

function limparUsuarios(db) {
    const adminUsers = db.users.filter(u => u.email === 'admin@email.com');
    const outros = db.users.filter(u => u.email !== 'admin@email.com');
    
    if (outros.length === 0) {
        console.log('ℹ️  Nenhum usuário para limpar (apenas admin).');
        mostrarMenu();
        perguntarAcao();
        return;
    }
    
    console.log(`\n🧹 Limpando ${outros.length} usuário(s)...`);
    outros.forEach(u => {
        console.log(`   - ${u.nome} (${u.email})`);
    });
    
    rl.question('\nTem certeza? (s/N): ', (answer) => {
        if (answer.toLowerCase() === 's') {
            db.users = adminUsers;
            writeDB(db);
            console.log(`✅ ${outros.length} usuários deletados!`);
        } else {
            console.log('❌ Operação cancelada.');
        }
        mostrarMenu();
        perguntarAcao();
    });
}

function resetarBanco(db) {
    console.log('\n🔄 Resetando banco de dados...');
    console.log('⚠️  Isso removerá TODOS os usuários e recriará os padrões.');
    
    rl.question('\nTem certeza? (s/N): ', (answer) => {
        if (answer.toLowerCase() === 's') {
            db.users = [
                {
                    id: "1",
                    nome: "Administrador",
                    email: "admin@email.com",
                    password: "admin123",
                    telefone: "(11) 99999-9999",
                    cargo: "Administrador",
                    bio: "Administrador do sistema",
                    status: "ativo",
                    dataCadastro: new Date().toISOString(),
                    ultimoAcesso: null,
                    avatar: "avatar_default.jpg"
                },
                {
                    id: "2",
                    nome: "Usuário Teste",
                    email: "usuario@email.com",
                    password: "123456",
                    telefone: "(11) 88888-8888",
                    cargo: "Usuário",
                    bio: "Usuário comum do sistema",
                    status: "ativo",
                    dataCadastro: new Date().toISOString(),
                    ultimoAcesso: null,
                    avatar: "avatar_default.jpg"
                }
            ];
            
            // Limpar atividades
            db.atividades = [];
            db.fotos = [];
            
            writeDB(db);
            console.log('✅ Banco de dados resetado com sucesso!');
            console.log('👤 Admin: admin@email.com / admin123');
            console.log('👤 Usuário: usuario@email.com / 123456');
        } else {
            console.log('❌ Operação cancelada.');
        }
        mostrarMenu();
        perguntarAcao();
    });
}

// ============================================
// MENU PRINCIPAL
// ============================================

function perguntarAcao() {
    rl.question('\nEscolha uma opção: ', (opcao) => {
        const db = readDB();
        if (!db) {
            console.log('❌ Erro ao ler banco de dados.');
            rl.close();
            return;
        }
        
        switch(opcao) {
            case '1':
                listarUsuarios(db.users);
                mostrarMenu();
                perguntarAcao();
                break;
                
            case '2':
                rl.question('Digite o ID do usuário: ', (id) => {
                    deletarPorId(db, id);
                });
                break;
                
            case '3':
                rl.question('Digite o email do usuário: ', (email) => {
                    deletarPorEmail(db, email);
                });
                break;
                
            case '4':
                limparUsuarios(db);
                break;
                
            case '5':
                resetarBanco(db);
                break;
                
            case '0':
                console.log('👋 Saindo...');
                rl.close();
                break;
                
            default:
                console.log('❌ Opção inválida!');
                mostrarMenu();
                perguntarAcao();
        }
    });
}

// ============================================
// INICIAR
// ============================================

console.log('🚀 ========================================');
console.log('      GERENCIADOR DE USUÁRIOS');
console.log('========================================\n');

mostrarMenu();
perguntarAcao();

// Tratar fechamento
rl.on('close', function() {
    console.log('\n👋 Até logo!');
    process.exit(0);
});