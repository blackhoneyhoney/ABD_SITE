// ==================== ПРОФИЛЬ ====================

const Profile = (function() {
    // Обновление профиля пользователя
    function updateProfile(userId, newName, newGroup, newCourse, avatarData = null, avatarColor = null) {
        const users = AppData.getUsers();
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
        
        const currentUser = AppData.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            const updatedCurrentUser = { ...users[userIndex] };
            delete updatedCurrentUser.password;
            AppData.setCurrentUser(updatedCurrentUser);
            AppData.saveCurrentUser();
        }
        
        AppData.saveUsers();
        return true;
    }

    // Обновление настроек приватности
    function updatePrivacy(userId, privacySettings) {
        const users = AppData.getUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) return false;
        
        users[userIndex].privacy = {
            ...users[userIndex].privacy,
            ...privacySettings
        };
        
        const currentUser = AppData.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            const updatedCurrentUser = { ...users[userIndex] };
            delete updatedCurrentUser.password;
            AppData.setCurrentUser(updatedCurrentUser);
            AppData.saveCurrentUser();
        }
        
        AppData.saveUsers();
        return true;
    }

    // Подсчет статистики пользователя
    function updateUserStats(userId) {
        const posts = AppData.getPosts();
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
        
        const users = AppData.getUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
            users[userIndex].postsCount = postsCount;
            users[userIndex].commentsCount = commentsCount;
            
            const currentUser = AppData.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                const updatedCurrentUser = { ...currentUser, postsCount, commentsCount };
                AppData.setCurrentUser(updatedCurrentUser);
                AppData.saveCurrentUser();
            }
            
            AppData.saveUsers();
        }
        
        return { postsCount, commentsCount };
    }

    // Обновление статистики всех пользователей
    function updateAllUsersStats() {
        const users = AppData.getUsers();
        users.forEach(user => {
            updateUserStats(user.id);
        });
    }

    // Открытие модального окна настроек приватности
    function openPrivacySettingsModal() {
        const currentUser = AppData.getCurrentUser();
        if (!currentUser) return;
        
        const modal = document.getElementById('privacyModal');
        if (!modal) {
            createPrivacyModal();
        }
        
        const privacy = currentUser.privacy || {
            showEmail: 'all',
            showGroup: 'all',
            showCourse: 'all',
            showRating: 'all',
            showTags: 'all',
            showPosts: 'all',
            allowMessages: 'all',
            profileVisibility: 'all'
        };
        
        // Устанавливаем значения в форме
        document.querySelectorAll('[name="privacy"]').forEach(radio => {
            const fieldName = radio.dataset.field;
            const value = radio.value;
            if (privacy[fieldName] === value) {
                radio.checked = true;
            }
        });
        
        document.getElementById('privacyModal').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Создание модального окна настроек приватности
    function createPrivacyModal() {
        const modalHTML = `
            <div class="modal-overlay" id="privacyModal">
                <div class="modal-container" style="max-width: 550px;">
                    <div class="modal-header">
                        <h2><i class="fa-solid fa-shield-halved"></i> Настройки приватности</h2>
                        <button class="modal-close" id="closePrivacyModalBtn"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="modal-body" style="max-height: 60vh; overflow-y: auto;">
                        <form id="privacyForm">
                            <div style="margin-bottom: 24px;">
                                <h3 style="color: #001233; margin-bottom: 16px; font-size: 18px;">Кто может видеть:</h3>
                                
                                <div class="privacy-section" style="margin-bottom: 20px; padding: 16px; background: #F8FAFE; border-radius: 16px;">
                                    <h4 style="color: #001233; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fa-regular fa-envelope" style="color: #0466C8;"></i> Email
                                    </h4>
                                    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showEmail" value="all" checked> Все
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showEmail" value="friends"> Только друзья
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showEmail" value="registered"> Зарегистрированные
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showEmail" value="none"> Никто
                                        </label>
                                    </div>
                                </div>
                                
                                <div class="privacy-section" style="margin-bottom: 20px; padding: 16px; background: #F8FAFE; border-radius: 16px;">
                                    <h4 style="color: #001233; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fa-regular fa-building" style="color: #0466C8;"></i> Группа
                                    </h4>
                                    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showGroup" value="all" checked> Все
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showGroup" value="friends"> Только друзья
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showGroup" value="registered"> Зарегистрированные
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showGroup" value="none"> Никто
                                        </label>
                                    </div>
                                </div>
                                
                                <div class="privacy-section" style="margin-bottom: 20px; padding: 16px; background: #F8FAFE; border-radius: 16px;">
                                    <h4 style="color: #001233; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fa-regular fa-calendar" style="color: #0466C8;"></i> Курс
                                    </h4>
                                    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showCourse" value="all" checked> Все
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showCourse" value="friends"> Только друзья
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showCourse" value="registered"> Зарегистрированные
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showCourse" value="none"> Никто
                                        </label>
                                    </div>
                                </div>
                                
                                <div class="privacy-section" style="margin-bottom: 20px; padding: 16px; background: #F8FAFE; border-radius: 16px;">
                                    <h4 style="color: #001233; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fa-regular fa-star" style="color: #0466C8;"></i> Рейтинг
                                    </h4>
                                    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showRating" value="all" checked> Все
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showRating" value="friends"> Только друзья
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showRating" value="registered"> Зарегистрированные
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showRating" value="none"> Никто
                                        </label>
                                    </div>
                                </div>
                                
                                <div class="privacy-section" style="margin-bottom: 20px; padding: 16px; background: #F8FAFE; border-radius: 16px;">
                                    <h4 style="color: #001233; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fa-regular fa-tags" style="color: #0466C8;"></i> Навыки и интересы
                                    </h4>
                                    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showTags" value="all" checked> Все
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showTags" value="friends"> Только друзья
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showTags" value="registered"> Зарегистрированные
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showTags" value="none"> Никто
                                        </label>
                                    </div>
                                </div>
                                
                                <div class="privacy-section" style="margin-bottom: 20px; padding: 16px; background: #F8FAFE; border-radius: 16px;">
                                    <h4 style="color: #001233; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fa-regular fa-pen-to-square" style="color: #0466C8;"></i> Посты
                                    </h4>
                                    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showPosts" value="all" checked> Все
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showPosts" value="friends"> Только друзья
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showPosts" value="registered"> Зарегистрированные
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="showPosts" value="none"> Никто
                                        </label>
                                    </div>
                                </div>
                            </div>
                            
                            <div style="margin-bottom: 24px;">
                                <h3 style="color: #001233; margin-bottom: 16px; font-size: 18px;">Дополнительные настройки:</h3>
                                
                                <div class="privacy-section" style="margin-bottom: 20px; padding: 16px; background: #F8FAFE; border-radius: 16px;">
                                    <h4 style="color: #001233; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fa-regular fa-message" style="color: #0466C8;"></i> Кто может писать сообщения
                                    </h4>
                                    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="allowMessages" value="all" checked> Все
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="allowMessages" value="friends"> Только друзья
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="allowMessages" value="none"> Никто
                                        </label>
                                    </div>
                                </div>
                                
                                <div class="privacy-section" style="margin-bottom: 20px; padding: 16px; background: #F8FAFE; border-radius: 16px;">
                                    <h4 style="color: #001233; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fa-regular fa-eye" style="color: #0466C8;"></i> Видимость профиля
                                    </h4>
                                    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="profileVisibility" value="all" checked> Все (включая гостей)
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="profileVisibility" value="registered"> Только зарегистрированные
                                        </label>
                                        <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                            <input type="radio" name="privacy" data-field="profileVisibility" value="none"> Скрыть профиль
                                        </label>
                                    </div>
                                </div>
                            </div>
                            
                            <div style="background: #F0F4FC; padding: 16px; border-radius: 12px; margin-bottom: 20px;">
                                <p style="color: #5C677D; font-size: 13px; display: flex; align-items: center; gap: 8px;">
                                    <i class="fa-regular fa-circle-info" style="color: #0466C8;"></i>
                                    Настройки приватности применяются только к просмотру вашего профиля другими пользователями. Администраторы (преподаватели) видят всю информацию.
                                </p>
                            </div>
                            
                            <button type="submit" class="auth-btn">Сохранить настройки</button>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        document.getElementById('closePrivacyModalBtn').addEventListener('click', () => {
            document.getElementById('privacyModal').classList.remove('active');
            document.body.style.overflow = '';
        });
        
        document.getElementById('privacyModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('privacyModal')) {
                document.getElementById('privacyModal').classList.remove('active');
                document.body.style.overflow = '';
            }
        });
        
        document.getElementById('privacyForm').addEventListener('submit', (e) => {
            e.preventDefault();
            
            const currentUser = AppData.getCurrentUser();
            const privacySettings = {};
            
            document.querySelectorAll('[name="privacy"]').forEach(radio => {
                if (radio.checked) {
                    const fieldName = radio.dataset.field;
                    privacySettings[fieldName] = radio.value;
                }
            });
            
            if (updatePrivacy(currentUser.id, privacySettings)) {
                alert('Настройки приватности сохранены!');
                document.getElementById('privacyModal').classList.remove('active');
                document.body.style.overflow = '';
                Navigation.navigateTo('profile');
            }
        });
    }

    // Рендер профиля с учетом приватности
    function renderProfile() {
        const currentUser = AppData.getCurrentUser();
        if (!currentUser) {
            alert('Войдите, чтобы просмотреть личный кабинет');
            Navigation.navigateTo('home');
            return;
        }

        const posts = AppData.getPosts();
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

        // Сортируем по времени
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

        const privacy = currentUser.privacy || {
            showEmail: 'all',
            showGroup: 'all',
            showCourse: 'all',
            showRating: 'all',
            showTags: 'all',
            showPosts: 'all',
            allowMessages: 'all',
            profileVisibility: 'all'
        };

        // Функция для получения иконки настройки приватности
        function getPrivacyIcon(setting) {
            if (setting === 'all') return '<i class="fa-regular fa-eye" style="color: #0466C8;"></i>';
            if (setting === 'friends') return '<i class="fa-regular fa-user-group" style="color: #0353A4;"></i>';
            if (setting === 'registered') return '<i class="fa-regular fa-user" style="color: #5C677D;"></i>';
            if (setting === 'none') return '<i class="fa-regular fa-eye-slash" style="color: #FF8585;"></i>';
            return '';
        }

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
                                    <span class="privacy-badge" title="Кто может видеть: ${privacy.showEmail}">${getPrivacyIcon(privacy.showEmail)}</span>
                                </div>
                                <div class="profile-info-item">
                                    <i class="fa-regular fa-building"></i>
                                    <span>${currentUser.group || 'Группа не указана'}</span>
                                    <span class="privacy-badge" title="Кто может видеть: ${privacy.showGroup}">${getPrivacyIcon(privacy.showGroup)}</span>
                                </div>
                                <div class="profile-info-item">
                                    <i class="fa-regular fa-calendar"></i>
                                    <span>${currentUser.course || 'Курс не указан'}</span>
                                    <span class="privacy-badge" title="Кто может видеть: ${privacy.showCourse}">${getPrivacyIcon(privacy.showCourse)}</span>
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

                            <button class="profile-edit-btn" id="editProfileFullBtn">
                                <i class="fa-regular fa-pen-to-square"></i> Редактировать профиль
                            </button>
                            
                            <button class="profile-privacy-btn" id="privacySettingsBtn">
                                <i class="fa-solid fa-shield-halved"></i> Настройки приватности
                            </button>
                            
                            <button class="profile-logout-btn" id="logoutFromProfile">
                                <i class="fa-regular fa-arrow-right-from-bracket"></i> Выйти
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
                                    <button class="auth-btn" onclick="Navigation.navigateTo('home')" style="width: auto; padding: 10px 24px; margin-top: 16px;">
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

    // Открытие модального окна редактирования профиля
    function openEditProfileModal() {
        const currentUser = AppData.getCurrentUser();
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

    // Создание модального окна редактирования профиля
    function createEditProfileModal() {
        const currentUser = AppData.getCurrentUser();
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
            
            const currentUser = AppData.getCurrentUser();
            const selectedColor = avatarPreview.dataset.selectedColor || currentUser?.avatarColor;
            
            if (updateProfile(currentUser.id, newName, newGroup, newCourse, uploadedAvatarData, selectedColor)) {
                alert('Профиль обновлен!');
                document.getElementById('editProfileModal').classList.remove('active');
                document.body.style.overflow = '';
                Navigation.navigateTo('profile');
            }
        });
    }

    return {
        updateProfile,
        updatePrivacy,
        updateUserStats,
        updateAllUsersStats,
        renderProfile,
        openEditProfileModal,
        openPrivacySettingsModal
    };
})();