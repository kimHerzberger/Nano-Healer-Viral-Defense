import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import * as Phaser from 'phaser';

export class level4 extends Scene {
    static currentLevel: number = 4;
    static levelSeed: number = Math.random();

    player: Phaser.Physics.Arcade.Sprite;
    enemies: Phaser.Physics.Arcade.Group;
    flyingEnemies: Phaser.Physics.Arcade.Group;
    goal: Phaser.Physics.Arcade.Sprite;
    keys: any;
    levelComplete: boolean = false;
    powerUps: Phaser.Physics.Arcade.Group;
    speedActive: boolean = false;
    gravityActive: boolean = false;
    playerAura: Phaser.GameObjects.Arc;
    shieldEnergy: number = 100;
    maxShieldEnergy: number = 100;
    isShieldBroken: boolean = false;
    shieldBar: Phaser.GameObjects.Rectangle;
    powerUpBar: Phaser.GameObjects.Rectangle;
    powerUpTimerValue: number = 0;
    activePowerUpTween: Phaser.Tweens.Tween | null = null;

    constructor() {
        super('level4');
    }

    create() {
        // Reset Level State
        this.levelComplete = false;
        this.speedActive = false;
        this.gravityActive = false;
        this.shieldEnergy = 100;
        this.isShieldBroken = false;

        this.cameras.main.setBackgroundColor('#87CEEB');
        EventBus.emit('current-scene-ready', this);

        // Player Setup
        this.player = this.physics.add.sprite(100, 450, 'character').setScale(0.2);
        this.player.setDepth(10);
        this.player.setBounce(0.1);
        this.player.setCollideWorldBounds(true);

        this.playerAura = this.add.circle(100, 450, 40, 0x00ff00, 0.5);
        this.playerAura.setDepth(5).setVisible(false);

        this.keys = this.input.keyboard!.addKeys('A,D,SPACE,E') as any;

        // UI Elements
        this.add.text(810, 20, 'Shieldbar:', { fontSize: '32px', color: '#000' }).setScrollFactor(0);
        this.add.text(810, 80, 'PowerUp:', { fontSize: '32px', color: '#000' }).setScrollFactor(0);
        this.add.text(20, 20, `Level: ${level4.currentLevel}`, { fontSize: '32px', color: '#000' }).setScrollFactor(0);

        this.add.rectangle(900, 60, 200, 20, 0x333333).setScrollFactor(0);
        this.shieldBar = this.add.rectangle(900, 60, 200, 20, 0x0000ff).setScrollFactor(0);

        this.add.rectangle(900, 123, 200, 20, 0x333333).setScrollFactor(0);
        this.powerUpBar = this.add.rectangle(800, 123, 0, 20, 0x0000ff).setScrollFactor(0);

        // Groups
        const safePlatforms = this.physics.add.staticGroup();
        this.enemies = this.physics.add.group();
        this.flyingEnemies = this.physics.add.group({ allowGravity: false, immovable: true });
        this.powerUps = this.physics.add.group();

        // Level Generation
        const levelRandom = new Phaser.Math.RandomDataGenerator([level4.levelSeed.toString()]);
        const platformCount = 25 + level4.currentLevel;
        let currentX = 100;
        let currentY = 550;
        let nextPlatformExtraDistance = false;

        for (let i = 0; i < platformCount; i++) {
            let needsHighJump = false;
            let currentPowerUpIsSpeed = false;

            safePlatforms.create(currentX, currentY, 'stone').setScale(0.12).refreshBody();

            const isTooHighForSpawn = currentY < 320;
            let hasSpawnedSomething = false;

            // Spawn Enemies
            if (i > 0 && levelRandom.frac() > 0.7 && !isTooHighForSpawn) {
                const enemy = this.enemies.create(currentX, currentY - 40, 'enemy').setScale(0.07);
                enemy.setBounce(0.2).setCollideWorldBounds(true);
                needsHighJump = true;
                hasSpawnedSomething = true;
            }

            // Spawn PowerUps
            if (i > 0 && !hasSpawnedSomething && levelRandom.frac() > 0.9) {
                const type = levelRandom.frac() > 0.5 ? 'speed' : 'gravity';
                const textureKey = type === 'speed' ? 'redSyringe' : 'greenSyringe';
                const pUp = this.powerUps.create(currentX, currentY - 40, textureKey).setScale(0.06);

                pUp.setData('type', type);
                pUp.body.setAllowGravity(false);

                if (type === 'speed') currentPowerUpIsSpeed = true;
                else if (!isTooHighForSpawn) needsHighJump = true;

                this.tweens.add({
                    targets: pUp,
                    y: '-=10',
                    duration: 1500,
                    ease: 'Sine.easeInOut',
                    yoyo: true,
                    repeat: -1
                });
            }

            // Spawn Flyers
            if (i > 0 && !hasSpawnedSomething && levelRandom.frac() > 0.75) {
                const flyY = currentY - (120 + levelRandom.frac() * 60);
                const flyer = this.flyingEnemies.create(currentX, flyY, 'enemy').setScale(0.05);
                flyer.setTint(0xffaa00).setVelocityX(80);
                hasSpawnedSomething = true;
            }

            // Calculate next position
            let xDistance = nextPlatformExtraDistance ? (260 + levelRandom.frac() * 60) :
                (needsHighJump ? (80 + levelRandom.frac() * 40) : (110 + levelRandom.frac() * 50));

            currentX += xDistance;
            nextPlatformExtraDistance = currentPowerUpIsSpeed;

            if (needsHighJump) {
                currentY -= (160 + levelRandom.frac() * 100);
            } else {
                currentY += (levelRandom.frac() * 190) - 60;
            }
            currentY = Phaser.Math.Clamp(currentY, 160, 610);
        }

        // Final Goal Setup
        this.goal = this.physics.add.sprite(currentX, currentY - 120, 'ziel').setScale(0.1);
        (this.goal.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);

        this.tweens.add({
            targets: this.goal,
            scale: 0.12,
            duration: 400,
            yoyo: true,
            repeat: -1,
            ease: 'Back.easeOut',
            hold: 200
        });

        // Lava Setup
        const lavaWidth = currentX + 500;
        const lavaFloor = this.add.tileSprite(lavaWidth / 2, 750, lavaWidth, 600, 'lava').setScale(1, 0.4);
        this.physics.add.existing(lavaFloor, true);

        // Physics & Camera
        this.physics.add.collider(this.player, safePlatforms);
        this.physics.add.collider(this.enemies, safePlatforms);

        this.physics.add.overlap(this.player, this.powerUps, this.collectPowerUp, undefined, this);
        this.physics.add.overlap(this.player, this.goal, this.reachGoal, undefined, this);
        this.physics.add.overlap(this.player, this.enemies, this.handleEnemyCollision, undefined, this);
        this.physics.add.overlap(this.player, this.flyingEnemies, this.handleEnemyCollision, undefined, this);
        this.physics.add.overlap(this.player, lavaFloor, this.hitLava, undefined, this);

        this.cameras.main.setBounds(0, 0, currentX + 300, 720);
        this.physics.world.setBounds(0, 0, currentX + 300, 720);
        this.cameras.main.startFollow(this.player, true, 0.05, 0.05);
    }

