// === ОСНОВНЫЕ ПЕРЕМЕННЫЕ ===
let scene, camera, renderer;
let car = null;
let playerModel = null;
let houses = [];
let cityBuildings = [];
let clock = new THREE.Clock();

// Игрок
const player = {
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
    gravity: -20
};

// Управление
const controls = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    enterExit: false
};

// Загруженные модели
let loadedModels = {};

// Цены машин
const CAR_PRICES = {
    bmw: 0,
    porsche: 50000,
    lamborghini: 100000
};

// Характеристики машин
const CAR_STATS = {
    bmw: {
        name: 'BMW',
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
        name: 'Lamborghini',
        maxSpeed: 380,
        acceleration: 1.5,
        handling: 0.045,
        color: 0xffff00
    }
};

// === ФУНКЦИЯ СОЗДАНИЯ СЦЕНЫ ===
function createScene() {
    // Сцена
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    
    // Камера
    camera = new THREE.PerspectiveCamera(
        65,
        window.innerWidth / window.innerHeight,
        0.1,
        2000
    );
    camera.position.set(0, 5, 8);
    
    // Рендерер
    const canvas = document.getElementById('gameCanvas');
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Освещение
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    
    const sunLight = new THREE.DirectionalLight(0xffffff, 0.5);
    sunLight.position.set(100, 200, 100);
    scene.add(sunLight);
    
    // Туман для атмосферы
    scene.fog = new THREE.Fog(0x87CEEB, 100, 800);
}

// === ФУНКЦИЯ СОЗДАНИЯ МИРА ===
function createWorld() {
    // Земля (1600x1600 метров)
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(1600, 1600),
        new THREE.MeshBasicMaterial({ color: 0x4CAF50 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    
    // Дорога
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 1600),
        new THREE.MeshBasicMaterial({ color: 0x333333 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.01;
    scene.add(road);
    
    // Разметка на дороге
    for(let i = -800; i < 800; i += 30) {
        const line = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, 8),
            new THREE.MeshBasicMaterial({ color: 0xFFFF00 })
        );
        line.rotation.x = -Math.PI / 2;
        line.position.set(0, 0.02, i);
        scene.add(line);
    }
    
    // Создаём дома
    createHousesFromModel();
    
    // Создаём городские здания
    createCityBuildings();
}

// === ФУНКЦИЯ СОЗДАНИЯ ДОМОВ ===
function createHousesFromModel() {
    houses = [];
    
    if (loadedModels.house) {
        console.log('🏘️ Создаю дома из 3D модели');
        
        for(let i = 0; i < 100; i++) {
            const house = loadedModels.house.clone();
            house.scale.set(5, 5, 5);
            
            let x, z;
            do {
                x = (Math.random() - 0.5) * 1400;
                z = (Math.random() - 0.5) * 1400;
            } while (Math.abs(x) < 160 && Math.abs(z) < 160);
            
            house.position.set(x, 0, z);
            house.rotation.y = Math.random() * Math.PI * 2;
            
            const randomScale = 0.7 + Math.random() * 0.6;
            house.scale.multiplyScalar(randomScale);
            
            scene.add(house);
            houses.push(house);
        }
    } else {
        console.log('⚠ Дома не загрузились, создаю простые');
        createSimpleHouses();
    }
}

function createSimpleHouses() {
    for(let i = 0; i < 60; i++) {
        const size = 5 + Math.random() * 10;
        const height = 8 + Math.random() * 15;
        
        const house = new THREE.Mesh(
            new THREE.BoxGeometry(size, height, size),
            new THREE.MeshBasicMaterial({ 
                color: Math.random() * 0x666666 + 0x999999
            })
        );
        
        let x, z;
        do {
            x = (Math.random() - 0.5) * 1200;
            z = (Math.random() - 0.5) * 1200;
        } while (Math.abs(x) < 120 && Math.abs(z) < 120);
        
        house.position.set(x, height/2, z);
        scene.add(house);
        houses.push(house);
    }
}

// === ФУНКЦИЯ СОЗДАНИЯ ГОРОДСКИХ ЗДАНИЙ ===
function createCityBuildings() {
    cityBuildings = [];
    
    if (loadedModels.city) {
        console.log('🏙️ Создаю городские здания из 3D модели');
        
        // 5 крупных комплексов
        for(let i = 0; i < 5; i++) {
            const city = loadedModels.city.clone();
            const scale = 3 + Math.random() * 4;
            city.scale.set(scale, scale, scale);
            
            let x, z;
            const side = Math.floor(Math.random() * 4);
            
            switch(side) {
                case 0: // Север
                    x = (Math.random() - 0.5) * 1200;
                    z = -600 + Math.random() * 200;
                    break;
                case 1: // Юг
                    x = (Math.random() - 0.5) * 1200;
                    z = 600 - Math.random() * 200;
                    break;
                case 2: // Запад
                    x = -600 + Math.random() * 200;
                    z = (Math.random() - 0.5) * 1200;
                    break;
                case 3: // Восток
                    x = 600 - Math.random() * 200;
                    z = (Math.random() - 0.5) * 1200;
                    break;
            }
            
            city.position.set(x, 0, z);
            city.rotation.y = Math.random() * Math.PI * 2;
            scene.add(city);
            cityBuildings.push(city);
        }
        
        // 15 небольших зданий
        for(let i = 0; i < 15; i++) {
            const building = loadedModels.city.clone();
            const scale = 1 + Math.random() * 2;
            building.scale.set(scale, scale, scale);
            
            let x, z;
            do {
                x = (Math.random() - 0.5) * 1200;
                z = (Math.random() - 0.5) * 1200;
            } while (Math.abs(x) < 200 && Math.abs(z) < 200);
            
            building.position.set(x, 0, z);
            building.rotation.y = Math.random() * Math.PI * 2;
            scene.add(building);
            cityBuildings.push(building);
        }
        
    } else {
        console.log('⚠ Городские здания не загрузились, создаю небоскрёбы');
        createSkyscrapers();
    }
}

function createSkyscrapers() {
    for(let i = 0; i < 20; i++) {
        const width = 10 + Math.random() * 20;
        const depth = 10 + Math.random() * 20;
        const height = 30 + Math.random() * 70;
        
        const building = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            new THREE.MeshBasicMaterial({ 
                color: Math.random() * 0x888888 + 0x777777,
                transparent: true,
                opacity: 0.9
            })
        );
        
        let x, z;
        do {
            x = (Math.random() - 0.5) * 1200;
            z = (Math.random() - 0.5) * 1200;
        } while (Math.abs(x) < 200 && Math.abs(z) < 200);
        
        building.position.set(x, height/2, z);
        scene.add(building);
        cityBuildings.push(building);
    }
}

