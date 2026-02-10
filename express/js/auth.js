// AUTH.JS - Sistema de Autenticação Avançado

class AuthSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('siteexpress_users')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('siteexpress_currentUser')) || null;
        this.token = localStorage.getItem('siteexpress_token');
    }
    
    // Registro de usuário
    register(userData) {
        return new Promise((resolve, reject) => {
            // Validações
            if(!this.validateRegistration(userData)) {
                reject(new Error('Dados de registro inválidos'));
                return;
            }
            
            // Verificar se e-mail já existe
            if(this.users.find(u => u.email === userData.email)) {
                reject(new Error('E-mail já cadastrado'));
                return;
            }
            
            // Criar novo usuário
            const newUser = {
                id: Date.now(),
                ...userData,
                avatar: this.getInitials(userData.name),
                createdAt: new Date().toISOString(),
                plan: 'free',
                projects: [],
                settings: {
                    emailNotifications: true,
                    smsNotifications: false,
                    language: 'pt'
                }
            };
            
            // Adicionar ao banco de dados
            this.users.push(newUser);
            this.saveUsers();
            
            // Login automático
            this.login(userData.email, userData.password)
                .then(() => resolve(newUser))
                .catch(reject);
        });
    }
    
    // Login
    login(email, password) {
        return new Promise((resolve, reject) => {
            const user = this.users.find(u => 
                u.email === email && u.password === password
            );
            
            if(user) {
                this.currentUser = user;
                this.token = this.generateToken();
                
                // Salvar no localStorage
                localStorage.setItem('siteexpress_currentUser', JSON.stringify(user));
                localStorage.setItem('siteexpress_token', this.token);
                
                resolve(user);
            } else {
                reject(new Error('Credenciais inválidas'));
            }
        });
    }
    
    // Login com Google (simulado)
    loginWithGoogle() {
        return new Promise((resolve) => {
            // Simulação de login com Google
            setTimeout(() => {
                const mockUser = {
                    id: Date.now(),
                    name: "Usuário Google",
                    email: `google${Date.now()}@exemplo.com`,
                    avatar: "GG",
                    provider: 'google',
                    createdAt: new Date().toISOString(),
                    plan: 'free'
                };
                
                // Verificar se já existe
                let user = this.users.find(u => u.email === mockUser.email);
                if(!user) {
                    user = mockUser;
                    this.users.push(user);
                    this.saveUsers();
                }
                
                this.currentUser = user;
                this.token = this.generateToken();
                
                localStorage.setItem('siteexpress_currentUser', JSON.stringify(user));
                localStorage.setItem('siteexpress_token', this.token);
                
                resolve(user);
            }, 1000);
        });
    }
    
    // Logout
    logout() {
        this.currentUser = null;
        this.token = null;
        
        localStorage.removeItem('siteexpress_currentUser');
        localStorage.removeItem('siteexpress_token');
        
        return true;
    }
    
    // Recuperação de senha
    recoverPassword(email) {
        return new Promise((resolve, reject) => {
            const user = this.users.find(u => u.email === email);
            
            if(user) {
                // Em produção, enviar e-mail de recuperação
                // Aqui apenas simulamos
                setTimeout(() => {
                    resolve({
                        success: true,
                        message: 'Instruções enviadas para seu e-mail'
                    });
                }, 1500);
            } else {
                reject(new Error('E-mail não encontrado'));
            }
        });
    }
    
    // Alterar senha
    changePassword(currentPassword, newPassword) {
        return new Promise((resolve, reject) => {
            if(!this.currentUser) {
                reject(new Error('Usuário não autenticado'));
                return;
            }
            
            // Verificar senha atual
            const user = this.users.find(u => u.id === this.currentUser.id);
            if(!user || user.password !== currentPassword) {
                reject(new Error('Senha atual incorreta'));
                return;
            }
            
            // Atualizar senha
            user.password = newPassword;
            this.saveUsers();
            
            resolve({ success: true, message: 'Senha alterada com sucesso' });
        });
    }
    
    // Atualizar perfil
    updateProfile(profileData) {
        return new Promise((resolve, reject) => {
            if(!this.currentUser) {
                reject(new Error('Usuário não autenticado'));
                return;
            }
            
            const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
            if(userIndex === -1) {
                reject(new Error('Usuário não encontrado'));
                return;
            }
            
            // Atualizar dados
            this.users[userIndex] = {
                ...this.users[userIndex],
                ...profileData,
                avatar: this.getInitials(profileData.name || this.users[userIndex].name)
            };
            
            // Atualizar usuário atual
            this.currentUser = this.users[userIndex];
            
            // Salvar
            this.saveUsers();
            localStorage.setItem('siteexpress_currentUser', JSON.stringify(this.currentUser));
            
            resolve(this.currentUser);
        });
    }
    
    // Verificar autenticação
    isAuthenticated() {
        return !!this.currentUser && !!this.token;
    }
    
    // Obter usuário atual
    getCurrentUser() {
        return this.currentUser;
    }
    
    // Validar token (simulado)
    validateToken() {
        return new Promise((resolve) => {
            // Simulação de validação de token
            setTimeout(() => {
                resolve({
                    valid: !!this.token,
                    user: this.currentUser
                });
            }, 500);
        });
    }
    
    // Métodos auxiliares
    validateRegistration(userData) {
        return (
            userData.name &&
            userData.email &&
            userData.password &&
            userData.password.length >= 8 &&
            this.validateEmail(userData.email)
        );
    }
    
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    getInitials(name) {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substr(0, 2);
    }
    
    generateToken() {
        return 'token_' + Math.random().toString(36).substr(2) + Date.now().toString(36);
    }
    
    saveUsers() {
        localStorage.setItem('siteexpress_users', JSON.stringify(this.users));
    }
    
    // Gerenciamento de sessão
    getSessionTime() {
        const loginTime = localStorage.getItem('siteexpress_login_time');
        if(!loginTime) return 0;
        
        return Date.now() - parseInt(loginTime);
    }
    
    refreshSession() {
        localStorage.setItem('siteexpress_login_time', Date.now().toString());
    }
    
    // Limpar dados antigos (manutenção)
    cleanupOldSessions() {
        const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        const loginTime = localStorage.getItem('siteexpress_login_time');
        
        if(loginTime && parseInt(loginTime) < oneWeekAgo) {
            this.logout();
            return true;
        }
        
        return false;
    }
}

// Criar instância global
const auth = new AuthSystem();

// Inicializar sessão
document.addEventListener('DOMContentLoaded', function() {
    // Verificar sessão existente
    auth.validateToken().then(({ valid, user }) => {
        if(valid && user) {
            console.log('Usuário autenticado:', user.name);
            
            // Atualizar tempo de sessão
            auth.refreshSession();
            
            // Limpar sessões antigas
            auth.cleanupOldSessions();
        }
    });
});

// Exportar para uso global
window.auth = auth;