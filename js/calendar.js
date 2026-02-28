// ==================== КАЛЕНДАРЬ ====================

const Calendar = (function() {
    // Получить события для конкретного дня
    function getEventsForDay(day, month, year) {
        const calendarEvents = AppData.getCalendarEvents();
        return calendarEvents.filter(e => 
            e.day === day && 
            e.month === month && 
            e.year === year
        ).map(event => ({
            ...event,
            time: event.time && AppData.validateTime(event.time) ? event.time : null
        }));
    }

    // Добавить событие
    function addCalendarEvent(day, month, year, title, time, location) {
        const currentUser = AppData.getCurrentUser();
        
        if (time && time.trim() !== '') {
            if (!AppData.validateTime(time)) {
                alert('Неверный формат времени. Используйте формат ЧЧ:ММ (например, 13:30)');
                return false;
            }
        }
        
        const newEvent = {
            id: 'evt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            day: day,
            month: month,
            year: year,
            title: title,
            time: time && time.trim() !== '' ? time : null,
            location: location && location.trim() !== '' ? location : null,
            createdBy: currentUser ? currentUser.id : 'guest',
            createdAt: new Date().toISOString(),
            color: AppData.getRandomEventColor()
        };
        
        const calendarEvents = AppData.getCalendarEvents();
        calendarEvents.push(newEvent);
        AppData.setCalendarEvents(calendarEvents);
        AppData.saveEvents();
        return newEvent;
    }

    // Обновить событие
    function updateCalendarEvent(eventId, title, time, location) {
        const calendarEvents = AppData.getCalendarEvents();
        const eventIndex = calendarEvents.findIndex(e => e.id === eventId);
        
        if (eventIndex === -1) return false;
        
        if (time && time.trim() !== '') {
            if (!AppData.validateTime(time)) {
                alert('Неверный формат времени. Используйте формат ЧЧ:ММ (например, 13:30)');
                return false;
            }
        }
        
        calendarEvents[eventIndex].title = title;
        calendarEvents[eventIndex].time = time && time.trim() !== '' ? time : null;
        calendarEvents[eventIndex].location = location && location.trim() !== '' ? location : null;
        calendarEvents[eventIndex].updatedAt = new Date().toISOString();
        
        AppData.setCalendarEvents(calendarEvents);
        AppData.saveEvents();
        return true;
    }

    // Удалить событие
    function deleteCalendarEvent(eventId) {
        const calendarEvents = AppData.getCalendarEvents();
        const updatedEvents = calendarEvents.filter(e => e.id !== eventId);
        AppData.setCalendarEvents(updatedEvents);
        AppData.saveEvents();
    }

    // Показать детали события
    function showEventDetails(eventId) {
        const calendarEvents = AppData.getCalendarEvents();
        const event = calendarEvents.find(e => e.id === eventId);
        if (!event) return;
        
        const modal = document.getElementById('eventViewModal');
        const content = document.getElementById('eventViewContent');
        
        const currentUser = AppData.getCurrentUser();
        const canModify = currentUser && (event.createdBy === currentUser.id || currentUser.email?.includes('prof'));
        
        content.innerHTML = `
            <div class="event-detail">
                <div class="event-detail-header" style="background-color: ${event.color || '#0353A4'};">
                    <div class="event-detail-date">
                        <div class="event-detail-day">${event.day}</div>
                        <div class="event-detail-month">${AppData.getMonthNameGenitive(event.month)}</div>
                        <div class="event-detail-year">${event.year}</div>
                    </div>
                    <div class="event-detail-title">${event.title}</div>
                </div>
                
                <div class="event-detail-body">
                    ${event.time ? `
                        <div class="event-detail-info">
                            <i class="fa-regular fa-clock" style="color: #0466C8;"></i>
                            <div>
                                <strong>Время:</strong> ${event.time}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${event.location ? `
                        <div class="event-detail-info">
                            <i class="fa-regular fa-location-dot" style="color: #0466C8;"></i>
                            <div>
                                <strong>Место:</strong> ${event.location}
                            </div>
                        </div>
                    ` : ''}
                    
                    <div class="event-detail-info">
                        <i class="fa-regular fa-calendar" style="color: #0466C8;"></i>
                        <div>
                            <strong>Дата:</strong> ${event.day} ${AppData.getMonthNameGenitive(event.month)} ${event.year}
                        </div>
                    </div>
                    
                    ${event.createdBy !== 'guest' ? `
                        <div class="event-detail-info">
                            <i class="fa-regular fa-user" style="color: #0466C8;"></i>
                            <div>
                                <strong>Создатель:</strong> ${getUserNameById(event.createdBy) || 'Пользователь'}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${event.createdAt ? `
                        <div class="event-detail-info" style="opacity: 0.7;">
                            <i class="fa-regular fa-clock" style="color: #5C677D;"></i>
                            <div style="font-size: 12px;">
                                Создано: ${new Date(event.createdAt).toLocaleString()}
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        modal.dataset.eventId = eventId;
        
        const editBtn = document.getElementById('editEventBtn');
        const deleteBtn = document.getElementById('deleteEventBtn');
        
        if (editBtn && deleteBtn) {
            if (canModify) {
                editBtn.style.display = 'flex';
                deleteBtn.style.display = 'flex';
            } else {
                editBtn.style.display = 'none';
                deleteBtn.style.display = 'none';
            }
        }
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function getUserNameById(userId) {
        const users = AppData.getUsers();
        const user = users.find(u => u.id === userId);
        return user ? user.name : null;
    }

    // Рендер календаря
    function renderCalendar() {
        const currentDate = AppData.getCurrentDate();
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        let firstDayWeek = firstDay.getDay();
        if (firstDayWeek === 0) firstDayWeek = 7;
        firstDayWeek -= 1;

        const daysInMonth = lastDay.getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        const cells = [];
        for (let i = 0; i < 42; i++) {
            let cellDay = i - firstDayWeek + 1;
            let cellMonth = month;
            let cellYear = year;
            let isCurrentMonth = true;

            if (cellDay < 1) {
                cellDay = daysInPrevMonth + cellDay;
                cellMonth = month - 1;
                cellYear = month === 0 ? year - 1 : year;
                isCurrentMonth = false;
            } else if (cellDay > daysInMonth) {
                cellDay = cellDay - daysInMonth;
                cellMonth = month + 1;
                cellYear = month === 11 ? year + 1 : year;
                isCurrentMonth = false;
            }

            const events = getEventsForDay(cellDay, cellMonth, cellYear);
            const isToday = cellDay === 3 && cellMonth === 2 && cellYear === 2026 && isCurrentMonth;

            cells.push({ day: cellDay, month: cellMonth, year: cellYear, isCurrentMonth, isToday, events });
        }

        return `
            <div class="calendar-page">
                <div class="calendar-header">
                    <h2><i class="fa-regular fa-calendar"></i> ${AppData.getMonthName(month)} ${year}</h2>
                    <div class="calendar-nav">
                        <button class="calendar-nav-btn" id="prevMonthBtn"><i class="fa-solid fa-chevron-left"></i> Предыдущий</button>
                        <button class="calendar-nav-btn" id="nextMonthBtn">Следующий <i class="fa-solid fa-chevron-right"></i></button>
                        <button class="calendar-nav-btn" id="todayBtn"><i class="fa-regular fa-calendar-check"></i> Сегодня</button>
                        <button class="back-btn" id="backToHome">← На главную</button>
                    </div>
                </div>

                <div class="calendar-grid">
                    <div class="calendar-day-name">Пн</div><div class="calendar-day-name">Вт</div><div class="calendar-day-name">Ср</div>
                    <div class="calendar-day-name">Чт</div><div class="calendar-day-name">Пт</div><div class="calendar-day-name">Сб</div><div class="calendar-day-name">Вс</div>
                    
                    ${cells.map(cell => {
                        const eventPreviews = cell.events.map(e => {
                            const displayTime = e.time && AppData.validateTime(e.time) ? e.time : 'в течение дня';
                            return `<div class="day-event" style="background-color: ${e.color || '#0353A4'}; padding: 8px 6px; margin-bottom: 4px; font-size: 12px; border-radius: 8px; cursor: pointer;" title="${e.title} (${displayTime})" data-event-id="${e.id}">
                                <i class="fa-regular fa-calendar-check" style="margin-right: 4px;"></i>
                                ${e.title.length > 20 ? e.title.substring(0, 18) + '...' : e.title}
                                ${e.time && AppData.validateTime(e.time) ? `<span style="opacity: 0.8; margin-left: 4px;">${e.time}</span>` : ''}
                            </div>`;
                        }).join('');
                        
                        return `
                            <div class="calendar-day ${cell.isCurrentMonth ? '' : 'other-month'} ${cell.isToday ? 'today' : ''}" 
                                 data-day="${cell.day}" data-month="${cell.month}" data-year="${cell.year}">
                                <div class="day-number">${cell.day}</div>
                                <div class="day-events" style="margin-top: 8px;">
                                    ${eventPreviews}
                                </div>
                                <div class="add-event-hint"><i class="fa-regular fa-plus"></i> добавить событие</div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="all-events">
                    <h3><i class="fa-regular fa-list"></i> Все события ${AppData.getMonthNameGenitive(month)} ${year}</h3>
                    <div class="events-list">
                        ${AppData.getCalendarEvents().filter(e => e.month === month && e.year === year).sort((a, b) => a.day - b.day).map(e => `
                            <div class="event-list-item" data-event-id="${e.id}" style="cursor: pointer;">
                                <div class="event-list-date" style="background-color: ${e.color || '#023E7D'};">${e.day} ${AppData.getMonthNameGenitive(month)}</div>
                                <div class="event-list-info">
                                    <div class="event-list-title">${e.title}</div>
                                    <div class="event-list-meta">
                                        <span><i class="fa-regular fa-clock"></i> ${e.time && AppData.validateTime(e.time) ? e.time : 'в течение дня'}</span>
                                        <span><i class="fa-regular fa-location-dot"></i> ${e.location || 'не указано'}</span>
                                    </div>
                                </div>
                                <div class="event-list-delete" title="Удалить событие" data-event-id="${e.id}">
                                    <i class="fa-regular fa-trash-can"></i>
                                </div>
                            </div>
                        `).join('')}
                        ${AppData.getCalendarEvents().filter(e => e.month === month && e.year === year).length === 0 
                            ? '<p style="color: #5C677D; text-align: center; padding: 20px;">Нет событий на этот месяц</p>' 
                            : ''}
                    </div>
                </div>
            </div>
        `;
    }

    // Инициализация обработчиков календаря
    function initCalendarHandlers() {
        const eventModal = document.getElementById('eventModal');
        const closeEventModalBtn = document.getElementById('closeEventModalBtn');
        const eventForm = document.getElementById('eventForm');
        const eventViewModal = document.getElementById('eventViewModal');
        const closeEventViewModalBtn = document.getElementById('closeEventViewModalBtn');
        const editEventBtn = document.getElementById('editEventBtn');
        const deleteEventBtn = document.getElementById('deleteEventBtn');

        closeEventModalBtn?.addEventListener('click', () => {
            eventModal.classList.remove('active');
            document.body.style.overflow = '';
            document.getElementById('eventForm').reset();
            delete eventModal.dataset.editId;
            const submitBtn = eventModal.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Добавить событие';
        });

        eventModal?.addEventListener('click', (e) => {
            if (e.target === eventModal) {
                eventModal.classList.remove('active');
                document.body.style.overflow = '';
                document.getElementById('eventForm').reset();
                delete eventModal.dataset.editId;
                const submitBtn = eventModal.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Добавить событие';
            }
        });

        eventForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            const modal = document.getElementById('eventModal');
            const editId = modal.dataset.editId;
            const day = parseInt(modal.dataset.day);
            const month = parseInt(modal.dataset.month);
            const year = parseInt(modal.dataset.year);
            const title = document.getElementById('eventTitle').value.trim();
            const time = document.getElementById('eventTime').value;
            const location = document.getElementById('eventLocation').value.trim();

            if (!title) {
                alert('Введите название события');
                return;
            }

            if (editId) {
                if (updateCalendarEvent(editId, title, time, location)) {
                    modal.classList.remove('active');
                    document.body.style.overflow = '';
                    document.getElementById('eventForm').reset();
                    delete modal.dataset.editId;
                    const submitBtn = modal.querySelector('button[type="submit"]');
                    submitBtn.textContent = 'Добавить событие';
                    if (document.querySelector('.calendar-page')) Navigation.navigateTo('calendar');
                }
            } else {
                const result = addCalendarEvent(day, month, year, title, time, location);
                if (result) {
                    modal.classList.remove('active');
                    document.body.style.overflow = '';
                    document.getElementById('eventForm').reset();
                    if (document.querySelector('.calendar-page')) Navigation.navigateTo('calendar');
                }
            }
        });

        closeEventViewModalBtn?.addEventListener('click', () => {
            eventViewModal.classList.remove('active');
            document.body.style.overflow = '';
        });

        eventViewModal?.addEventListener('click', (e) => {
            if (e.target === eventViewModal) {
                eventViewModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        editEventBtn?.addEventListener('click', () => {
            const eventId = eventViewModal.dataset.eventId;
            const calendarEvents = AppData.getCalendarEvents();
            const event = calendarEvents.find(e => e.id === eventId);
            
            if (event) {
                eventViewModal.classList.remove('active');
                
                document.getElementById('eventDate').value = `${event.day}.${event.month + 1}.${event.year}`;
                document.getElementById('eventTitle').value = event.title;
                document.getElementById('eventTime').value = event.time || '';
                document.getElementById('eventLocation').value = event.location || '';
                
                eventModal.dataset.day = event.day;
                eventModal.dataset.month = event.month;
                eventModal.dataset.year = event.year;
                eventModal.dataset.editId = eventId;
                
                const submitBtn = eventModal.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Сохранить изменения';
                
                eventModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });

        deleteEventBtn?.addEventListener('click', () => {
            const eventId = eventViewModal.dataset.eventId;
            if (confirm('Удалить это событие?')) {
                deleteCalendarEvent(eventId);
                eventViewModal.classList.remove('active');
                document.body.style.overflow = '';
                if (document.querySelector('.calendar-page')) Navigation.navigateTo('calendar');
            }
        });
    }

    return {
        getEventsForDay,
        addCalendarEvent,
        updateCalendarEvent,
        deleteCalendarEvent,
        showEventDetails,
        renderCalendar,
        initCalendarHandlers
    };
})();