// === ФУНКЦИЯ СОЗДАНИЯ МАШИНЫ ИГРОКА ===
function createPlayerCar() {
    if (car) {
        scene.remove(car);
    }
    
    const carType = player.currentCar;
    console.log(`🚗 Создаю ${CAR_STATS[carType].name}`);
    
    if (loadedModels[carType]) {
        car = loadedModels[carType].clone();
        
        // Настраиваем масштаб
        if (carType === 'bmw') {
            car.scale.set(2, 2, 2);
        } else if (carType === 'porsche') {
            car.scale.set(2.2, 2.2, 2.2);
        } else if (carType === 'lamborghini') {
            car.scale.set(1.8, 1.8, 1.8);
        }
        
        car.position.set(0, 0.5, 0);
        car.rotation.y = player.rotation;
        scene.add(car);
        
    } else {
        console.log(`⚠ ${carType} не загрузилась, создаю простую`);
        createSimpleCar(carType);
    }
    
    updatePlayerStats();
}

function createSimpleCar(carType) {
    const carGroup = new THREE.Group();
    const stats = CAR_STATS[carType];
    
    let bodySize;
    if (carType === 'bmw') {
        bodySize = { width: 2, height: 0.6, length: 4 };
    } else if (carType === 'porsche') {
        bodySize = { width: 2.2, height: 0.6, length: 4.2 };
    } else { // lamborghini
        bodySize = { width: 2.2, height: 0.5, length: 4.5 };
    }
    
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(bodySize.width, bodySize.height, bodySize.length),
        new THREE.MeshBasicMaterial({ color: stats.color })
    );
    body.position.y = bodySize.height / 2;
    carGroup.add(body);
    
    // Колёса
    const wheelGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 8);
    const wheelMaterial = new THREE.MeshBasicMaterial({ color: 0x111111 });
    
    const wheels = [
        [-0.8, 0.15, -1.2], [0.8, 0.15, -1.2],
        [-0.8, 0.15, 1.2], [0.8, 0.15, 1.2]
    ];
    
    wheels.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(pos[0], pos[1], pos[2]);
        carGroup.add(wheel);
    });
    
    car = carGroup;
    car.position.set(0, 0.3, 0);
    car.rotation.y = player.rotation;
    scene.add(car);
}

