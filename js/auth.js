// ==================== АВТОРИЗАЦИЯ ====================

const Auth = (function() {
    // Регистрация нового пользователя
    function registerUser(name, email, password, group, course) {
        const users = AppData.getUsers();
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
            avatarColor: AppData.getRandomColor(),
            isImageAvatar: false,
            rating: 0,
            registeredAt: new Date().toISOString().split('T')[0],
            postsCount: 0,
            commentsCount: 0,
            tags: []
        };

        users.push(newUser);
        AppData.saveUsers();
        
        const currentUser = { ...newUser };
        delete currentUser.password;
        AppData.setCurrentUser(currentUser);
        AppData.saveCurrentUser();
        
        return { success: true, user: currentUser };
    }

    // Вход пользователя
    function loginUser(email, password) {
        const users = AppData.getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            const currentUser = { ...user };
            delete currentUser.password;
            AppData.setCurrentUser(currentUser);
            AppData.saveCurrentUser();
            return { success: true, user: currentUser };
        } else {
            return { success: false, message: 'Неверный email или пароль' };
        }
    }

    // Выход из системы
    function logout() {
        AppData.setCurrentUser(null);
        AppData.saveCurrentUser();
        updateUIForLoggedUser();
        if (typeof Navigation !== 'undefined' && Navigation.navigateTo) {
            Navigation.navigateTo('home');
        }
        showNotification('Вы вышли из системы', 'info');
    }

    // Получить тестовые учетные данные
    function getTestCredentials() {
        return [
            { email: 'prof.petrova@sfedu.ru', password: '123456', role: 'Админ (преподаватель)' },
            { email: 'prof.smirnov@sfedu.ru', password: '123456', role: 'Админ (преподаватель)' },
            { email: 'ilya@sfedu.ru', password: '123456', role: 'Студент' },
            { email: 'ivanov@sfedu.ru', password: '123456', role: 'Студент' },
            { email: 'elena@sfedu.ru', password: '123456', role: 'Студент' }
        ];
    }

    // Добавление кнопки админ-панели
    function addAdminButton() {
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;
        
        if (document.querySelector('.nav-item[data-page="admin"]')) return;
        
        const currentUser = AppData.getCurrentUser();
        const isAdmin = currentUser && (
            currentUser.email?.includes('prof') || 
            currentUser.email === 'admin@sfedu.ru' ||
            currentUser.id === 'prof1' || 
            currentUser.id === 'prof2'
        );
        
        if (isAdmin) {
            const adminLink = document.createElement('a');
            adminLink.className = 'nav-item';
            adminLink.dataset.page = 'admin';
            adminLink.innerHTML = '<i class="fa-solid fa-chart-simple"></i> Статистика';
            adminLink.style.color = '#FF8585';
            navLinks.appendChild(adminLink);
            
            adminLink.addEventListener('click', (e) => {
                e.preventDefault();
                if (typeof Navigation !== 'undefined' && Navigation.navigateTo) {
                    Navigation.navigateTo('admin');
                }
            });
        }
    }

    // Удаление кнопки админ-панели
    function removeAdminButton() {
        const adminLink = document.querySelector('.nav-item[data-page="admin"]');
        if (adminLink) {
            adminLink.remove();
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
            if (typeof Navigation !== 'undefined' && Navigation.navigateTo) {
                Navigation.navigateTo('profile');
            }
        });
    }

    // Удаление кнопки профиля
    function removeProfileButton() {
        const profileLink = document.querySelector('.nav-item[data-page="profile"]');
        if (profileLink) {
            profileLink.remove();
        }
    }

    // Обновление интерфейса для залогиненного пользователя
    function updateUIForLoggedUser() {
        const loginBtn = document.getElementById('loginBtn');
        const currentUser = AppData.getCurrentUser();
        
        if (currentUser) {
            loginBtn.innerHTML = `<i class="fa-regular fa-user"></i> ${currentUser.name.split(' ')[0]} (${currentUser.rating}⭐)`;
            addProfileButton();
            addAdminButton();
        } else {
            loginBtn.innerHTML = '<i class="fa-regular fa-user"></i> Вход';
            removeProfileButton();
            removeAdminButton();
        }
    }

    // Инициализация модальных окон авторизации
    function initAuthModals() {
        const modal = document.getElementById('authModal');
        const closeModalBtn = document.getElementById('closeModalBtn');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const modalTitle = document.getElementById('modalTitle');
        const loginBtn = document.getElementById('loginBtn');

        function closeModal() {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }

        loginBtn.addEventListener('click', () => {
            loginForm.classList.add('active');
            registerForm.classList.remove('active');
            modalTitle.textContent = 'Вход';
            document.getElementById('toggleAuthText').innerHTML = 'Нет аккаунта? <a href="#" id="toggleAuthLink">Зарегистрироваться</a>';
            
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        closeModalBtn.addEventListener('click', closeModal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        document.addEventListener('click', function(e) {
            if (e.target && e.target.id === 'toggleAuthLink') {
                e.preventDefault();
                
                if (loginForm.classList.contains('active')) {
                    registerForm.classList.add('active');
                    loginForm.classList.remove('active');
                    modalTitle.textContent = 'Регистрация';
                    document.getElementById('toggleAuthText').innerHTML = 'Уже есть аккаунт? <a href="#" id="toggleAuthLink">Войти</a>';
                } else {
                    loginForm.classList.add('active');
                    registerForm.classList.remove('active');
                    modalTitle.textContent = 'Вход';
                    document.getElementById('toggleAuthText').innerHTML = 'Нет аккаунта? <a href="#" id="toggleAuthLink">Зарегистрироваться</a>';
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
                if (typeof Navigation !== 'undefined' && Navigation.navigateTo) {
                    Navigation.navigateTo('home');
                }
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
                if (typeof Navigation !== 'undefined' && Navigation.navigateTo) {
                    Navigation.navigateTo('home');
                }
            } else {
                alert(result.message);
            }
        });
    }

    return {
        registerUser,
        loginUser,
        logout,
        updateUIForLoggedUser,
        initAuthModals,
        getTestCredentials
    };
})();