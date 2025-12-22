// === ФУНКЦИИ УПРАВЛЕНИЯ И ФИЗИКИ ===

// Настройка анимаций джойстика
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

// Настройка джойстика
function setupJoystick() {
    const joystickBase = document.getElementById('joystickBase');
    const joystickKnob = document.getElementById('joystickKnob');
    
    if (!joystickBase || !joystickKnob) {
        console.warn('Джойстик не найден в DOM');
        return;
    }
    
    let isTouching = false;
    let touchId = null;
    const maxDistance = 60;
    
    function handleStart(event) {
        event.preventDefault();
        if (!isTouching) {
            isTouching = true;
            touchId = event.changedTouches[0].identifier;
            updateJoystick(event.changedTouches[0]);
        }
    }
    
    function handleMove(event) {
        if (!isTouching) return;
        
        for (let i = 0; i < event.changedTouches.length; i++) {
            if (event.changedTouches[i].identifier === touchId) {
                event.preventDefault();
                updateJoystick(event.changedTouches[i]);
                break;
            }
        }
    }
    
    function handleEnd(event) {
        if (!isTouching) return;
        
        for (let i = 0; i < event.changedTouches.length; i++) {
            if (event.changedTouches[i].identifier === touchId) {
                event.preventDefault();
                resetJoystick();
                break;
            }
        }
    }
    
    function updateJoystick(touch) {
        const rect = joystickBase.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const deltaX = touch.clientX - centerX;
        const deltaY = touch.clientY - centerY;
        
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const angle = Math.atan2(deltaY, deltaX);
        
        const limitedDistance = Math.min(distance, maxDistance);
        
        const knobX = Math.cos(angle) * limitedDistance;
        const knobY = Math.sin(angle) * limitedDistance;
        
        joystickKnob.style.transform = `translate(-50%, -50%) translate(${knobX}px, ${knobY}px)`;
        
        // Обновляем управление
        const deadZone = 20;
        
        if (limitedDistance > deadZone) {
            // Определяем направление
            const normalizedX = knobX / maxDistance;
            const normalizedY = knobY / maxDistance;
            
            // Вперед/назад (по оси Y джойстика)
            controls.forward = normalizedY < -0.3;
            controls.backward = normalizedY > 0.3;
            
            // Влево/вправо (по оси X джойстика)
            controls.left = normalizedX < -0.3;
            controls.right = normalizedX > 0.3;
        } else {
            controls.forward = controls.backward = controls.left = controls.right = false;
        }
    }
    
    function resetJoystick() {
        joystickKnob.style.transform = 'translate(-50%, -50%)';
        controls.forward = controls.backward = controls.left = controls.right = false;
        isTouching = false;
        touchId = null;
    }
    
    // Добавляем обработчики событий
    joystickBase.addEventListener('touchstart', handleStart, { passive: false });
    document.addEventListener('touchmove', handleMove, { passive: false });
    document.addEventListener('touchend', handleEnd, { passive: false });
    
    console.log('🎮 Джойстик настроен');
}

// Игровой цикл
function gameLoop() {
    requestAnimationFrame(gameLoop);
    
    const delta = Math.min(clock.getDelta(), 0.033);
    
    if (player.isInCar) {
        updateCarPhysics(delta);
    } else {
        updatePlayerPhysics(delta);
        updateShotgunPosition();
        updateBullets(delta);
    }
    
    updateCamera(delta);
    checkMaxSpeedAnimation();
    
    if (Math.floor(Date.now() / 100) % 3 === 0) {
        updateUI();
    }
    
    renderer.render(scene, camera);
}

// Физика для режима машины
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
    
    const halfSize = 2400; // Для карты 4800x4800
    car.position.x = THREE.MathUtils.clamp(car.position.x, -halfSize, halfSize);
    car.position.z = THREE.MathUtils.clamp(car.position.z, -halfSize, halfSize);
    
    const distance = oldPos.distanceTo(car.position);
    if (distance > 0.01) {
        addDistance(distance);
    }
}