function updatePlayerStats() {
    const stats = CAR_STATS[player.currentCar];
    player.maxSpeed = stats.maxSpeed;
    player.acceleration = stats.acceleration;
    player.turnSpeed = stats.handling;
}

// === ФУНКЦИЯ СОЗДАНИЯ МОДЕЛИ ИГРОКА (СПАЙДЕРМЕН) ===
function createPlayerModel() {
    if (loadedModels.spiderman) {
        playerModel = loadedModels.spiderman.clone();
        playerModel.scale.set(0.8, 0.8, 0.8);
        playerModel.position.set(2, 0, 2);
        playerModel.rotation.y = Math.PI;
        playerModel.visible = false;
        scene.add(playerModel);
        console.log('🕷️ Модель Спайдермена создана');
    } else {
        console.log('⚠ Модель Спайдермена не загрузилась, создаю простую');
        createSimplePlayerModel();
    }
}

function createSimplePlayerModel() {
    const playerGroup = new THREE.Group();
    
    // Тело
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 1.2, 0.3),
        new THREE.MeshBasicMaterial({ color: 0xff0000 })
    );
    body.position.y = 0.6;
    playerGroup.add(body);
    
    // Голова
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff0000 })
    );
    head.position.y = 1.5;
    playerGroup.add(head);
    
    // Глаза
    const eyeGeometry = new THREE.SphereGeometry(0.08, 8, 8);
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
    
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.1, 1.55, 0.25);
    playerGroup.add(leftEye);
    
    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.1, 1.55, 0.25);
    playerGroup.add(rightEye);
    
    playerModel = playerGroup;
    playerModel.position.set(2, 0, 2);
    playerModel.visible = false;
    scene.add(playerModel);
}

// === ФУНКЦИЯ ЗАГРУЗКИ МОДЕЛЕЙ ===
async function loadAllCarModels() {
    console.log('📦 Загрузка всех моделей...');
    
    const loader = new THREE.GLTFLoader();
    
    function loadModel(name, path) {
        return new Promise((resolve) => {
            loader.load(
                path,
                (gltf) => {
                    console.log(`✅ ${name} загружена`);
                    loadedModels[name] = gltf.scene;
                    
                    if (name === 'porsche') {
                        console.log('🔄 Исправляем ротацию Porsche...');
                        loadedModels[name].rotation.y = -Math.PI / 2;
                    }
                    
                    resolve();
                },
                (progress) => {
                    const percent = Math.round((progress.loaded / progress.total) * 100);
                    updateLoadingScreen(`Модель: ${name}`, percent);
                },
                (error) => {
                    console.error(`❌ Ошибка загрузки ${name}:`, error);
                    loadedModels[name] = null;
                    resolve();
                }
            );
        });
    }
    
    await Promise.all([
        loadModel('bmw', 'bmw.glb'),
        loadModel('porsche', 'porsche.glb'),
        loadModel('lamborghini', 'lamborghini.glb'),
        loadModel('house', 'house.glb'),
        loadModel('city', 'city.glb'),
        loadModel('spiderman', 'spiderman.glb')
    ]);
}

function updateLoadingScreen(modelName, percent) {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.innerHTML = `
            <div style="text-align: center;">
                <div style="width: 60px; height: 60px; border: 4px solid #00ff88; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
                <div style="font-size: 20px; margin-bottom: 10px;">${modelName}</div>
                <div style="font-size: 24px; color: #00ff88;">${percent}%</div>
            </div>
        `;
    }
}

// === СИСТЕМА СОХРАНЕНИЙ ===
function loadGameData() {
    try {
        const saved = localStorage.getItem('carDealerGame');
        if (saved) {
            const data = JSON.parse(saved);
            player.money = data.money || 10000;
            player.distance = data.distance || 0;
            player.currentCar = data.currentCar || 'bmw';
            player.ownedCars = data.ownedCars || ['bmw'];
            console.log('💾 Загружены сохранения');
        }
    } catch(e) {
        console.log('Нет сохранений, начинаем новую игру');
    }
}

function saveGameData() {
    const data = {
        money: player.money,
        distance: player.distance,
        currentCar: player.currentCar,
        ownedCars: player.ownedCars
    };
    
    try {
        localStorage.setItem('carDealerGame', JSON.stringify(data));
    } catch(e) {
        console.error('Ошибка сохранения');
    }
}

function addMoney(amount) {
    player.money += Math.floor(amount);
    saveGameData();
    updateUI();
    
    if (amount > 0) {
        showMoneyEffect(amount);
    }
}