    update() {
        if (!this.keys || this.levelComplete) return;

        if (this.playerAura.visible) {
            this.playerAura.setPosition(this.player.x, this.player.y);
        }

        let currentSpeed = this.speedActive ? 250 : 160;

        if (this.keys.A.isDown) this.player.setVelocityX(-currentSpeed);
        else if (this.keys.D.isDown) this.player.setVelocityX(currentSpeed);
        else this.player.setVelocityX(0);

        if (this.keys.SPACE.isDown && this.player.body.touching.down) {
            this.player.setVelocityY(-300);
        }

        // Shield Logic
        if (this.keys.E.isDown && this.shieldEnergy > 0 && !this.isShieldBroken) {
            this.playerAura.setVisible(true).setFillStyle(0x00bfff, 0.6);
            this.shieldEnergy -= 0.5;
            if (this.shieldEnergy <= 0) this.isShieldBroken = true;
        } else {
            if (!this.speedActive && !this.gravityActive) this.playerAura.setVisible(false);
            else this.updateAuraColor();

            if (this.isShieldBroken && this.shieldEnergy > 20) this.isShieldBroken = false;
        }

        // Enemy AI
        this.enemies.getChildren().forEach((child: any) => {
            if (!child.body) return;
            if (child.body.velocity.x === 0) child.setVelocityX(100);
            const atEdge = !child.body.touching.down;
            const atWall = child.body.blocked.left || child.body.blocked.right || child.body.touching.left || child.body.touching.right;
            if (atWall || atEdge) {
                if (atEdge) child.x += (child.body.velocity.x > 0 ? -5 : 5);
                child.setVelocityX(child.body.velocity.x * -1);
            }
        });

        // Flying Enemy AI
        this.flyingEnemies.getChildren().forEach((flyer: any) => {
            if (!flyer.getData('startX')) flyer.setData('startX', flyer.x);
            const startX = flyer.getData('startX');
            if (flyer.x < startX - 100 || flyer.body.blocked.left) flyer.setVelocityX(80);
            else if (flyer.x > startX + 100 || flyer.body.blocked.right) flyer.setVelocityX(-80);
            flyer.y += Math.sin(this.time.now / 200) * 0.5;
        });

        if (this.shieldBar) this.shieldBar.width = (this.shieldEnergy / this.maxShieldEnergy) * 200;
    }