// Физика для пешего режима
function updatePlayerPhysics(delta) {
    if (!playerModel) return;
    
    const oldPos = playerModel.position.clone();
    
    // Прыжок
    if (player.isJumping) {
        player.velocityY += player.gravity * delta;
        playerModel.position.y += player.velocityY * delta;
        
        if (playerModel.position.y <= 0.5) {
            playerModel.position.y = 0.5;
            player.isJumping = false;
            player.velocityY = 0;
        }
    }
    
    // Движение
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
    
    // Прыжок
    if (controls.jump && !player.isJumping) {
        player.velocityY = player.jumpForce;
        player.isJumping = true;
        showNotification('⬆️ Прыжок!');
    }
    
    // Стрельба
    if (controls.shoot && player.hasShotgun && !player.isInCar) {
        shoot();
    }
    
    const halfSize = 2400;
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

// ФУНКЦИЯ СТРЕЛЬБЫ
function shoot() {
    if (player.isInCar || !player.hasShotgun) return;
    
    const now = Date.now();
    if (now - lastShotTime < SHOTGUN_COOLDOWN) return;
    
    if (player.shotgunAmmo <= 0) {
        showNotification('❌ Нет патронов!');
        return;
    }
    
    player.shotgunAmmo--;
    lastShotTime = now;
    saveGameData();
    
    // Эффект отдачи
    if (shotgunModel) {
        shotgunModel.style.animation = 'shotgunRecoil 0.1s forwards';
        setTimeout(() => {
            if (shotgunModel) shotgunModel.style.animation = '';
        }, 100);
    }
    
    // Эффект вспышки
    createMuzzleFlash();
    
    // Создаем 5 пуль (как у дробовика)
    for (let i = 0; i < 5; i++) {
        createBullet(i - 2); // Разброс
    }
    
    // Звуковой эффект (можно добавить позже)
    showNotification(`🔫 Выстрел! Осталось патронов: ${player.shotgunAmmo}`);
    updateUI();
}

function createMuzzleFlash() {
    if (!playerModel) return;
    
    const flash = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffff00 })
    );
    
    // Позиционируем вспышку у дула
    flash.position.copy(playerModel.position);
    flash.position.y += 1.2;
    flash.position.x += Math.sin(playerModel.rotation.y) * 1;
    flash.position.z += Math.cos(playerModel.rotation.y) * 1;
    
    scene.add(flash);
    
    // Анимация исчезновения
    setTimeout(() => {
        scene.remove(flash);
    }, 50);
}

function createBullet(spread) {
    if (!playerModel) return;
    
    const bullet = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff6600 })
    );
    
    // Начальная позиция
    bullet.position.copy(playerModel.position);
    bullet.position.y += 1;
    bullet.position.x += Math.sin(playerModel.rotation.y) * 0.5;
    bullet.position.z += Math.cos(playerModel.rotation.y) * 0.5;
    
    // Направление с небольшим разбросом
    const spreadAngle = spread * 0.05; // 0.05 радиан разброса
    bullet.userData.direction = new THREE.Vector3(
        Math.sin(playerModel.rotation.y + spreadAngle),
        0,
        Math.cos(playerModel.rotation.y + spreadAngle)
    ).normalize();
    
    bullet.userData.speed = 50;
    bullet.userData.lifetime = 1000; // 1 секунда
    bullet.userData.created = Date.now();
    
    scene.add(bullet);
    bullets.push(bullet);
}