function addDistance(meters) {
    const rounded = Math.round(meters * 10) / 10;
    player.distance += rounded;
    
    const moneyEarned = Math.floor(rounded * 15);
    if (moneyEarned > 0) {
        addMoney(moneyEarned);
    }
}

function showMoneyEffect(amount) {
    const effect = document.createElement('div');
    effect.textContent = `+$${amount}`;
    effect.style.cssText = `
        position: fixed;
        top: ${30 + Math.random() * 40}%;
        left: ${20 + Math.random() * 60}%;
        color: #00ff00;
        font-size: 22px;
        font-weight: bold;
        z-index: 1000;
        pointer-events: none;
        animation: moneyFloat 1s forwards;
    `;
    
    document.body.appendChild(effect);
    setTimeout(() => effect.remove(), 1000);
}

// === КНОПКА ВЫХОДА/ВХОДА В МАШИНУ ===
function createExitButton() {
    const exitBtn = document.createElement('button');
    exitBtn.id = 'exitBtn';
    exitBtn.innerHTML = '👤';
    exitBtn.title = 'Выйти/войти в машину';
    exitBtn.style.cssText = `
        position: absolute;
        bottom: 20px;
        left: 20px;
        z-index: 100;
        width: 70px;
        height: 70px;
        border-radius: 50%;
        background: rgba(0, 136, 255, 0.8);
        border: 3px solid #0066cc;
        color: white;
        font-size: 28px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s;
    `;
    
    exitBtn.addEventListener('click', toggleCarExit);
    document.body.appendChild(exitBtn);
    
    exitBtn.style.transition = 'all 0.3s ease';
    exitBtn.addEventListener('mouseenter', () => {
        exitBtn.style.transform = 'scale(1.1)';
        exitBtn.style.boxShadow = '0 0 15px rgba(0, 136, 255, 0.5)';
    });
    
    exitBtn.addEventListener('mouseleave', () => {
        exitBtn.style.transform = 'scale(1)';
        exitBtn.style.boxShadow = 'none';
    });
}

// === ПЕРЕКЛЮЧЕНИЕ РЕЖИМА ===
function toggleCarExit() {
    if (player.isInCar) {
        exitCar();
    } else {
        enterCar();
    }
}

function exitCar() {
    if (!car || !playerModel) return;
    
    const exitDistance = 3;
    const exitAngle = player.rotation + Math.PI * 0.5;
    
    const exitX = car.position.x + Math.sin(exitAngle) * exitDistance;
    const exitZ = car.position.z + Math.cos(exitAngle) * exitDistance;
    
    playerModel.position.set(exitX, 0.5, exitZ);
    playerModel.rotation.y = player.rotation + Math.PI;
    playerModel.visible = true;
    
    player.isInCar = false;
    player.speed = 0;
    
    camera.position.set(exitX, 3, exitZ + 5);
    
    showNotification('🕷️ Вы вышли из машины! Управление: джойстик');
    
    updateUI();
    document.getElementById('exitBtn').innerHTML = '🚗';
    document.getElementById('exitBtn').title = 'Сесть в машину';
}

function enterCar() {
    if (!car || !playerModel) return;
    
    const distance = playerModel.position.distanceTo(car.position);
    const maxEnterDistance = 5;
    
    if (distance > maxEnterDistance) {
        showNotification('❌ Слишком далеко от машины! Подойдите ближе.');
        return;
    }
    
    playerModel.visible = false;
    player.isInCar = true;
    
    showNotification('🚗 Вы сели в машину!');
    
    updateUI();
    document.getElementById('exitBtn').innerHTML = '👤';
    document.getElementById('exitBtn').title = 'Выйти из машины';
}

// === ФУНКЦИЯ ИНИЦИАЛИЗАЦИИ ИГРЫ ===
async function initGame() {
    console.log('🚗 Запуск игры...');
    
    try {
        loadGameData();
        createScene();
        await loadAllCarModels();
        createWorld();
        createPlayerCar();
        createPlayerModel();
        setupJoystick();
        setupJoystickAnimations();
        createExitButton();
        updateUI();
        
        const loading = document.getElementById('loading');
        setTimeout(() => {
            loading.style.opacity = '0';
            loading.style.transition = 'opacity 0.5s ease';
            setTimeout(() => {
                loading.style.display = 'none';
                showNotification('🎮 Игра загружена! Используйте кнопку 👤 для выхода из машины!');
            }, 500);
        }, 1000);
        
        gameLoop();
        
    } catch (error) {
        console.error('Ошибка:', error);
        showError('Ошибка загрузки игры');
    }
}

