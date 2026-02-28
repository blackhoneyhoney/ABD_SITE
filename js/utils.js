// ==================== УТИЛИТЫ ====================

// Глобальные константы
const CONSTANTS = {
    AVATAR_COLORS: ['#0353A4', '#0466C8', '#001845', '#023E7D', '#33415C', '#5C677D', '#7D8597', '#FF8585'],
    EVENT_COLORS: ['#0353A4', '#0466C8', '#001845', '#023E7D', '#33415C', '#5C677D', '#7D8597', '#FF8585'],
    MONTHS: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    MONTHS_GENITIVE: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
};

// Функция для получения случайного цвета аватара
function getRandomColor() {
    return CONSTANTS.AVATAR_COLORS[Math.floor(Math.random() * CONSTANTS.AVATAR_COLORS.length)];
}

// Функция для получения случайного цвета события
function getRandomEventColor() {
    return CONSTANTS.EVENT_COLORS[Math.floor(Math.random() * CONSTANTS.EVENT_COLORS.length)];
}

// Получить название месяца
function getMonthName(month) {
    return CONSTANTS.MONTHS[month];
}

// Получить название месяца в родительном падеже
function getMonthNameGenitive(month) {
    return CONSTANTS.MONTHS_GENITIVE[month];
}

// Валидация времени
function validateTime(timeString) {
    if (!timeString || timeString.trim() === '') return true;
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9])$/;
    return timeRegex.test(timeString);
}

// Показать уведомление
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fa-regular ${type === 'success' ? 'fa-circle-check' : 'fa-circle-info'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#0466C8' : '#5C677D'};
        color: white;
        padding: 12px 24px;
        border-radius: 40px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
        font-weight: 500;
        pointer-events: none;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }
    }, 3000);
}

// Автоматическое добавление двоеточия в поле времени
function setupTimeInputListener() {
    document.addEventListener('input', function(e) {
        if (e.target.id === 'eventTime') {
            let value = e.target.value;
            if (value.length === 2 && !value.includes(':')) {
                e.target.value = value + ':';
            }
        }
    });
}