const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- CONFIGURAÇÃO DO PERSONAGEM ---
const playerImg = new Image();
playerImg.src = 'https://i.ibb.co/yFNbH8kD/IMG-20260312-130144-removebg-preview.webp'; // Link da imagem

let score = 0;
let gemsCollected = 0;
const gravity = 0.6;
const worldWidth = 6000;
let camX = 0;

const player = {
    x: 150, y: 100, w: 45, h: 65,
    vx: 0, vy: 0, speed: 6,
    jumpForce: -15, jumps: 0,
    facing: 1, isAttacking: false
};

// Mapa Gigante
const platforms = [
    {x: 0, y: canvas.height-60, w: 1500, h: 60},
    {x: 1500, y: canvas.height-30, w: 450, h: 30, type: 'lava'},
    {x: 1950, y: canvas.height-60, w: 4050, h: 60},
    // Plataformas das Esmeraldas
    {x: 800, y: canvas.height-220, w: 200, h: 30},
    {x: 2300, y: canvas.height-220, w: 200, h: 30},
    {x: 4000, y: canvas.height-220, w: 200, h: 30},
    {x: 5500, y: canvas.height-220, w: 200, h: 30},
    // Porta Final
    {x: 5900, y: canvas.height-160, w: 80, h: 100, type: 'door'}
];

const gems = [
    {x: 890, y: canvas.height-265, collected: false},
    {x: 2390, y: canvas.height-265, collected: false},
    {x: 4090, y: canvas.height-265, collected: false},
    {x: 5590, y: canvas.height-265, collected: false}
];

// Criar 12 esqueletos para cada esmeralda (48 total)
const enemies = [];
[800, 2300, 4000, 5500].forEach(posX => {
    for(let i=0; i<12; i++) {
        enemies.push({
            x: posX - 250 + (i * 80),
            y: canvas.height - 120,
            w: 35, h: 60, alive: true, vx: 2, 
            startX: posX - 250 + (i * 80), range: 100
        });
    }
});

function update() {
    player.vy += gravity;
    player.x += player.vx;
    player.y += player.vy;

    // Colisão Plataforma
    platforms.forEach(p => {
        if (player.x < p.x + p.w && player.x + player.w > p.x &&
            player.y + player.h > p.y && player.y + player.h < p.y + p.h) {
            if(p.type === 'lava') resetGame();
            else if(p.type === 'door' && gemsCollected < 4) player.x = p.x - player.w;
            else if(p.type === 'door' && gemsCollected >= 4) { alert("VITÓRIA!"); resetGame(); }
            else {
                player.y = p.y - player.h;
                player.vy = 0; player.jumps = 0;
            }
        }
    });

    // Inimigos (Esqueletos)
    enemies.forEach(en => {
        if(!en.alive) return;
        en.x += en.vx;
        if(Math.abs(en.x - en.startX) > en.range) en.vx *= -1;

        // Ataque
        if(player.isAttacking && Math.abs((player.x + player.facing*40) - en.x) < 50 && Math.abs(player.y - en.y) < 50) {
            en.alive = false; score += 50; document.getElementById('score').innerText = score;
        } else if(Math.abs(player.x - en.x) < 30 && Math.abs(player.y - en.y) < 40) resetGame();
    });

    // Coleta Esmeraldas
    gems.forEach(g => {
        if(!g.collected && Math.abs(player.x - g.x) < 40 && Math.abs(player.y - g.y) < 60) {
            g.collected = true; gemsCollected++;
            document.getElementById('gems').innerText = gemsCollected;
        }
    });

    camX = player.x - canvas.width / 3;
    if(camX < 0) camX = 0;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.save();
    ctx.translate(-camX, 0);

    // Chão e Objetos
    platforms.forEach(p => {
        ctx.fillStyle = p.type === 'lava' ? '#ff4500' : p.type === 'door' ? '#8B4513' : '#2d5a27';
        if(p.type === 'door' && gemsCollected >= 4) ctx.fillStyle = '#4CAF50';
        ctx.fillRect(p.x, p.y, p.w, p.h);
    });

    // Esmeraldas
    gems.forEach(g => {
        if(!g.collected) {
            ctx.fillStyle = '#00FF7F';
            ctx.fillRect(g.x, g.y, 20, 20);
        }
    });

    // Esqueletos
    enemies.forEach(en => {
        if(en.alive) {
            ctx.fillStyle = "#eee"; ctx.fillRect(en.x, en.y, en.w, 20); // Cabeça
            ctx.fillStyle = "#fff"; ctx.fillRect(en.x+15, en.y+20, 4, 40); // Osso central
        }
    });

    // Desenha Personagem (Imagem)
    if (player.facing === -1) {
        ctx.save();
        ctx.translate(player.x + player.w, player.y);
        ctx.scale(-1, 1);
        ctx.drawImage(playerImg, 0, 0, player.w, player.h);
        ctx.restore();
    } else {
        ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);
    }

    // Espada
    if(player.isAttacking) {
        ctx.fillStyle = "silver";
        ctx.fillRect(player.facing === 1 ? player.x+player.w : player.x-30, player.y+30, 30, 8);
    }
    
    ctx.restore();
}

function resetGame() {
    player.x = 150; player.y = 100; player.vy = 0;
    gemsCollected = 0;
    document.getElementById('gems').innerText = "0";
    gems.forEach(g => g.collected = false);
    enemies.forEach(en => en.alive = true);
}

function loop() { update(); draw(); requestAnimationFrame(loop); }

// Eventos dos Botões
document.getElementById('btn-left').ontouchstart = (e) => { e.preventDefault(); player.vx = -player.speed; player.facing = -1; };
document.getElementById('btn-right').ontouchstart = (e) => { e.preventDefault(); player.vx = player.speed; player.facing = 1; };
document.getElementById('btn-left').ontouchend = document.getElementById('btn-right').ontouchend = () => player.vx = 0;
document.getElementById('btn-jump').onclick = () => { if(player.jumps < 2) { player.vy = player.jumpForce; player.jumps++; }};
document.getElementById('btn-attack').onclick = () => { player.isAttacking = true; setTimeout(() => player.isAttacking = false, 200); };

loop();