// === УПРАВЛЕНИЕ ДЖОЙСТИКОМ ===
function setupJoystick() {
    const joystickBase = document.getElementById('joystickBase');
    const joystickKnob = document.getElementById('joystickKnob');
    
    if (!joystickBase || !joystickKnob) return;
    
    let isDragging = false;
    let startX = 0, startY = 0;
    let currentX = 0, currentY = 0;
    const maxDistance = 40;
    
    joystickBase.addEventListener('touchstart', (e) => {
        e.preventDefault();
        isDragging = true;
        
        const touch = e.touches[0];
        const rect = joystickBase.getBoundingClientRect();
        startX = touch.clientX - rect.left - 75;
        startY = touch.clientY - rect.top - 75;
        
        updateJoystickPosition(startX, startY);
    });
    
    document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        
        const touch = e.touches[0];
        const rect = joystickBase.getBoundingClientRect();
        currentX = touch.clientX - rect.left - 75;
        currentY = touch.clientY - rect.top - 75;
        
        const distance = Math.sqrt(currentX * currentX + currentY * currentY);
        if (distance > maxDistance) {
            const angle = Math.atan2(currentY, currentX);
            currentX = Math.cos(angle) * maxDistance;
            currentY = Math.sin(angle) * maxDistance;
        }
        
        updateJoystickPosition(currentX, currentY);
        updateControlsFromJoystick(currentX, currentY);
    });
    
    document.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        
        isDragging = false;
        resetJoystick();
        resetControls();
    });
    
    function updateJoystickPosition(x, y) {
        joystickKnob.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    }
    
    function updateControlsFromJoystick(x, y) {
        resetControls();
        const deadZone = 10;
        
        if (Math.abs(x) > deadZone || Math.abs(y) > deadZone) {
            if (y < -deadZone && Math.abs(y) > Math.abs(x)) {
                controls.forward = true;
            }
            if (y > deadZone && Math.abs(y) > Math.abs(x)) {
                controls.backward = true;
            }
            if (x < -deadZone && Math.abs(x) > Math.abs(y)) {
                controls.left = true;
            }
            if (x > deadZone && Math.abs(x) > Math.abs(y)) {
                controls.right = true;
            }
            
            // Диагонали
            if (y < -deadZone && x < -deadZone) {
                controls.forward = true;
                controls.left = true;
            }
            if (y < -deadZone && x > deadZone) {
                controls.forward = true;
                controls.right = true;
            }
            if (y > deadZone && x < -deadZone) {
                controls.backward = true;
                controls.left = true;
            }
            if (y > deadZone && x > deadZone) {
                controls.backward = true;
                controls.right = true;
            }
            
            // Прыжок
            if (y < -deadZone * 2) {
                controls.jump = true;
            }
        }
    }
    
    function resetJoystick() {
        joystickKnob.style.transform = 'translate(-50%, -50%)';
        currentX = 0;
        currentY = 0;
    }
    
    function resetControls() {
        controls.forward = false;
        controls.backward = false;
        controls.left = false;
        controls.right = false;
        controls.jump = false;
    }
}

function setupJoystickAnimations() {
    const joystickBase = document.getElementById('joystickBase');
    const joystickKnob = document.getElementById('joystickKnob');
    
    if (joystickBase && joystickKnob) {
        joystickBase.style.transition = 'border-color 0.3s';
        joystickKnob.style.transition = 'transform 0.1s, background 0.3s';
        
        joystickBase.addEventListener('touchstart', () => {
            joystickBase.style.borderColor = 'rgba(0, 200, 255, 0.8)';
            joystickBase.style.animation = 'pulse 0.5s';
            joystickKnob.style.background = 'rgba(0, 150, 255, 0.95)';
        });
        
        document.addEventListener('touchend', () => {
            joystickBase.style.borderColor = 'rgba(255,255,255,0.5)';
            joystickBase.style.animation = '';
            joystickKnob.style.background = 'rgba(0, 100, 255, 0.9)';
        });
    }
}

// === ИГРОВОЙ ЦИКЛ ===
function gameLoop() {
    requestAnimationFrame(gameLoop);
    
    const delta = Math.min(clock.getDelta(), 0.033);
    
    if (player.isInCar) {
        updateCarPhysics(delta);
    } else {
        updatePlayerPhysics(delta);
    }
    
    updateCamera(delta);
    checkMaxSpeedAnimation();
    
    if (Math.floor(Date.now() / 100) % 3 === 0) {
        updateUI();
    }
    
    renderer.render(scene, camera);
}

