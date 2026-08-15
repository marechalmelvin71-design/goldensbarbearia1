document.addEventListener('DOMContentLoaded', () => {

    // --- ANIMAÇÃO DE ENTRADA (SPLASH SCREEN) ---
    const introScreen = document.getElementById('intro-screen');
    setTimeout(() => {
        if (introScreen) {
            introScreen.classList.add('fade-out');
        }
    }, 1800);

    // --- MOTOR DE PARTÍCULAS / BRILHOS NO FUNDO (#bg-particles) ---
    const canvas = document.getElementById('bg-particles');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        // Atualizar dimensões ao redimensionar a tela
        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        // Interação com a posição do mouse
        let mouse = {
            x: null,
            y: null,
            radius: 120
        };

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });

        window.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Classe da Partícula / Brilho Suave
        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.radius = Math.random() * 2.2 + 0.6; // Tamanho suave
                this.baseAlpha = Math.random() * 0.45 + 0.15; // Transparência elegante
                this.alpha = this.baseAlpha;
                this.speedX = (Math.random() - 0.5) * 0.4; // Movimento sutil
                this.speedY = (Math.random() - 0.5) * 0.4;
                this.pulseSpeed = Math.random() * 0.02 + 0.005;
                this.pulseAngle = Math.random() * Math.PI * 2;
            }

            update() {
                // Movimento contínuo
                this.x += this.speedX;
                this.y += this.speedY;

                // Animação de pulsação de brilho
                this.pulseAngle += this.pulseSpeed;
                this.alpha = this.baseAlpha + Math.sin(this.pulseAngle) * 0.15;

                // Reposicionar se sair dos limites da tela
                if (this.x < 0) this.x = width;
                if (this.x > width) this.x = 0;
                if (this.y < 0) this.y = height;
                if (this.y > height) this.y = 0;

                // Reação suave com a aproximação do cursor do mouse
                if (mouse.x !== null && mouse.y !== null) {
                    let dx = mouse.x - this.x;
                    let dy = mouse.y - this.y;
                    let distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < mouse.radius) {
                        let force = (mouse.radius - distance) / mouse.radius;
                        this.x -= (dx / distance) * force * 1.5;
                        this.y -= (dy / distance) * force * 1.5;
                    }
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(156, 141, 92, ${Math.max(0, this.alpha)})`;
                ctx.shadowBlur = 8;
                ctx.shadowColor = 'rgba(156, 141, 92, 0.5)';
                ctx.fill();
                ctx.shadowBlur = 0; // Reseta o shadow para otimização
            }
        }

        // Criar o grupo de partículas (50 partículas para manter leveza e elegância)
        const particlesArray = [];
        const particleCount = 50;

        for (let i = 0; i < particleCount; i++) {
            particlesArray.push(new Particle());
        }

        // Loop de Animação do Canvas
        function animateParticles() {
            ctx.clearRect(0, 0, width, height);

            particlesArray.forEach(p => {
                p.update();
                p.draw();
            });

            requestAnimationFrame(animateParticles);
        }

        animateParticles();
    }

    // --- ANIMAÇÃO NO SCROLL (SCROLL REVEAL) ---
    const scrollObserverOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, scrollObserverOptions);

    const elementsToAnimate = document.querySelectorAll('.animate-on-scroll');
    elementsToAnimate.forEach(element => {
        scrollObserver.observe(element);
    });

    // --- CALCULADORA DE SERVIÇOS ---
    const checkboxes = document.querySelectorAll('.service-checkbox');
    const totalPriceElement = document.getElementById('total-price');
    const btnAgendarCalculated = document.getElementById('btn-agendar-calculated');
    const whatsappBaseUrl = "https://wa.me/551155395678?text=";

    function updateTotal() {
        let total = 0;
        let selectedServices = [];

        checkboxes.forEach(checkbox => {
            if (checkbox.checked) {
                total += parseFloat(checkbox.getAttribute('data-price'));
                selectedServices.push(checkbox.getAttribute('data-name'));
            }
        });

        totalPriceElement.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

        if (selectedServices.length > 0) {
            btnAgendarCalculated.classList.remove('disabled');
            
            const message = `Olá! Gostaria de agendar os seguintes serviços:\n- ${selectedServices.join('\n- ')}\n\n*Total estimado:* R$ ${total.toFixed(2).replace('.', ',')}`;
            btnAgendarCalculated.href = whatsappBaseUrl + encodeURIComponent(message);
        } else {
            btnAgendarCalculated.classList.add('disabled');
            btnAgendarCalculated.href = "#";
        }
    }

    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateTotal);
    });
});