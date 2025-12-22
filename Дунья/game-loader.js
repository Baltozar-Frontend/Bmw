// game-loader.js - этот файл должен загружаться ПЕРВЫМ

console.log('🎮 BMW Racing v5.0 с дробовиком!');

// === ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ===
window.scene = null;
window.camera = null;
window.renderer = null;
window.car = null;
window.playerModel = null;
window.shotgunModel = null;
window.houses = [];
window.cityBuildings = [];
window.clock = new THREE.Clock();
window.loadedModels = {};
window.bullets = [];
window.lastShotTime = 0;
window.SHOTGUN_COOLDOWN = 1000;

// Игрок
window.player = {
    money: 10000,
    distance: 0,
    speed: 0,
    rotation: 0,
    maxSpeed: 200,
    acceleration: 0.8,
    braking: 1.2,
    turnSpeed: 0.04,
    currentCar: 'bmw',
    ownedCars: ['bmw'],
    isInCar: true,
    walkSpeed: 5,
    jumpForce: 8,
    isJumping: false,
    velocityY: 0,
    gravity: -20,
    hasShotgun: false,
    shotgunAmmo: 20
};

// Управление
window.controls = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    enterExit: false,
    shoot: false,
    toggleShotgun: false
};

// Цены машин
window.CAR_PRICES = {
    bmw: 0,
    porsche: 50000,
    lamborghini: 100000
};

// Характеристики машин
window.CAR_STATS = {
    bmw: {
        name: 'BMW M5',
        maxSpeed: 220,
        acceleration: 0.8,
        handling: 0.04,
        color: 0x0066cc
    },
    porsche: {
        name: 'Porsche 911',
        maxSpeed: 320,
        acceleration: 1.2,
        handling: 0.05,
        color: 0xff0000
    },
    lamborghini: {
        name: 'Lamborghini Aventador',
        maxSpeed: 380,
        acceleration: 1.5,
        handling: 0.045,
        color: 0xffff00
    }
};

console.log('✅ Глобальные переменные инициализированы');