// === ФИЗИКА МАШИНЫ ===
function updateCarPhysics(delta) {
    if (!car) return;
    
    const oldPos = car.position.clone();
    
    if (controls.forward) {
        player.speed = Math.min(
            player.speed + player.acceleration * delta * 60,
            player.maxSpeed
        );
    } else if (controls.backward) {
        player.speed = Math.max(
            player.speed - player.acceleration * 1.5 * delta * 60,
            -player.maxSpeed * 0.4
        );
    } else {
        player.speed *= 0.95;
        if (Math.abs(player.speed) < 0.5) player.speed = 0;
    }
    
    if (controls.left && !controls.right) {
        player.rotation += player.turnSpeed * delta * 60 * Math.max(0.3, 1 - Math.abs(player.speed) / 100);
    } else if (controls.right && !controls.left) {
        player.rotation -= player.turnSpeed * delta * 60 * Math.max(0.3, 1 - Math.abs(player.speed) / 100);
    }
    
    car.rotation.y = player.rotation;
    
    const moveSpeed = player.speed * 0.01 * delta * 60;
    car.position.x += Math.sin(player.rotation) * moveSpeed;
    car.position.z += Math.cos(player.rotation) * moveSpeed;
    
    const halfSize = 760;
    car.position.x = THREE.MathUtils.clamp(car.position.x, -halfSize, halfSize);
    car.position.z = THREE.MathUtils.clamp(car.position.z, -halfSize, halfSize);
    
    const distance = oldPos.distanceTo(car.position);
    if (distance > 0.01) {
        addDistance(distance);
    }
}

// === ФИЗИКА ПЕШКОМ ===
function updatePlayerPhysics(delta) {
    if (!playerModel) return;
    
    const oldPos = playerModel.position.clone();
    
    if (player.isJumping) {
        player.velocityY += player.gravity * delta;
        playerModel.position.y += player.velocityY * delta;
        
        if (playerModel.position.y <= 0.5) {
            playerModel.position.y = 0.5;
            player.isJumping = false;
            player.velocityY = 0;
        }
    }
    
    let moveSpeed = player.walkSpeed * delta;
    if (controls.forward) {
        playerModel.position.x -= Math.sin(playerModel.rotation.y) * moveSpeed;
        playerModel.position.z -= Math.cos(playerModel.rotation.y) * moveSpeed;
    }
    if (controls.backward) {
        playerModel.position.x += Math.sin(playerModel.rotation.y) * moveSpeed;
        playerModel.position.z += Math.cos(playerModel.rotation.y) * moveSpeed;
    }
    if (controls.left) {
        playerModel.rotation.y += player.turnSpeed * delta * 30;
    }
    if (controls.right) {
        playerModel.rotation.y -= player.turnSpeed * delta * 30;
    }
    
    if (controls.jump && !player.isJumping) {
        player.velocityY = player.jumpForce;
        player.isJumping = true;
        showNotification('⬆️ Прыжок!');
    }
    
    const halfSize = 760;
    playerModel.position.x = THREE.MathUtils.clamp(playerModel.position.x, -halfSize, halfSize);
    playerModel.position.z = THREE.MathUtils.clamp(playerModel.position.z, -halfSize, halfSize);
    
    const distance = oldPos.distanceTo(playerModel.position);
    if (distance > 0.01) {
        const moneyEarned = Math.floor(distance * 3);
        if (moneyEarned > 0) {
            addMoney(moneyEarned);
            player.distance += distance;
        }
    }
}

// === КАМЕРА ===
function updateCamera(delta) {
    if (player.isInCar) {
        if (!car) return;
        
        const cameraDistance = 10 + Math.abs(player.speed) * 0.03;
        const cameraHeight = 4 + Math.abs(player.speed) * 0.01;
        
        const targetX = car.position.x - Math.sin(player.rotation) * cameraDistance;
        const targetZ = car.position.z - Math.cos(player.rotation) * cameraDistance;
        const targetY = car.position.y + cameraHeight;
        
        camera.position.x += (targetX - camera.position.x) * 0.1;
        camera.position.z += (targetZ - camera.position.z) * 0.1;
        camera.position.y += (targetY - camera.position.y) * 0.1;
        
        camera.lookAt(
            car.position.x + Math.sin(player.rotation) * 5,
            car.position.y + 1,
            car.position.z + Math.cos(player.rotation) * 5
        );
    } else {
        if (!playerModel) return;
        
        const cameraDistance = 8;
        const cameraHeight = 3;
        
        const targetX = playerModel.position.x - Math.sin(playerModel.rotation.y) * cameraDistance;
        const targetZ = playerModel.position.z - Math.cos(playerModel.rotation.y) * cameraDistance;
        const targetY = playerModel.position.y + cameraHeight;
        
        camera.position.x += (targetX - camera.position.x) * 0.1;
        camera.position.z += (targetZ - camera.position.z) * 0.1;
        camera.position.y += (targetY - camera.position.y) * 0.1;
        
        camera.lookAt(
            playerModel.position.x + Math.sin(playerModel.rotation.y) * 2,
            playerModel.position.y + 1.5,
            playerModel.position.z + Math.cos(playerModel.rotation.y) * 2
        );
    }
}

