class DuckFlappyBird {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 400;
        this.canvas.height = 600;
        
        // Game state
        this.gameStarted = false;
        this.gameOver = false;
        this.score = 0;
        this.highScore = localStorage.getItem('highScore') || 0;
        this.pipes = [];
        this.gap = 150;
        this.pipeWidth = 60;
        this.pipeSpeed = 2;
        
        // Duck properties
        this.duck = {
            x: 50,
            y: this.canvas.height / 2,
            width: 40,
            height: 40,
            velocity: 0,
            gravity: 0.5,
            jump: -8,
            rotation: 0,
            rotationSpeed: 0.1
        };
        
        // Customization
        this.customization = {
            duckColor: '#FFD700',
            pipeColor: '#2ecc71',
            bgColor: '#87CEEB',
            duckImage: null,
            pipeImage: null,
            bgImage: null
        };
        
        // Event listeners
        this.setupEventListeners();
        
        // Initialize game
        this.init();
    }
    
    init() {
        this.updateHighScore();
        this.createPipes();
        this.loadCustomization();
    }
    
    setupEventListeners() {
        // Game controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                if (!this.gameStarted) {
                    this.startGame();
                } else if (!this.gameOver) {
                    this.jump();
                }
            }
        });
        
        this.canvas.addEventListener('click', () => {
            if (!this.gameStarted) {
                this.startGame();
            } else if (!this.gameOver) {
                this.jump();
            }
        });
        
        // Customization controls
        document.getElementById('startButton').addEventListener('click', () => this.startGame());
        document.getElementById('customizeButton').addEventListener('click', () => this.showCustomizeModal());
        document.getElementById('closeCustomize').addEventListener('click', () => this.hideCustomizeModal());
        
        // Customization inputs
        document.getElementById('duckColor').addEventListener('input', (e) => this.updateCustomization('duckColor', e.target.value));
        document.getElementById('pipeColor').addEventListener('input', (e) => this.updateCustomization('pipeColor', e.target.value));
        document.getElementById('bgColor').addEventListener('input', (e) => this.updateCustomization('bgColor', e.target.value));
        
        document.getElementById('duckImage').addEventListener('change', (e) => this.loadImage('duckImage', e));
        document.getElementById('pipeImage').addEventListener('change', (e) => this.loadImage('pipeImage', e));
        document.getElementById('bgImage').addEventListener('change', (e) => this.loadImage('bgImage', e));
    }
    
    startGame() {
        this.gameStarted = true;
        this.gameOver = false;
        this.score = 0;
        this.duck.y = this.canvas.height / 2;
        this.duck.velocity = 0;
        this.pipes = [];
        this.createPipes();
        this.gameLoop();
    }
    
    createPipes() {
        for (let i = 0; i < 3; i++) {
            const gapY = Math.random() * (this.canvas.height - this.gap - 100) + 50;
            this.pipes.push({
                x: this.canvas.width + (i * 200),
                gapY: gapY,
                passed: false
            });
        }
    }
    
    jump() {
        this.duck.velocity = this.duck.jump;
    }
    
    update() {
        if (!this.gameStarted || this.gameOver) return;
        
        // Update duck
        this.duck.velocity += this.duck.gravity;
        this.duck.y += this.duck.velocity;
        this.duck.rotation = this.duck.velocity * this.duck.rotationSpeed;
        
        // Update pipes
        this.pipes.forEach(pipe => {
            pipe.x -= this.pipeSpeed;
            
            // Check for score
            if (!pipe.passed && pipe.x < this.duck.x) {
                this.score++;
                pipe.passed = true;
                this.updateHighScore();
            }
        });
        
        // Remove off-screen pipes
        this.pipes = this.pipes.filter(pipe => pipe.x > -this.pipeWidth);
        
        // Add new pipes
        if (this.pipes[this.pipes.length - 1].x < this.canvas.width - 200) {
            const gapY = Math.random() * (this.canvas.height - this.gap - 100) + 50;
            this.pipes.push({
                x: this.pipes[this.pipes.length - 1].x + 200,
                gapY: gapY,
                passed: false
            });
        }
        
        // Check collisions
        this.checkCollisions();
    }
    
    checkCollisions() {
        // Ground and ceiling collisions
        if (this.duck.y + this.duck.height > this.canvas.height || this.duck.y < 0) {
            this.gameOver = true;
            return;
        }
        
        // Pipe collisions
        for (const pipe of this.pipes) {
            if (this.duck.x + this.duck.width > pipe.x && 
                this.duck.x < pipe.x + this.pipeWidth) {
                if (this.duck.y < pipe.gapY || 
                    this.duck.y + this.duck.height > pipe.gapY + this.gap) {
                    this.gameOver = true;
                    return;
                }
            }
        }
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = this.customization.bgColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw pipes
        this.ctx.fillStyle = this.customization.pipeColor;
        this.pipes.forEach(pipe => {
            // Upper pipe
            this.ctx.fillRect(pipe.x, 0, this.pipeWidth, pipe.gapY);
            // Lower pipe
            this.ctx.fillRect(pipe.x, pipe.gapY + this.gap, 
                            this.pipeWidth, this.canvas.height - pipe.gapY - this.gap);
        });
        
        // Draw duck
        this.ctx.save();
        this.ctx.translate(this.duck.x + this.duck.width / 2, this.duck.y + this.duck.height / 2);
        this.ctx.rotate(this.duck.rotation);
        this.ctx.fillStyle = this.customization.duckColor;
        this.ctx.fillRect(-this.duck.width / 2, -this.duck.height / 2, 
                         this.duck.width, this.duck.height);
        this.ctx.restore();
        
        // Draw game over message
        if (this.gameOver) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.fillStyle = 'white';
            this.ctx.font = '30px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Game Over!', this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.font = '20px Arial';
            this.ctx.fillText('Click or press Space to restart', 
                            this.canvas.width / 2, this.canvas.height / 2 + 40);
        }
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('highScore', this.highScore);
            document.getElementById('highScore').textContent = this.highScore;
        }
        document.getElementById('score').textContent = this.score;
    }
    
    showCustomizeModal() {
        document.getElementById('customizeModal').style.display = 'flex';
    }
    
    hideCustomizeModal() {
        document.getElementById('customizeModal').style.display = 'none';
    }
    
    updateCustomization(key, value) {
        this.customization[key] = value;
        localStorage.setItem('customization', JSON.stringify(this.customization));
    }
    
    loadImage(key, event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    this.customization[key] = img;
                    localStorage.setItem('customization', JSON.stringify(this.customization));
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }
    
    loadCustomization() {
        const saved = localStorage.getItem('customization');
        if (saved) {
            const customization = JSON.parse(saved);
            Object.assign(this.customization, customization);
            
            // Update UI
            document.getElementById('duckColor').value = this.customization.duckColor;
            document.getElementById('pipeColor').value = this.customization.pipeColor;
            document.getElementById('bgColor').value = this.customization.bgColor;
        }
    }
}

// Initialize game when the page loads
window.onload = () => {
    new DuckFlappyBird();
}; 