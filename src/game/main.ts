import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
import { level4 } from './scenes/level4';
import { MainMenu } from './scenes/MainMenu';
import { AUTO, Game } from 'phaser';
import { Preloader } from './scenes/Preloader';

const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#028af8',
    scene: [
        Boot,
        Preloader,
        MainMenu,
        level4,
        GameOver
    ],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: {
                y: 500,
                x: 0
            },
            debug: false
        }
    }
};

const StartGame = (parent: string) => {
    return new Game({ ...config, parent });
}
export default StartGame;