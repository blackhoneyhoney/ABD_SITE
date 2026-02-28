// ==================== ДАННЫЕ ====================

// Глобальное хранилище данных
const AppData = (function() {
    // Пользователи
    let users = [];
    
    // Текущий пользователь
    let currentUser = null;
    
    // Посты с комментариями
    let posts = {
        'Учебное': [
            { 
                id: 'edu1',
                author: 'Петрова М.И.', 
                userId: 'prof1',
                badge: 'Преподаватель', 
                time: '2 часа назад', 
                content: 'Ищу студентов для проекта по нейросетям. Нужны Python и базовое понимание ML. Пишите в личку!', 
                likes: 15, 
                comments: [
                    { id: 'c1', author: 'Иванов А.', userId: '2', avatar: 'ИА', isImageAvatar: false, avatarColor: '#0466C8', text: 'Я бы хотел поучаствовать!', time: '1 час назад', likes: 2, liked: false },
                    { id: 'c2', author: 'Смирнов А.В.', userId: 'prof2', avatar: 'СА', isImageAvatar: false, avatarColor: '#0466C8', text: 'Какие сроки у проекта?', time: '45 мин назад', likes: 1, liked: false }
                ],
                avatar: 'ПМ',
                avatarColor: '#0353A4',
                isImageAvatar: false,
                liked: false
            },
            { 
                id: 'edu2',
                author: 'Смирнов А.В.', 
                userId: 'prof2',
                badge: 'Доцент', 
                time: 'вчера', 
                content: 'Лекция по микроконтроллерам будет в 405 аудитории в 13:30. Приносите макетные платы.', 
                likes: 8, 
                comments: [
                    { id: 'c3', author: 'Кристина Р.', userId: 'student2', avatar: 'КР', isImageAvatar: false, avatarColor: '#7D8597', text: 'А можно прийти без макетной платы?', time: '23 часа назад', likes: 0, liked: false }
                ],
                avatar: 'СА',
                avatarColor: '#0466C8',
                isImageAvatar: false,
                liked: false
            },
            { 
                id: 'edu3',
                author: 'Кафедра МОП', 
                userId: 'dept1',
                badge: 'Официально', 
                time: '2 дня назад', 
                content: '📚 Обновлен график консультаций перед экзаменами.', 
                likes: 24, 
                comments: [],
                avatar: 'КМ',
                avatarColor: '#001845',
                isImageAvatar: false,
                liked: false
            },
        ],
        'Тусовка': [
            { 
                id: 'party1',
                author: 'Кристина Р.', 
                userId: 'student2',
                badge: 'Студентка', 
                time: '3 часа назад', 
                content: '🍕 В пятницу вечером собираемся в антикафе поиграть в настолки. Кто с нами?', 
                likes: 24, 
                comments: [
                    { id: 'c4', author: 'Иванов А.', userId: '2', avatar: 'ИА', isImageAvatar: false, avatarColor: '#0466C8', text: 'Я приду! Во сколько?', time: '2 часа назад', likes: 3, liked: false },
                    { id: 'c5', author: 'Петрова М.И.', userId: 'prof1', avatar: 'ПМ', isImageAvatar: false, avatarColor: '#0353A4', text: 'Студентам скидка?', time: '1 час назад', likes: 5, liked: false }
                ],
                avatar: 'КР',
                avatarColor: '#7D8597',
                isImageAvatar: false,
                liked: false
            },
            { 
                id: 'party2',
                author: 'Иванов А.', 
                userId: '2',
                badge: 'Студент', 
                time: 'вчера', 
                content: 'Ребята, может сходим на концерт в субботу? Группа "Сигнал" в ДГТУ.', 
                likes: 10, 
                comments: [],
                avatar: 'ИА',
                avatarColor: '#5C677D',
                isImageAvatar: false,
                liked: false
            },
            { 
                id: 'party3',
                author: 'Профком', 
                userId: 'org1',
                badge: 'Организатор', 
                time: '17 фев', 
                content: '🚩 Турслет для первокурсников: запись в каб. 211 до конца недели!', 
                likes: 45, 
                comments: [
                    { id: 'c6', author: 'Кристина Р.', userId: 'student2', avatar: 'КР', isImageAvatar: false, avatarColor: '#7D8597', text: 'А первокурсники магистратуры считаются?', time: '16 фев', likes: 1, liked: false }
                ],
                avatar: 'ПК',
                avatarColor: '#33415C',
                isImageAvatar: false,
                liked: false
            },
        ],
        'Карьера': [
            { 
                id: 'career1',
                author: 'Смирнов А.В.', 
                userId: 'prof2',
                badge: 'Доцент', 
                time: '5 часов назад', 
                content: 'Открыта вакансия лаборанта в лабораторию. Требования: C++, схемотехника.', 
                likes: 7, 
                comments: [],
                avatar: 'СА',
                avatarColor: '#0466C8',
                isImageAvatar: false,
                liked: false
            },
            { 
                id: 'career2',
                author: 'HR-клуб', 
                userId: 'hr1',
                badge: 'Карьерный центр', 
                time: 'вчера', 
                content: '🌟 Стажировка в Тинькофф для 3-4 курсов. Дедлайн — 10 марта.', 
                likes: 56, 
                comments: [
                    { id: 'c7', author: 'Иванов А.', userId: '2', avatar: 'ИА', isImageAvatar: false, avatarColor: '#0466C8', text: 'А какие требования к языкам?', time: '23 часа назад', likes: 2, liked: false },
                    { id: 'c8', author: 'Кристина Р.', userId: 'student2', avatar: 'КР', isImageAvatar: false, avatarColor: '#7D8597', text: 'Резюме на английском нужно?', time: '22 часа назад', likes: 1, liked: false }
                ],
                avatar: 'HR',
                avatarColor: '#0353A4',
                isImageAvatar: false,
                liked: false
            },
            { 
                id: 'career3',
                author: 'Петрова М.И.', 
                userId: 'prof1',
                badge: 'Профессор', 
                time: '15 фев', 
                content: 'Нужен помощник для обзора литературы по ИИ. Английский обязателен.', 
                likes: 12, 
                comments: [
                    { id: 'c9', author: 'Смирнов А.В.', userId: 'prof2', avatar: 'СА', isImageAvatar: false, avatarColor: '#0466C8', text: 'Могу порекомендовать студента с кафедры', time: '14 фев', likes: 3, liked: false }
                ],
                avatar: 'ПМ',
                avatarColor: '#023E7D',
                isImageAvatar: false,
                liked: false
            },
        ]
    };
    
    // Данные людей (для вакансий и проектов)
    const people = [
        { type: 'prof', name: 'Петрова М.И.', dept: 'каф. МОП ЭВМ', role: 'Профессор', skills: ['Нейросети', 'Python'], avatar: 'ПМ' },
        { type: 'prof', name: 'Смирнов А.В.', dept: 'каф. КБиП', role: 'Доцент', skills: ['Embedded', 'C++'], avatar: 'СА' },
        { type: 'student', name: 'Иванов А.', dept: 'ИСИТ-41', role: 'Студент', skills: ['Python', 'Django'], avatar: 'ИА' },
        { type: 'student', name: 'Кристина Р.', dept: 'ИСИТ-31', role: 'Студентка', skills: ['Figma', 'HTML/CSS'], avatar: 'КР' },
    ];
    
    // События календаря
    let calendarEvents = [];
    
    // Текущая дата календаря
    let currentDate = new Date(2026, 2, 1);
    
    // Pending delete для комментариев
    let pendingDelete = {
        postId: null,
        postTab: null,
        commentId: null
    };
    
    // Геттеры и сеттеры
    function getUsers() { return users; }
    function setUsers(newUsers) { users = newUsers; }
    
    function getCurrentUser() { return currentUser; }
    function setCurrentUser(user) { currentUser = user; }
    
    function getPosts() { return posts; }
    function setPosts(newPosts) { posts = newPosts; }
    
    function getPeople() { return people; }
    
    function getCalendarEvents() { return calendarEvents; }
    function setCalendarEvents(events) { calendarEvents = events; }
    
    function getCurrentDate() { return currentDate; }
    function setCurrentDate(date) { currentDate = date; }
    
    function getPendingDelete() { return pendingDelete; }
    function setPendingDelete(data) { pendingDelete = data; }
    
    // Загрузка пользователей из localStorage
    function loadUsers() {
        const savedUsers = localStorage.getItem('hubUsers');
        if (savedUsers) {
            users = JSON.parse(savedUsers);
        } else {
            // Тестовые пользователи с настройками приватности
            users = [
                { 
                    id: '1', 
                    name: 'Петров Илья', 
                    email: 'ilya@sfedu.ru', 
                    password: '123456', 
                    group: 'ИСИТ-31', 
                    course: '3 курс',
                    avatar: 'ПИ',
                    avatarColor: '#0353A4',
                    isImageAvatar: false,
                    rating: 1250,
                    registeredAt: '2024-01-15',
                    postsCount: 0,
                    commentsCount: 0,
                    tags: ['Python', 'Django', 'JavaScript'],
                    privacy: {
                        showEmail: 'all', // 'all', 'friends', 'none'
                        showGroup: 'all',
                        showCourse: 'all',
                        showRating: 'all',
                        showTags: 'all',
                        showPosts: 'all',
                        allowMessages: 'all', // 'all', 'friends', 'none'
                        profileVisibility: 'all' // 'all', 'registered', 'none'
                    }
                },
                { 
                    id: '2', 
                    name: 'Иванов Александр', 
                    email: 'ivanov@sfedu.ru', 
                    password: '123456', 
                    group: 'ИСИТ-41', 
                    course: '4 курс',
                    avatar: 'ИА',
                    avatarColor: '#0466C8',
                    isImageAvatar: false,
                    rating: 980,
                    registeredAt: '2024-02-20',
                    postsCount: 0,
                    commentsCount: 0,
                    tags: ['C++', 'Embedded', 'Arduino'],
                    privacy: {
                        showEmail: 'friends',
                        showGroup: 'all',
                        showCourse: 'all',
                        showRating: 'all',
                        showTags: 'all',
                        showPosts: 'all',
                        allowMessages: 'friends',
                        profileVisibility: 'all'
                    }
                },
                { 
                    id: '3', 
                    name: 'Смирнова Елена', 
                    email: 'elena@sfedu.ru', 
                    password: '123456', 
                    group: 'ИСИТ-32', 
                    course: '3 курс',
                    avatar: 'СЕ',
                    avatarColor: '#001845',
                    isImageAvatar: false,
                    rating: 850,
                    registeredAt: '2024-03-10',
                    postsCount: 0,
                    commentsCount: 0,
                    tags: ['Figma', 'UI/UX', 'HTML/CSS'],
                    privacy: {
                        showEmail: 'none',
                        showGroup: 'all',
                        showCourse: 'all',
                        showRating: 'friends',
                        showTags: 'friends',
                        showPosts: 'all',
                        allowMessages: 'friends',
                        profileVisibility: 'registered'
                    }
                },
                { 
                    id: 'prof1', 
                    name: 'Петрова Мария Ивановна', 
                    email: 'prof.petrova@sfedu.ru', 
                    password: '123456', 
                    group: 'каф. МОП ЭВМ', 
                    course: 'Профессор',
                    avatar: 'ПМ',
                    avatarColor: '#0353A4',
                    isImageAvatar: false,
                    rating: 3500,
                    registeredAt: '2023-09-01',
                    postsCount: 0,
                    commentsCount: 0,
                    tags: ['Нейросети', 'Python', 'Машинное обучение'],
                    privacy: {
                        showEmail: 'all',
                        showGroup: 'all',
                        showCourse: 'all',
                        showRating: 'all',
                        showTags: 'all',
                        showPosts: 'all',
                        allowMessages: 'all',
                        profileVisibility: 'all'
                    }
                },
                { 
                    id: 'prof2', 
                    name: 'Смирнов Александр Владимирович', 
                    email: 'prof.smirnov@sfedu.ru', 
                    password: '123456', 
                    group: 'каф. КБиП', 
                    course: 'Доцент',
                    avatar: 'СА',
                    avatarColor: '#0466C8',
                    isImageAvatar: false,
                    rating: 2800,
                    registeredAt: '2023-08-15',
                    postsCount: 0,
                    commentsCount: 0,
                    tags: ['Embedded', 'C++', 'Микроконтроллеры'],
                    privacy: {
                        showEmail: 'all',
                        showGroup: 'all',
                        showCourse: 'all',
                        showRating: 'all',
                        showTags: 'all',
                        showPosts: 'all',
                        allowMessages: 'all',
                        profileVisibility: 'all'
                    }
                }
            ];
            saveUsers();
        }
    }
    
    // Сохранение пользователей
    function saveUsers() {
        localStorage.setItem('hubUsers', JSON.stringify(users));
    }
    
    // Загрузка текущего пользователя
    function loadCurrentUser() {
        const savedUser = localStorage.getItem('hubCurrentUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
        }
    }
    
    // Сохранение текущего пользователя
    function saveCurrentUser() {
        if (currentUser) {
            localStorage.setItem('hubCurrentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('hubCurrentUser');
        }
    }
    
    // Загрузка событий
    function loadEvents() {
        const saved = localStorage.getItem('calendarEvents');
        if (saved) {
            try {
                calendarEvents = JSON.parse(saved);
            } catch (e) {
                console.error('Ошибка загрузки событий:', e);
                calendarEvents = [];
            }
        } 
        
        if (!calendarEvents || calendarEvents.length === 0) {
            calendarEvents = [
                { id: '1', day: 28, month: 2, year: 2026, title: 'Лекция: Базы данных', time: '13:30', location: 'ауд. 301', color: '#0353A4' },
                { id: '2', day: 2, month: 3, year: 2026, title: 'Хакатон "Цифровой прорыв"', time: '10:00', location: 'Точка кипения', color: '#0466C8' },
                { id: '3', day: 3, month: 3, year: 2026, title: 'Дедлайн по курсачу ИСИТ-31', time: '23:59', location: 'online', color: '#FF8585' },
                { id: '4', day: 4, month: 3, year: 2026, title: 'Встреча с Яндексом', time: '15:00', location: 'актовый зал', color: '#001845' },
                { id: '5', day: 5, month: 3, year: 2026, title: 'Турнир по CS2', time: '18:00', location: 'комп. клуб', color: '#33415C' },
                { id: '6', day: 7, month: 3, year: 2026, title: 'Научный семинар', time: '14:00', location: 'ауд. 405', color: '#5C677D' },
                { id: '7', day: 10, month: 3, year: 2026, title: 'Концерт "Весна студенческая"', time: '19:00', location: 'ДК', color: '#7D8597' },
                { id: '8', day: 15, month: 3, year: 2026, title: 'День открытых дверей', time: '11:00', location: 'главный корпус', color: '#023E7D' },
            ];
            saveEvents();
        }
    }
    
    // Сохранение событий
    function saveEvents() {
        localStorage.setItem('calendarEvents', JSON.stringify(calendarEvents));
    }
    
    // Функция для проверки пользователя (отладка)
    function debugUser(email, password) {
        const user = users.find(u => u.email === email);
        if (user) {
            console.log('Найден пользователь:', user);
            console.log('Введенный пароль:', password);
            console.log('Пароль в базе:', user.password);
            console.log('Совпадают:', user.password === password);
            return user;
        } else {
            console.log('Пользователь с email', email, 'не найден');
            console.log('Доступные email:', users.map(u => u.email));
            return null;
        }
    }
    
    // Функция для сброса всех данных
    function resetData() {
        localStorage.removeItem('hubUsers');
        localStorage.removeItem('hubCurrentUser');
        localStorage.removeItem('calendarEvents');
        
        users = [];
        currentUser = null;
        calendarEvents = [];
        
        loadUsers();
        loadEvents();
        
        return true;
    }
    
    // Обновление статистики всех пользователей (упрощенная версия)
    function updateAllUsersStats() {
        // Заглушка для совместимости
    }
    
    // Инициализация всех данных
    function initData() {
        loadUsers();
        loadCurrentUser();
        loadEvents();
    }
    
    // Проверка, может ли пользователь видеть определенное поле
    function canViewField(viewerId, targetUserId, fieldName) {
        const targetUser = users.find(u => u.id === targetUserId);
        if (!targetUser) return false;
        
        // Владелец всегда видит все
        if (viewerId === targetUserId) return true;
        
        // Админы видят все
        const viewer = users.find(u => u.id === viewerId);
        const isAdmin = viewer && (viewer.email?.includes('prof') || viewer.id === 'prof1' || viewer.id === 'prof2');
        if (isAdmin) return true;
        
        const privacy = targetUser.privacy || {
            showEmail: 'all',
            showGroup: 'all',
            showCourse: 'all',
            showRating: 'all',
            showTags: 'all',
            showPosts: 'all',
            allowMessages: 'all',
            profileVisibility: 'all'
        };
        
        const setting = privacy[fieldName] || 'all';
        
        if (setting === 'all') return true;
        if (setting === 'none') return false;
        if (setting === 'registered') return !!viewerId;
        if (setting === 'friends') {
            // Здесь должна быть проверка на друзей
            // Для демо возвращаем true для зарегистрированных
            return !!viewerId;
        }
        
        return false;
    }
    
    return {
        getUsers,
        setUsers,
        getCurrentUser,
        setCurrentUser,
        getPosts,
        setPosts,
        getPeople,
        getCalendarEvents,
        setCalendarEvents,
        getCurrentDate,
        setCurrentDate,
        getPendingDelete,
        setPendingDelete,
        saveUsers,
        saveCurrentUser,
        saveEvents,
        initData,
        resetData,
        debugUser,
        canViewField,
        validateTime,
        getRandomColor,
        getRandomEventColor,
        getMonthName,
        getMonthNameGenitive
    };
})();