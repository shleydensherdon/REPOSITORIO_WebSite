// Configurações do sistema
const CONFIG = {
    APP_NAME: 'Meu Sistema de Login',
    APP_VERSION: '2.0.0',
    API_URL: 'https://api.meusistema.com',
    TIMEOUT: 5000,
    MAX_LOGIN_ATTEMPTS: 5,
    
    COLORS: {
        primary: '#667eea',
        secondary: '#764ba2',
        success: '#48bb78',
        danger: '#fc8181',
        warning: '#f6ad55'
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}