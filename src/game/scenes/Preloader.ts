import { Scene } from 'phaser';

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        this.add.image(512, 384, 'background');
        
        this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);
        
        const bar = this.add.rectangle(512-230, 384, 4, 28, 0xffffff);
        
        this.load.on('progress', (progress: number) => {
            bar.width = 4 + (460 * progress);
        });
    }

    preload ()
    {
        this.load.setPath('assets');
        this.load.image('START GAME', 'start-button.png');
        this.load.image('lava', 'lavaFloor.png');
        this.load.image('character','character.png');
        this.load.image('stone','stone.png');
        this.load.image('ziel', 'ziel.png');
        this.load.image('enemy', 'enemy.png')
        this.load.image('redSyringe', 'red-syringe.png')
        this.load.image('greenSyringe', 'green-syringe.png')
        this.load.audio('arcadeTheme', 'background-music.mp3');
    }

    create ()
    {
        this.scene.start('MainMenu');
    }
}
