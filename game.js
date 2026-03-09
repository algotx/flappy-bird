// Game Configuration
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 400;
canvas.height = 600;

// Game State
let gameState = 'start'; // start, playing, gameOver
let score = 0;
let bestScore = localStorage.getItem('bestScore') || 0;
let frames = 0;

// Bird Configuration
const bird = {
    x: 100,
    y: 250,
    width: 40,
    height: 30,
    velocity: 0,
    gravity: 0.5,
    jump: -9,
    rotation: 0,
    color: '#FFD700'
};

// Obstacles Configuration
const obstacles = [];
const obstacleWidth = 60;
const obstacleGap = 180;
const obstacleSpeed = 2.5;
let obstacleTimer = 0;
const obstacleTypes = ['blade', 'laser', 'spike', 'saw'];

// Particles
const particles = [];

// Cloud Configuration
const clouds = [];

// Stars for background
const stars = [];

// Mountains for parallax
const mountains = [];

// Floating particles in background
const bgParticles = [];

// Initialize clouds
function initClouds() {
    for (let i = 0; i < 5; i++) {
        clouds.push({
            x: Math.random() * canvas.width,
            y: Math.random() * 200,
            width: 60 + Math.random() * 40,
            height: 30 + Math.random() * 20,
            speed: 0.3 + Math.random() * 0.5
        });
    }
}

// Initialize stars
function initStars() {
    for (let i = 0; i < 50; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height * 0.6,
            size: Math.random() * 2,
            twinkle: Math.random() * Math.PI * 2,
            speed: Math.random() * 0.02 + 0.01
        });
    }
}

// Initialize mountains
function initMountains() {
    for (let i = 0; i < 3; i++) {
        mountains.push({
            x: i * 200 - 100,
            height: 150 + Math.random() * 100,
            width: 200,
            speed: 0.2 + i * 0.1
        });
    }
}

// Initialize background particles
function initBgParticles() {
    for (let i = 0; i < 30; i++) {
        bgParticles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 3 + 1,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: (Math.random() - 0.5) * 0.5,
            opacity: Math.random() * 0.5 + 0.2
        });
    }
}

// Particle System
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = (Math.random() - 0.5) * 6;
        this.life = 1;
        this.decay = 0.02;
        this.size = Math.random() * 4 + 2;
        this.color = color;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1;
        this.life -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Create explosion effect
