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
    console.log('🎮 Запуск BMW Racing v4.0...');
    
    const loading = document.getElementById('loading');
    if (loading) {
        loading.innerHTML = `
            <div style="text-align: center; animation: pulse 1s infinite;">
                <div style="width: 60px; height: 60px; border: 4px solid #00ff88; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
                <div style="font-size: 20px; margin-bottom: 10px;">Загрузка гоночной игры</div>
                <div style="font-size: 16px; color: #aaa;">BMW Racing v4.0 (3 машины + Спайдермен!)</div>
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

console.log('🚀 BMW Racing v4.0 основной файл загружен!');