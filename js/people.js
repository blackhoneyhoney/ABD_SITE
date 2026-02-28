// ==================== ЛЮДИ ====================

const People = (function() {
    // Рендер страницы люди
    function renderPeople() {
        const users = AppData.getUsers();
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
            tags: user.tags || ['Python', 'C++']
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

    // Рендер карточек людей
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

        return usersToRender.map(user => `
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
                        <i class="fa-regular fa-building"></i> ${user.department}
                    </p>
                    
                    <div class="people-stats">
                        <div class="people-stat">
                            <span class="people-stat-value">${user.rating}</span>
                            <span class="people-stat-label">рейтинг</span>
                        </div>
                        <div class="people-stat">
                            <span class="people-stat-value">${user.postsCount}</span>
                            <span class="people-stat-label">постов</span>
                        </div>
                        <div class="people-stat">
                            <span class="people-stat-value">${user.commentsCount}</span>
                            <span class="people-stat-label">комм.</span>
                        </div>
                    </div>
                    
                    <div class="people-tags">
                        ${user.tags.slice(0, 3).map(tag => `<span class="people-tag">${tag}</span>`).join('')}
                        ${user.tags.length > 3 ? `<span class="people-tag more">+${user.tags.length - 3}</span>` : ''}
                    </div>
                </div>
                
                <div class="people-card-footer">
                    <button class="people-btn view-profile-btn" data-user-id="${user.id}">
                        <i class="fa-regular fa-eye"></i> Просмотр
                    </button>
                    ${AppData.getCurrentUser() && AppData.getCurrentUser().id !== user.id ? `
                        <button class="people-btn message-btn" data-user-id="${user.id}">
                            <i class="fa-regular fa-message"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    // Показать профиль пользователя
    function showUserProfile(userId) {
        const users = AppData.getUsers();
        const posts = AppData.getPosts();
        const user = users.find(u => u.id === userId);
        if (!user) return;
        
        const modal = document.getElementById('userProfileModal');
        const content = document.getElementById('userProfileContent');
        
        const userPosts = [];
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
                </div>
                
                <div class="profile-info-section">
                    <div class="profile-info-item">
                        <i class="fa-regular fa-envelope"></i>
                        <span>${user.email || 'email@sfedu.ru'}</span>
                    </div>
                    <div class="profile-info-item">
                        <i class="fa-regular fa-building"></i>
                        <span>${user.group || 'Не указана'}</span>
                    </div>
                    <div class="profile-info-item">
                        <i class="fa-regular fa-calendar"></i>
                        <span>На сайте с ${user.registeredAt || '2024'}</span>
                    </div>
                </div>
                
                <div class="profile-stats-grid">
                    <div class="profile-stat-card">
                        <div class="profile-stat-value">${user.rating || 0}</div>
                        <div class="profile-stat-label">Рейтинг</div>
                    </div>
                    <div class="profile-stat-card">
                        <div class="profile-stat-value">${user.postsCount || 0}</div>
                        <div class="profile-stat-label">Постов</div>
                    </div>
                    <div class="profile-stat-card">
                        <div class="profile-stat-value">${user.commentsCount || 0}</div>
                        <div class="profile-stat-label">Комментариев</div>
                    </div>
                </div>
                
                ${user.tags ? `
                    <div class="profile-section">
                        <h4><i class="fa-regular fa-star"></i> Навыки и интересы</h4>
                        <div class="profile-tags">
                            ${user.tags.map(tag => `<span class="profile-tag">${tag}</span>`).join('')}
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
                ` : ''}
                
                ${AppData.getCurrentUser() && AppData.getCurrentUser().id !== userId ? `
                    <button class="auth-btn start-chat-btn" data-user-id="${userId}" style="margin-top: 20px;">
                        <i class="fa-regular fa-message"></i> Написать сообщение
                    </button>
                ` : ''}
            </div>
        `;
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Фильтрация людей
    function filterPeople(searchTerm = '', filter = 'all') {
        const users = AppData.getUsers();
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
            tags: user.tags || ['Python', 'C++']
        }));

        let filtered = allUsers;
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(user => 
                user.name.toLowerCase().includes(term) ||
                user.department.toLowerCase().includes(term) ||
                user.role.toLowerCase().includes(term) ||
                user.tags.some(tag => tag.toLowerCase().includes(term))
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

    // Инициализация обработчиков страницы люди
    function initPeopleHandlers() {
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

    return {
        renderPeople,
        filterPeople,
        showUserProfile,
        initPeopleHandlers
    };
})();