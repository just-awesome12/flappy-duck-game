class DuckFlappyBird {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.dimensions = { width: 420, height: 640 };
        this.canvas.width = this.dimensions.width;
        this.canvas.height = this.dimensions.height;

        this.config = {
            gap: 160,
            pipeSpacing: 220,
            pipeWidth: 64,
            pipeSpeed: 2.2,
            gravity: 0.45,
            jumpStrength: -8,
            rotationSpeed: 0.12
        };
        this.baseConfig = { ...this.config };

        let storedHighScore = '0';
        try {
            storedHighScore = localStorage.getItem('highScore') || '0';
        } catch (error) {
            console.warn('Unable to read saved high score', error);
        }

        this.state = {
            gameStarted: false,
            gameOver: false,
            score: 0,
            highScore: parseInt(storedHighScore, 10)
        };

        this.accessibilitySettings = {
            enabled: false,
            reducedMotion: false
        };

        this.baseDuck = {
            width: 44,
            height: 36
        };

        this.duck = {
            x: 60,
            y: this.canvas.height / 2,
            width: this.baseDuck.width,
            height: this.baseDuck.height,
            velocity: 0,
            rotation: 0
        };

        this.pipes = [];
        this.animationFrameId = null;
        this.holdInterval = null;

        this.customization = {
            duckColor: '#FACC15',
            pipeColor: '#22c55e',
            bgColor: '#bae6fd',
            duckImageData: null,
            pipeImageData: null,
            bgImageData: null
        };

        this.assets = {
            duck: null,
            pipe: null,
            background: null
        };

        this.boundGameLoop = this.gameLoop.bind(this);
        this.boundHandlePrimaryAction = this.handlePrimaryAction.bind(this);
        this.boundHandleKeydown = this.handleKeydown.bind(this);
        this.boundHandleKeyup = this.handleKeyup.bind(this);
        this.boundStartHold = this.startHoldInput.bind(this);
        this.boundStopHold = this.stopHoldInput.bind(this);

        this.setupEventListeners();
        this.loadSavedCustomization();
        this.loadAccessibilitySettings();
        this.applyAccessibilitySettings();
        this.resetGame();
        this.draw();
    }

    setupEventListeners() {
        document.addEventListener('keydown', this.boundHandleKeydown);
        document.addEventListener('keyup', this.boundHandleKeyup);

        this.canvas.addEventListener('mousedown', this.boundStartHold);
        document.addEventListener('mouseup', this.boundStopHold);
        this.canvas.addEventListener('touchstart', this.boundStartHold, { passive: true });
        document.addEventListener('touchend', this.boundStopHold);
        this.canvas.addEventListener('click', (event) => {
            if (!this.accessibilitySettings.enabled) {
                this.boundHandlePrimaryAction(event);
            }
        });

        document.getElementById('startButton').addEventListener('click', () => this.startGame());
        document.getElementById('customizeButton').addEventListener('click', () => this.showCustomizeModal());
        document.getElementById('closeCustomize').addEventListener('click', () => this.hideCustomizeModal());

        document.getElementById('duckColor').addEventListener('input', (e) => this.updateCustomization('duckColor', e.target.value));
        document.getElementById('pipeColor').addEventListener('input', (e) => this.updateCustomization('pipeColor', e.target.value));
        document.getElementById('bgColor').addEventListener('input', (e) => this.updateCustomization('bgColor', e.target.value));

        document.getElementById('duckImage').addEventListener('change', (e) => this.handleImageSelection('duck', 'duckImageData', e));
        document.getElementById('pipeImage').addEventListener('change', (e) => this.handleImageSelection('pipe', 'pipeImageData', e));
        document.getElementById('bgImage').addEventListener('change', (e) => this.handleImageSelection('background', 'bgImageData', e));

        document.getElementById('accessibilityToggle').addEventListener('change', (e) => {
            this.toggleAccessibilityMode(e.target.checked);
        });

        document.getElementById('reducedMotionToggle').addEventListener('change', (e) => {
            this.toggleReducedMotion(e.target.checked);
        });

        document.getElementById('resetAccessibility').addEventListener('click', () => {
            this.resetAccessibilitySettings();
        });
    }

    handleKeydown(event) {
        if (event.code === 'Space' || event.code === 'ArrowUp') {
            event.preventDefault();
            if (this.accessibilitySettings.enabled) {
                this.startHoldInput();
            } else {
                this.handlePrimaryAction();
            }
        }

        if (event.code === 'Escape') {
            this.hideCustomizeModal();
        }
    }

    handleKeyup(event) {
        if (event.code === 'Space' || event.code === 'ArrowUp') {
            this.stopHoldInput();
        }
    }

    startHoldInput() {
        if (!this.accessibilitySettings.enabled) {
            this.handlePrimaryAction();
            return;
        }

        if (this.holdInterval) {
            return;
        }

        this.handlePrimaryAction();
        this.holdInterval = setInterval(() => this.flap(), 220);
    }

    stopHoldInput() {
        if (this.holdInterval) {
            clearInterval(this.holdInterval);
            this.holdInterval = null;
        }
    }

    handlePrimaryAction() {
        if (!this.state.gameStarted) {
            this.startGame();
            return;
        }

        if (this.state.gameOver) {
            this.startGame();
            return;
        }

        this.flap();
    }

    startGame() {
        this.resetGame();
        this.state.gameStarted = true;
        this.state.gameOver = false;

        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        this.animationFrameId = requestAnimationFrame(this.boundGameLoop);
    }

    resetGame() {
        this.state.score = 0;
        this.updateScoreDisplay();

        this.duck.y = this.canvas.height / 2;
        this.duck.velocity = 0;
        this.duck.rotation = 0;

        this.pipes = [];
        this.populateInitialPipes();
    }

    populateInitialPipes() {
        let offset = 0;
        while (this.pipes.length < 3) {
            this.pipes.push(this.createPipe(this.canvas.width + offset));
            offset += this.config.pipeSpacing;
        }
    }

    createPipe(xPosition) {
        const safeMargin = 80;
        const maxGapStart = this.canvas.height - this.config.gap - safeMargin;
        const gapY = Math.random() * maxGapStart + safeMargin;

        return {
            x: xPosition,
            gapY,
            passed: false
        };
    }

    gameLoop() {
        this.update();
        this.draw();
        this.animationFrameId = requestAnimationFrame(this.boundGameLoop);
    }

    update() {
        if (!this.state.gameStarted || this.state.gameOver) {
            return;
        }

        this.duck.velocity += this.config.gravity;
        this.duck.y += this.duck.velocity;
        const rotationMax = this.accessibilitySettings.reducedMotion ? 0.8 : 1.2;
        const rotationMin = this.accessibilitySettings.reducedMotion ? -0.4 : -0.6;
        this.duck.rotation = Math.max(rotationMin, Math.min(rotationMax, this.duck.velocity * this.config.rotationSpeed));

        this.pipes.forEach((pipe) => {
            pipe.x -= this.config.pipeSpeed;

            if (!pipe.passed && pipe.x + this.config.pipeWidth < this.duck.x) {
                pipe.passed = true;
                this.incrementScore();
            }
        });

        this.pipes = this.pipes.filter((pipe) => pipe.x + this.config.pipeWidth > 0);

        const lastPipe = this.pipes[this.pipes.length - 1];
        if (lastPipe && lastPipe.x < this.canvas.width - this.config.pipeSpacing) {
            this.pipes.push(this.createPipe(this.canvas.width));
        }

        this.checkCollisions();
    }

    flap() {
        this.duck.velocity = this.config.jumpStrength;
    }

    checkCollisions() {
        if (this.duck.y + this.duck.height > this.canvas.height || this.duck.y < 0) {
            this.endGame();
            return;
        }

        for (const pipe of this.pipes) {
            const withinPipe = this.duck.x + this.duck.width > pipe.x && this.duck.x < pipe.x + this.config.pipeWidth;
            const withinGap = this.duck.y > pipe.gapY && this.duck.y + this.duck.height < pipe.gapY + this.config.gap;

            if (withinPipe && !withinGap) {
                this.endGame();
                return;
            }
        }
    }

    endGame() {
        this.state.gameOver = true;
        this.state.gameStarted = false;
        this.stopHoldInput();
        this.updateHighScore();
    }

    incrementScore() {
        this.state.score += 1;
        this.updateScoreDisplay();
    }

    updateScoreDisplay() {
        document.getElementById('score').textContent = this.state.score;
        document.getElementById('highScore').textContent = this.state.highScore;
        const badge = document.getElementById('scoreBadge');
        if (badge) {
            badge.style.display = this.accessibilitySettings.enabled ? 'inline-flex' : 'none';
            badge.setAttribute('aria-hidden', this.accessibilitySettings.enabled ? 'false' : 'true');
        }
    }

    updateHighScore() {
        if (this.state.score > this.state.highScore) {
            this.state.highScore = this.state.score;
            try {
                localStorage.setItem('highScore', this.state.highScore);
            } catch (error) {
                console.warn('Unable to save high score', error);
            }
        }
        this.updateScoreDisplay();
    }

    toggleAccessibilityMode(enabled) {
        this.accessibilitySettings.enabled = enabled;
        console.log(`Accessibility mode ${enabled ? 'enabled' : 'disabled'}`);
        this.saveAccessibilitySettings();
        this.applyAccessibilitySettings();
        this.resetGame();
        this.state.gameStarted = false;
        this.stopHoldInput();
    }

    toggleReducedMotion(enabled) {
        this.accessibilitySettings.reducedMotion = enabled;
        console.log(`Reduced motion ${enabled ? 'enabled' : 'disabled'}`);
        this.saveAccessibilitySettings();
        this.applyAccessibilitySettings();
    }

    resetAccessibilitySettings() {
        this.accessibilitySettings = { enabled: false, reducedMotion: false };
        this.saveAccessibilitySettings();
        this.applyAccessibilitySettings();
        this.resetGame();
        this.state.gameStarted = false;
        this.stopHoldInput();
    }

    saveAccessibilitySettings() {
        try {
            localStorage.setItem('gameSettings.accessibility.v1', JSON.stringify(this.accessibilitySettings));
        } catch (error) {
            console.warn('Unable to save accessibility settings', error);
        }
    }

    loadAccessibilitySettings() {
        let saved = null;
        try {
            saved = localStorage.getItem('gameSettings.accessibility.v1');
        } catch (error) {
            console.warn('Unable to read accessibility settings', error);
        }

        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.accessibilitySettings = { ...this.accessibilitySettings, ...parsed };
            } catch (error) {
                console.warn('Unable to load accessibility settings', error);
            }
        }
        this.syncAccessibilityUI();
    }

    syncAccessibilityUI() {
        const accessibilityToggle = document.getElementById('accessibilityToggle');
        const reducedMotionToggle = document.getElementById('reducedMotionToggle');
        const hudBadge = document.getElementById('accessibilityBadge');

        if (accessibilityToggle) {
            accessibilityToggle.checked = this.accessibilitySettings.enabled;
        }

        if (reducedMotionToggle) {
            reducedMotionToggle.checked = this.accessibilitySettings.reducedMotion;
        }

        if (hudBadge) {
            hudBadge.style.display = this.accessibilitySettings.enabled ? 'inline-flex' : 'none';
        }

        this.updateScoreDisplay();
    }

    applyAccessibilitySettings() {
        document.body.classList.toggle('accessibility-mode', this.accessibilitySettings.enabled);
        document.body.classList.toggle('reduced-motion', this.accessibilitySettings.reducedMotion);

        this.config = { ...this.baseConfig };
        const gapMultiplier = this.accessibilitySettings.enabled ? 1.1 : 1;
        this.config.gap = this.baseConfig.gap * gapMultiplier;
        this.config.pipeSpeed = this.baseConfig.pipeSpeed * (this.accessibilitySettings.enabled ? 0.8 : 1);
        this.config.rotationSpeed = this.baseConfig.rotationSpeed * (this.accessibilitySettings.reducedMotion ? 0.75 : 1);

        const sizeMultiplier = this.accessibilitySettings.enabled ? 1.1 : 1;
        this.duck.width = this.baseDuck.width * sizeMultiplier;
        this.duck.height = this.baseDuck.height * sizeMultiplier;

        this.syncAccessibilityUI();
        this.draw();
    }

    draw() {
        this.drawBackground();
        this.drawPipes();
        this.drawDuck();
        this.drawOverlayText();
    }

    drawBackground() {
        if (this.assets.background) {
            this.ctx.drawImage(this.assets.background, 0, 0, this.canvas.width, this.canvas.height);
            return;
        }

        const fallbackColor = this.accessibilitySettings.enabled ? '#e5e7eb' : this.customization.bgColor;
        this.ctx.fillStyle = fallbackColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawPipes() {
        this.pipes.forEach((pipe) => {
            if (this.assets.pipe) {
                const scale = this.config.pipeWidth / this.assets.pipe.width;
                const upperHeight = pipe.gapY;
                const lowerHeight = this.canvas.height - (pipe.gapY + this.config.gap);

                this.ctx.save();
                this.ctx.translate(pipe.x, 0);
                this.ctx.scale(scale, upperHeight / this.assets.pipe.height);
                this.ctx.drawImage(this.assets.pipe, 0, 0);
                this.ctx.restore();

                this.ctx.save();
                this.ctx.translate(pipe.x, pipe.gapY + this.config.gap);
                this.ctx.scale(scale, lowerHeight / this.assets.pipe.height);
                this.ctx.drawImage(this.assets.pipe, 0, 0);
                this.ctx.restore();
            } else {
                this.ctx.fillStyle = this.customization.pipeColor;
                this.ctx.strokeStyle = this.accessibilitySettings.enabled ? '#0b0f1a' : 'transparent';
                this.ctx.lineWidth = this.accessibilitySettings.enabled ? 3 : 0;
                this.ctx.fillRect(pipe.x, 0, this.config.pipeWidth, pipe.gapY);
                this.ctx.strokeRect(pipe.x, 0, this.config.pipeWidth, pipe.gapY);
                this.ctx.fillRect(
                    pipe.x,
                    pipe.gapY + this.config.gap,
                    this.config.pipeWidth,
                    this.canvas.height - pipe.gapY - this.config.gap
                );
                this.ctx.strokeRect(
                    pipe.x,
                    pipe.gapY + this.config.gap,
                    this.config.pipeWidth,
                    this.canvas.height - pipe.gapY - this.config.gap
                );
            }
        });
    }

    drawDuck() {
        this.ctx.save();
        this.ctx.translate(this.duck.x + this.duck.width / 2, this.duck.y + this.duck.height / 2);
        this.ctx.rotate(this.duck.rotation);

        if (this.assets.duck) {
            const scale = this.duck.width / this.assets.duck.width;
            this.ctx.scale(scale, this.duck.height / this.assets.duck.height);
            this.ctx.drawImage(this.assets.duck, -this.assets.duck.width / 2, -this.assets.duck.height / 2);
        } else {
            this.ctx.fillStyle = this.customization.duckColor;
            this.ctx.strokeStyle = this.accessibilitySettings.enabled ? '#0b0f1a' : 'transparent';
            this.ctx.lineWidth = this.accessibilitySettings.enabled ? 3 : 0;
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, this.duck.width / 2, this.duck.height / 2, 0, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawOverlayText() {
        this.ctx.save();
        this.ctx.fillStyle = this.accessibilitySettings.enabled ? '#0b0f1a' : 'rgba(0, 0, 0, 0.45)';
        this.ctx.font = '20px "Nunito", sans-serif';
        this.ctx.textAlign = 'center';

        if (!this.state.gameStarted && !this.state.gameOver) {
            const prompt = this.accessibilitySettings.enabled
                ? 'Hold Space or click to start (Accessibility Mode)'
                : 'Tap or press Space to start';
            this.ctx.fillText(prompt, this.canvas.width / 2, this.canvas.height / 2);
        }

        if (this.state.gameOver) {
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = '32px "Nunito", sans-serif';
            this.ctx.fillText('Game Over', this.canvas.width / 2, this.canvas.height / 2 - 16);
            this.ctx.font = '20px "Nunito", sans-serif';
            this.ctx.fillText('Click or press Space to play again', this.canvas.width / 2, this.canvas.height / 2 + 20);
        }

        this.ctx.restore();
    }

    updateCustomization(key, value) {
        this.customization[key] = value;
        this.saveCustomization();
        this.draw();
    }

    saveCustomization() {
        localStorage.setItem('customization', JSON.stringify(this.customization));
    }

    handleImageSelection(assetKey, customizationKey, event) {
        const [file] = event.target.files;
        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = (loadEvent) => {
            const dataUrl = loadEvent.target.result;
            this.setImageAsset(assetKey, dataUrl);
            this.customization[customizationKey] = dataUrl;
            this.saveCustomization();
        };
        reader.readAsDataURL(file);
    }

    setImageAsset(assetKey, dataUrl) {
        const image = new Image();
        image.onload = () => {
            this.assets[assetKey] = image;
            this.draw();
        };
        image.src = dataUrl;
    }

    loadSavedCustomization() {
        let saved = null;
        try {
            saved = localStorage.getItem('customization');
        } catch (error) {
            console.warn('Failed to read customization', error);
        }

        if (!saved) {
            this.updateScoreDisplay();
            return;
        }

        try {
            const customization = JSON.parse(saved);
            this.customization = { ...this.customization, ...customization };

            document.getElementById('duckColor').value = this.customization.duckColor;
            document.getElementById('pipeColor').value = this.customization.pipeColor;
            document.getElementById('bgColor').value = this.customization.bgColor;

            if (this.customization.duckImageData) {
                this.setImageAsset('duck', this.customization.duckImageData);
            }

            if (this.customization.pipeImageData) {
                this.setImageAsset('pipe', this.customization.pipeImageData);
            }

            if (this.customization.bgImageData) {
                this.setImageAsset('background', this.customization.bgImageData);
            }
        } catch (error) {
            console.warn('Failed to load saved customization', error);
        }

        this.updateScoreDisplay();
    }

    showCustomizeModal() {
        document.getElementById('customizeModal').style.display = 'flex';
    }

    hideCustomizeModal() {
        document.getElementById('customizeModal').style.display = 'none';
    }
}

window.addEventListener('load', () => {
    new DuckFlappyBird();
});
