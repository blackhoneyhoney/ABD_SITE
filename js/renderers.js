// ==================== РЕНДЕРЫ СТРАНИЦ ====================

const Renderers = (function() {
    // Рендер главной страницы
    function renderHome(activeTab = 'Учебное') {
        const currentUser = AppData.getCurrentUser();
        const posts = Posts.getPostsByTab(activeTab);
        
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
                        ${posts.map(post => `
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
                                    <div class="text-sm">${profileGroup} · Рейтинг ${profileRating}</div>
                                    ${profileRegisteredAt ? `<div class="text-sm" style="font-size: 11px;">На сайте с ${profileRegisteredAt}</div>` : ''}
                                </div>
                            </div>
                            
                            <div class="profile-stats" style="display: flex; gap: 16px; margin: 12px 0; padding: 8px 0; border-top: 1px solid #5C677D; border-bottom: 1px solid #5C677D;">
                                <div style="text-align: center; flex: 1;">
                                    <div style="font-weight: 700; color: #001233;">${profilePostsCount}</div>
                                    <div style="font-size: 11px; color: #5C677D;">Постов</div>
                                </div>
                                <div style="text-align: center; flex: 1;">
                                    <div style="font-weight: 700; color: #001233;">${profileCommentsCount}</div>
                                    <div style="font-size: 11px; color: #5C677D;">Коммент.</div>
                                </div>
                                <div style="text-align: center; flex: 1;">
                                    <div style="font-weight: 700; color: #001233;">${profileRating}</div>
                                    <div style="font-size: 11px; color: #5C677D;">Рейтинг</div>
                                </div>
                            </div>
                            
                            <div class="rating-badge">
                                <span>🌟 Рейтинг</span>
                                <span>${profileRating}</span>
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

    // Рендер страницы вакансий
    function renderVacancies() {
        const people = AppData.getPeople();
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

    // Рендер страницы проектов
    function renderProjects() {
        const people = AppData.getPeople();
        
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

    return {
        renderHome,
        renderVacancies,
        renderProjects
    };
})();