function updateBullets(delta) {
    const now = Date.now();
    
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        
        // Удаляем старые пули
        if (now - bullet.userData.created > bullet.userData.lifetime) {
            scene.remove(bullet);
            bullets.splice(i, 1);
            continue;
        }
        
        // Двигаем пулю
        bullet.position.x += bullet.userData.direction.x * bullet.userData.speed * delta;
        bullet.position.z += bullet.userData.direction.z * bullet.userData.speed * delta;
bullet.position.y += bullet.userData.direction.y * bullet.userData.speed * delta;
        bullet.position.x += bullet.userData.direction.x * bullet.userData.speed * delta;
        bullet.position.z += bullet.userData.direction.z * bullet.userData.speed * delta;
        
        // Гравитация для пуль
        bullet.userData.direction.y -= 0.1 * delta;
        
        // Проверяем столкновения с землей
        if (bullet.position.y <= 0.5) {
            createExplosionEffect(bullet.position);
            scene.remove(bullet);
            bullets.splice(i, 1);
            continue;
        }
        
        // Проверяем столкновения с домами и зданиями
        let hitDetected = false;
        
        // Проверка домов
        for (let j = 0; j < houses.length; j++) {
            if (checkSphereBoxCollision(bullet.position, 0.1, houses[j])) {
                createExplosionEffect(bullet.position);
                scene.remove(bullet);
                bullets.splice(i, 1);
                hitDetected = true;
                
                // Урон дому (визуальный эффект)
                houses[j].material.color.setHex(0xff0000);
                setTimeout(() => {
                    if (houses[j]) {
                        houses[j].material.color.setHex(0x888888);
                    }
                }, 500);
                
                break;
            }
        }
        
        if (hitDetected) continue;
        
        // Проверка зданий
        for (let j = 0; j < cityBuildings.length; j++) {
            if (checkSphereBoxCollision(bullet.position, 0.1, cityBuildings[j])) {
                createExplosionEffect(bullet.position);
                scene.remove(bullet);
                bullets.splice(i, 1);
                hitDetected = true;
                
                // Урон зданию
                cityBuildings[j].material.color.setHex(0xaa0000);
                setTimeout(() => {
                    if (cityBuildings[j]) {
                        cityBuildings[j].material.color.setHex(0x777777);
                    }
                }, 500);
                
                break;
            }
        }
        
        if (hitDetected) continue;
        
        // Проверка границ мира (4800x4800)
        const worldHalfSize = 2400;
        if (Math.abs(bullet.position.x) > worldHalfSize || 
            Math.abs(bullet.position.z) > worldHalfSize ||
            bullet.position.y > 100) { // Верхняя граница
            
            scene.remove(bullet);
            bullets.splice(i, 1);
        }
    }
}

// Функция проверки столкновения сферы и бокса
function checkSphereBoxCollision(spherePos, sphereRadius, boxMesh) {
    if (!boxMesh.geometry.boundingBox) {
        boxMesh.geometry.computeBoundingBox();
    }
    
    const box = new THREE.Box3().setFromObject(boxMesh);
    
    // Находим ближайшую точку на боксе к сфере
    const closestPoint = new THREE.Vector3(
        Math.max(box.min.x, Math.min(spherePos.x, box.max.x)),
        Math.max(box.min.y, Math.min(spherePos.y, box.max.y)),
        Math.max(box.min.z, Math.min(spherePos.z, box.max.z))
    );
    
    // Проверяем расстояние
    const distance = spherePos.distanceTo(closestPoint);
    return distance < sphereRadius;
}

// Эффект взрыва при попадании
function createExplosionEffect(position) {
    // Создаем несколько частиц
    for (let i = 0; i < 5; i++) {
        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.05, 4, 4),
            new THREE.MeshBasicMaterial({ color: 0xff6600 })
        );
        
        particle.position.copy(position);
        particle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 10,
            Math.random() * 5,
            (Math.random() - 0.5) * 10
        );
        particle.userData.lifetime = 500; // 0.5 секунды
        particle.userData.created = Date.now();
        
        scene.add(particle);
        
        // Анимация частицы
        setTimeout(() => {
            if (particle.parent) {
                scene.remove(particle);
            }
        }, particle.userData.lifetime);
    }
    
    // Эффект вспышки
    const flash = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true })
    );
    
    flash.position.copy(position);
    flash.position.y += 0.2;
    scene.add(flash);
    
    // Анимация вспышки
    let scale = 0.5;
    const animateFlash = () => {
        scale += 0.2;
        flash.scale.set(scale, scale, scale);
        flash.material.opacity = 1 - (scale - 0.5) / 3;
        
        if (scale < 2) {
            requestAnimationFrame(animateFlash);
        } else {
            scene.remove(flash);
        }
    };
    
    animateFlash();
}