    hitLava() {
        this.physics.pause();
        this.player.setTint(0xff0000);
        this.time.delayedCall(250, () => this.scene.restart());
    }

    handleEnemyCollision(player: any, enemy: any) {
        if (this.keys.E.isDown && this.shieldEnergy > 0 && !this.isShieldBroken) {
            enemy.disableBody(true, false);
            this.player.setVelocityY(-500);
            this.shieldEnergy = Math.min(this.shieldEnergy + 20, this.maxShieldEnergy);
            this.tweens.add({
                targets: enemy,
                alpha: 0,
                scale: 0,
                duration: 500,
                onComplete: () => enemy.destroy()
            });
        } else {
            this.hitLava();
        }
    }

    collectPowerUp(player: any, powerUp: any) {
        const type = powerUp.getData('type');
        powerUp.destroy();

        if (type === 'speed') this.speedActive = true;
        else {
            this.gravityActive = true;
            (this.player.body as Phaser.Physics.Arcade.Body).setGravityY(-300);
        }

        this.updateAuraColor();
        if (this.activePowerUpTween) this.activePowerUpTween.stop();

        this.powerUpTimerValue = 100;
        this.powerUpBar.width = 200;
        this.powerUpBar.setFillStyle(type === 'speed' ? 0xff0000 : 0x00ff00);

        this.activePowerUpTween = this.tweens.add({
            targets: this,
            powerUpTimerValue: 0,
            duration: 5000,
            onUpdate: () => this.powerUpBar.width = (this.powerUpTimerValue / 100) * 200,
            onComplete: () => {
                this.speedActive = false;
                this.gravityActive = false;
                (this.player.body as Phaser.Physics.Arcade.Body).setGravityY(0);
                this.updateAuraColor();
                this.powerUpBar.width = 0;
            }
        });
    }

    updateAuraColor() {
        if (this.speedActive && this.gravityActive) this.playerAura.setFillStyle(0xff00ff, 0.5).setVisible(true);
        else if (this.speedActive) this.playerAura.setFillStyle(0xff0000, 0.5).setVisible(true);
        else if (this.gravityActive) this.playerAura.setFillStyle(0x00ff00, 0.5).setVisible(true);
        else this.playerAura.setVisible(false);
    }

    reachGoal() {
        if (this.levelComplete) return;
        this.levelComplete = true;
        this.player.setTint(0x00ff00);
        this.physics.pause();
        level4.currentLevel++;
        level4.levelSeed = Math.random();
        this.time.delayedCall(1000, () => this.scene.restart());
    }
}