// === UI ===
function updateUI() {
    const hud = document.getElementById('hud');
    if (!hud) return;
    
    const currentCar = CAR_STATS[player.currentCar];
    const mode = player.isInCar ? '🚗 В машине' : '🕷️ Пешком';
    const speed = player.isInCar ? 
        Math.abs(Math.round(player.speed)) + ' км/ч' : 
        '~' + Math.round(player.walkSpeed * 3.6) + ' км/ч';
    
    hud.innerHTML = `
        <div class="speed">${mode}: <span id="speed">${speed}</span></div>
        <div style="margin-top: 10px; background: rgba(0,0,0,0.85); padding: 12px; border-radius: 10px; border: 2px solid #00ff88;">
            <div style="color: #00ff88; font-size: 22px; font-weight: bold;">
                💰 $${player.money.toLocaleString()}
            </div>
            <div style="color: #ccc; font-size: 14px; margin-top: 5px;">
                ${player.isInCar ? '+$15/м на машине' : '+$3/м пешком'} | Всего: ${Math.round(player.distance)}м
            </div>
            <div style="color: #aaa; font-size: 12px; margin-top: 5px;">
                ${player.isInCar ? currentCar.name + ' | Макс: ' + currentCar.maxSpeed + ' км/ч' : 'Спайдермен | Прыжок: ⬆️'}
            </div>
            <div style="color: #88ff88; font-size: 11px; margin-top: 5px;">
                🗺️ Карта: 1600×1600м | 🏙️ ${cityBuildings.length} зданий
            </div>
        </div>
    `;
}

// === УВЕДОМЛЕНИЯ ===
function showNotification(message) {
    const oldNotifications = document.querySelectorAll('.notification');
    oldNotifications.forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: rgba(0,0,0,0.9);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        border-left: 5px solid #00ff88;
        z-index: 2000;
        max-width: 300px;
        font-size: 14px;
        animation: slideInRight 0.3s forwards, slideOutRight 0.3s forwards 2.7s;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        font-family: Arial, sans-serif;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// === ОШИБКИ ===
function showError(message) {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.innerHTML = `
            <div style="text-align: center; color: white;">
                <div style="color: #ff4444; margin-bottom: 20px; font-size: 18px;">${message}</div>
                <button onclick="location.reload()" style="
                    padding: 12px 24px; 
                    background: #ff8800; 
                    color: white; 
                    border: none; 
                    border-radius: 8px; 
                    cursor: pointer;
                    font-size: 16px;
                    font-weight: bold;
                ">
                    🔄 Перезагрузить
                </button>
            </div>
        `;
    }
}

// === ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ===
function resetCar() {
    if (player.isInCar && car) {
        car.position.set(0, 0.5, 0);
        player.rotation = 0;
        player.speed = 0;
        showNotification('🚗 Машина сброшена в центр!');
    } else if (!player.isInCar && playerModel) {
        playerModel.position.set(0, 0.5, 0);
        playerModel.rotation.y = 0;
        showNotification('🕷️ Спайдермен телепортирован в центр!');
    }
    updateUI();
}