// Обновление позиции дробовика
function updateShotgunPosition() {
    if (!shotgunModel || !playerModel || !player.hasShotgun || player.isInCar) return;
    
    // Позиционируем дробовик в руках
    const forward = new THREE.Vector3(0, 0, -1);
    forward.applyAxisAngle(new THREE.Vector3(0, 1, 0), playerModel.rotation.y);
    
    shotgunModel.position.copy(playerModel.position);
    shotgunModel.position.add(forward.multiplyScalar(0.3));
    shotgunModel.position.y += 0.7;
    
    // Поворачиваем дробовик
    shotgunModel.rotation.y = playerModel.rotation.y;
    shotgunModel.rotation.x = -Math.PI / 8;
    
    // Если игрок движется, добавляем небольшую анимацию
    if (controls.forward || controls.backward || controls.left || controls.right) {
        const bob = Math.sin(Date.now() * 0.01) * 0.05;
        shotgunModel.position.y += bob;
    }
}

// Обновление камеры
function updateCamera(delta) {
    if (player.isInCar) {
        // Камера для машины
        if (!car) return;
        
        const cameraDistance = 8 + Math.abs(player.speed) * 0.05;
        const cameraHeight = 3 + Math.abs(player.speed) * 0.02;
        
        const targetX = car.position.x - Math.sin(player.rotation) * cameraDistance;
        const targetZ = car.position.z - Math.cos(player.rotation) * cameraDistance;
        const targetY = car.position.y + cameraHeight;
        
        camera.position.x += (targetX - camera.position.x) * 0.1;
        camera.position.z += (targetZ - camera.position.z) * 0.1;
        camera.position.y += (targetY - camera.position.y) * 0.1;
        
        camera.lookAt(
            car.position.x + Math.sin(player.rotation) * 2,
            car.position.y + 1,
            car.position.z + Math.cos(player.rotation) * 2
        );
        
    } else {
        // Камера для пешего режима
        if (!playerModel) return;
        
        let cameraDistance = 6;
        let cameraHeight = 2;
        let lookAtHeight = 1.2;
        
        // Если с дробовиком - немного другая камера
        if (player.hasShotgun) {
            cameraDistance = 4;
            cameraHeight = 1.8;
            lookAtHeight = 1.5;
        }
        
        const forward = new THREE.Vector3(0, 0, -1);
        forward.applyAxisAngle(new THREE.Vector3(0, 1, 0), playerModel.rotation.y);
        
        const targetX = playerModel.position.x - forward.x * cameraDistance;
        const targetZ = playerModel.position.z - forward.z * cameraDistance;
        const targetY = playerModel.position.y + cameraHeight;
        
        camera.position.x += (targetX - camera.position.x) * 0.1;
        camera.position.z += (targetZ - camera.position.z) * 0.1;
        camera.position.y += (targetY - camera.position.y) * 0.1;
        
        camera.lookAt(
            playerModel.position.x + forward.x * 2,
            playerModel.position.y + lookAtHeight,
            playerModel.position.z + forward.z * 2
        );
    }
}

// Управление с клавиатуры
document.addEventListener('keydown', function(e) {
    switch(e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
            controls.forward = true;
            break;
        case 's':
        case 'arrowdown':
            controls.backward = true;
            break;
        case 'a':
        case 'arrowleft':
            controls.left = true;
            break;
        case 'd':
        case 'arrowright':
            controls.right = true;
            break;
        case ' ':
            controls.jump = true;
            break;
        case 'e':
            toggleCarExit();
            break;
        case 'r':
            resetCar();
            break;
        case 'f':
            toggleShotgun();
            break;
        case 'q':
            controls.shoot = true;
            break;
        case 'escape':
            backToMenu();
            break;
        case 'b':
            buyAmmo();
            break;
    }
});

