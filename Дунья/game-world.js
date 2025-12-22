// === ФУНКЦИЯ СОЗДАНИЯ СЦЕНЫ ===
function createScene() {
    // Сцена
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    
    // Камера
    camera = new THREE.PerspectiveCamera(
        75,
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
    const WORLD_SIZE = 4800; // Увеличенный мир!
    
    // Земля (4800x4800 метров)
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE),
        new THREE.MeshBasicMaterial({ color: 0x4CAF50 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    
    // Дорога (горизонтальная полоса через весь мир)
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(20, WORLD_SIZE),
        new THREE.MeshBasicMaterial({ color: 0x333333 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.01;
    scene.add(road);
    
    // Вторая дорога (вертикальная, пересекается с первой)
    const road2 = new THREE.Mesh(
        new THREE.PlaneGeometry(WORLD_SIZE, 20),
        new THREE.MeshBasicMaterial({ color: 0x333333 })
    );
    road2.rotation.x = -Math.PI / 2;
    road2.position.y = 0.01;
    scene.add(road2);
    
    // Разметка на горизонтальной дороге
    for(let i = -WORLD_SIZE/2; i < WORLD_SIZE/2; i += 30) {
        const line = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, 8),
            new THREE.MeshBasicMaterial({ color: 0xFFFF00 })
        );
        line.rotation.x = -Math.PI / 2;
        line.position.set(0, 0.02, i);
        scene.add(line);
    }
    
    // Разметка на вертикальной дороге
    for(let i = -WORLD_SIZE/2; i < WORLD_SIZE/2; i += 30) {
        const line = new THREE.Mesh(
            new THREE.PlaneGeometry(8, 1.5),
            new THREE.MeshBasicMaterial({ color: 0xFFFF00 })
        );
        line.rotation.x = -Math.PI / 2;
        line.position.set(i, 0.02, 0);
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
    const WORLD_SIZE = 4800;
    const SAFE_ZONE = 300;
    
    if (loadedModels.house) {
        console.log('🏘️ Создаю дома из 3D модели');
        
        for(let i = 0; i < 200; i++) {
            const house = loadedModels.house.clone();
            house.scale.set(5, 5, 5);
            
            let x, z;
            do {
                x = (Math.random() - 0.5) * (WORLD_SIZE - SAFE_ZONE);
                z = (Math.random() - 0.5) * (WORLD_SIZE - SAFE_ZONE);
            } while (Math.abs(x) < SAFE_ZONE && Math.abs(z) < SAFE_ZONE);
            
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
    const WORLD_SIZE = 4800;
    const SAFE_ZONE = 300;
    
    for(let i = 0; i < 120; i++) {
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
            x = (Math.random() - 0.5) * (WORLD_SIZE - SAFE_ZONE);
            z = (Math.random() - 0.5) * (WORLD_SIZE - SAFE_ZONE);
        } while (Math.abs(x) < SAFE_ZONE && Math.abs(z) < SAFE_ZONE);
        
        house.position.set(x, height/2, z);
        scene.add(house);
        houses.push(house);
    }
}

// === ФУНКЦИЯ СОЗДАНИЯ ГОРОДСКИХ ЗДАНИЙ ===
function createCityBuildings() {
    cityBuildings = [];
    const WORLD_SIZE = 4800;
    
    if (loadedModels.city) {
        console.log('🏙️ Создаю городские здания из 3D модели');
        
        // 15 крупных комплексов
        for(let i = 0; i < 15; i++) {
            const city = loadedModels.city.clone();
            const scale = 3 + Math.random() * 4;
            city.scale.set(scale, scale, scale);
            
            let x, z;
            const side = Math.floor(Math.random() * 4);
            
            switch(side) {
                case 0: // Север
                    x = (Math.random() - 0.5) * WORLD_SIZE * 0.8;
                    z = -WORLD_SIZE/2 + 600 + Math.random() * 400;
                    break;
                case 1: // Юг
                    x = (Math.random() - 0.5) * WORLD_SIZE * 0.8;
                    z = WORLD_SIZE/2 - 600 - Math.random() * 400;
                    break;
                case 2: // Запад
                    x = -WORLD_SIZE/2 + 600 + Math.random() * 400;
                    z = (Math.random() - 0.5) * WORLD_SIZE * 0.8;
                    break;
                case 3: // Восток
                    x = WORLD_SIZE/2 - 600 - Math.random() * 400;
                    z = (Math.random() - 0.5) * WORLD_SIZE * 0.8;
                    break;
            }
            
            city.position.set(x, 0, z);
            city.rotation.y = Math.random() * Math.PI * 2;
            scene.add(city);
            cityBuildings.push(city);
        }
        
        // 45 небольших зданий
        for(let i = 0; i < 45; i++) {
            const building = loadedModels.city.clone();
            const scale = 1 + Math.random() * 2;
            building.scale.set(scale, scale, scale);
            
            let x, z;
            do {
                x = (Math.random() - 0.5) * WORLD_SIZE * 0.9;
                z = (Math.random() - 0.5) * WORLD_SIZE * 0.9;
            } while (Math.abs(x) < 400 && Math.abs(z) < 400);
            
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
    const WORLD_SIZE = 4800;
    
    for(let i = 0; i < 60; i++) {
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
            x = (Math.random() - 0.5) * WORLD_SIZE * 0.9;
            z = (Math.random() - 0.5) * WORLD_SIZE * 0.9;
        } while (Math.abs(x) < 400 && Math.abs(z) < 400);
        
        building.position.set(x, height/2, z);
        scene.add(building);
        cityBuildings.push(building);
    }
}

console.log('🌍 Файл с миром загружен!');