function backToMenu() {
    saveGameData();
    showNotification('💾 Игра сохранена!');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

function openShop() {
    showNotification('🏪 Магазин скоро будет доступен!');
}

function closeShop() {}

function selectCar(carType) {
    if (player.ownedCars.includes(carType) && player.currentCar !== carType) {
        player.currentCar = carType;
        saveGameData();
        createPlayerCar();
        showNotification(`✅ ${CAR_STATS[carType].name} выбрана!`);
        updateUI();
    }
}

function buyCar(carType) {
    const price = CAR_PRICES[carType];
    if (player.money >= price) {
        addMoney(-price);
        player.ownedCars.push(carType);
        saveGameData();
        showNotification(`🎉 Поздравляем! Вы купили ${CAR_STATS[carType].name} за $${price}!`);
    } else {
        showNotification(`❌ Недостаточно денег! Нужно ещё: $${price - player.money}`);
    }
}

function debugInfo() {
    console.log('=== ДЕБАГ ИНФОРМАЦИЯ ===');
    console.log('Загруженные модели:', Object.keys(loadedModels));
    console.log('Игрок:', player);
    console.log('Управление:', controls);
    console.log('Машина:', car ? 'Да' : 'Нет');
    console.log('Сцена:', scene ? 'Создана' : 'Нет');
    console.log('========================');
}

// === АНИМАЦИИ МАКСИМАЛЬНОЙ СКОРОСТИ ===
let maxSpeedReached = false;
function checkMaxSpeedAnimation() {
    if (player.isInCar) {
        const speedElement = document.getElementById('speed');
        const currentCar = CAR_STATS[player.currentCar];
        
        if (speedElement && Math.abs(player.speed) > currentCar.maxSpeed * 0.9) {
            if (!maxSpeedReached) {
                maxSpeedReached = true;
                showNotification(`⚡ МАКСИМАЛЬНАЯ СКОРОСТЬ! ${currentCar.maxSpeed} км/ч`);
                
                const hud = document.querySelector('#hud .speed');
                if (hud) {
                    hud.style.animation = 'glow 0.5s infinite';
                    setTimeout(() => {
                        hud.style.animation = '';
                    }, 2000);
                }
            }
        } else if (maxSpeedReached && Math.abs(player.speed) < currentCar.maxSpeed * 0.8) {
            maxSpeedReached = false;
        }
    }
}

// === УПРАВЛЕНИЕ КЛАВИАТУРОЙ ===
document.addEventListener('keydown', function(e) {
    switch(e.key.toLowerCase()) {
        case 'w': case 'arrowup': controls.forward = true; break;
        case 's': case 'arrowdown': controls.backward = true; break;
        case 'a': case 'arrowleft': controls.left = true; break;
        case 'd': case 'arrowright': controls.right = true; break;
        case ' ': controls.jump = true; break;
        case 'e': toggleCarExit(); break;
        case 'r': resetCar(); break;
        case 'escape': backToMenu(); break;
    }
});

document.addEventListener('keyup', function(e) {
    switch(e.key.toLowerCase()) {
        case 'w': case 'arrowup': controls.forward = false; break;
        case 's': case 'arrowdown': controls.backward = false; break;
        case 'a': case 'arrowleft': controls.left = false; break;
        case 'd': case 'arrowright': controls.right = false; break;
        case ' ': controls.jump = false; break;
    }
});

// === ИЗМЕНЕНИЕ РАЗМЕРА ОКНА ===
window.addEventListener('resize', function() {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
});

// === CSS АНИМАЦИИ ===
const animationsCSS = document.createElement('style');
animationsCSS.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    @keyframes moneyFloat {
        0% { opacity: 1; transform: translateY(0) scale(1); }
        100% { opacity: 0; transform: translateY(-50px) scale(1.2); }
    }
    
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    @keyframes glow {
        0% { box-shadow: 0 0 5px #00ff88; text-shadow: 0 0 5px #00ff88; }
        50% { box-shadow: 0 0 20px #00ff88; text-shadow: 0 0 10px #00ff88; }
        100% { box-shadow: 0 0 5px #00ff88; text-shadow: 0 0 5px #00ff88; }
    }
    
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(animationsCSS);

// === ЗАПУСК ИГРЫ ===
window.addEventListener('load', function() {
    console.log('🎮 Запуск игры с режимом пешком...');
    
    const loading = document.getElementById('loading');
    if (loading) {
        loading.innerHTML = `
            <div style="text-align: center; animation: pulse 1s infinite;">
                <div style="width: 60px; height: 60px; border: 4px solid #00ff88; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
                <div style="font-size: 20px; margin-bottom: 10px;">Загрузка гоночной игры</div>
                <div style="font-size: 16px; color: #aaa;">BMW Racing v3.0 (пеший режим + Спайдермен!)</div>
            </div>
        `;
    }
    
    setTimeout(initGame, 500);
});

// === ЭКСПОРТ ФУНКЦИЙ ===
window.resetCar = resetCar;
window.backToMenu = backToMenu;
window.openShop = openShop;
window.closeShop = closeShop;
window.selectCar = selectCar;
window.buyCar = buyCar;
window.toggleCarExit = toggleCarExit;
window.debugInfo = debugInfo;

console.log('🚀 BMW Racing v3.0 загружена!');