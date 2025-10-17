document.addEventListener('DOMContentLoaded', () => {
    // --- Elemen DOM ---
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const finalScoreElement = document.getElementById('finalScore');
    const restartButton = document.getElementById('restartButton');

    // --- Konstanta Game ---
    const GRID_SIZE = 20;
    const CELL_SIZE = canvas.width / GRID_SIZE;

    // --- Variabel Game ---
    let snake, food, dx, dy, score, highScore, gameLoopInterval;

    // --- Inisialisasi Game ---
    function initGame() {
        // Posisi awal ular di tengah
        snake = [{ x: 10, y: 10 }];
        // Arah awal ular (tidak bergerak)
        dx = 0;
        dy = 0;
        // Buat makanan pertama
        food = createFood();
        // Reset skor
        score = 0;
        scoreElement.textContent = score;
        // Sembunyikan layar game over
        gameOverScreen.classList.add('hidden');
        // Muat skor tertinggi
        loadHighScore();
        // Mulai loop game
        clearInterval(gameLoopInterval); // Hentikan loop yang lama jika ada
        gameLoopInterval = setInterval(gameLoop, 150); // Kecepatan ular
    }

    // --- Loop Utama Game ---
    function gameLoop() {
        // Hentikan game jika ular menabrak
        if (didGameEnd()) {
            endGame();
            return;
        }

        clearCanvas();
        moveSnake();
        drawFood();
        drawSnake();
    }

    // --- Fungsi Gambar ---
    function clearCanvas() {
        ctx.fillStyle = '#1a252f';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function drawSnake() {
        snake.forEach(segment => {
            ctx.fillStyle = '#2ecc71'; // Hijau terang untuk ular
            ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE - 2, CELL_SIZE - 2);
        });
    }

    function drawFood() {
        ctx.fillStyle = '#e74c3c'; // Merah untuk makanan
        ctx.beginPath();
        ctx.arc(food.x * CELL_SIZE + CELL_SIZE / 2, food.y * CELL_SIZE + CELL_SIZE / 2, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
    }

    // --- Fungsi Logika ---
    function moveSnake() {
        // Buat kepala baru berdasarkan arah
        const head = { x: snake[0].x + dx, y: snake[0].y + dy };
        snake.unshift(head);

        // Cek apakah ular makan
        const didEatFood = snake[0].x === food.x && snake[0].y === food.y;
        if (didEatFood) {
            score += 10;
            scoreElement.textContent = score;
            food = createFood(); // Buat makanan baru
        } else {
            // Jika tidak makan, hapus ekor
            snake.pop();
        }
    }

    function createFood() {
        let newFoodPosition;
        while (true) {
            newFoodPosition = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE)
            };
            // Pastikan makanan tidak muncul di tubuh ular
            let isOnSnake = snake.some(segment => segment.x === newFoodPosition.x && segment.y === newFoodPosition.y);
            if (!isOnSnake) break;
        }
        return newFoodPosition;
    }

    function didGameEnd() {
        // Tabrakan dengan dinding
        const head = snake[0];
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
            return true;
        }
        // Tabrakan dengan tubuh sendiri
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                return true;
            }
        }
        return false;
    }

    // --- Fungsi Akhir Game ---
    function endGame() {
        clearInterval(gameLoopInterval);
        finalScoreElement.textContent = score;
        gameOverScreen.classList.remove('hidden');
        saveHighScore();
    }

    function saveHighScore() {
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
            highScoreElement.textContent = highScore;
        }
    }

    function loadHighScore() {
        highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
        highScoreElement.textContent = highScore;
    }

    // --- Event Listener ---
    document.addEventListener('keydown', changeDirection);

    function changeDirection(event) {
        const LEFT_KEY = 37;
        const RIGHT_KEY = 39;
        const UP_KEY = 38;
        const DOWN_KEY = 40;

        const keyPressed = event.keyCode;
        const goingUp = dy === -1;
        const goingDown = dy === 1;
        const goingRight = dx === 1;
        const goingLeft = dx === -1;

        if (keyPressed === LEFT_KEY && !goingRight) {
            dx = -1;
            dy = 0;
        }
        if (keyPressed === UP_KEY && !goingDown) {
            dx = 0;
            dy = -1;
        }
        if (keyPressed === RIGHT_KEY && !goingLeft) {
            dx = 1;
            dy = 0;
        }
        if (keyPressed === DOWN_KEY && !goingUp) {
            dx = 0;
            dy = 1;
        }
    }

    restartButton.addEventListener('click', initGame);

    // --- Mulai Game untuk Pertama Kali ---
    initGame();
});