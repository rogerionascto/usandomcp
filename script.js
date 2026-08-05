document.addEventListener('DOMContentLoaded', () => {
    const notifyBtn = document.getElementById('notifyBtn');
    const toastContainer = document.getElementById('toastContainer');
    let notificationCount = 0;

    // Solicitar permissão para Notificações do Navegador (Browser Native Notifications)
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }

    // Função para tocar um som sutil de notificação via Web Audio API (sem dependências externas)
    function playNotificationSound() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
            osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1); // A5

            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.3);
        } catch (e) {
            console.log('Audio Context não suportado ou bloqueado no primeiro clique.');
        }
    }

    // Criar Efeito Ripple no Botão
    function createRipple(event) {
        const button = event.currentTarget;
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;

        const rect = button.getBoundingClientRect();
        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - rect.left - radius}px`;
        circle.style.top = `${event.clientY - rect.top - radius}px`;
        circle.classList.add('ripple');

        const existingRipple = button.querySelector('.ripple');
        if (existingRipple) {
            existingRipple.remove();
        }

        button.appendChild(circle);
    }

    // Emitir Notificação Flutuante (In-App Toast)
    function showToast(title, message) {
        const toast = document.createElement('div');
        toast.className = 'toast';

        toast.innerHTML = `
            <div class="toast-badge">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
            </div>
            <div class="toast-body">
                <div class="toast-title">${title}</div>
                <div class="toast-desc">${message}</div>
            </div>
            <button class="toast-close" aria-label="Fechar">&times;</button>
            <div class="toast-progress"></div>
        `;

        // Botão de fechar manual
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            removeToast(toast);
        });

        toastContainer.appendChild(toast);

        // Remover automaticamente após 4 segundos
        setTimeout(() => {
            removeToast(toast);
        }, 4000);
    }

    function removeToast(toast) {
        if (!toast.classList.contains('hiding') && toast.parentNode) {
            toast.classList.add('hiding');
            toast.addEventListener('animationend', () => {
                if (toast.parentNode) {
                    toast.remove();
                }
            });
        }
    }

    // Emitir Notificação Nativa do Navegador (se permitida)
    function triggerNativeNotification(title, message) {
        if ('Notification' in window && Notification.permission === 'granted') {
            try {
                new Notification(title, {
                    body: message,
                    icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%236366f1"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>'
                });
            } catch (e) {
                console.log('Erro ao disparar notificação nativa:', e);
            }
        }
    }

    // Event Listener do Botão
    notifyBtn.addEventListener('click', (e) => {
        createRipple(e);
        playNotificationSound();

        notificationCount++;
        const title = `Notificação #${notificationCount}`;
        const timeString = new Date().toLocaleTimeString('pt-BR');
        const message = `Sua ação foi disparada com sucesso às ${timeString}!`;

        // Exibe a notificação visual na página (Toast)
        showToast(title, message);

        // Tenta também a notificação nativa do sistema/navegador
        triggerNativeNotification(title, message);
    });
});
