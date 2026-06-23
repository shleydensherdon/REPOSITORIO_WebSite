// Módulo de validações compartilhadas
const Validacoes = {
    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },
    
    validarSenhaForte(password) {
        const hasMinLength = password.length >= 6;
        const hasNumber = /[0-9]/.test(password);
        const hasUpperCase = /[A-Z]/.test(password);
        const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
        
        let strength = 0;
        if (hasMinLength) strength++;
        if (hasNumber) strength++;
        if (hasUpperCase) strength++;
        if (hasSpecialChar) strength++;
        
        return {
            valida: strength >= 2,
            strength: strength,
            feedback: {
                text: ['Muito fraca', 'Fraca', 'Média', 'Forte', 'Muito forte', 'Excelente'][strength] || 'Fraca',
                color: ['#fc8181', '#f6ad55', '#f6e05e', '#48bb78', '#38a169', '#2f855a'][strength] || '#fc8181'
            }
        };
    },
    
    validarNome(nome) {
        return nome.trim().length >= 3;
    },
    
    sanitizar(texto) {
        const element = document.createElement('div');
        element.textContent = texto;
        return element.innerHTML;
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Validacoes;
}