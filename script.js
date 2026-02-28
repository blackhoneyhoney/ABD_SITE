// ==================== ИНИЦИАЛИЗАЦИЯ И КОНСТАНТЫ ====================
(function() {
    // Основные элементы DOM
    const navItems = document.querySelectorAll('.nav-item');
    const logoHome = document.getElementById('logoHome');
    const dynamicDiv = document.getElementById('dynamicContent');
    const loginBtn = document.getElementById('loginBtn');

    // Переменная для хранения данных удаления комментария
    let pendingDelete = {
        postId: null,
        postTab: null,
        commentId: null
    };

    // ==================== СИСТЕМА ПРИВАТНОСТИ ====================
    const PRIVACY_LEVELS = {
        PRIVATE: 'private',     // Видит только пользователь
        INSTITUTE: 'institute', // Видят зарегистрированные пользователи
        PUBLIC: 'public'        // Видят все (включая обезличенную статистику)
    };

    // Настройки приватности по умолчанию
    const DEFAULT_PRIVACY_SETTINGS = {
        profile: {
            email: PRIVACY_LEVELS.INSTITUTE,
            group: PRIVACY_LEVELS.INSTITUTE,
            course: PRIVACY_LEVELS.INSTITUTE,
            tags: PRIVACY_LEVELS.PUBLIC,
            rating: PRIVACY_LEVELS.PUBLIC,
            registeredAt: PRIVACY_LEVELS.PUBLIC,
            postsCount: PRIVACY_LEVELS.PUBLIC,
            commentsCount: PRIVACY_LEVELS.PUBLIC
        },
        activity: {
            posts: PRIVACY_LEVELS.PUBLIC,
            comments: PRIVACY_LEVELS.PUBLIC,
            likes: PRIVACY_LEVELS.INSTITUTE
        }
    };

    // Загрузка настроек приватности пользователя
    function loadUserPrivacySettings(userId) {
        const savedSettings = localStorage.getItem(`privacy_${userId}`);
        if (savedSettings) {
            return JSON.parse(savedSettings);
        }
        return {
            profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
            activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
        };
    }

    // Сохранение настроек приватности
    function saveUserPrivacySettings(userId, settings) {
        localStorage.setItem(`privacy_${userId}`, JSON.stringify(settings));
    }

    // Проверка, может ли пользователь видеть данные
    function canViewData(viewer, ownerId, dataType, privacyLevel) {
        if (viewer && viewer.id === ownerId) return true;
        if (privacyLevel === PRIVACY_LEVELS.PUBLIC) return true;
        if (privacyLevel === PRIVACY_LEVELS.INSTITUTE && viewer) return true;
        return false;
    }

    // Получение отображаемого значения с учетом приватности
    function getDisplayValue(viewer, ownerId, value, privacyLevel, placeholder = '🔒 Скрыто') {
        if (canViewData(viewer, ownerId, null, privacyLevel)) {
            return value;
        }
        if (privacyLevel === PRIVACY_LEVELS.PUBLIC) {
            return `<span class="privacy-hidden-value" title="Обезличенные данные участвуют в статистике">${placeholder}</span>`;
        }
        return `<span class="privacy-hidden" title="Эти данные скрыты настройками приватности">${placeholder}</span>`;
    }

    // ==================== СИСТЕМА ПОЛЬЗОВАТЕЛЕЙ ====================
    let users = [];

    // Автоматическое добавление двоеточия в поле времени
    document.addEventListener('input', function(e) {
        if (e.target.id === 'eventTime') {
            let value = e.target.value;
            if (value.length === 2 && !value.includes(':')) {
                e.target.value = value + ':';
            }
        }
    });

    // Функция для получения случайного цвета аватара
    function getRandomColor() {
        const colors = ['#0353A4', '#0466C8', '#001845', '#023E7D', '#33415C', '#5C677D', '#7D8597', '#FF8585'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // Загрузка пользователей из localStorage
    function loadUsers() {
        const savedUsers = localStorage.getItem('hubUsers');
        if (savedUsers) {
            users = JSON.parse(savedUsers);
            
            // Добавляем настройки приватности для старых пользователей
            users.forEach(user => {
                if (!user.privacySettings) {
                    user.privacySettings = {
                        profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                        activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
                    };
                }
            });
            saveUsers();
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
                    privacySettings: {
                        profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                        activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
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
                    privacySettings: {
                        profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                        activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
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
                    privacySettings: {
                        profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                        activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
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
                    privacySettings: {
                        profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                        activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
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
                    privacySettings: {
                        profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                        activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
                    }
                }
            ];
            saveUsers();
        }
        
        updateAllUsersStats();
    }

        // ==================== УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ ====================
    
    // Сохранение пользователей
    function saveUsers() {
        localStorage.setItem('hubUsers', JSON.stringify(users));
    }

    // Текущий пользователь
    let currentUser = null;

    // Загрузка текущего пользователя
    function loadCurrentUser() {
        const savedUser = localStorage.getItem('hubCurrentUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            updateUIForLoggedUser();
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

    // Обновление интерфейса для залогиненного пользователя
    function updateUIForLoggedUser() {
        if (currentUser) {
            loginBtn.innerHTML = `<i class="fa-regular fa-user"></i> ${currentUser.name.split(' ')[0]} (${currentUser.rating}⭐)`;
            addProfileButton();
        } else {
            loginBtn.innerHTML = '<i class="fa-regular fa-user"></i> Вход';
            removeProfileButton();
        }
    }

    // Добавление кнопки профиля в навигацию
    function addProfileButton() {
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;
        
        if (document.querySelector('.nav-item[data-page="profile"]')) return;
        
        const profileLink = document.createElement('a');
        profileLink.className = 'nav-item';
        profileLink.dataset.page = 'profile';
        profileLink.innerHTML = '<i class="fa-regular fa-user"></i> Мой профиль';
        navLinks.appendChild(profileLink);
        
        profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo('profile');
        });
    }

    // Удаление кнопки профиля
    function removeProfileButton() {
        const profileLink = document.querySelector('.nav-item[data-page="profile"]');
        if (profileLink) {
            profileLink.remove();
        }
    }

    // Выход из системы
    function logout() {
        currentUser = null;
        saveCurrentUser();
        updateUIForLoggedUser();
        removeProfileButton();
        alert('Вы вышли из системы');
        navigateTo('home');
    }

    // Регистрация нового пользователя
    function registerUser(name, email, password, group, course) {
        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            return { success: false, message: 'Пользователь с таким email уже существует' };
        }

        if (password.length < 6) {
            return { success: false, message: 'Пароль должен быть минимум 6 символов' };
        }

        const newUser = {
            id: 'user_' + Date.now(),
            name: name,
            email: email,
            password: password,
            group: group || 'Не указана',
            course: course || 'Не указан',
            avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'U',
            avatarColor: getRandomColor(),
            isImageAvatar: false,
            rating: 0,
            registeredAt: new Date().toISOString().split('T')[0],
            postsCount: 0,
            commentsCount: 0,
            tags: [],
            privacySettings: {
                profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
            }
        };

        users.push(newUser);
        saveUsers();
        
        currentUser = { ...newUser };
        delete currentUser.password;
        saveCurrentUser();
        
        return { success: true, user: currentUser };
    }

    // Вход пользователя
    function loginUser(email, password) {
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            currentUser = { ...user };
            delete currentUser.password;
            saveCurrentUser();
            return { success: true, user: currentUser };
        } else {
            return { success: false, message: 'Неверный email или пароль' };
        }
    }

    // Обновление профиля пользователя
    function updateProfile(userId, newName, newGroup, newCourse, avatarData = null, avatarColor = null) {
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) return false;
        
        users[userIndex].name = newName;
        users[userIndex].group = newGroup;
        users[userIndex].course = newCourse;
        
        if (avatarData) {
            users[userIndex].avatar = avatarData;
            users[userIndex].isImageAvatar = true;
        } else {
            users[userIndex].avatar = newName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
            users[userIndex].isImageAvatar = false;
        }
        
        if (avatarColor) {
            users[userIndex].avatarColor = avatarColor;
        }
        
        if (!users[userIndex].privacySettings) {
            users[userIndex].privacySettings = {
                profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
            };
        }
        
        if (currentUser && currentUser.id === userId) {
            currentUser = { ...users[userIndex] };
            delete currentUser.password;
            saveCurrentUser();
        }
        
        saveUsers();
        return true;
    }

    // Функция открытия настроек приватности
    function openPrivacySettings() {
        if (!currentUser) return;
        
        const user = users.find(u => u.id === currentUser.id);
        if (!user) return;
        
        if (!user.privacySettings) {
            user.privacySettings = {
                profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
            };
        }
        
        const settings = user.privacySettings;
        
        document.getElementById('privacyEmail').value = settings.profile.email || PRIVACY_LEVELS.INSTITUTE;
        document.getElementById('privacyGroup').value = settings.profile.group || PRIVACY_LEVELS.INSTITUTE;
        document.getElementById('privacyCourse').value = settings.profile.course || PRIVACY_LEVELS.INSTITUTE;
        document.getElementById('privacyTags').value = settings.profile.tags || PRIVACY_LEVELS.PUBLIC;
        document.getElementById('privacyRating').value = settings.profile.rating || PRIVACY_LEVELS.PUBLIC;
        document.getElementById('privacyRegistered').value = settings.profile.registeredAt || PRIVACY_LEVELS.PUBLIC;
        document.getElementById('privacyPostsCount').value = settings.profile.postsCount || PRIVACY_LEVELS.PUBLIC;
        document.getElementById('privacyCommentsCount').value = settings.profile.commentsCount || PRIVACY_LEVELS.PUBLIC;
        
        document.getElementById('privacyModal').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Сохранение настроек приватности
    function savePrivacySettings() {
        if (!currentUser) return;
        
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex === -1) return;
        
        const settings = {
            profile: {
                email: document.getElementById('privacyEmail').value,
                group: document.getElementById('privacyGroup').value,
                course: document.getElementById('privacyCourse').value,
                tags: document.getElementById('privacyTags').value,
                rating: document.getElementById('privacyRating').value,
                registeredAt: document.getElementById('privacyRegistered').value,
                postsCount: document.getElementById('privacyPostsCount').value,
                commentsCount: document.getElementById('privacyCommentsCount').value
            },
            activity: {
                posts: PRIVACY_LEVELS.PUBLIC,
                comments: PRIVACY_LEVELS.PUBLIC,
                likes: PRIVACY_LEVELS.INSTITUTE
            }
        };
        
        users[userIndex].privacySettings = settings;
        
        if (currentUser) {
            currentUser.privacySettings = settings;
            saveCurrentUser();
        }
        
        saveUsers();
        
        document.getElementById('privacyModal').classList.remove('active');
        document.body.style.overflow = '';
        
        showNotification('Настройки приватности сохранены', 'success');
        
        const activePage = document.querySelector('.nav-item.active')?.dataset.page || 'home';
        navigateTo(activePage);
    }

    // ==================== ДАННЫЕ ДЛЯ ВАКАНСИЙ И ПРОЕКТОВ ====================
    const people = [
        { type: 'prof', name: 'Петрова М.И.', dept: 'каф. МОП ЭВМ', role: 'Профессор', skills: ['Нейросети', 'Python'], avatar: 'ПМ' },
        { type: 'prof', name: 'Смирнов А.В.', dept: 'каф. КБиП', role: 'Доцент', skills: ['Embedded', 'C++'], avatar: 'СА' },
        { type: 'student', name: 'Иванов А.', dept: 'ИСИТ-41', role: 'Студент', skills: ['Python', 'Django'], avatar: 'ИА' },
        { type: 'student', name: 'Кристина Р.', dept: 'ИСИТ-31', role: 'Студентка', skills: ['Figma', 'HTML/CSS'], avatar: 'КР' },
    ];

        // ==================== ПОСТЫ И КОММЕНТАРИИ ====================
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

    // Функции для работы с постами
    function getPostsByTab(tab) {
        return posts[tab] || posts['Учебное'];
    }

    function addPost(tab, content) {
        if (!content.trim()) return false;
        
        if (!currentUser) {
            alert('Войдите, чтобы публиковать посты');
            return false;
        }
        
        const newPost = {
            id: 'post_' + Date.now(),
            author: currentUser.name,
            userId: currentUser.id,
            badge: 'Новый пост',
            time: 'только что',
            content: content,
            likes: 0,
            comments: [],
            avatar: currentUser.avatar,
            avatarColor: currentUser.avatarColor,
            isImageAvatar: currentUser.isImageAvatar || false,
            liked: false
        };
        
        posts[tab].unshift(newPost);
        
        updateUserStats(currentUser.id);
        
        const user = users.find(u => u.id === currentUser.id);
        if (user) {
            user.rating = (user.rating || 0) + 20;
            if (currentUser.id === user.id) {
                currentUser.rating = user.rating;
                saveCurrentUser();
            }
            saveUsers();
        }
        
        updateUIForLoggedUser();
        
        return true;
    }

    function toggleLike(postId, tab) {
        const post = posts[tab].find(p => p.id === postId);
        if (post) {
            if (post.liked) {
                post.likes -= 1;
                post.liked = false;
                
                if (post.userId) {
                    const user = users.find(u => u.id === post.userId);
                    if (user) {
                        user.rating = (user.rating || 0) - 5;
                        saveUsers();
                        
                        if (currentUser && currentUser.id === post.userId) {
                            currentUser.rating = user.rating;
                            saveCurrentUser();
                        }
                    }
                }
                
                if (currentUser && currentUser.id !== post.userId) {
                    currentUser.rating = (currentUser.rating || 0) - 2;
                    const user = users.find(u => u.id === currentUser.id);
                    if (user) {
                        user.rating = currentUser.rating;
                    }
                    saveUsers();
                    saveCurrentUser();
                }
            } else {
                post.likes += 1;
                post.liked = true;
                
                if (post.userId) {
                    const user = users.find(u => u.id === post.userId);
                    if (user) {
                        user.rating = (user.rating || 0) + 5;
                        saveUsers();
                        
                        if (currentUser && currentUser.id === post.userId) {
                            currentUser.rating = user.rating;
                            saveCurrentUser();
                        }
                    }
                }
                
                if (currentUser && currentUser.id !== post.userId) {
                    currentUser.rating = (currentUser.rating || 0) + 2;
                    const user = users.find(u => u.id === currentUser.id);
                    if (user) {
                        user.rating = currentUser.rating;
                    }
                    saveUsers();
                    saveCurrentUser();
                }
            }
            
            if (currentUser) {
                updateUIForLoggedUser();
            }
            
            return true;
        }
        return false;
    }

    // Функции для работы с комментариями
    function addComment(postId, tab, text) {
        if (!text.trim()) return false;
        
        if (!currentUser) {
            alert('Войдите, чтобы комментировать');
            return false;
        }
        
        const post = posts[tab]?.find(p => p.id === postId);
        if (!post) return false;
        
        const newComment = {
            id: 'comm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            author: currentUser.name,
            userId: currentUser.id,
            avatar: currentUser.avatar,
            isImageAvatar: currentUser.isImageAvatar || false,
            avatarColor: currentUser.avatarColor,
            text: text,
            time: 'только что',
            likes: 0,
            liked: false
        };
        
        post.comments.push(newComment);
        
        updateUserStats(currentUser.id);
        
        const user = users.find(u => u.id === currentUser.id);
        if (user) {
            user.rating = (user.rating || 0) + 10;
            if (currentUser.id === user.id) {
                currentUser.rating = user.rating;
                saveCurrentUser();
            }
            saveUsers();
        }
        
        if (post.userId && post.userId !== currentUser.id) {
            const postAuthor = users.find(u => u.id === post.userId);
            if (postAuthor) {
                postAuthor.rating = (postAuthor.rating || 0) + 2;
                saveUsers();
            }
        }
        
        updateUIForLoggedUser();
        
        return true;
    }

    function deletePost(postId, tab) {
        const postIndex = posts[tab].findIndex(p => p.id === postId);
        if (postIndex === -1) return false;
        
        const post = posts[tab][postIndex];
        
        posts[tab].splice(postIndex, 1);
        
        if (post.userId) {
            const user = users.find(u => u.id === post.userId);
            if (user) {
                user.rating = (user.rating || 0) - 15;
                if (currentUser && currentUser.id === post.userId) {
                    currentUser.rating = user.rating;
                    saveCurrentUser();
                }
                saveUsers();
            }
        }
        
        updateUserStats(post.userId);
        updateUIForLoggedUser();
        
        return true;
    }

    function toggleCommentLike(postId, tab, commentId) {
        const post = posts[tab]?.find(p => p.id === postId);
        if (!post) return false;
        
        const comment = post.comments.find(c => c.id === commentId);
        if (!comment) return false;
        
        if (comment.liked) {
            comment.likes -= 1;
            comment.liked = false;
            
            if (comment.userId) {
                const user = users.find(u => u.id === comment.userId);
                if (user) {
                    user.rating = (user.rating || 0) - 3;
                    saveUsers();
                    
                    if (currentUser && currentUser.id === comment.userId) {
                        currentUser.rating = user.rating;
                        saveCurrentUser();
                    }
                }
            }
            
            if (currentUser && currentUser.id !== comment.userId) {
                currentUser.rating = (currentUser.rating || 0) - 1;
                const user = users.find(u => u.id === currentUser.id);
                if (user) {
                    user.rating = currentUser.rating;
                }
                saveUsers();
                saveCurrentUser();
            }
        } else {
            comment.likes += 1;
            comment.liked = true;
            
            if (comment.userId) {
                const user = users.find(u => u.id === comment.userId);
                if (user) {
                    user.rating = (user.rating || 0) + 3;
                    saveUsers();
                    
                    if (currentUser && currentUser.id === comment.userId) {
                        currentUser.rating = user.rating;
                        saveCurrentUser();
                    }
                }
            }
            
            if (currentUser && currentUser.id !== comment.userId) {
                currentUser.rating = (currentUser.rating || 0) + 1;
                const user = users.find(u => u.id === currentUser.id);
                if (user) {
                    user.rating = currentUser.rating;
                }
                saveUsers();
                saveCurrentUser();
            }
        }
        
        if (currentUser) {
            updateUIForLoggedUser();
        }
        
        return true;
    }

    function deleteComment(postId, tab, commentId) {
        const post = posts[tab]?.find(p => p.id === postId);
        if (!post) return false;
        
        const commentIndex = post.comments.findIndex(c => c.id === commentId);
        if (commentIndex === -1) return false;
        
        const comment = post.comments[commentIndex];
        
        post.comments.splice(commentIndex, 1);
        
        if (comment.userId) {
            updateUserStats(comment.userId);
            
            const user = users.find(u => u.id === comment.userId);
            if (user) {
                user.rating = (user.rating || 0) - 8;
                if (currentUser && currentUser.id === comment.userId) {
                    currentUser.rating = user.rating;
                    saveCurrentUser();
                }
                saveUsers();
            }
        }
        
        return true;
    }

    function openCommentsModal(postId, tab) {
        const post = posts[tab]?.find(p => p.id === postId);
        if (!post) return;
        
        const modal = document.getElementById('commentsModal');
        const commentsList = document.getElementById('commentsList');
        
        modal.dataset.postId = postId;
        modal.dataset.postTab = tab;
        
        function renderComments() {
            const updatedPost = posts[tab]?.find(p => p.id === postId);
            if (!updatedPost) return;
            
            if (updatedPost.comments.length === 0) {
                commentsList.innerHTML = '<div class="no-comments"><i class="fa-regular fa-message"></i> Пока нет комментариев. Будьте первым!</div>';
            } else {
                commentsList.innerHTML = updatedPost.comments.map(comment => `
                    <div class="comment-item" data-comment-id="${comment.id}">
                        <div class="comment-avatar" style="background-color: ${comment.avatarColor || '#0353A4'}">
                            ${comment.isImageAvatar ? 
                                `<img src="${comment.avatar}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : 
                                comment.avatar
                            }
                        </div>
                        <div class="comment-content">
                            <div class="comment-header">
                                <span class="comment-author">${comment.author}</span>
                                <span class="comment-time">${comment.time}</span>
                            </div>
                            <div class="comment-text">${comment.text}</div>
                            <div class="comment-actions">
                                <span class="comment-like ${comment.liked ? 'liked' : ''}" data-comment-id="${comment.id}">
                                    <i class="fa-${comment.liked ? 'solid' : 'regular'} fa-heart"></i> ${comment.likes}
                                </span>
                                ${(currentUser && (comment.userId === currentUser.id || comment.author === 'Вы')) ? `
                                    <span class="comment-like delete-comment" data-comment-id="${comment.id}">
                                        <i class="fa-regular fa-trash-can"></i> Удалить
                                    </span>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        }
        
        modal.renderComments = renderComments;
        renderComments();
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        setTimeout(() => {
            document.getElementById('commentInput').focus();
        }, 300);
    }

        // ==================== КАЛЕНДАРЬ ====================
    let currentDate = new Date(2026, 2, 1);
    let calendarEvents = [];

    function loadEvents() {
        const saved = localStorage.getItem('calendarEvents');
        if (saved) {
            try {
                calendarEvents = JSON.parse(saved);
                migrateCalendarEvents();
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

    function migrateCalendarEvents() {
        let needsSave = false;
        
        calendarEvents = calendarEvents.map(event => {
            let updated = false;
            const newEvent = { ...event };
            
            if (newEvent.time && newEvent.time !== 'в течение дня') {
                if (typeof newEvent.time === 'string') {
                    if (newEvent.time.includes('25:') || 
                        newEvent.time.includes('24:') || 
                        !validateTime(newEvent.time)) {
                        newEvent.time = null;
                        updated = true;
                    }
                }
            }
            
            if (newEvent.time === 'в течение дня') {
                newEvent.time = null;
                updated = true;
            }
            
            if (!newEvent.color) {
                newEvent.color = getRandomEventColor();
                updated = true;
            }
            
            if (updated) {
                needsSave = true;
            }
            
            return newEvent;
        });
        
        if (needsSave) {
            saveEvents();
            console.log('События обновлены до нового формата');
        }
    }

    function saveEvents() {
        localStorage.setItem('calendarEvents', JSON.stringify(calendarEvents));
    }

    function getEventsForDay(day, month, year) {
        return calendarEvents.filter(e => 
            e.day === day && 
            e.month === month && 
            e.year === year
        ).map(event => ({
            ...event,
            time: event.time && validateTime(event.time) ? event.time : null
        }));
    }

    function getMonthName(month) {
        const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
        return months[month];
    }

    function getMonthNameGenitive(month) {
        const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
        return months[month];
    }

    function validateTime(timeString) {
        if (!timeString || timeString.trim() === '') return true;
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9])$/;
        return timeRegex.test(timeString);
    }

    function addCalendarEvent(day, month, year, title, time, location) {
        if (time && time.trim() !== '') {
            if (!validateTime(time)) {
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
            color: getRandomEventColor()
        };
        
        calendarEvents.push(newEvent);
        saveEvents();
        return newEvent;
    }

    function getRandomEventColor() {
        const colors = ['#0353A4', '#0466C8', '#001845', '#023E7D', '#33415C', '#5C677D', '#7D8597', '#FF8585'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    function updateCalendarEvent(eventId, title, time, location) {
        const eventIndex = calendarEvents.findIndex(e => e.id === eventId);
        if (eventIndex === -1) return false;
        
        if (time && time.trim() !== '') {
            if (!validateTime(time)) {
                alert('Неверный формат времени. Используйте формат ЧЧ:ММ (например, 13:30)');
                return false;
            }
        }
        
        calendarEvents[eventIndex].title = title;
        calendarEvents[eventIndex].time = time && time.trim() !== '' ? time : null;
        calendarEvents[eventIndex].location = location && location.trim() !== '' ? location : null;
        calendarEvents[eventIndex].updatedAt = new Date().toISOString();
        
        saveEvents();
        return true;
    }

    function deleteCalendarEvent(eventId) {
        calendarEvents = calendarEvents.filter(e => e.id !== eventId);
        saveEvents();
    }

    function showEventDetails(eventId) {
        const event = calendarEvents.find(e => e.id === eventId);
        if (!event) return;
        
        const modal = document.getElementById('eventViewModal');
        const content = document.getElementById('eventViewContent');
        
        const canModify = currentUser && (event.createdBy === currentUser.id || currentUser.email?.includes('prof'));
        
        content.innerHTML = `
            <div class="event-detail">
                <div class="event-detail-header" style="background-color: ${event.color || '#0353A4'};">
                    <div class="event-detail-date">
                        <div class="event-detail-day">${event.day}</div>
                        <div class="event-detail-month">${getMonthNameGenitive(event.month)}</div>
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
                            <strong>Дата:</strong> ${event.day} ${getMonthNameGenitive(event.month)} ${event.year}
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
        const user = users.find(u => u.id === userId);
        return user ? user.name : null;
    }

    // ==================== СТАТИСТИКА ПОЛЬЗОВАТЕЛЕЙ ====================
    function updateUserStats(userId) {
        let postsCount = 0;
        let commentsCount = 0;
        
        for (const tab in posts) {
            posts[tab].forEach(post => {
                if (post.userId === userId) {
                    postsCount++;
                }
                if (post.comments) {
                    post.comments.forEach(comment => {
                        if (comment.userId === userId) {
                            commentsCount++;
                        }
                    });
                }
            });
        }
        
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
            users[userIndex].postsCount = postsCount;
            users[userIndex].commentsCount = commentsCount;
            
            if (currentUser && currentUser.id === userId) {
                currentUser.postsCount = postsCount;
                currentUser.commentsCount = commentsCount;
                saveCurrentUser();
            }
            
            saveUsers();
        }
        
        return { postsCount, commentsCount };
    }

    function updateAllUsersStats() {
        users.forEach(user => {
            updateUserStats(user.id);
        });
    }

        // ==================== РЕНДЕРИНГ СТРАНИЦ ====================
    
    function renderHome(activeTab = 'Учебное') {
        const currentPosts = getPostsByTab(activeTab);
        
        let profileAvatar = 'ПИ';
        let profileName = 'Петров Илья';
        let profileGroup = 'ИСИТ-31';
        let profileRating = '150';
        let profileAvatarColor = '#0353A4';
        let profilePostsCount = '0';
        let profileCommentsCount = '0';
        let profileRegisteredAt = '';
        let profileIsImageAvatar = false;
        
        if (currentUser) {
            profileAvatar = currentUser.avatar;
            profileName = currentUser.name;
            profileGroup = currentUser.group || 'ИСИТ-31';
            profileRating = currentUser.rating || '0';
            profileAvatarColor = currentUser.avatarColor || '#0353A4';
            profilePostsCount = currentUser.postsCount || '0';
            profileCommentsCount = currentUser.commentsCount || '0';
            profileRegisteredAt = currentUser.registeredAt || '';
            profileIsImageAvatar = currentUser.isImageAvatar || false;
        }

        const userSettings = currentUser?.privacySettings || {
            profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
            activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
        };

        const displayGroup = canViewData(currentUser, currentUser?.id, 'group', userSettings.profile.group) 
            ? profileGroup 
            : '<span class="privacy-hidden-value">группа скрыта</span>';

        const displayRating = canViewData(currentUser, currentUser?.id, 'rating', userSettings.profile.rating)
            ? profileRating
            : '<span class="privacy-hidden-value">рейтинг скрыт</span>';

        const displayRegistered = canViewData(currentUser, currentUser?.id, 'registeredAt', userSettings.profile.registeredAt)
            ? `На сайте с ${profileRegisteredAt}`
            : '';

        const displayPostsCount = canViewData(currentUser, currentUser?.id, 'postsCount', userSettings.profile.postsCount)
            ? profilePostsCount
            : '🔒';

        const displayCommentsCount = canViewData(currentUser, currentUser?.id, 'commentsCount', userSettings.profile.commentsCount)
            ? profileCommentsCount
            : '🔒';

        return `
            <div class="main-grid">
                <div class="feed-column">
                    <div class="create-post-card">
                        <div class="post-tabs">
                            <button class="tab-btn ${activeTab === 'Учебное' ? 'active' : ''}" data-tab="Учебное"><i class="fa-solid fa-graduation-cap"></i> Учебное</button>
                            <button class="tab-btn ${activeTab === 'Тусовка' ? 'active' : ''}" data-tab="Тусовка"><i class="fa-solid fa-beer-mug-empty"></i> Тусовка</button>
                            <button class="tab-btn ${activeTab === 'Карьера' ? 'active' : ''}" data-tab="Карьера"><i class="fa-solid fa-briefcase"></i> Карьера</button>
                        </div>
                        ${currentUser ? `
                            <div class="field-row">
                                <input type="text" id="newPostInput" placeholder="Опубликовать лекцию, вопрос по лабе..." value="">
                            </div>
                            <div class="post-actions">
                                <button class="publish-btn" id="publishPostBtn"><i class="fa-regular fa-paper-plane"></i> Опубликовать</button>
                            </div>
                        ` : `
                            <div class="field-row">
                                <input type="text" placeholder="Войдите, чтобы публиковать посты..." disabled style="background: #f0f0f0; color: #5C677D;">
                            </div>
                            <div class="post-actions">
                                <button class="publish-btn" disabled style="opacity: 0.5; cursor: not-allowed; background: #7D8597;">Опубликовать</button>
                            </div>
                        `}
                    </div>
                    
                    <div id="postsContainer">
                        ${currentPosts.map(post => `
                            <div class="post-card" data-post-id="${post.id}" data-post-tab="${activeTab}">
                                <div class="post-header">
                                    <div class="author">
                                        <div class="author-avatar" style="background-color: ${post.avatarColor || '#0353A4'}">
                                            ${post.isImageAvatar ? 
                                                `<img src="${post.avatar}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : 
                                                post.avatar
                                            }
                                        </div>
                                        <div>
                                            <h4>${post.author} <span class="badge-tag ${post.badge.toLowerCase().replace(' ', '-')}">${post.badge}</span></h4>
                                            <div class="meta"><span>${post.time}</span></div>
                                        </div>
                                    </div>
                                </div>
                                <div class="post-content">
                                    <p>${post.content}</p>
                                </div>
                                <div class="post-stats">
                                    <span class="stat-item like-btn ${post.liked ? 'liked' : ''}" data-post-id="${post.id}" data-post-tab="${activeTab}">
                                        <i class="fa-${post.liked ? 'solid' : 'regular'} fa-thumbs-up"></i> ${post.likes}
                                    </span>
                                    <span class="stat-item comment-btn" data-post-id="${post.id}" data-post-tab="${activeTab}">
                                        <i class="fa-regular fa-comment"></i> ${post.comments.length}
                                    </span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="sidebar">
                    ${currentUser ? `
                        <div class="profile-mini-card">
                            <div class="profile-row">
                                <div class="big-avatar" style="background-color: ${profileAvatarColor}">
                                    ${profileIsImageAvatar ? 
                                        `<img src="${profileAvatar}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : 
                                        profileAvatar
                                    }
                                </div>
                                <div>
                                    <h3>${profileName}</h3>
                                    <div class="text-sm">${displayGroup} · Рейтинг ${displayRating}</div>
                                    ${displayRegistered ? `<div class="text-sm" style="font-size: 11px;">${displayRegistered}</div>` : ''}
                                </div>
                            </div>
                            
                            <div class="profile-stats" style="display: flex; gap: 16px; margin: 12px 0; padding: 8px 0; border-top: 1px solid #5C677D; border-bottom: 1px solid #5C677D;">
                                <div style="text-align: center; flex: 1;">
                                    <div style="font-weight: 700; color: #001233;">${displayPostsCount}</div>
                                    <div style="font-size: 11px; color: #5C677D;">Постов</div>
                                </div>
                                <div style="text-align: center; flex: 1;">
                                    <div style="font-weight: 700; color: #001233;">${displayCommentsCount}</div>
                                    <div style="font-size: 11px; color: #5C677D;">Коммент.</div>
                                </div>
                                <div style="text-align: center; flex: 1;">
                                    <div style="font-weight: 700; color: #001233;">${displayRating}</div>
                                    <div style="font-size: 11px; color: #5C677D;">Рейтинг</div>
                                </div>
                            </div>
                            
                            <div class="rating-container">
                                <div class="rating-badge">
                                    <span><i class="fa-solid fa-star" style="color: #FFD700;"></i> Рейтинг</span>
                                    <span>${displayRating}</span>
                                </div>
                                <button class="privacy-settings-btn" id="privacySettingsBtn" title="Настройки приватности - кто видит ваши данные">
                                    <i class="fa-solid fa-shield-halved"></i>
                                    <span>Приватность</span>
                                </button>
                            </div>
                            
                            <button id="editProfileBtn" style="margin-top: 12px; width: 100%; padding: 8px; background: #0466C8; color: white; border: none; border-radius: 40px; font-weight: 600; font-size: 14px; cursor: pointer;">
                                Редактировать профиль
                            </button>
                            <button id="logoutBtn" style="margin-top: 8px; width: 100%; padding: 8px; background: #FF8585; color: white; border: none; border-radius: 40px; font-weight: 600; font-size: 14px; cursor: pointer;">
                                Выйти
                            </button>
                        </div>
                    ` : `
                        <div class="profile-mini-card" style="background: linear-gradient(145deg, #001845, #0353A4); color: white; border: none; padding: 24px;">
                            <div style="text-align: center; margin-bottom: 24px;">
                                <div style="font-size: 56px; margin-bottom: 12px;">👋</div>
                                <h3 style="color: white; margin: 0 0 8px 0; font-size: 24px;">Добро пожаловать!</h3>
                                <p style="color: rgba(255,255,255,0.9); margin: 0; font-size: 15px;">Присоединяйся к сообществу ИКТИБ</p>
                            </div>
                            
                            <div style="margin-bottom: 24px;">
                                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px; background: rgba(255,255,255,0.1); padding: 12px; border-radius: 12px;">
                                    <i class="fa-regular fa-pen-to-square" style="font-size: 18px; width: 24px;"></i>
                                    <span style="font-size: 14px;">Публикуй посты и новости</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px; background: rgba(255,255,255,0.1); padding: 12px; border-radius: 12px;">
                                    <i class="fa-regular fa-comment" style="font-size: 18px; width: 24px;"></i>
                                    <span style="font-size: 14px;">Общайся в комментариях</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.1); padding: 12px; border-radius: 12px;">
                                    <i class="fa-regular fa-calendar" style="font-size: 18px; width: 24px;"></i>
                                    <span style="font-size: 14px;">Участвуй в событиях</span>
                                </div>
                            </div>
                            
                            <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px;">
                                <button id="loginBtnGuest" style="width: 100%; padding: 14px; background: white; color: #001845; border: none; border-radius: 40px; font-weight: 700; font-size: 16px; cursor: pointer;">
                                    Войти
                                </button>
                                <button id="registerBtnGuest" style="width: 100%; padding: 14px; background: transparent; color: white; border: 2px solid white; border-radius: 40px; font-weight: 600; font-size: 16px; cursor: pointer;">
                                    Зарегистрироваться
                                </button>
                            </div>
                            
                            <div style="text-align: center; font-size: 13px; color: rgba(255,255,255,0.8);">
                                ✨ Уже 150+ студентов в сообществе
                            </div>
                        </div>
                    `}
                    
                    <div class="widget" id="calendarWidget">
                        <div class="widget-title">📅 Календарь событий</div>
                        <div class="event-item" data-day="28" data-month="2"><span class="event-date">Пн 28</span> Лекция: Базы данных</div>
                        <div class="event-item" data-day="2" data-month="3"><span class="event-date">Ср 2</span> Хакатон "Цифровой прорыв"</div>
                        <div class="event-item" data-day="3" data-month="3"><span class="event-date">Чт 3</span> Дедлайн по курсачу</div>
                        <div class="event-item" data-day="4" data-month="3"><span class="event-date">Пт 4</span> Встреча с Яндексом</div>
                        <div class="event-item" data-day="5" data-month="3"><span class="event-date">Сб 5</span> Турнир по CS2</div>
                    </div>
                </div>
            </div>
        `;
    }

    // Функция для отображения модального окна редактирования профиля
    function openEditProfileModal() {
        if (!currentUser) return;
        
        const modal = document.getElementById('editProfileModal');
        if (!modal) {
            createEditProfileModal();
        }
        
        document.getElementById('editName').value = currentUser.name;
        document.getElementById('editGroup').value = currentUser.group || '';
        document.getElementById('editCourse').value = currentUser.course || '';
        
        const avatarPreviewText = document.getElementById('avatarPreviewText');
        const avatarPreviewImage = document.getElementById('avatarPreviewImage');
        const avatarPreview = document.getElementById('avatarPreview');
        
        if (currentUser.isImageAvatar) {
            avatarPreviewText.style.display = 'none';
            avatarPreviewImage.style.display = 'block';
            avatarPreviewImage.src = currentUser.avatar;
            document.getElementById('colorPickerGroup').style.opacity = '0.5';
            document.getElementById('colorPickerGroup').style.pointerEvents = 'none';
        } else {
            avatarPreviewText.style.display = 'flex';
            avatarPreviewText.textContent = currentUser.avatar;
            avatarPreviewImage.style.display = 'none';
            document.getElementById('colorPickerGroup').style.opacity = '1';
            document.getElementById('colorPickerGroup').style.pointerEvents = 'auto';
        }
        
        avatarPreview.style.backgroundColor = currentUser.avatarColor;
        avatarPreview.dataset.selectedColor = currentUser.avatarColor;
        
        document.querySelectorAll('.color-option').forEach(opt => {
            if (opt.dataset.color === currentUser.avatarColor) {
                opt.style.boxShadow = `0 0 0 2px #0466C8`;
            } else {
                opt.style.boxShadow = '0 0 0 2px transparent';
            }
        });
        
        document.getElementById('editProfileModal').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function createEditProfileModal() {
        const modalHTML = `
            <div class="modal-overlay" id="editProfileModal">
                <div class="modal-container" style="max-width: 450px;">
                    <div class="modal-header">
                        <h2>Редактировать профиль</h2>
                        <button class="modal-close" id="closeEditModalBtn"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="modal-body">
                        <form id="editProfileForm">
                            <div class="avatar-upload-section" style="text-align: center; margin-bottom: 24px;">
                                <div class="avatar-preview" id="avatarPreview" style="
                                    width: 100px;
                                    height: 100px;
                                    background-color: ${currentUser?.avatarColor || '#0353A4'};
                                    border-radius: 50%;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    color: white;
                                    font-size: 36px;
                                    font-weight: 600;
                                    margin: 0 auto 12px;
                                    border: 3px solid #0466C8;
                                    overflow: hidden;
                                    position: relative;
                                ">
                                    <span id="avatarPreviewText" style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;">${currentUser?.avatar || 'ПИ'}</span>
                                    <img id="avatarPreviewImage" src="" style="display: none; width: 100%; height: 100%; object-fit: cover;">
                                </div>
                                
                                <div style="display: flex; gap: 10px; justify-content: center; margin-top: 10px;">
                                    <label for="avatarUpload" class="avatar-upload-btn" style="
                                        background: #0466C8;
                                        color: white;
                                        padding: 8px 16px;
                                        border-radius: 40px;
                                        font-size: 14px;
                                        cursor: pointer;
                                        display: inline-flex;
                                        align-items: center;
                                        gap: 8px;
                                    ">
                                        <i class="fa-solid fa-camera"></i> Загрузить фото
                                    </label>
                                    <input type="file" id="avatarUpload" accept="image/*" style="display: none;">
                                    
                                    <button type="button" id="generateAvatarBtn" style="
                                        background: #5C677D;
                                        color: white;
                                        padding: 8px 16px;
                                        border: none;
                                        border-radius: 40px;
                                        font-size: 14px;
                                        cursor: pointer;
                                        display: inline-flex;
                                        align-items: center;
                                        gap: 8px;
                                    ">
                                        <i class="fa-solid fa-rotate"></i> Сбросить
                                    </button>
                                </div>
                                
                                <div style="margin-top: 8px; font-size: 12px; color: #5C677D;">
                                    <i class="fa-regular fa-circle-info"></i> Рекомендуемый размер: 200x200px
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label><i class="fa-regular fa-user"></i> Имя и фамилия</label>
                                <input type="text" id="editName" required>
                            </div>
                            <div class="form-group">
                                <label><i class="fa-solid fa-graduation-cap"></i> Группа</label>
                                <input type="text" id="editGroup">
                            </div>
                            <div class="form-group">
                                <label><i class="fa-regular fa-calendar"></i> Курс</label>
                                <select id="editCourse">
                                    <option>1 курс</option>
                                    <option>2 курс</option>
                                    <option>3 курс</option>
                                    <option>4 курс</option>
                                    <option>Магистратура</option>
                                </select>
                            </div>
                            
                            <div class="form-group" id="colorPickerGroup">
                                <label><i class="fa-solid fa-palette"></i> Цвет аватарки</label>
                                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                                    ${['#0353A4', '#0466C8', '#001845', '#023E7D', '#33415C', '#5C677D', '#7D8597', '#FF8585'].map(color => `
                                        <div class="color-option" style="
                                            width: 36px;
                                            height: 36px;
                                            background-color: ${color};
                                            border-radius: 50%;
                                            cursor: pointer;
                                            border: 2px solid ${currentUser?.avatarColor === color ? '#fff' : 'transparent'};
                                            box-shadow: 0 0 0 2px ${currentUser?.avatarColor === color ? '#0466C8' : 'transparent'};
                                            transition: all 0.2s;
                                        " data-color="${color}"></div>
                                    `).join('')}
                                </div>
                            </div>
                            
                            <button type="submit" class="auth-btn">Сохранить изменения</button>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        const avatarUpload = document.getElementById('avatarUpload');
        const avatarPreview = document.getElementById('avatarPreview');
        const avatarPreviewText = document.getElementById('avatarPreviewText');
        const avatarPreviewImage = document.getElementById('avatarPreviewImage');
        const generateAvatarBtn = document.getElementById('generateAvatarBtn');
        let uploadedAvatarData = null;
        
        avatarUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    avatarPreviewText.style.display = 'none';
                    avatarPreviewImage.style.display = 'block';
                    avatarPreviewImage.src = event.target.result;
                    uploadedAvatarData = event.target.result;
                    
                    document.getElementById('colorPickerGroup').style.opacity = '0.5';
                    document.getElementById('colorPickerGroup').style.pointerEvents = 'none';
                };
                reader.readAsDataURL(file);
            }
        });
        
        generateAvatarBtn.addEventListener('click', function() {
            avatarPreviewText.style.display = 'flex';
            avatarPreviewImage.style.display = 'none';
            uploadedAvatarData = null;
            
            document.getElementById('colorPickerGroup').style.opacity = '1';
            document.getElementById('colorPickerGroup').style.pointerEvents = 'auto';
            
            const name = document.getElementById('editName').value;
            if (name) {
                const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
                avatarPreviewText.textContent = initials;
            }
        });
        
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', function() {
                const color = this.dataset.color;
                
                document.querySelectorAll('.color-option').forEach(opt => {
                    opt.style.boxShadow = '0 0 0 2px transparent';
                });
                
                this.style.boxShadow = `0 0 0 2px #0466C8`;
                avatarPreview.style.backgroundColor = color;
                avatarPreview.dataset.selectedColor = color;
            });
        });
        
        document.getElementById('closeEditModalBtn').addEventListener('click', () => {
            document.getElementById('editProfileModal').classList.remove('active');
            document.body.style.overflow = '';
        });
        
        document.getElementById('editProfileModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('editProfileModal')) {
                document.getElementById('editProfileModal').classList.remove('active');
                document.body.style.overflow = '';
            }
        });
        
        document.getElementById('editProfileForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const newName = document.getElementById('editName').value;
            const newGroup = document.getElementById('editGroup').value;
            const newCourse = document.getElementById('editCourse').value;
            
            const selectedColor = avatarPreview.dataset.selectedColor || currentUser?.avatarColor;
            
            if (updateProfile(currentUser.id, newName, newGroup, newCourse, uploadedAvatarData, selectedColor)) {
                alert('Профиль обновлен!');
                document.getElementById('editProfileModal').classList.remove('active');
                document.body.style.overflow = '';
                navigateTo('profile');
            }
        });
    }

    // Рендеринг страниц
    function renderVacancies() {
        const profs = people.filter(p => p.type === 'prof');
        const students = people.filter(p => p.type === 'student');
        return `
            <div style="padding: 28px; background-color: #F0F4FC;">
                <div class="catalog-header">
                    <h2><i class="fa-solid fa-briefcase"></i> Вакансии</h2>
                    <button class="back-btn" id="backToHome">← На главную</button>
                </div>
                <h3 style="color: #001233;">Преподаватели</h3>
                <div class="person-grid">${profs.map(p => `
                    <div class="person-card">
                        <div class="avatar-large" style="background-color: #0353A4">${p.avatar}</div>
                        <div><strong style="color: #001233;">${p.name}</strong> <span class="person-role">${p.role}</span></div>
                        <div style="color: #5C677D;">${p.dept}</div>
                        <div class="skill-tags small">${p.skills.map(s => `<span class="skill-tag">${s}</span>`).join(' ')}</div>
                    </div>`).join('')}
                </div>
                <h3 style="margin-top: 30px; color: #001233;">Студенты</h3>
                <div class="person-grid">${students.map(s => `
                    <div class="person-card">
                        <div class="avatar-large" style="background-color: #0466C8">${s.avatar}</div>
                        <div><strong style="color: #001233;">${s.name}</strong> <span class="person-role">${s.role}</span></div>
                        <div style="color: #5C677D;">${s.dept}</div>
                        <div class="skill-tags small">${s.skills.map(sk => `<span class="skill-tag">${sk}</span>`).join(' ')}</div>
                    </div>`).join('')}
                </div>
            </div>
        `;
    }

    function renderProjects() {
        return `
            <div style="padding: 28px; background-color: #F0F4FC;">
                <div class="catalog-header">
                    <h2><i class="fa-regular fa-folder-open"></i> Проекты</h2>
                    <button class="back-btn" id="backToHome">← На главную</button>
                </div>
                <div class="person-grid">${people.map(p => `
                    <div class="person-card">
                        <div class="avatar-large" style="background-color: ${p.type === 'prof' ? '#0353A4' : '#0466C8'}">${p.avatar}</div>
                        <div><strong style="color: #001233;">${p.name}</strong> <span class="person-role">${p.role}</span></div>
                        <div style="color: #5C677D;">Проект: ${p.type === 'prof' ? 'Руководитель' : 'Участник'}</div>
                        <div class="skill-tags small">${p.skills.map(s => `<span class="skill-tag">${s}</span>`).join(' ')}</div>
                    </div>`).join('')}
                </div>
            </div>
        `;
    }

    function renderPeople() {
        const allUsers = users.map(user => ({
            id: user.id,
            name: user.name,
            role: user.course || 'Студент',
            department: user.group || 'Не указана',
            avatar: user.avatar,
            avatarColor: user.avatarColor,
            isImageAvatar: user.isImageAvatar || false,
            rating: user.rating || 0,
            postsCount: user.postsCount || 0,
            commentsCount: user.commentsCount || 0,
            registeredAt: user.registeredAt || '2024-01-01',
            type: user.email?.includes('prof') ? 'Преподаватель' : 'Студент',
            email: user.email,
            tags: user.tags || ['Python', 'C++'],
            privacySettings: user.privacySettings || {
                profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
            }
        }));

        return `
            <div class="people-page">
                <div class="people-header">
                    <div class="people-header-title">
                        <h1><i class="fa-regular fa-compass"></i> Люди</h1>
                        <p class="people-count">${allUsers.length} человек в сообществе</p>
                    </div>
                    <button class="back-btn" id="backToHome">← На главную</button>
                </div>

                <div class="people-search-section">
                    <div class="search-bar">
                        <i class="fa-solid fa-search search-icon"></i>
                        <input type="text" id="peopleSearchInput" placeholder="Поиск по имени, группе или должности..." class="search-input">
                    </div>
                    
                    <div class="filter-tabs">
                        <button class="filter-btn active" data-filter="all">Все</button>
                        <button class="filter-btn" data-filter="student">Студенты</button>
                        <button class="filter-btn" data-filter="teacher">Преподаватели</button>
                        <button class="filter-btn" data-filter="popular">По рейтингу</button>
                    </div>
                </div>

                <div class="people-grid" id="peopleGrid">
                    ${renderPeopleCards(allUsers)}
                </div>

                <div class="modal-overlay" id="userProfileModal">
                    <div class="modal-container" style="max-width: 500px;">
                        <div class="modal-header">
                            <h2>Профиль пользователя</h2>
                            <button class="modal-close" id="closeUserProfileBtn"><i class="fa-solid fa-times"></i></button>
                        </div>
                        <div class="modal-body" id="userProfileContent">
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderPeopleCards(usersToRender) {
        if (usersToRender.length === 0) {
            return `
                <div class="no-results">
                    <i class="fa-regular fa-face-frown"></i>
                    <h3>Ничего не найдено</h3>
                    <p>Попробуйте изменить параметры поиска</p>
                </div>
            `;
        }

        return usersToRender.map(user => {
            const privacySettings = user.privacySettings || {
                profile: { ...DEFAULT_PRIVACY_SETTINGS.profile }
            };

            const displayRating = canViewData(currentUser, user.id, 'rating', privacySettings.profile.rating)
                ? user.rating
                : '🔒';

            const displayPostsCount = canViewData(currentUser, user.id, 'postsCount', privacySettings.profile.postsCount)
                ? user.postsCount
                : '🔒';

            const displayCommentsCount = canViewData(currentUser, user.id, 'commentsCount', privacySettings.profile.commentsCount)
                ? user.commentsCount
                : '🔒';

            const displayDepartment = canViewData(currentUser, user.id, 'group', privacySettings.profile.group)
                ? user.department
                : '<span class="privacy-hidden-value">скрыто</span>';

            return `
                <div class="people-card" data-user-id="${user.id}">
                    <div class="people-card-header">
                        <div class="people-avatar" style="background-color: ${user.avatarColor}">
                            ${user.isImageAvatar ? 
                                `<img src="${user.avatar}" alt="${user.name}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : 
                                user.avatar
                            }
                        </div>
                        <div class="people-type-badge ${user.type === 'Преподаватель' ? 'teacher' : 'student'}" style="background: ${user.type === 'Преподаватель' ? '#0353A4' : '#7D8597'}; color: white;">
                            ${user.type === 'Преподаватель' ? '<i class="fa-solid fa-chalkboard-user"></i>' : '<i class="fa-solid fa-graduation-cap"></i>'}
                            ${user.role}
                        </div>
                    </div>
                    
                    <div class="people-card-body">
                        <h3 class="people-name">${user.name}</h3>
                        <p class="people-department">
                            <i class="fa-regular fa-building"></i> ${displayDepartment}
                        </p>
                        
                        <div class="people-stats">
                            <div class="people-stat">
                                <span class="people-stat-value">${displayRating}</span>
                                <span class="people-stat-label">рейтинг</span>
                            </div>
                            <div class="people-stat">
                                <span class="people-stat-value">${displayPostsCount}</span>
                                <span class="people-stat-label">постов</span>
                            </div>
                            <div class="people-stat">
                                <span class="people-stat-value">${displayCommentsCount}</span>
                                <span class="people-stat-label">комм.</span>
                            </div>
                        </div>
                        
                        <div class="people-tags">
                            ${canViewData(currentUser, user.id, 'tags', privacySettings.profile.tags) 
                                ? user.tags.slice(0, 3).map(tag => `<span class="people-tag">${tag}</span>`).join('')
                                : '<span class="privacy-hidden-value">навыки скрыты</span>'
                            }
                            ${canViewData(currentUser, user.id, 'tags', privacySettings.profile.tags) && user.tags.length > 3 
                                ? `<span class="people-tag more">+${user.tags.length - 3}</span>` 
                                : ''}
                        </div>
                    </div>
                    
                    <div class="people-card-footer">
                        <button class="people-btn view-profile-btn" data-user-id="${user.id}">
                            <i class="fa-regular fa-eye"></i> Просмотр
                        </button>
                        ${currentUser && currentUser.id !== user.id && canViewData(currentUser, user.id, 'email', privacySettings.profile.email) ? `
                            <button class="people-btn message-btn" data-user-id="${user.id}">
                                <i class="fa-regular fa-message"></i>
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    function showUserProfile(userId) {
        const user = users.find(u => u.id === userId);
        if (!user) return;
        
        const modal = document.getElementById('userProfileModal');
        const content = document.getElementById('userProfileContent');
        
        const privacySettings = user.privacySettings || {
            profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
            activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
        };
        
        const viewer = currentUser;
        
        const displayEmail = getDisplayValue(viewer, userId, user.email || 'email@sfedu.ru', privacySettings.profile.email, 'email скрыт');
        const displayGroup = getDisplayValue(viewer, userId, user.group || 'Не указана', privacySettings.profile.group, 'группа скрыта');
        const displayRegistered = getDisplayValue(viewer, userId, user.registeredAt || '2024', privacySettings.profile.registeredAt, 'дата скрыта');
        const displayRating = getDisplayValue(viewer, userId, user.rating || 0, privacySettings.profile.rating, 'рейтинг скрыт');
        const displayPostsCount = getDisplayValue(viewer, userId, user.postsCount || 0, privacySettings.profile.postsCount, 'посты скрыты');
        const displayCommentsCount = getDisplayValue(viewer, userId, user.commentsCount || 0, privacySettings.profile.commentsCount, 'комм. скрыты');
        
        const displayTags = canViewData(viewer, userId, 'tags', privacySettings.profile.tags) 
            ? (user.tags || ['Python', 'C++']).map(tag => `<span class="profile-tag">${tag}</span>`).join('')
            : '<span class="privacy-hidden-value">навыки скрыты</span>';
        
        const userPosts = [];
        if (canViewData(viewer, userId, 'posts', PRIVACY_LEVELS.PUBLIC)) {
            for (const tab in posts) {
                posts[tab].forEach(post => {
                    if (post.userId === userId) {
                        userPosts.push({
                            ...post,
                            tab: tab
                        });
                    }
                });
            }
        }
        
        content.innerHTML = `
            <div class="user-profile-full">
                <div class="profile-cover">
                    <div class="profile-avatar-large" style="background-color: ${user.avatarColor}">
                        ${user.isImageAvatar ? 
                            `<img src="${user.avatar}" alt="${user.name}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : 
                            user.avatar
                        }
                    </div>
                    <h2>${user.name}</h2>
                    <div class="profile-badge ${user.email?.includes('prof') ? 'teacher' : 'student'}">
                        ${user.email?.includes('prof') ? '<i class="fa-solid fa-chalkboard-user"></i> Преподаватель' : '<i class="fa-solid fa-graduation-cap"></i> Студент'}
                    </div>
                    ${userId !== viewer?.id && privacySettings.profile.rating === PRIVACY_LEVELS.PUBLIC ? 
                        '<div class="privacy-badge"><i class="fa-solid fa-chart-line"></i> Участвует в рейтинге</div>' : ''
                    }
                </div>
                
                <div class="profile-info-section">
                    <div class="profile-info-item">
                        <i class="fa-regular fa-envelope"></i>
                        <span>${displayEmail}</span>
                    </div>
                    <div class="profile-info-item">
                        <i class="fa-regular fa-building"></i>
                        <span>${displayGroup}</span>
                    </div>
                    <div class="profile-info-item">
                        <i class="fa-regular fa-calendar"></i>
                        <span>На сайте с ${displayRegistered}</span>
                    </div>
                </div>
                
                <div class="profile-stats-grid">
                    <div class="profile-stat-card">
                        <div class="profile-stat-value">${displayRating}</div>
                        <div class="profile-stat-label">Рейтинг</div>
                    </div>
                    <div class="profile-stat-card">
                        <div class="profile-stat-value">${displayPostsCount}</div>
                        <div class="profile-stat-label">Постов</div>
                    </div>
                    <div class="profile-stat-card">
                        <div class="profile-stat-value">${displayCommentsCount}</div>
                        <div class="profile-stat-label">Комментариев</div>
                    </div>
                </div>
                
                ${user.tags ? `
                    <div class="profile-section">
                        <h4><i class="fa-regular fa-star"></i> Навыки и интересы</h4>
                        <div class="profile-tags">
                            ${displayTags}
                        </div>
                    </div>
                ` : ''}
                
                ${userPosts.length > 0 ? `
                    <div class="profile-section">
                        <h4><i class="fa-regular fa-pen-to-square"></i> Последние посты</h4>
                        <div class="profile-posts">
                            ${userPosts.slice(0, 3).map(post => `
                                <div class="profile-post">
                                    <p>${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}</p>
                                    <div class="profile-post-meta">
                                        <span><i class="fa-regular fa-thumbs-up"></i> ${post.likes}</span>
                                        <span><i class="fa-regular fa-comment"></i> ${post.comments.length}</span>
                                        <span>${post.time}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : userPosts.length === 0 && canViewData(viewer, userId, 'posts', PRIVACY_LEVELS.PUBLIC) ? `
                    <div class="profile-section">
                        <p style="color: #5C677D; text-align: center;">Пользователь пока не создал постов</p>
                    </div>
                ` : ''}
                
                ${currentUser && currentUser.id !== userId && canViewData(viewer, userId, 'email', privacySettings.profile.email) ? `
                    <button class="auth-btn start-chat-btn" data-user-id="${userId}" style="margin-top: 20px;">
                        <i class="fa-regular fa-message"></i> Написать сообщение
                    </button>
                ` : ''}
            </div>
        `;
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function renderCalendar() {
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
                    <h2><i class="fa-regular fa-calendar"></i> ${getMonthName(month)} ${year}</h2>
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
                            const displayTime = e.time && validateTime(e.time) ? e.time : 'в течение дня';
                            return `<div class="day-event" style="background-color: ${e.color || '#0353A4'}; padding: 8px 6px; margin-bottom: 4px; font-size: 12px; border-radius: 8px; cursor: pointer;" title="${e.title} (${displayTime})" data-event-id="${e.id}">
                                <i class="fa-regular fa-calendar-check" style="margin-right: 4px;"></i>
                                ${e.title.length > 20 ? e.title.substring(0, 18) + '...' : e.title}
                                ${e.time && validateTime(e.time) ? `<span style="opacity: 0.8; margin-left: 4px;">${e.time}</span>` : ''}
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
                    <h3><i class="fa-regular fa-list"></i> Все события ${getMonthNameGenitive(month)} ${year}</h3>
                    <div class="events-list">
                        ${calendarEvents.filter(e => e.month === month && e.year === year).sort((a, b) => a.day - b.day).map(e => `
                            <div class="event-list-item" data-event-id="${e.id}" style="cursor: pointer;">
                                <div class="event-list-date" style="background-color: ${e.color || '#023E7D'};">${e.day} ${getMonthNameGenitive(month)}</div>
                                <div class="event-list-info">
                                    <div class="event-list-title">${e.title}</div>
                                    <div class="event-list-meta">
                                        <span><i class="fa-regular fa-clock"></i> ${e.time && validateTime(e.time) ? e.time : 'в течение дня'}</span>
                                        <span><i class="fa-regular fa-location-dot"></i> ${e.location || 'не указано'}</span>
                                    </div>
                                </div>
                                <div class="event-list-delete" title="Удалить событие" data-event-id="${e.id}">
                                    <i class="fa-regular fa-trash-can"></i>
                                </div>
                            </div>
                        `).join('')}
                        ${calendarEvents.filter(e => e.month === month && e.year === year).length === 0 
                            ? '<p style="color: #5C677D; text-align: center; padding: 20px;">Нет событий на этот месяц</p>' 
                            : ''}
                    </div>
                </div>
            </div>
        `;
    }

       function renderProfile() {
        if (!currentUser) {
            alert('Войдите, чтобы просмотреть личный кабинет');
            navigateTo('home');
            return;
        }

        // Получаем посты пользователя
        const userPosts = [];
        for (const tab in posts) {
            posts[tab].forEach(post => {
                if (post.userId === currentUser.id) {
                    userPosts.push({
                        ...post,
                        tab: tab
                    });
                }
            });
        }

        // Получаем комментарии пользователя
        const userComments = [];
        for (const tab in posts) {
            posts[tab].forEach(post => {
                post.comments.forEach(comment => {
                    if (comment.userId === currentUser.id) {
                        userComments.push({
                            ...comment,
                            postId: post.id,
                            postTab: tab,
                            postContent: post.content.substring(0, 50) + (post.content.length > 50 ? '...' : '')
                        });
                    }
                });
            });
        }

        // Сортируем по времени (новые сверху)
        userPosts.sort((a, b) => {
            if (a.time === 'только что') return -1;
            if (b.time === 'только что') return 1;
            return 0;
        });

        userComments.sort((a, b) => {
            if (a.time === 'только что') return -1;
            if (b.time === 'только что') return 1;
            return 0;
        });

        return `
            <div class="profile-page">
                <div class="profile-header">
                    <button class="back-btn" id="backFromProfile"><i class="fa-solid fa-arrow-left"></i> На главную</button>
                </div>

                <div class="profile-content">
                    <!-- Левая колонка - информация о пользователе -->
                    <div class="profile-left">
                        <div class="profile-card">
                            <div class="profile-avatar-wrapper">
                                <div class="profile-avatar-large" style="background-color: ${currentUser.avatarColor}">
                                    ${currentUser.isImageAvatar ? 
                                        `<img src="${currentUser.avatar}" alt="${currentUser.name}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : 
                                        currentUser.avatar
                                    }
                                </div>
                                <button class="edit-avatar-btn" id="editProfileBtn">
                                    <i class="fa-solid fa-camera"></i>
                                </button>
                            </div>
                            
                            <h1 class="profile-name">${currentUser.name}</h1>
                            
                            <div class="profile-badges">
                                <span class="profile-badge ${currentUser.email?.includes('prof') ? 'teacher' : 'student'}">
                                    ${currentUser.email?.includes('prof') ? 
                                        '<i class="fa-solid fa-chalkboard-user"></i> Преподаватель' : 
                                        '<i class="fa-solid fa-graduation-cap"></i> Студент'}
                                </span>
                                <span class="profile-badge rating">
                                    <i class="fa-regular fa-star"></i> Рейтинг: ${currentUser.rating || 0}
                                </span>
                            </div>

                            <div class="profile-info-list">
                                <div class="profile-info-item">
                                    <i class="fa-regular fa-envelope"></i>
                                    <span>${currentUser.email}</span>
                                </div>
                                <div class="profile-info-item">
                                    <i class="fa-regular fa-building"></i>
                                    <span>${currentUser.group || 'Группа не указана'}</span>
                                </div>
                                <div class="profile-info-item">
                                    <i class="fa-regular fa-calendar"></i>
                                    <span>${currentUser.course || 'Курс не указан'}</span>
                                </div>
                                <div class="profile-info-item">
                                    <i class="fa-regular fa-clock"></i>
                                    <span>На сайте с ${currentUser.registeredAt || '2024'}</span>
                                </div>
                            </div>

                            <div class="profile-stats-grid">
                                <div class="profile-stat-item">
                                    <div class="profile-stat-value">${userPosts.length}</div>
                                    <div class="profile-stat-label">Постов</div>
                                </div>
                                <div class="profile-stat-item">
                                    <div class="profile-stat-value">${userComments.length}</div>
                                    <div class="profile-stat-label">Комментариев</div>
                                </div>
                                <div class="profile-stat-item">
                                    <div class="profile-stat-value">${currentUser.rating || 0}</div>
                                    <div class="profile-stat-label">Рейтинг</div>
                                </div>
                            </div>

                            ${currentUser.tags && currentUser.tags.length > 0 ? `
                                <div class="profile-tags-section">
                                    <h3><i class="fa-regular fa-star"></i> Навыки и интересы</h3>
                                    <div class="profile-tags">
                                        ${currentUser.tags.map(tag => `<span class="profile-tag">${tag}</span>`).join('')}
                                    </div>
                                </div>
                            ` : ''}

                            <button class="privacy-profile-btn" id="privacySettingsProfileBtn">
                                <i class="fa-solid fa-shield-halved"></i> Настройки приватности
                            </button>

                            <button class="profile-edit-btn" id="editProfileFullBtn">
                                <i class="fa-regular fa-pen-to-square"></i> Редактировать профиль
                            </button>
                            
                           <button class="profile-logout-btn" id="logoutFromProfile">
    Выйти
</button>
                        </div>
                    </div>

                    <!-- Правая колонка - активность пользователя -->
                    <div class="profile-right">
                        <div class="profile-tabs">
                            <button class="profile-tab active" data-tab="posts">
                                <i class="fa-regular fa-pen-to-square"></i> Мои посты (${userPosts.length})
                            </button>
                            <button class="profile-tab" data-tab="comments">
                                <i class="fa-regular fa-comment"></i> Мои комментарии (${userComments.length})
                            </button>
                        </div>

                        <div class="profile-tab-content active" id="profilePostsTab">
                            ${userPosts.length === 0 ? `
                                <div class="profile-empty">
                                    <i class="fa-regular fa-pen-to-square"></i>
                                    <h3>У вас пока нет постов</h3>
                                    <p>Опубликуйте что-нибудь на главной странице</p>
                                    <button class="auth-btn" id="writePostFromProfile" style="width: auto; padding: 10px 24px; margin-top: 16px;">
                                        <i class="fa-regular fa-paper-plane"></i> Написать пост
                                    </button>
                                </div>
                            ` : `
                                <div class="profile-posts-list">
                                    ${userPosts.map(post => `
                                        <div class="profile-post-card" data-post-id="${post.id}" data-post-tab="${post.tab}">
                                            <div class="profile-post-header">
                                                <span class="profile-post-category" style="background: ${post.tab === 'Учебное' ? '#0353A4' : post.tab === 'Тусовка' ? '#FF8585' : '#0466C8'}">
                                                    ${post.tab}
                                                </span>
                                                <span class="profile-post-time">${post.time}</span>
                                            </div>
                                            <p class="profile-post-content">${post.content}</p>
                                            <div class="profile-post-stats">
                                                <span><i class="fa-regular fa-thumbs-up"></i> ${post.likes}</span>
                                                <span><i class="fa-regular fa-comment"></i> ${post.comments.length}</span>
                                            </div>
                                            <div class="profile-post-actions">
                                                <button class="profile-post-btn view-post-btn" data-post-id="${post.id}" data-post-tab="${post.tab}">
                                                    <i class="fa-regular fa-eye"></i> Просмотр
                                                </button>
                                                <button class="profile-post-btn delete-post-btn" data-post-id="${post.id}" data-post-tab="${post.tab}">
                                                    <i class="fa-regular fa-trash-can"></i> Удалить
                                                </button>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            `}
                        </div>

                        <div class="profile-tab-content" id="profileCommentsTab">
                            ${userComments.length === 0 ? `
                                <div class="profile-empty">
                                    <i class="fa-regular fa-comment"></i>
                                    <h3>У вас пока нет комментариев</h3>
                                    <p>Оставьте комментарий под постом</p>
                                </div>
                            ` : `
                                <div class="profile-comments-list">
                                    ${userComments.map(comment => `
                                        <div class="profile-comment-card">
                                            <div class="profile-comment-header">
                                                <span class="profile-comment-time">${comment.time}</span>
                                            </div>
                                            <p class="profile-comment-text">${comment.text}</p>
                                            <div class="profile-comment-meta">
                                                <span><i class="fa-regular fa-heart"></i> ${comment.likes}</span>
                                                <span>на пост: "${comment.postContent}"</span>
                                            </div>
                                            <div class="profile-comment-actions">
                                                <button class="profile-comment-btn view-post-btn" data-post-id="${comment.postId}" data-post-tab="${comment.postTab}">
                                                    <i class="fa-regular fa-eye"></i> Перейти к посту
                                                </button>
                                                <button class="profile-comment-btn delete-comment-btn" data-post-id="${comment.postId}" data-post-tab="${comment.postTab}" data-comment-id="${comment.id}">
                                                    <i class="fa-regular fa-trash-can"></i> Удалить
                                                </button>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ==================== НАВИГАЦИЯ ====================
       // ==================== НАВИГАЦИЯ ====================
    function navigateTo(page, activeTab = 'Учебное') {
        navItems.forEach(item => item.classList.toggle('active', item.dataset.page === page));
        
        if (page === 'home') {
            dynamicDiv.innerHTML = renderHome(activeTab);
            
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.addEventListener('click', (e) => navigateTo('home', e.currentTarget.dataset.tab));
            });

            const calendarWidget = document.getElementById('calendarWidget');
            if (calendarWidget) {
                calendarWidget.replaceWith(calendarWidget.cloneNode(true));
                const newCalendarWidget = document.getElementById('calendarWidget');
                newCalendarWidget.addEventListener('click', (e) => {
                    if (e.target.closest('.event-list-delete')) return;
                    e.stopPropagation();
                    navigateTo('calendar');
                });
            }

            const publishBtn = document.getElementById('publishPostBtn');
            const newPostInput = document.getElementById('newPostInput');
            const currentTab = document.querySelector('.tab-btn.active')?.dataset.tab || 'Учебное';
            
            if (publishBtn && newPostInput) {
                publishBtn.addEventListener('click', () => {
                    const content = newPostInput.value.trim();
                    if (content) {
                        if (addPost(currentTab, content)) {
                            newPostInput.value = '';
                            navigateTo('home', currentTab);
                        }
                    } else {
                        alert('Введите текст поста');
                    }
                });
            }

            document.querySelectorAll('.like-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const postId = btn.dataset.postId;
                    const postTab = btn.dataset.postTab;
                    if (postId && postTab && toggleLike(postId, postTab)) {
                        navigateTo('home', postTab);
                    }
                });
            });

            document.querySelectorAll('.comment-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const postId = btn.dataset.postId;
                    const postTab = btn.dataset.postTab;
                    if (postId && postTab) {
                        openCommentsModal(postId, postTab);
                    }
                });
            });

            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', logout);
            }

            const privacySettingsBtn = document.getElementById('privacySettingsBtn');
            if (privacySettingsBtn) {
                privacySettingsBtn.addEventListener('click', openPrivacySettings);
            }

            const editProfileBtn = document.getElementById('editProfileBtn');
            if (editProfileBtn) {
                editProfileBtn.addEventListener('click', openEditProfileModal);
            }

            const loginBtnGuest = document.getElementById('loginBtnGuest');
            if (loginBtnGuest) {
                loginBtnGuest.addEventListener('click', () => {
                    const modal = document.getElementById('authModal');
                    const loginForm = document.getElementById('loginForm');
                    const registerForm = document.getElementById('registerForm');
                    const modalTitle = document.getElementById('modalTitle');
                    
                    loginForm.classList.add('active');
                    registerForm.classList.remove('active');
                    modalTitle.textContent = 'Вход';
                    
                    modal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                });
            }

            const registerBtnGuest = document.getElementById('registerBtnGuest');
            if (registerBtnGuest) {
                registerBtnGuest.addEventListener('click', () => {
                    const modal = document.getElementById('authModal');
                    const loginForm = document.getElementById('loginForm');
                    const registerForm = document.getElementById('registerForm');
                    const modalTitle = document.getElementById('modalTitle');
                    
                    loginForm.classList.remove('active');
                    registerForm.classList.add('active');
                    modalTitle.textContent = 'Регистрация';
                    
                    modal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                });
            }

        } else if (page === 'profile') {
            if (!currentUser) {
                navigateTo('home');
                return;
            }
            
            dynamicDiv.innerHTML = renderProfile();
            
            // Кнопка "На главную"
            const backFromProfile = document.getElementById('backFromProfile');
            if (backFromProfile) {
                backFromProfile.addEventListener('click', () => navigateTo('home'));
            }
            
            // Кнопки редактирования профиля
            const editProfileBtn = document.getElementById('editProfileBtn');
            if (editProfileBtn) {
                editProfileBtn.addEventListener('click', openEditProfileModal);
            }
            
            const editProfileFullBtn = document.getElementById('editProfileFullBtn');
            if (editProfileFullBtn) {
                editProfileFullBtn.addEventListener('click', openEditProfileModal);
            }
            
            // Кнопка настроек приватности
            const privacySettingsProfileBtn = document.getElementById('privacySettingsProfileBtn');
            if (privacySettingsProfileBtn) {
                privacySettingsProfileBtn.addEventListener('click', openPrivacySettings);
            }
            
            // Кнопка выхода
            const logoutFromProfile = document.getElementById('logoutFromProfile');
            if (logoutFromProfile) {
                logoutFromProfile.addEventListener('click', logout);
            }
            
            // ИСПРАВЛЕННАЯ КНОПКА "Написать пост"
            const writePostBtn = document.getElementById('writePostFromProfile');
            if (writePostBtn) {
                writePostBtn.addEventListener('click', function() {
                    navigateTo('home');
                });
            }
            
            // Переключение табов
            const profileTabs = document.querySelectorAll('.profile-tab');
            profileTabs.forEach(tab => {
                tab.addEventListener('click', function() {
                    // Убираем активный класс у всех табов и контента
                    document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
                    document.querySelectorAll('.profile-tab-content').forEach(c => c.classList.remove('active'));
                    
                    // Активируем текущий таб
                    this.classList.add('active');
                    const tabName = this.dataset.tab;
                    const contentId = `profile${tabName === 'posts' ? 'Posts' : 'Comments'}Tab`;
                    const contentElement = document.getElementById(contentId);
                    if (contentElement) {
                        contentElement.classList.add('active');
                    }
                });
            });
            
            // Просмотр поста
            const viewPostBtns = document.querySelectorAll('.view-post-btn');
            viewPostBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const postId = btn.dataset.postId;
                    const postTab = btn.dataset.postTab;
                    if (postId && postTab) {
                        navigateTo('home', postTab);
                        setTimeout(() => {
                            const postElement = document.querySelector(`[data-post-id="${postId}"]`);
                            if (postElement) {
                                postElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                postElement.style.animation = 'highlight 1s ease';
                                setTimeout(() => {
                                    postElement.style.animation = '';
                                }, 1000);
                            }
                        }, 300);
                    }
                });
            });
            
            // Удаление поста
            const deletePostBtns = document.querySelectorAll('.delete-post-btn');
            deletePostBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const postId = btn.dataset.postId;
                    const postTab = btn.dataset.postTab;
                    
                    if (confirm('Удалить этот пост? Это действие нельзя отменить.')) {
                        if (deletePost(postId, postTab)) {
                            navigateTo('profile');
                        }
                    }
                });
            });
            
            // Удаление комментария
            const deleteCommentBtns = document.querySelectorAll('.delete-comment-btn');
            deleteCommentBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const postId = btn.dataset.postId;
                    const postTab = btn.dataset.postTab;
                    const commentId = btn.dataset.commentId;
                    
                    if (confirm('Удалить этот комментарий?')) {
                        if (deleteComment(postId, postTab, commentId)) {
                            navigateTo('profile');
                        }
                    }
                });
            });

        } else if (page === 'calendar') {
            dynamicDiv.innerHTML = renderCalendar();
            
            document.getElementById('prevMonthBtn')?.addEventListener('click', () => {
                currentDate.setMonth(currentDate.getMonth() - 1);
                navigateTo('calendar');
            });

            document.getElementById('nextMonthBtn')?.addEventListener('click', () => {
                currentDate.setMonth(currentDate.getMonth() + 1);
                navigateTo('calendar');
            });

            document.getElementById('todayBtn')?.addEventListener('click', () => {
                currentDate = new Date(2026, 2, 1);
                navigateTo('calendar');
            });

            document.getElementById('backToHome')?.addEventListener('click', () => navigateTo('home'));

            document.querySelectorAll('.calendar-day').forEach(day => {
                day.addEventListener('click', (e) => {
                    if (e.target.closest('.day-event')) return;

                    const dayNum = parseInt(day.dataset.day);
                    const month = parseInt(day.dataset.month);
                    const year = parseInt(day.dataset.year);

                    const eventModal = document.getElementById('eventModal');
                    document.getElementById('eventDate').value = `${dayNum}.${month + 1}.${year}`;
                    document.getElementById('eventTitle').value = '';
                    document.getElementById('eventTime').value = '';
                    document.getElementById('eventLocation').value = '';
                    
                    eventModal.dataset.day = dayNum;
                    eventModal.dataset.month = month;
                    eventModal.dataset.year = year;
                    delete eventModal.dataset.editId;
                    
                    const submitBtn = eventModal.querySelector('button[type="submit"]');
                    submitBtn.textContent = 'Добавить событие';
                    
                    eventModal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                });
            });

            document.querySelectorAll('.day-event[data-event-id]').forEach(eventEl => {
                eventEl.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const eventId = eventEl.dataset.eventId;
                    showEventDetails(eventId);
                });
            });

            document.querySelectorAll('.event-list-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    if (!e.target.closest('.event-list-delete')) {
                        const eventId = item.dataset.eventId;
                        showEventDetails(eventId);
                    }
                });
            });

            document.querySelectorAll('.event-list-delete').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const eventItem = btn.closest('.event-list-item');
                    const eventId = eventItem.dataset.eventId;
                    if (confirm('Удалить это событие?')) {
                        deleteCalendarEvent(eventId);
                        navigateTo('calendar');
                    }
                });
            });

        } else if (page === 'vacancies') {
            dynamicDiv.innerHTML = renderVacancies();
            document.getElementById('backToHome')?.addEventListener('click', () => navigateTo('home'));
            
        } else if (page === 'projects') {
            dynamicDiv.innerHTML = renderProjects();
            document.getElementById('backToHome')?.addEventListener('click', () => navigateTo('home'));
            
        } else if (page === 'people') {
            dynamicDiv.innerHTML = renderPeople();
            
            document.getElementById('backToHome')?.addEventListener('click', () => navigateTo('home'));
            
            const searchInput = document.getElementById('peopleSearchInput');
            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    filterPeople(e.target.value);
                });
            }
            
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    filterPeople(searchInput?.value || '', btn.dataset.filter);
                });
            });
            
            document.querySelectorAll('.view-profile-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const userId = btn.dataset.userId;
                    showUserProfile(userId);
                });
            });
            
            document.querySelectorAll('.people-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    if (!e.target.closest('button')) {
                        const userId = card.dataset.userId;
                        showUserProfile(userId);
                    }
                });
            });
            
            const closeUserProfileBtn = document.getElementById('closeUserProfileBtn');
            if (closeUserProfileBtn) {
                closeUserProfileBtn.addEventListener('click', () => {
                    document.getElementById('userProfileModal').classList.remove('active');
                    document.body.style.overflow = '';
                });
            }
            
            document.getElementById('userProfileModal')?.addEventListener('click', (e) => {
                if (e.target === document.getElementById('userProfileModal')) {
                    document.getElementById('userProfileModal').classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        }
    }

    // ==================== ФИЛЬТРАЦИЯ ЛЮДЕЙ ====================
    function filterPeople(searchTerm = '', filter = 'all') {
        const allUsers = users.map(user => ({
            id: user.id,
            name: user.name,
            role: user.course || 'Студент',
            department: user.group || 'Не указана',
            avatar: user.avatar,
            avatarColor: user.avatarColor,
            isImageAvatar: user.isImageAvatar || false,
            rating: user.rating || 0,
            postsCount: user.postsCount || 0,
            commentsCount: user.commentsCount || 0,
            registeredAt: user.registeredAt || '2024-01-01',
            type: user.email?.includes('prof') ? 'Преподаватель' : 'Студент',
            email: user.email,
            tags: user.tags || ['Python', 'C++'],
            privacySettings: user.privacySettings || {
                profile: { ...DEFAULT_PRIVACY_SETTINGS.profile },
                activity: { ...DEFAULT_PRIVACY_SETTINGS.activity }
            }
        }));

        let filtered = allUsers;
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(user => 
                user.name.toLowerCase().includes(term) ||
                (canViewData(currentUser, user.id, 'group', user.privacySettings.profile.group) && 
                 user.department.toLowerCase().includes(term)) ||
                user.role.toLowerCase().includes(term) ||
                (canViewData(currentUser, user.id, 'tags', user.privacySettings.profile.tags) && 
                 user.tags.some(tag => tag.toLowerCase().includes(term)))
            );
        }
        
        if (filter === 'student') {
            filtered = filtered.filter(user => user.type === 'Студент');
        } else if (filter === 'teacher') {
            filtered = filtered.filter(user => user.type === 'Преподаватель');
        } else if (filter === 'popular') {
            filtered = [...filtered].sort((a, b) => b.rating - a.rating);
        }
        
        const grid = document.getElementById('peopleGrid');
        if (grid) {
            grid.innerHTML = renderPeopleCards(filtered);
            
            grid.querySelectorAll('.view-profile-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const userId = btn.dataset.userId;
                    showUserProfile(userId);
                });
            });
            
            grid.querySelectorAll('.people-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    if (!e.target.closest('button')) {
                        const userId = card.dataset.userId;
                        showUserProfile(userId);
                    }
                });
            });
        }
    }

    // ==================== АВТОРИЗАЦИЯ ====================
    const modal = document.getElementById('authModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const modalTitle = document.getElementById('modalTitle');
    const toggleAuthText = document.getElementById('toggleAuthText');

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    loginBtn.addEventListener('click', () => {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        modalTitle.textContent = 'Вход';
        toggleAuthText.innerHTML = 'Нет аккаунта? <a href="#" id="toggleAuthLink">Зарегистрироваться</a>';
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    closeModalBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    function showLoginForm() {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        modalTitle.textContent = 'Вход';
        toggleAuthText.innerHTML = 'Нет аккаунта? <a href="#" id="toggleAuthLink">Зарегистрироваться</a>';
    }

    function showRegisterForm() {
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        modalTitle.textContent = 'Регистрация';
        toggleAuthText.innerHTML = 'Уже есть аккаунт? <a href="#" id="toggleAuthLink">Войти</a>';
    }

    document.addEventListener('click', function(e) {
        if (e.target && e.target.id === 'toggleAuthLink') {
            e.preventDefault();
            
            if (loginForm.classList.contains('active')) {
                showRegisterForm();
            } else {
                showLoginForm();
            }
        }
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        if (!email || !password) {
            alert('Заполните все поля');
            return;
        }
        
        const result = loginUser(email, password);
        
        if (result.success) {
            alert(`Добро пожаловать, ${result.user.name}!`);
            closeModal();
            updateUIForLoggedUser();
            navigateTo('home');
        } else {
            alert(result.message);
        }
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const group = document.getElementById('registerGroup').value;
        const course = document.getElementById('registerCourse').value;
        const password = document.getElementById('registerPassword').value;
        const confirm = document.getElementById('registerConfirmPassword').value;
        
        if (!name || !email || !password || !confirm) {
            alert('Заполните все поля');
            return;
        }
        if (password !== confirm) {
            alert('Пароли не совпадают');
            return;
        }
        if (password.length < 6) {
            alert('Пароль должен быть минимум 6 символов');
            return;
        }
        
        const result = registerUser(name, email, password, group, course);
        
        if (result.success) {
            alert(`Регистрация выполнена! Добро пожаловать, ${name}`);
            closeModal();
            updateUIForLoggedUser();
            navigateTo('home');
        } else {
            alert(result.message);
        }
    });

    // ==================== ОБРАБОТЧИКИ СОБЫТИЙ ====================
    document.getElementById('eventForm')?.addEventListener('submit', (e) => {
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
                if (document.querySelector('.calendar-page')) navigateTo('calendar');
            }
        } else {
            const result = addCalendarEvent(day, month, year, title, time, location);
            if (result) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
                document.getElementById('eventForm').reset();
                if (document.querySelector('.calendar-page')) navigateTo('calendar');
            }
        }
    });

    document.getElementById('closeEventModalBtn')?.addEventListener('click', () => {
        const modal = document.getElementById('eventModal');
        modal.classList.remove('active');
        document.body.style.overflow = '';
        document.getElementById('eventForm').reset();
        delete modal.dataset.editId;
        const submitBtn = modal.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Добавить событие';
    });

    document.getElementById('eventModal')?.addEventListener('click', (e) => {
        if (e.target === document.getElementById('eventModal')) {
            const modal = document.getElementById('eventModal');
            modal.classList.remove('active');
            document.body.style.overflow = '';
            document.getElementById('eventForm').reset();
            delete modal.dataset.editId;
            const submitBtn = modal.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Добавить событие';
        }
    });

    const eventViewModal = document.getElementById('eventViewModal');
    const closeEventViewModalBtn = document.getElementById('closeEventViewModalBtn');
    const editEventBtn = document.getElementById('editEventBtn');
    const deleteEventBtn = document.getElementById('deleteEventBtn');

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
        const event = calendarEvents.find(e => e.id === eventId);
        
        if (event) {
            eventViewModal.classList.remove('active');
            
            const eventModal = document.getElementById('eventModal');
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
            if (document.querySelector('.calendar-page')) navigateTo('calendar');
        }
    });

    // ==================== КОММЕНТАРИИ ====================
    const commentsModal = document.getElementById('commentsModal');
    const closeCommentsModalBtn = document.getElementById('closeCommentsModalBtn');
    const commentForm = document.getElementById('commentForm');
    const commentInput = document.getElementById('commentInput');

    closeCommentsModalBtn?.addEventListener('click', () => {
        commentsModal.classList.remove('active');
        document.body.style.overflow = '';
    });

    commentsModal?.addEventListener('click', (e) => {
        if (e.target === commentsModal) {
            commentsModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    commentForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const text = commentInput.value.trim();
        if (!text) return;
        
        const postId = commentsModal.dataset.postId;
        const postTab = commentsModal.dataset.postTab;
        
        if (postId && postTab && addComment(postId, postTab, text)) {
            commentInput.value = '';
            
            if (commentsModal.renderComments) {
                commentsModal.renderComments();
            }
            
            if (document.querySelector('.main-grid')) {
                navigateTo('home', postTab);
            }
        }
    });

    document.getElementById('commentsList')?.addEventListener('click', (e) => {
        const likeBtn = e.target.closest('.comment-like');
        if (!likeBtn) return;
        
        e.preventDefault();
        
        const commentId = likeBtn.dataset.commentId;
        const postId = commentsModal.dataset.postId;
        const postTab = commentsModal.dataset.postTab;
        
        if (likeBtn.classList.contains('delete-comment')) {
            pendingDelete = {
                postId: postId,
                postTab: postTab,
                commentId: commentId
            };
            
            const confirmModal = document.getElementById('confirmModal');
            confirmModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            if (commentId && postId && postTab) {
                if (toggleCommentLike(postId, postTab, commentId)) {
                    if (commentsModal.renderComments) {
                        commentsModal.renderComments();
                    }
                    if (document.querySelector('.main-grid')) {
                        navigateTo('home', postTab);
                    }
                }
            }
        }
    });

    // ==================== ОБРАБОТЧИКИ ПОДТВЕРЖДЕНИЯ УДАЛЕНИЯ ====================
    function closeConfirmModal() {
        const confirmModal = document.getElementById('confirmModal');
        if (confirmModal) {
            confirmModal.classList.remove('active');
        }
        document.body.style.overflow = '';
        pendingDelete = {
            postId: null,
            postTab: null,
            commentId: null
        };
    }

    document.addEventListener('click', function(e) {
        if (e.target.closest('#closeConfirmModalBtn')) {
            e.preventDefault();
            closeConfirmModal();
        }
        
        if (e.target.classList.contains('modal-overlay') && e.target.id === 'confirmModal') {
            closeConfirmModal();
        }
        
        if (e.target.closest('#confirmDeleteBtn')) {
            e.preventDefault();
            if (pendingDelete.postId && pendingDelete.postTab && pendingDelete.commentId) {
                if (deleteComment(pendingDelete.postId, pendingDelete.postTab, pendingDelete.commentId)) {
                    if (commentsModal && commentsModal.renderComments) {
                        commentsModal.renderComments();
                    }
                    if (document.querySelector('.main-grid')) {
                        navigateTo('home', pendingDelete.postTab);
                    }
                    showNotification('Комментарий удален', 'success');
                }
            }
            closeConfirmModal();
        }
        
        if (e.target.closest('#cancelDeleteBtn')) {
            e.preventDefault();
            closeConfirmModal();
        }
    });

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

    // ==================== ОБРАБОТЧИКИ ПРИВАТНОСТИ ====================
    document.addEventListener('click', function(e) {
        if (e.target.closest('#privacySettingsBtn') || e.target.closest('#privacySettingsProfileBtn')) {
            e.preventDefault();
            openPrivacySettings();
        }
        
        if (e.target.closest('#closePrivacyModalBtn')) {
            document.getElementById('privacyModal').classList.remove('active');
            document.body.style.overflow = '';
        }
        
        if (e.target.classList.contains('modal-overlay') && e.target.id === 'privacyModal') {
            document.getElementById('privacyModal').classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    document.getElementById('savePrivacySettings')?.addEventListener('click', function(e) {
        e.preventDefault();
        savePrivacySettings();
    });

    document.getElementById('resetPrivacySettings')?.addEventListener('click', function(e) {
        e.preventDefault();
        if (!currentUser) return;
        
        document.getElementById('privacyEmail').value = PRIVACY_LEVELS.INSTITUTE;
        document.getElementById('privacyGroup').value = PRIVACY_LEVELS.INSTITUTE;
        document.getElementById('privacyCourse').value = PRIVACY_LEVELS.INSTITUTE;
        document.getElementById('privacyTags').value = PRIVACY_LEVELS.PUBLIC;
        document.getElementById('privacyRating').value = PRIVACY_LEVELS.PUBLIC;
        document.getElementById('privacyRegistered').value = PRIVACY_LEVELS.PUBLIC;
        document.getElementById('privacyPostsCount').value = PRIVACY_LEVELS.PUBLIC;
        document.getElementById('privacyCommentsCount').value = PRIVACY_LEVELS.PUBLIC;
        
        showNotification('Настройки сброшены до стандартных', 'info');
    });

    // ==================== ЗАПУСК ====================
    navItems.forEach(item => item.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(item.dataset.page);
    }));
    
    logoHome.addEventListener('click', () => navigateTo('home'));
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modals = [
                { element: document.getElementById('confirmModal'), closeFunc: closeConfirmModal },
                { element: modal, closeFunc: closeModal },
                { element: commentsModal, closeFunc: () => {
                    commentsModal.classList.remove('active');
                    document.body.style.overflow = '';
                }},
                { element: document.getElementById('eventModal'), closeFunc: () => {
                    const eventModal = document.getElementById('eventModal');
                    eventModal.classList.remove('active');
                    document.body.style.overflow = '';
                    document.getElementById('eventForm').reset();
                    delete eventModal.dataset.editId;
                    const submitBtn = eventModal.querySelector('button[type="submit"]');
                    submitBtn.textContent = 'Добавить событие';
                }},
                { element: eventViewModal, closeFunc: () => {
                    eventViewModal.classList.remove('active');
                    document.body.style.overflow = '';
                }},
                { element: document.getElementById('editProfileModal'), closeFunc: () => {
                    document.getElementById('editProfileModal').classList.remove('active');
                    document.body.style.overflow = '';
                }},
                { element: document.getElementById('userProfileModal'), closeFunc: () => {
                    document.getElementById('userProfileModal').classList.remove('active');
                    document.body.style.overflow = '';
                }},
                { element: document.getElementById('privacyModal'), closeFunc: () => {
                    document.getElementById('privacyModal').classList.remove('active');
                    document.body.style.overflow = '';
                }}
            ];
            
            for (const modal of modals) {
                if (modal.element && modal.element.classList.contains('active')) {
                    modal.closeFunc();
                    break;
                }
            }
        }
    });

    // ==================== УВЕДОМЛЕНИЯ ====================
    function showNotification(message, type = 'info') {
        // Удаляем существующее уведомление, если оно есть
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Создаем новое уведомление
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fa-regular ${type === 'success' ? 'fa-circle-check' : 'fa-circle-info'}"></i>
            <span>${message}</span>
        `;
        
        // Стили для уведомления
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
        
        // Автоматически удаляем через 3 секунды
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

    // Инициализация
    loadUsers();
    loadCurrentUser();
    loadEvents();
    navigateTo('home');
})();