document.addEventListener('keyup', function(e) {
    switch(e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
            controls.forward = false;
            break;
        case 's':
        case 'arrowdown':
            controls.backward = false;
            break;
        case 'a':
        case 'arrowleft':
            controls.left = false;
            break;
        case 'd':
        case 'arrowright':
            controls.right = false;
            break;
        case ' ':
            controls.jump = false;
            break;
        case 'q':
            controls.shoot = false;
            break;
    }
});

// Покупка патронов
function buyAmmo() {
    const ammoPrice = 100;
    const ammoAmount = 10;
    
    if (player.money >= ammoPrice) {
        player.money -= ammoPrice;
        player.shotgunAmmo += ammoAmount;
        saveGameData();
        showNotification(`✅ Куплено ${ammoAmount} патронов за $${ammoPrice}`);
        updateUI();
    } else {
        showNotification(`❌ Недостаточно денег! Нужно $${ammoPrice}`);
    }
}

// Создаем кнопку стрельбы на экране
function createShootButton() {
    const shootBtn = document.createElement('button');
    shootBtn.id = 'shootBtn';
    shootBtn.innerHTML = '🔫';
    shootBtn.title = 'Стрелять (Q)';
    shootBtn.style.cssText = `
        position: absolute;
        bottom: 200px;
        left: 20px;
        z-index: 100;
        width: 70px;
        height: 70px;
        border-radius: 50%;
        background: rgba(255, 50, 50, 0.9);
        border: 3px solid #cc0000;
        color: white;
        font-size: 28px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s;
        box-shadow: 0 4px 10px rgba(255, 0, 0, 0.3);
        display: none;
    `;
    
    shootBtn.addEventListener('mousedown', () => {
        controls.shoot = true;
        shootBtn.style.transform = 'scale(0.9)';
        shootBtn.style.background = 'rgba(200, 30, 30, 0.9)';
    });
    
    shootBtn.addEventListener('mouseup', () => {
        controls.shoot = false;
        shootBtn.style.transform = 'scale(1)';
        shootBtn.style.background = 'rgba(255, 50, 50, 0.9)';
    });
    
    shootBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        controls.shoot = true;
        shootBtn.style.transform = 'scale(0.9)';
        shootBtn.style.background = 'rgba(200, 30, 30, 0.9)';
    });
    
    shootBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        controls.shoot = false;
        shootBtn.style.transform = 'scale(1)';
        shootBtn.style.background = 'rgba(255, 50, 50, 0.9)';
    });
    
    document.body.appendChild(shootBtn);
    
    // Анимация при наведении
    shootBtn.addEventListener('mouseenter', () => {
        shootBtn.style.boxShadow = '0 0 20px rgba(255, 0, 0, 0.6)';
    });
    
    shootBtn.addEventListener('mouseleave', () => {
        shootBtn.style.boxShadow = '0 4px 10px rgba(255, 0, 0, 0.3)';
    });
}

// Обновляем отображение кнопок управления
function updateControlButtonsVisibility() {
    const weaponBtn = document.getElementById('weaponBtn');
    const shootBtn = document.getElementById('shootBtn');
    
    if (player.isInCar) {
        // В машине - скрываем кнопки оружия
        if (weaponBtn) weaponBtn.style.display = 'none';
        if (shootBtn) shootBtn.style.display = 'none';
    } else {
        // Пешком - показываем кнопку оружия
        if (weaponBtn) weaponBtn.style.display = 'flex';
        
        // Кнопку стрельбы показываем только если есть дробовик
        if (shootBtn) {
            shootBtn.style.display = player.hasShotgun ? 'flex' : 'none';
            
            // Меняем цвет если нет патронов
            if (player.shotgunAmmo <= 0) {
                shootBtn.style.background = 'rgba(100, 100, 100, 0.7)';
                shootBtn.style.borderColor = '#666';
            } else {
                shootBtn.style.background = 'rgba(255, 50, 50, 0.9)';
                shootBtn.style.borderColor = '#cc0000';
            }
        }
    }
}