function createExplosion(x, y, color) {
    for (let i = 0; i < 20; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// Create trail effect with multiple colors (neon theme)
function createTrail(x, y) {
    if (frames % 2 === 0) {
        const colors = ['#FFD700', '#00FFFF', '#FF00FF', '#00FF00', '#FF0000'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        particles.push(new Particle(x, y, color));
    }
}

// Create score popup effect
function createScorePopup(x, y, score) {
    const popup = {
        x: x,
        y: y,
        text: '+1',
        life: 1,
        decay: 0.02,
        vy: -2
    };
    
    const animatePopup = () => {
        if (popup.life <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = popup.life;
        ctx.font = 'bold 32px Arial';
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.strokeText(popup.text, popup.x, popup.y);
        ctx.fillText(popup.text, popup.x, popup.y);
        ctx.restore();
        
        popup.y += popup.vy;
        popup.life -= popup.decay;
        
        requestAnimationFrame(animatePopup);
    };
    
    animatePopup();
}

// Draw stars with twinkling (enhanced for night)
function drawStars() {
    stars.forEach(star => {
        star.twinkle += star.speed;
        const opacity = (Math.sin(star.twinkle) + 1) / 2;
        
        ctx.save();
        ctx.globalAlpha = opacity;
        
        // Star colors
        const colors = ['#FFFFFF', '#C8DCFF', '#FFE4B5', '#E0FFFF'];
        const color = colors[Math.floor(star.x * star.y) % colors.length];
        
        ctx.fillStyle = color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;
        
        // Draw star shape
        const spikes = 4;
        const outerRadius = star.size * 2;
        const innerRadius = star.size;
        
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / spikes;
            const x = star.x + Math.cos(angle) * radius;
            const y = star.y + Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    });
}

// Draw mountains with parallax (night theme)
function drawMountains() {
    mountains.forEach((mountain, index) => {
        const gradient = ctx.createLinearGradient(0, canvas.height - mountain.height, 0, canvas.height - 100);
        gradient.addColorStop(0, `rgba(${20 + index * 10}, ${25 + index * 10}, ${50 + index * 15}, 0.${4 + index})`);
        gradient.addColorStop(1, `rgba(${10 + index * 5}, ${15 + index * 5}, ${30 + index * 10}, 0.${3 + index})`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(mountain.x, canvas.height - 100);
        ctx.lineTo(mountain.x + mountain.width / 2, canvas.height - mountain.height);
        ctx.lineTo(mountain.x + mountain.width, canvas.height - 100);
        ctx.closePath();
        ctx.fill();
        
        // Moonlit snow cap
        ctx.fillStyle = `rgba(200, 220, 255, 0.${3 + index})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(200, 220, 255, 0.5)';
        ctx.beginPath();
        ctx.moveTo(mountain.x + mountain.width / 2 - 20, canvas.height - mountain.height + 30);
        ctx.lineTo(mountain.x + mountain.width / 2, canvas.height - mountain.height);
        ctx.lineTo(mountain.x + mountain.width / 2 + 20, canvas.height - mountain.height + 30);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        
        mountain.x -= mountain.speed;
        if (mountain.x + mountain.width < 0) {
            mountain.x = canvas.width;
        }
    });
}

// Draw background particles (fireflies/magic particles)
function drawBgParticles() {
    bgParticles.forEach(particle => {
        ctx.save();
        ctx.globalAlpha = particle.opacity * (Math.sin(frames * 0.05 + particle.x) * 0.5 + 0.5);
        
        // Firefly colors
        const colors = ['#FFD700', '#00FFFF', '#FF69B4', '#7FFF00'];
        const color = colors[Math.floor(particle.x * particle.y) % colors.length];
        
        ctx.fillStyle = color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;
    });
}

// Draw clouds (dark night clouds)
function drawClouds() {
    clouds.forEach(cloud => {
        ctx.save();
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(100, 120, 150, 0.3)';
        
        const gradient = ctx.createRadialGradient(cloud.x + cloud.width / 2, cloud.y, 0, cloud.x + cloud.width / 2, cloud.y, cloud.width);
        gradient.addColorStop(0, 'rgba(60, 70, 100, 0.6)');
        gradient.addColorStop(0.5, 'rgba(40, 50, 80, 0.4)');
        gradient.addColorStop(1, 'rgba(30, 40, 70, 0.2)');
        ctx.fillStyle = gradient;
        
        ctx.beginPath();
        ctx.arc(cloud.x, cloud.y, cloud.width / 3, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.width / 3, cloud.y - 5, cloud.width / 4, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.width / 2, cloud.y, cloud.width / 3.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Moonlight edge
        ctx.fillStyle = 'rgba(200, 220, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(cloud.x, cloud.y - 2, cloud.width / 3.5, 0, Math.PI);
        ctx.fill();
        
        ctx.restore();
        
        cloud.x -= cloud.speed;
        if (cloud.x + cloud.width < 0) {
            cloud.x = canvas.width + 50;
            cloud.y = Math.random() * 200;
        }
    });
}

// Draw bird with rotation and animation
function drawBird() {
    ctx.save();
    ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
    
    // Rotation based on velocity
    bird.rotation = Math.min(Math.max(bird.velocity * 3, -30), 90) * Math.PI / 180;
    ctx.rotate(bird.rotation);
    
    // Glow effect
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
    
    // Bird body (gradient)
    const gradient = ctx.createRadialGradient(-5, -5, 5, 0, 0, bird.width / 2);
    gradient.addColorStop(0, '#FFF9E6');
    gradient.addColorStop(0.3, '#FFD700');
    gradient.addColorStop(0.7, '#FFA500');
    gradient.addColorStop(1, '#FF8C00');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, bird.width / 2, bird.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Shine highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.ellipse(-5, -5, 8, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Wing animation with gradient
    const wingOffset = Math.sin(frames * 0.3) * 5;
    const wingGradient = ctx.createLinearGradient(-20, wingOffset, 10, wingOffset);
    wingGradient.addColorStop(0, '#FF8C00');
    wingGradient.addColorStop(0.5, '#FFA500');
    wingGradient.addColorStop(1, '#FFD700');
    
    ctx.fillStyle = wingGradient;
    ctx.beginPath();
    ctx.ellipse(-5, wingOffset, 15, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Wing details
    ctx.strokeStyle = 'rgba(255, 140, 0, 0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-15 + i * 5, wingOffset - 5);
        ctx.lineTo(-10 + i * 5, wingOffset + 5);
        ctx.stroke();
    }
    
    // Eye white
    ctx.shadowBlur = 5;
    ctx.shadowColor = '#FFF';
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(10, -5, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye pupil
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(12, -5, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye shine
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(13, -6, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Beak with gradient
    const beakGradient = ctx.createLinearGradient(15, -2, 25, 0);
    beakGradient.addColorStop(0, '#FF6347');
    beakGradient.addColorStop(1, '#FF4500');
    ctx.fillStyle = beakGradient;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(25, -2);
    ctx.lineTo(25, 2);
    ctx.closePath();
    ctx.fill();
    
    // Beak highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.moveTo(15, -1);
    ctx.lineTo(20, -1.5);
    ctx.lineTo(20, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

// Draw pipes with gradient and shine
function drawPipes() {
    pipes.forEach(pipe => {
        ctx.save();
        
        // Shadow for depth
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;
        
        // Top pipe
        const topGradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipeWidth, 0);
        topGradient.addColorStop(0, '#2ECC71');
        topGradient.addColorStop(0.3, '#27AE60');
        topGradient.addColorStop(0.7, '#229954');
        topGradient.addColorStop(1, '#1E8449');
        
        ctx.fillStyle = topGradient;
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
        
        // Top pipe cap with 3D effect
        const capGradient = ctx.createLinearGradient(pipe.x - 5, 0, pipe.x + pipeWidth + 5, 0);
        capGradient.addColorStop(0, '#27AE60');
        capGradient.addColorStop(0.5, '#2ECC71');
        capGradient.addColorStop(1, '#27AE60');
        ctx.fillStyle = capGradient;
        ctx.fillRect(pipe.x - 5, pipe.top - 30, pipeWidth + 10, 30);
        
        // Pipe texture lines
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 2;
        for (let i = 0; i < pipe.top; i += 20) {
            ctx.beginPath();
            ctx.moveTo(pipe.x, i);
            ctx.lineTo(pipe.x + pipeWidth, i);
            ctx.stroke();
        }
        
        // Shine effect with gradient
        const shineGradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + 20, 0);
        shineGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        shineGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = shineGradient;
        ctx.fillRect(pipe.x, 0, 20, pipe.top);
        
        // Bottom pipe
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.fillStyle = topGradient;
        ctx.fillRect(pipe.x, pipe.bottom, pipeWidth, canvas.height - pipe.bottom);
        
        // Bottom pipe cap
        ctx.fillStyle = capGradient;
        ctx.fillRect(pipe.x - 5, pipe.bottom, pipeWidth + 10, 30);
        
        // Pipe texture lines
        ctx.shadowBlur = 0;
        for (let i = pipe.bottom; i < canvas.height - 100; i += 20) {
            ctx.beginPath();
            ctx.moveTo(pipe.x, i);
            ctx.lineTo(pipe.x + pipeWidth, i);
            ctx.stroke();
        }
        
        // Shine effect
        ctx.fillStyle = shineGradient;
        ctx.fillRect(pipe.x, pipe.bottom, 20, canvas.height - pipe.bottom);
        
        // Glow in the gap
        if (gameState === 'playing') {
            const glowGradient = ctx.createRadialGradient(
                pipe.x + pipeWidth / 2, pipe.top + pipeGap / 2, 0,
                pipe.x + pipeWidth / 2, pipe.top + pipeGap / 2, pipeGap / 2
            );
            glowGradient.addColorStop(0, 'rgba(255, 215, 0, 0.2)');
            glowGradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
            ctx.fillStyle = glowGradient;
            ctx.fillRect(pipe.x - 20, pipe.top, pipeWidth + 40, pipeGap);
        }
        
        ctx.restore();
    });
}

// Update bird physics
function updateBird() {
    bird.velocity += bird.gravity;
    bird.y += bird.velocity;
    
    // Create trail effect
    if (gameState === 'playing') {
        createTrail(bird.x, bird.y + bird.height / 2);
    }
}

// Update obstacles
function updateObstacles() {
    if (gameState !== 'playing') return;
    
    obstacleTimer++;
    if (obstacleTimer > 90) {
        const minTop = 50;
        const maxTop = canvas.height - obstacleGap - 50;
        const top = Math.random() * (maxTop - minTop) + minTop;
        const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
        
        obstacles.push({
            x: canvas.width,
            top: top,
            bottom: top + obstacleGap,
            scored: false,
            type: type,
            rotation: 0
        });
        obstacleTimer = 0;
    }
    
    obstacles.forEach((obstacle, index) => {
        obstacle.x -= obstacleSpeed;
        obstacle.rotation += 0.05;
        
        // Score when passing obstacle
        if (!obstacle.scored && obstacle.x + obstacleWidth < bird.x) {
            obstacle.scored = true;
            score++;
            document.getElementById('currentScore').textContent = score;
            createExplosion(bird.x, bird.y + bird.height / 2, '#00FFFF');
            createScorePopup(obstacle.x + obstacleWidth / 2, obstacle.top + obstacleGap / 2, score);
        }
        
        // Remove off-screen obstacles
        if (obstacle.x + obstacleWidth < 0) {
            obstacles.splice(index, 1);
        }
    });
}

// Draw rotating blade obstacle
function drawBlade(x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Blade glow
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#FF0000';
    
    // Draw 4 blades
    for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        
        const gradient = ctx.createLinearGradient(0, 0, size, 0);
        gradient.addColorStop(0, '#FF0000');
        gradient.addColorStop(0.5, '#CC0000');
        gradient.addColorStop(1, '#990000');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(size, -3);
        ctx.lineTo(size, 3);
        ctx.lineTo(0, 8);
        ctx.closePath();
        ctx.fill();
        
        // Blade edge highlight
        ctx.strokeStyle = '#FF6666';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(size, -3);
        ctx.stroke();
        
        ctx.restore();
    }
    
    // Center hub
    const hubGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
    hubGradient.addColorStop(0, '#666');
    hubGradient.addColorStop(1, '#333');
    ctx.fillStyle = hubGradient;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// Draw laser obstacle
function drawLaser(x, topY, bottomY) {
    ctx.save();
    
    // Laser emitter top
    const emitterGradient = ctx.createLinearGradient(x, topY - 30, x + obstacleWidth, topY - 30);
    emitterGradient.addColorStop(0, '#444');
    emitterGradient.addColorStop(0.5, '#666');
    emitterGradient.addColorStop(1, '#444');
    ctx.fillStyle = emitterGradient;
    ctx.fillRect(x, topY - 30, obstacleWidth, 30);
    
    // Laser beam
    const beamGradient = ctx.createLinearGradient(x, 0, x + obstacleWidth, 0);
    beamGradient.addColorStop(0, 'rgba(0, 255, 255, 0.3)');
    beamGradient.addColorStop(0.5, 'rgba(0, 255, 255, 0.8)');
    beamGradient.addColorStop(1, 'rgba(0, 255, 255, 0.3)');
    
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#00FFFF';
    ctx.fillStyle = beamGradient;
    ctx.fillRect(x + 15, 0, obstacleWidth - 30, topY);
    
    // Laser core
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 25, 0, obstacleWidth - 50, topY);
    
    // Laser emitter bottom
    ctx.shadowBlur = 0;
    ctx.fillStyle = emitterGradient;
    ctx.fillRect(x, bottomY, obstacleWidth, 30);
    
    // Bottom laser beam
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#00FFFF';
    ctx.fillStyle = beamGradient;
    ctx.fillRect(x + 15, bottomY + 30, obstacleWidth - 30, canvas.height - bottomY - 30);
    
    // Bottom laser core
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 25, bottomY + 30, obstacleWidth - 50, canvas.height - bottomY - 30);
    
    // Particles along laser
    for (let i = 0; i < 5; i++) {
        const py = (frames * 5 + i * 50) % topY;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(x + obstacleWidth / 2, py, 3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

// Draw spike obstacle
function drawSpike(x, topY, bottomY) {
    ctx.save();
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#FF00FF';
    
    // Top spikes
    const spikeCount = 5;
    const spikeWidth = obstacleWidth / spikeCount;
    
    for (let i = 0; i < spikeCount; i++) {
        const gradient = ctx.createLinearGradient(x + i * spikeWidth, topY - 40, x + i * spikeWidth + spikeWidth, topY);
        gradient.addColorStop(0, '#FF00FF');
        gradient.addColorStop(0.5, '#CC00CC');
        gradient.addColorStop(1, '#990099');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(x + i * spikeWidth, topY);
        ctx.lineTo(x + i * spikeWidth + spikeWidth / 2, topY - 40);
        ctx.lineTo(x + i * spikeWidth + spikeWidth, topY);
        ctx.closePath();
        ctx.fill();
        
        // Spike highlight
        ctx.strokeStyle = '#FF66FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + i * spikeWidth, topY);
        ctx.lineTo(x + i * spikeWidth + spikeWidth / 2, topY - 40);
        ctx.stroke();
    }
    
    // Bottom spikes
    for (let i = 0; i < spikeCount; i++) {
        const gradient = ctx.createLinearGradient(x + i * spikeWidth, bottomY, x + i * spikeWidth + spikeWidth, bottomY + 40);
        gradient.addColorStop(0, '#FF00FF');
        gradient.addColorStop(0.5, '#CC00CC');
        gradient.addColorStop(1, '#990099');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(x + i * spikeWidth, bottomY);
        ctx.lineTo(x + i * spikeWidth + spikeWidth / 2, bottomY + 40);
        ctx.lineTo(x + i * spikeWidth + spikeWidth, bottomY);
        ctx.closePath();
        ctx.fill();
        
        // Spike highlight
        ctx.strokeStyle = '#FF66FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + i * spikeWidth, bottomY);
        ctx.lineTo(x + i * spikeWidth + spikeWidth / 2, bottomY + 40);
        ctx.stroke();
    }
    
    ctx.restore();
}

// Draw saw obstacle
function drawSaw(x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Saw glow
    ctx.shadowBlur = 25;
    ctx.shadowColor = '#FFFF00';
    
    // Saw teeth
    const teeth = 20;
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
        const angle = (i * Math.PI * 2) / teeth;
        const nextAngle = ((i + 1) * Math.PI * 2) / teeth;
        const midAngle = (angle + nextAngle) / 2;
        
        const innerX = Math.cos(angle) * (size - 10);
        const innerY = Math.sin(angle) * (size - 10);
        const outerX = Math.cos(midAngle) * size;
        const outerY = Math.sin(midAngle) * size;
        const nextInnerX = Math.cos(nextAngle) * (size - 10);
        const nextInnerY = Math.sin(nextAngle) * (size - 10);
        
        if (i === 0) ctx.moveTo(innerX, innerY);
        ctx.lineTo(outerX, outerY);
        ctx.lineTo(nextInnerX, nextInnerY);
    }
    ctx.closePath();
    ctx.fill();
    
    // Saw body
    const bodyGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size - 15);
    bodyGradient.addColorStop(0, '#FFA500');
    bodyGradient.addColorStop(0.7, '#FF8C00');
    bodyGradient.addColorStop(1, '#FF6347');
    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.arc(0, 0, size - 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Center detail
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// Draw all obstacles
function drawObstacles() {
    obstacles.forEach(obstacle => {
        switch (obstacle.type) {
            case 'blade':
                drawBlade(obstacle.x + obstacleWidth / 2, obstacle.top - 40, 60, obstacle.rotation);
                drawBlade(obstacle.x + obstacleWidth / 2, obstacle.bottom + 40, 60, -obstacle.rotation);
                break;
            case 'laser':
                drawLaser(obstacle.x, obstacle.top, obstacle.bottom);
                break;
            case 'spike':
                drawSpike(obstacle.x, obstacle.top, obstacle.bottom);
                break;
            case 'saw':
                drawSaw(obstacle.x + obstacleWidth / 2, obstacle.top - 50, 50, obstacle.rotation * 2);
                drawSaw(obstacle.x + obstacleWidth / 2, obstacle.bottom + 50, 50, -obstacle.rotation * 2);
                break;
        }
    });
}

// Update pipes (keep for compatibility, but use obstacles)
function updatePipes() {
    updateObstacles();
}

// Collision detection
function checkCollision() {
    // Ground and ceiling
    if (bird.y + bird.height > canvas.height || bird.y < 0) {
        return true;
    }
    
    // Obstacles
    for (let obstacle of obstacles) {
        if (bird.x + bird.width > obstacle.x && 
            bird.x < obstacle.x + obstacleWidth) {
            if (bird.y < obstacle.top || bird.y + bird.height > obstacle.bottom) {
                return true;
            }
        }
    }
    
    return false;
}

// Draw ground with animation (night theme)
function drawGround() {
    const groundHeight = 80;
    const groundY = canvas.height - groundHeight;
    
    // Ground gradient (darker for night)
    const gradient = ctx.createLinearGradient(0, groundY, 0, canvas.height);
    gradient.addColorStop(0, '#2C3E50');
    gradient.addColorStop(0.3, '#1C2833');
    gradient.addColorStop(1, '#0B1218');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, groundY, canvas.width, groundHeight);
    
    // Glowing grass on top
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00FF88';
    ctx.fillStyle = '#00CC66';
    ctx.fillRect(0, groundY - 10, canvas.width, 10);
    ctx.shadowBlur = 0;
    
    // Grass details with glow
    ctx.strokeStyle = '#00FF88';
    ctx.lineWidth = 2;
    for (let i = 0; i < canvas.width; i += 10) {
        const offset = (frames + i) % 20;
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#00FF88';
        ctx.beginPath();
        ctx.moveTo(i + offset, groundY - 5);
        ctx.lineTo(i + offset + 3, groundY - 12);
        ctx.stroke();
    }
    ctx.shadowBlur = 0;
    
    // Neon lights on ground
    for (let i = 0; i < canvas.width; i += 50) {
        const x = i + (frames * 0.5) % 50;
        const colors = ['#FF00FF', '#00FFFF', '#FFFF00', '#FF0000'];
        const color = colors[Math.floor(i / 50) % colors.length];
        
        ctx.fillStyle = color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.arc(x, groundY + 20, 3, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.shadowBlur = 0;
}

// Update particles
function updateParticles() {
    particles.forEach((particle, index) => {
        particle.update();
        particle.draw();
        
        if (particle.life <= 0) {
            particles.splice(index, 1);
        }
    });
}

// Draw background (Night theme)
function drawBackground() {
    // Night sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0a0e27');
    gradient.addColorStop(0.3, '#16213e');
    gradient.addColorStop(0.7, '#1a1a2e');
    gradient.addColorStop(1, '#0f0f1e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Moon with glow
    ctx.save();
    ctx.shadowBlur = 50;
    ctx.shadowColor = 'rgba(200, 220, 255, 0.8)';
    
    const moonGradient = ctx.createRadialGradient(350, 80, 0, 350, 80, 45);
    moonGradient.addColorStop(0, '#FFFFFF');
    moonGradient.addColorStop(0.4, '#E8F4FF');
    moonGradient.addColorStop(0.7, '#C8DCFF');
    moonGradient.addColorStop(1, 'rgba(180, 200, 255, 0.6)');
    ctx.fillStyle = moonGradient;
    ctx.beginPath();
    ctx.arc(350, 80, 45, 0, Math.PI * 2);
    ctx.fill();
    
    // Moon craters
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(180, 200, 220, 0.3)';
    ctx.beginPath();
    ctx.arc(340, 75, 8, 0, Math.PI * 2);
    ctx.arc(360, 85, 6, 0, Math.PI * 2);
    ctx.arc(355, 70, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    // Moonlight rays
    ctx.save();
    for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI / 4) + (frames * 0.003);
        const gradient = ctx.createLinearGradient(
            350, 80,
            350 + Math.cos(angle) * 100, 80 + Math.sin(angle) * 100
        );
        gradient.addColorStop(0, 'rgba(200, 220, 255, 0.15)');
        gradient.addColorStop(1, 'rgba(200, 220, 255, 0)');
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(350, 80);
        ctx.lineTo(350 + Math.cos(angle) * 100, 80 + Math.sin(angle) * 100);
        ctx.stroke();
    }
    ctx.restore();
    
    // Distant city lights
    ctx.fillStyle = 'rgba(255, 200, 100, 0.6)';
    for (let i = 0; i < 15; i++) {
        const x = i * 30 + (frames * 0.1) % 30;
        const y = canvas.height - 120 - Math.random() * 40;
        ctx.fillRect(x, y, 2, 2);
    }
}

// Game loop
function gameLoop() {
    frames++;
    
    // Clear canvas
    drawBackground();
    drawStars();
    drawBgParticles();
    drawMountains();
    drawClouds();
    
    if (gameState === 'playing') {
        updateBird();
        updatePipes();
        
        if (checkCollision()) {
            gameOver();
        }
    }
    
    drawObstacles();
    drawBird();
    updateParticles();
    drawGround();
    
    requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {
    gameState = 'playing';
    score = 0;
    bird.y = 250;
    bird.velocity = 0;
    obstacles.length = 0;
    obstacleTimer = 0;
    particles.length = 0;
    
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('currentScore').textContent = '0';
}

// Game over
function gameOver() {
    gameState = 'gameOver';
    
    // Create explosion at bird position
    createExplosion(bird.x + bird.width / 2, bird.y + bird.height / 2, '#FF6B6B');
    
    // Update best score
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('bestScore', bestScore);
    }
    
    document.getElementById('finalScore').textContent = score;
    document.getElementById('bestScore').textContent = bestScore;
    document.getElementById('gameOverScreen').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
}

// Bird jump
function jump() {
    if (gameState === 'playing') {
        bird.velocity = bird.jump;
        createExplosion(bird.x, bird.y + bird.height, '#87CEEB');
    }
}

// Event listeners
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', startGame);

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'start') {
            startGame();
        }
        jump();
    }
});

canvas.addEventListener('click', () => {
    if (gameState === 'start') {
        startGame();
    }
    jump();
});

// Initialize
initClouds();
initStars();
initMountains();
initBgParticles();
document.getElementById('bestScore').textContent = bestScore;
gameLoop();
