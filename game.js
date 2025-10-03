const canvas = document.getElementById('mazeCanvas');
const ctx = canvas.getContext('2d');

let seconds = 0;
let gameEnded = false;
let stopPlayer = false;
let player = { 
    x: 680, 
    y: 470, 
    width: 20, 
    height: 20, 
    imageWidth: 45, 
    imageHeight: 60
};

let playerImage = new Image();
playerImage.src = 'imgs/player-1.png';

const coinImage = new Image();
coinImage.src = "imgs/points.png";
let coinCounter = 0;
let joyAvailable = true;

// مصفوفة للفقاعات
let bubbles = [];
let lastBubbleTime = 0;

// إنشاء الفقاعات
function createBubbles() {
    const now = Date.now();
    if (now - lastBubbleTime > 300) {
        for (let i = 0; i < 2; i++) {
            bubbles.push({
                x: Math.random() * canvas.width,
                y: canvas.height + 10,
                size: Math.random() * 8 + 3,
                speed: Math.random() * 1.5 + 0.5,
                opacity: Math.random() * 0.4 + 0.2
            });
        }
        lastBubbleTime = now;
    }
}

// رسم الفقاعات
function drawBubbles() {
    createBubbles();
    
    ctx.save();
    bubbles.forEach((bubble, index) => {
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, bubble.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${bubble.opacity})`;
        ctx.fill();
        
        // تحريك الفقاعة للأعلى
        bubble.y -= bubble.speed;
        
        // إزالة الفقاعات التي خرجت من الشاشة
        if (bubble.y < -bubble.size) {
            bubbles.splice(index, 1);
        }
    });
    ctx.restore();
}

// رسم خلفية الماء
function drawWaterBackground() {
    // خلفية متدرجة للماء
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1e90ff'); // أزرق فاتح
    gradient.addColorStop(0.5, '#1c86ee'); // أزرق متوسط
    gradient.addColorStop(1, '#104e8b'); // أزرق غامق
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // تأثيرات موج خفيفة
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const y = 100 + i * 150 + Math.sin(Date.now() * 0.0005 + i) * 8;
        ctx.moveTo(0, y);
        for (let x = 0; x < canvas.width; x += 30) {
            const waveY = y + Math.sin(x * 0.03 + Date.now() * 0.001 + i) * 5;
            ctx.lineTo(x, waveY);
        }
        ctx.stroke();
    }
}

let coins = [
    { x: 30, y: 290, collected: false, win: false, message: "Regular Coin!" },
    { x: 520, y: 200, collected: false, win: false, message: "Regular Coin!" },
    { x: 15, y: 460, collected: false, win: true, message: "Congratulations! You found the treasure!" },
    { x: 130, y: 90, collected: false, win: false, message: "Regular Coin!" },
    { x: 680, y: 250, collected: false, win: false, message: "Regular Coin!" },
    { x: 170, y: 270, collected: false, win: false, message: "Regular Coin!" },
];

function collectCoin(playerX, playerY) {
    if (gameEnded) return;

    coins.forEach(coin => {
        if (!coin.collected &&
            playerX < coin.x + 20 && playerX + player.width + 20 > coin.x &&
            playerY < coin.y + 20 && playerY + player.height + 20 > coin.y) {
            coin.collected = true;
            
            // إنشاء فقاعات عند جمع العملة
            for (let i = 0; i < 8; i++) {
                bubbles.push({
                    x: coin.x + 10,
                    y: coin.y + 10,
                    size: Math.random() * 6 + 2,
                    speed: Math.random() * 2 + 1,
                    opacity: Math.random() * 0.5 + 0.2
                });
            }
            
            if(coin.win){
                showPopup(coin.message, coin.win);
            }
            coinCounter++;
        }
    });
}

function checkAllCoinsCollected() {
    return coins.every(coin => coin.collected);
}

function endGame() {
    gameEnded = true;

    let hours = Math.floor(seconds / 3600);
    let mins = Math.floor((seconds % 3600) / 60);
    let secs = seconds % 60;
    const totalTime = `${hours}h ${mins}m ${secs}s`;
 
    setTimeout(() => {
        window.location.reload();
    }, 2000);
}

function showPopup(message, win) {
    let popup = document.createElement("div");
    popup.className = "my-popup";
    
    if (win) {
        // Video when exiting water
        let video = document.createElement('video');
        video.src = 'imgs/player-2.webm';
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.style.width = '100%';
        video.style.height = '100%';
        video.style.objectFit = 'cover';
        video.style.borderRadius = '8px';
        
        popup.appendChild(video);
        
        // Add text
        let messageText = document.createElement('div');
        messageText.textContent = message;
        messageText.style.position = 'absolute';
        messageText.style.top = '50%';
        messageText.style.left = '50%';
        messageText.style.transform = 'translate(-50%, -50%)';
        messageText.style.color = 'white';
        messageText.style.fontWeight = 'bold';
        messageText.style.fontSize = '1.2rem';
        messageText.style.textAlign = 'center';
        messageText.style.zIndex = '10';
        messageText.style.textShadow = '2px 2px 4px rgba(0,0,0,0.5)';
        
        popup.appendChild(messageText);
        
    } else {
        popup.style.backgroundImage = 'url("imgs/popup-3.png")';
        popup.style.backgroundSize = 'cover';
        popup.style.backgroundPosition = 'center';
        popup.textContent = message;
    }

    document.body.appendChild(popup);
    stopPlayer = true;

    setTimeout(() => {
        closepopup(popup);

        if (checkAllCoinsCollected() || win) {
            endGame();
        }
        setJoystickState(false);
    }, 5000);
}

function closepopup(popup) {
    setTimeout(() => {
        document.body.removeChild(popup);
        if(!gameEnded){
            stopPlayer = false;
            setJoystickState(true);
        }
    }, 1000);
}

let walls = [
    [0, 50, 740, 50], [740, 50, 740, 500], [0, 500, 740, 500], [0, 490, 720, 490], 
    [0, 50, 0, 430], [0, 50, 720, 50], [720, 50, 720, 430], [460, 430, 460, 490], 
    [120, 430, 120, 490], [590, 430, 720, 430], [590, 390, 590, 430], [550, 390, 550, 430], 
    [380, 390, 380, 430], [180, 390, 180, 430], [60, 390, 60, 430], [180, 430, 380, 430], 
    [120, 430, 60, 430], [550, 390, 380, 390], [60, 390, 340, 390], [120, 350, 120, 390], 
    [340, 350, 340, 390], [260, 350, 480, 350], [160, 330, 210, 330], [0, 330, 70, 330], 
    [550, 300, 550, 350], [390, 300, 390, 350], [160, 300, 160, 390], [210, 180, 210, 330], 
    [70, 230, 70, 330], [70, 300, 120, 300], [260, 300, 340, 300], [390, 300, 480, 300], 
    [550, 300, 590, 300], [340, 230, 340, 300], [320, 230, 320, 230], [590, 180, 590, 330], 
    [0, 180, 110, 180], [210, 180, 260, 180], [590, 180, 720, 180], [350, 180, 430, 180], 
    [320, 230, 470, 230], [390, 180, 390, 180], [430, 130, 430, 180], [470, 130, 470, 230], 
    [550, 180, 550, 230], [260, 180, 260, 300], [650, 230, 650, 370], [650, 280, 720, 280], 
    [160, 180, 160, 230], [160, 180, 260, 180], [550, 180, 680, 180], [350, 130, 350, 180], 
    [0, 130, 80, 130], [160, 130, 260, 130], [430, 130, 550, 130], [590, 130, 720, 130], 
    [120, 130, 350, 130], [160, 130, 160, 130], [390, 130, 390, 130], [550, 90, 550, 130]
];

function drawWalls() {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)"; // جدران بيضاء شفافة
    ctx.lineWidth = 4;
    ctx.shadowColor = "rgba(0, 100, 200, 0.6)";
    ctx.shadowBlur = 8;
    
    walls.forEach(wall => {
        ctx.beginPath();
        ctx.moveTo(wall[0], wall[1]);
        ctx.lineTo(wall[2], wall[3]);
        ctx.stroke();
    });
    
    ctx.shadowBlur = 0;
}

function drawPlayer() {
    // تأثير الطفو في الماء
    const floatOffset = Math.sin(Date.now() * 0.005) * 3;
    
    ctx.drawImage(playerImage, player.x - 15, player.y - 50 + floatOffset, player.imageWidth + 10, player.imageHeight + 10);
    
    // تأثير فقاعات حول اللاعب
    if (Math.random() < 0.2) {
        bubbles.push({
            x: player.x + Math.random() * 25 - 10,
            y: player.y + 30,
            size: Math.random() * 3 + 1,
            speed: Math.random() * 1 + 0.3,
            opacity: Math.random() * 0.3 + 0.1
        });
    }
}

let time = 0;

function drawCoins() {
    time += 0.1;

    coins.forEach((coin, index) => {
        if (!coin.collected) {
            const bounce = Math.sin(time + index) * 5;
            const float = Math.sin(time * 2 + index) * 2;

            ctx.save();
            ctx.shadowBlur = 25;
            ctx.shadowColor = "rgba(255, 215, 0, 0.8)";
            ctx.drawImage(coinImage, coin.x - 20, coin.y - 25 + bounce + float, 40, 40);
            ctx.restore();

            // فقاعات حول العملات
            if (Math.random() < 0.05) {
                bubbles.push({
                    x: coin.x + Math.random() * 25 - 10,
                    y: coin.y + 10,
                    size: Math.random() * 2 + 1,
                    speed: Math.random() * 0.5 + 0.2,
                    opacity: Math.random() * 0.2 + 0.1
                });
            }
        }
    });
}

function movePlayer(event) {
    const speed = 8;
    let nextX = player.x;
    let nextY = player.y;
    let isArrowClicked = true;

    switch (event.key) {
        case 'ArrowUp':
            nextY -= speed;
            break;
        case 'ArrowDown':
            nextY += speed;
            break;
        case 'ArrowLeft':
            nextX -= speed;
            break;
        case 'ArrowRight':
            nextX += speed;
            break;
        default:
            isArrowClicked = false;
            break;
    }

    if (!isCollidingWithWalls(nextX, nextY, player.width, player.height) && isArrowClicked && !stopPlayer) {
        player.x = nextX;
        player.y = nextY;
        
        // إنشاء فقاعات عند الحركة
        if (Math.random() < 0.3) {
            bubbles.push({
                x: player.x + 15,
                y: player.y + 40,
                size: Math.random() * 4 + 2,
                speed: Math.random() * 1.5 + 0.5,
                opacity: Math.random() * 0.4 + 0.1
            });
        }
    }

    collectCoin(player.x, player.y);
}

function isCollidingWithWalls(nextX, nextY, width, height) {
    for (let wall of walls) {
        const [x1, y1, x2, y2] = wall;

        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);

        if (y1 === y2) {
            if (nextY + height > minY && nextY < minY &&
                ((nextX + width > minX && nextX < maxX) || (nextX > minX && nextX < maxX))) {
                return true;
            }
        }

        if (x1 === x2) {
            if (nextX + width > minX && nextX < minX &&
                ((nextY + height > minY && nextY < maxY) || (nextY > minY && nextY < maxY))) {
                return true;
            }
        }
    }
    return false;
}

let joystickEnabled = true;
let joy;

function initializeJoystick() {
    if (!joystickEnabled) return;
    
    joy = new VirtualJoystick({
        container: document.body,
        mouseSupport: true,
        limitStickTravel: true,
        stickRadius: 100
    });
}

function destroyJoystick() {
    if (joy) {
        joy.destroy();
        joy = null;
    }
}

function setJoystickState(enabled) {
    joystickEnabled = enabled;
    
    if (enabled) {
        initializeJoystick();
        joyAvailable = true;
    } else {
        destroyJoystick();
        joyAvailable = false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (joystickEnabled) {
        initializeJoystick();
    }
}, { passive: false });

function handleJoystickMovement() {
    if (!joy || typeof joy.deltaX !== 'function' || typeof joy.deltaY !== 'function') {
        return;
    }

    const dx = joy.deltaX();
    const dy = joy.deltaY();

    const magnitude = Math.sqrt(dx * dx + dy * dy);
    if (magnitude > 0) {
        const normalizedX = (dx / magnitude) * 2;
        const normalizedY = (dy / magnitude) * 2;

        let nextX = player.x + normalizedX;
        let nextY = player.y + normalizedY;

        if (!isCollidingWithWalls(nextX, player.y, player.width, player.height) && !stopPlayer) {
            player.x = nextX;
        }
        if (!isCollidingWithWalls(player.x, nextY, player.width, player.height) && !stopPlayer) {
            player.y = nextY;
        }
        
        // فقاعات عند استخدام الجويستيك
        if (Math.random() < 0.2) {
            bubbles.push({
                x: player.x + 15,
                y: player.y + 40,
                size: Math.random() * 3 + 1,
                speed: Math.random() * 1 + 0.3,
                opacity: Math.random() * 0.3 + 0.1
            });
        }
    }

    collectCoin(player.x, player.y);
}

function gameLoop() {
    // رسم خلفية الماء أولاً
    drawWaterBackground();
    
    // ثم رسم العناصر الأخرى
    drawWalls();
    drawCoins();
    drawPlayer();
    drawBubbles();
    
    if(joyAvailable){
        handleJoystickMovement();
    }
    requestAnimationFrame(gameLoop);
}

// تهيئة اللعبة
gameLoop();

window.addEventListener('keydown', movePlayer);

function calculateTimeTaken() {
    return 42;
}

document.getElementById('playerName').textContent = localStorage.getItem('username') || 'Guest';