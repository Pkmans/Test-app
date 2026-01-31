// Canvas setup
const canvas = document.getElementById('galaxyCanvas');
const ctx = canvas.getContext('2d');
const wishInput = document.getElementById('wishInput');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');
const instructions = document.getElementById('instructions');
const starCountEl = document.getElementById('starCount');
const wishCountEl = document.getElementById('wishCount');

// State
let isDrawing = false;
let stars = [];
let starCount = 0;
let wishCount = 0;
let shootingStars = [];

// Canvas sizing
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    redrawCanvas();
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Star class
class Star {
    constructor(x, y, wish = '') {
        this.x = x;
        this.y = y;
        this.wish = wish;
        this.size = Math.random() * 3 + 4;
        this.rotation = Math.random() * Math.PI * 2;
        this.twinkle = Math.random() * Math.PI * 2;
        this.color = this.getStarColor();
        this.glow = Math.random() * 0.5 + 0.5;
    }

    getStarColor() {
        const colors = [
            '#FFD700', // Gold
            '#FFF44F', // Bright yellow
            '#FFE4B5', // Moccasin
            '#FFFACD', // Lemon chiffon
            '#F0E68C', // Khaki
            '#FAFAD2', // Light goldenrod
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Glow effect
        const twinkleValue = Math.sin(this.twinkle) * 0.3 + 0.7;
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size * 3);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.3, this.color + '80');
        gradient.addColorStop(1, this.color + '00');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 3 * twinkleValue, 0, Math.PI * 2);
        ctx.fill();

        // Star shape (5-pointed)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const radius = i % 2 === 0 ? this.size : this.size / 2.5;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();

        // Inner glow
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const radius = i % 2 === 0 ? this.size * 0.4 : this.size * 0.15;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    update() {
        this.rotation += 0.02;
        this.twinkle += 0.05;
    }
}

// Shooting star class
class ShootingStar extends Star {
    constructor(x, y, wish) {
        super(x, y, wish);
        this.velocityX = (Math.random() - 0.5) * 8;
        this.velocityY = -Math.random() * 8 - 5;
        this.gravity = 0.1;
        this.trail = [];
        this.maxTrailLength = 15;
        this.opacity = 1;
        this.life = 1;
    }

    update() {
        super.update();
        
        // Add current position to trail
        this.trail.push({ x: this.x, y: this.y, opacity: this.opacity });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }

        // Physics
        this.velocityY += this.gravity;
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Fade out as it moves
        this.life -= 0.008;
        this.opacity = Math.max(0, this.life);

        return this.life > 0;
    }

    draw() {
        // Draw trail
        this.trail.forEach((point, index) => {
            const trailOpacity = (index / this.trail.length) * this.opacity * 0.5;
            ctx.save();
            ctx.globalAlpha = trailOpacity;
            ctx.fillStyle = this.color;
            const size = this.size * (index / this.trail.length);
            ctx.beginPath();
            ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // Draw main star
        ctx.save();
        ctx.globalAlpha = this.opacity;
        super.draw();
        
        // Draw wish text if exists
        if (this.wish && this.opacity > 0.5) {
            ctx.globalAlpha = this.opacity * 0.8;
            ctx.font = 'bold 14px "Segoe UI"';
            ctx.fillStyle = '#FFD700';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 3;
            ctx.textAlign = 'center';
            
            const maxWidth = 200;
            const truncatedWish = this.wish.length > 30 
                ? this.wish.substring(0, 30) + '...' 
                : this.wish;
            
            ctx.strokeText(truncatedWish, this.x, this.y - 20);
            ctx.fillText(truncatedWish, this.x, this.y - 20);
        }
        
        ctx.restore();
    }
}

// Mouse events
let lastX, lastY;

canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    const rect = canvas.getBoundingClientRect();
    lastX = e.clientX - rect.left;
    lastY = e.clientY - rect.top;
    
    // Hide instructions after first interaction
    instructions.classList.add('hidden');
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Only create star if moved enough distance
    const distance = Math.sqrt((x - lastX) ** 2 + (y - lastY) ** 2);
    if (distance > 30) {
        const star = new Star(x, y);
        stars.push(star);
        starCount++;
        starCountEl.textContent = starCount;
        lastX = x;
        lastY = y;
    }
});

canvas.addEventListener('mouseup', () => {
    isDrawing = false;
});

canvas.addEventListener('mouseleave', () => {
    isDrawing = false;
});

// Touch events for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isDrawing = true;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    lastX = touch.clientX - rect.left;
    lastY = touch.clientY - rect.top;
    instructions.classList.add('hidden');
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    const distance = Math.sqrt((x - lastX) ** 2 + (y - lastY) ** 2);
    if (distance > 30) {
        const star = new Star(x, y);
        stars.push(star);
        starCount++;
        starCountEl.textContent = starCount;
        lastX = x;
        lastY = y;
    }
});

canvas.addEventListener('touchend', () => {
    isDrawing = false;
});

// Send button
sendBtn.addEventListener('click', () => {
    if (stars.length === 0) {
        showNotification('Draw some stars first! ✨');
        return;
    }

    const wish = wishInput.value.trim();
    if (!wish) {
        showNotification('Write a wish first! ✍️');
        return;
    }

    // Convert all stars to shooting stars
    stars.forEach(star => {
        const shootingStar = new ShootingStar(star.x, star.y, wish);
        shootingStars.push(shootingStar);
    });

    // Clear canvas stars
    stars = [];
    wishInput.value = '';
    wishCount++;
    wishCountEl.textContent = wishCount;
    
    showNotification('Your wish has been sent to the universe! 🌟');
    instructions.classList.remove('hidden');
});

// Clear button
clearBtn.addEventListener('click', () => {
    stars = [];
    redrawCanvas();
    instructions.classList.remove('hidden');
});

// Notification system
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 1rem 2rem;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(102, 126, 234, 0.5);
        z-index: 10000;
        font-size: 1.1rem;
        font-weight: 600;
        animation: slideInDown 0.5s ease-out, slideOutUp 0.5s ease-out 2.5s;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add keyframes for notification animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInDown {
        from {
            transform: translateX(-50%) translateY(-100px);
            opacity: 0;
        }
        to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutUp {
        from {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
        to {
            transform: translateX(-50%) translateY(-100px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Animation loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Update and draw regular stars
    stars.forEach(star => {
        star.update();
        star.draw();
    });
    
    // Update and draw shooting stars
    shootingStars = shootingStars.filter(star => {
        const alive = star.update();
        star.draw();
        return alive;
    });
    
    requestAnimationFrame(animate);
}

function redrawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(star => star.draw());
}

// Start animation loop
animate();

// Welcome message
setTimeout(() => {
    showNotification('Welcome! Start drawing stars with your mouse! 🎨');
}, 500);