// Модифицируем функцию toggleCarExit для управления кнопками
const originalToggleCarExit = toggleCarExit;
toggleCarExit = function() {
    originalToggleCarExit();
    setTimeout(updateControlButtonsVisibility, 50);
};

// Модифицируем функцию toggleShotgun для управления кнопками
const originalToggleShotgun = toggleShotgun;
toggleShotgun = function() {
    originalToggleShotgun();
    setTimeout(updateControlButtonsVisibility, 50);
};

// Создаем кнопку покупки патронов
function createAmmoButton() {
    const ammoBtn = document.createElement('button');
    ammoBtn.id = 'ammoBtn';
    ammoBtn.innerHTML = '🎯';
    ammoBtn.title = 'Купить патроны ($100 за 10)';
    ammoBtn.style.cssText = `
        position: absolute;
        bottom: 290px;
        left: 20px;
        z-index: 100;
        width: 70px;
        height: 70px;
        border-radius: 50%;
        background: rgba(0, 200, 100, 0.8);
        border: 3px solid #00aa55;
        color: white;
        font-size: 28px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s;
        display: none;
    `;
    
    ammoBtn.addEventListener('click', buyAmmo);
    document.body.appendChild(ammoBtn);
    
    ammoBtn.style.transition = 'all 0.3s ease';
    ammoBtn.addEventListener('mouseenter', () => {
        ammoBtn.style.transform = 'scale(1.1)';
        ammoBtn.style.boxShadow = '0 0 15px rgba(0, 200, 100, 0.5)';
    });
    
    ammoBtn.addEventListener('mouseleave', () => {
        ammoBtn.style.transform = 'scale(1)';
        ammoBtn.style.boxShadow = 'none';
    });
}

// Обновляем отображение кнопки патронов
function updateAmmoButtonVisibility() {
    const ammoBtn = document.getElementById('ammoBtn');
    if (ammoBtn) {
        ammoBtn.style.display = (!player.isInCar && player.hasShotgun) ? 'flex' : 'none';
    }
}

// Модифицируем initGame для добавления кнопок
const originalInitGame = initGame;
initGame = async function() {
    await originalInitGame();
    createShootButton();
    createAmmoButton();
    updateControlButtonsVisibility();
    updateAmmoButtonVisibility();
};

// Обработка изменения размера окна
window.addEventListener('resize', function() {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
});

// Анимации для кнопок
document.addEventListener('DOMContentLoaded', function() {
    // Назначаем обработчики для основных кнопок
    document.getElementById('backToMenu').onclick = backToMenu;
    document.getElementById('shopBtn').onclick = openShop;
    document.getElementById('resetBtn').onclick = resetCar;
    
    const buttons = ['backToMenu', 'shopBtn', 'resetBtn', 'exitBtn', 'weaponBtn'];
    buttons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.style.transition = 'all 0.3s ease';
            
            btn.addEventListener('mouseenter', () => {
                btn.style.transform = 'scale(1.1)';
                if (id === 'shopBtn') btn.style.animation = 'pulse 0.5s';
            });
            
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'scale(1)';
                btn.style.animation = '';
            });
            
            btn.addEventListener('click', () => {
                btn.style.animation = 'shake 0.3s';
                setTimeout(() => {
                    btn.style.animation = '';
                }, 300);
            });
        }
    });
    
    // Анимация спидометра при высокой скорости
    setInterval(() => {
        const speedElement = document.querySelector('#hud .speed');
        if (speedElement && Math.abs(player.speed) > 150) {
            speedElement.style.animation = 'glow 1s infinite';
            speedElement.style.color = '#ff3300';
        } else if (speedElement) {
            speedElement.style.animation = '';
            speedElement.style.color = '#00ff88';
        }
    }, 1000);
});

console.log('🎮 Файл с физикой и управлением загружен!');