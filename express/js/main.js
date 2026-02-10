// MAIN.JS - FUNÇÕES PRINCIPAIS DO SISTEMA

// INICIALIZAÇÃO
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initForms();
    initModals();
    initAnimations();
});

// NAVEGAÇÃO
function initNavigation() {
    // Smooth scroll para links âncora
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Header scroll effect
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        if(window.scrollY > 100) {
            header.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
        } else {
            header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        }
    });
}

// FORMULÁRIOS
function initForms() {
    // Formulário de contato genérico
    const contactForms = document.querySelectorAll('form');
    contactForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleFormSubmit(this);
        });
    });
}

function handleFormSubmit(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    // Validação básica
    if(!data.name || !data.phone) {
        showAlert('Preencha os campos obrigatórios', 'error');
        return;
    }
    
    // Enviar para WhatsApp
    sendToWhatsApp(data, form);
    
    // Resetar formulário
    form.reset();
}

function sendToWhatsApp(data, form) {
    let message = "Olá! Recebi um novo contato:\n\n";
    
    // Adicionar todos os campos do formulário
    for(const [key, value] of Object.entries(data)) {
        if(value) {
            // Traduzir labels
            const label = translateField(key);
            message += `${label}: ${value}\n`;
        }
    }
    
    message += `\nEnviado do site em: ${new Date().toLocaleString('pt-BR')}`;
    
    // Seu número de WhatsApp
    const phone = "5511999999999"; // TROQUE POR SEU NÚMERO
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    
    // Abrir WhatsApp
    window.open(url, '_blank');
    
    // Mostrar confirmação
    showAlert('Redirecionando para o WhatsApp...', 'success');
}

function translateField(fieldName) {
    const translations = {
        'name': 'Nome',
        'phone': 'WhatsApp',
        'email': 'E-mail',
        'message': 'Mensagem',
        'business': 'Tipo de Negócio',
        'service': 'Serviço',
        'budget': 'Orçamento',
        'date': 'Data'
    };
    
    return translations[fieldName] || fieldName;
}

// MODAIS
function initModals() {
    // Fechar modais ao clicar fora
    document.addEventListener('click', function(event) {
        if(event.target.classList.contains('modal')) {
            hideModal(event.target.id);
        }
    });
    
    // Fechar modais com ESC
    document.addEventListener('keydown', function(e) {
        if(e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                hideModal(modal.id);
            });
        }
    });
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// ANIMAÇÕES
function initAnimations() {
    // Animar elementos ao rolar
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Elementos para animar
    document.querySelectorAll('.card, .business-card, .pricing-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
}

// ALERTAS
function showAlert(message, type = 'info') {
    // Remover alertas existentes
    document.querySelectorAll('.alert-container').forEach(el => el.remove());
    
    // Cores por tipo
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    
    // Criar container de alertas
    const alertContainer = document.createElement('div');
    alertContainer.className = 'alert-container';
    alertContainer.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
    `;
    
    // Criar alerta
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <div style="
            background: ${colors[type] || colors.info};
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 15px;
            min-width: 300px;
            max-width: 400px;
            animation: slideIn 0.3s ease;
        ">
            <i class="fas fa-${getAlertIcon(type)}" style="font-size: 1.2rem;"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="margin-left: auto; background: none; border: none; color: white; cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    alertContainer.appendChild(alert);
    document.body.appendChild(alertContainer);
    
    // Remover após 5 segundos
    setTimeout(() => {
        if(alertContainer.parentElement) {
            alertContainer.remove();
        }
    }, 5000);
}

function getAlertIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// FORMATAÇÃO
function formatPrice(value) {
    return 'R$ ' + parseFloat(value).toFixed(2).replace('.', ',');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

function formatPhone(phone) {
    // Formatar telefone brasileiro
    const cleaned = phone.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{2})(\d{5})(\d{4})$/);
    if(match) {
        return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phone;
}

// VALIDAÇÃO
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/;
    return re.test(phone);
}

function validateCPF(cpf) {
    cpf = cpf.replace(/[^\d]+/g,'');
    if(cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
    
    let soma = 0;
    for(let i = 0; i < 9; i++) {
        soma += parseInt(cpf.charAt(i)) * (10 - i);
    }
    
    let resto = 11 - (soma % 11);
    if(resto === 10 || resto === 11) resto = 0;
    if(resto !== parseInt(cpf.charAt(9))) return false;
    
    soma = 0;
    for(let i = 0; i < 10; i++) {
        soma += parseInt(cpf.charAt(i)) * (11 - i);
    }
    
    resto = 11 - (soma % 11);
    if(resto === 10 || resto === 11) resto = 0;
    if(resto !== parseInt(cpf.charAt(10))) return false;
    
    return true;
}

// COOKIES E LOCALSTORAGE
function setCookie(name, value, days) {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
}

function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for(let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while(c.charAt(0) === ' ') c = c.substring(1, c.length);
        if(c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

function setLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch(e) {
        console.error('Erro ao salvar no localStorage:', e);
        return false;
    }
}

function getLocalStorage(key) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch(e) {
        console.error('Erro ao ler do localStorage:', e);
        return null;
    }
}

// EXPORTAR FUNÇÕES PARA USO GLOBAL
window.showModal = showModal;
window.hideModal = hideModal;
window.showAlert = showAlert;
window.formatPrice = formatPrice;
window.formatDate = formatDate;
window.formatPhone = formatPhone;
window.validateEmail = validateEmail;
window.validatePhone = validatePhone;
window.validateCPF = validateCPF;
window.sendToWhatsApp = sendToWhatsApp;

// ANIMAÇÃO CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes slideUp {
        from {
            transform: translateY(20px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);