import { GameObjects, Scene } from 'phaser';

import { EventBus } from '../EventBus';

export class MainMenu extends Scene {
    background: GameObjects.Image;
    title: GameObjects.Text;
    logoTween: Phaser.Tweens.Tween | null;

    constructor() {
        super('MainMenu');
    }

    create() {
        const music = this.sound.add('arcadeTheme', {
            volume: 0.004,
            loop: true
        });
        music.play();
        this.background = this.add.image(512, 384, 'background');

        const startButton = this.add.image(512, 400, 'START GAME').setScale(1).setOrigin(0.5).setInteractive({useHandCursor: true});

        this.tweens.add({
            targets: startButton,
            y: 420,
            duration: 1500,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });
        
        startButton.on('pointerdown', () => {
            this.changeScene();
        });

        EventBus.emit('current-scene-ready', this);
    }

    changeScene() {
        if (this.logoTween) {
            this.logoTween.stop();
            this.logoTween = null;
        }

        this.scene.start('level4');
    }
}