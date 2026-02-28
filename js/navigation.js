// ==================== НАВИГАЦИЯ ====================

const Navigation = (function() {
    const dynamicDiv = document.getElementById('dynamicContent');
    const navItems = document.querySelectorAll('.nav-item');
    const logoHome = document.getElementById('logoHome');

    function navigateTo(page, activeTab = 'Учебное') {
        navItems.forEach(item => item.classList.toggle('active', item.dataset.page === page));
        
        if (page === 'home') {
            dynamicDiv.innerHTML = Renderers.renderHome(activeTab);
            initHomeHandlers(activeTab);
        } else if (page === 'profile') {
            if (!AppData.getCurrentUser()) {
                navigateTo('home');
                return;
            }
            dynamicDiv.innerHTML = Profile.renderProfile();
            initProfileHandlers();
        } else if (page === 'calendar') {
            dynamicDiv.innerHTML = Calendar.renderCalendar();
            initCalendarHandlers();
        } else if (page === 'vacancies') {
            dynamicDiv.innerHTML = Renderers.renderVacancies();
            document.getElementById('backToHome')?.addEventListener('click', () => navigateTo('home'));
        } else if (page === 'projects') {
            dynamicDiv.innerHTML = Renderers.renderProjects();
            document.getElementById('backToHome')?.addEventListener('click', () => navigateTo('home'));
        } else if (page === 'people') {
            dynamicDiv.innerHTML = People.renderPeople();
            initPeopleHandlers();
            document.getElementById('backToHome')?.addEventListener('click', () => navigateTo('home'));
        } else if (page === 'admin') {
            dynamicDiv.innerHTML = Admin.renderAdminPage();
            Admin.initAdminHandlers();
            document.getElementById('backToHome')?.addEventListener('click', () => navigateTo('home'));
        }
    }

    function initHomeHandlers(activeTab) {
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
                    if (Posts.addPost(currentTab, content)) {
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
                if (postId && postTab && Posts.toggleLike(postId, postTab)) {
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
                    Comments.openCommentsModal(postId, postTab);
                }
            });
        });

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', Auth.logout);
        }

        const editProfileBtn = document.getElementById('editProfileBtn');
        if (editProfileBtn) {
            editProfileBtn.addEventListener('click', Profile.openEditProfileModal);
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
    }

    function initProfileHandlers() {
        document.getElementById('backFromProfile')?.addEventListener('click', () => navigateTo('home'));
        
        document.getElementById('editProfileBtn')?.addEventListener('click', Profile.openEditProfileModal);
        document.getElementById('editProfileFullBtn')?.addEventListener('click', Profile.openEditProfileModal);
        document.getElementById('privacySettingsBtn')?.addEventListener('click', Profile.openPrivacySettingsModal);
        document.getElementById('logoutFromProfile')?.addEventListener('click', Auth.logout);
        
        document.querySelectorAll('.profile-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.profile-tab-content').forEach(c => c.classList.remove('active'));
                
                tab.classList.add('active');
                const tabName = tab.dataset.tab;
                document.getElementById(`profile${tabName === 'posts' ? 'Posts' : 'Comments'}Tab`).classList.add('active');
            });
        });
        
        document.querySelectorAll('.view-post-btn').forEach(btn => {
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
        
        document.querySelectorAll('.delete-post-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const postId = btn.dataset.postId;
                const postTab = btn.dataset.postTab;
                
                if (confirm('Удалить этот пост? Это действие нельзя отменить.')) {
                    if (Posts.deletePost(postId, postTab)) {
                        navigateTo('profile');
                    }
                }
            });
        });
        
        document.querySelectorAll('.delete-comment-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const postId = btn.dataset.postId;
                const postTab = btn.dataset.postTab;
                const commentId = btn.dataset.commentId;
                
                if (confirm('Удалить этот комментарий?')) {
                    if (Comments.deleteComment(postId, postTab, commentId)) {
                        navigateTo('profile');
                    }
                }
            });
        });
    }

    function initCalendarHandlers() {
        document.getElementById('prevMonthBtn')?.addEventListener('click', () => {
            const currentDate = AppData.getCurrentDate();
            currentDate.setMonth(currentDate.getMonth() - 1);
            AppData.setCurrentDate(currentDate);
            navigateTo('calendar');
        });

        document.getElementById('nextMonthBtn')?.addEventListener('click', () => {
            const currentDate = AppData.getCurrentDate();
            currentDate.setMonth(currentDate.getMonth() + 1);
            AppData.setCurrentDate(currentDate);
            navigateTo('calendar');
        });

        document.getElementById('todayBtn')?.addEventListener('click', () => {
            AppData.setCurrentDate(new Date(2026, 2, 1));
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
                Calendar.showEventDetails(eventId);
            });
        });

        document.querySelectorAll('.event-list-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.event-list-delete')) {
                    const eventId = item.dataset.eventId;
                    Calendar.showEventDetails(eventId);
                }
            });
        });

        document.querySelectorAll('.event-list-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const eventItem = btn.closest('.event-list-item');
                const eventId = eventItem.dataset.eventId;
                if (confirm('Удалить это событие?')) {
                    Calendar.deleteCalendarEvent(eventId);
                    navigateTo('calendar');
                }
            });
        });
    }

    function initPeopleHandlers() {
        const searchInput = document.getElementById('peopleSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                People.filterPeople(e.target.value);
            });
        }
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                People.filterPeople(searchInput?.value || '', btn.dataset.filter);
            });
        });
        
        document.querySelectorAll('.view-profile-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const userId = btn.dataset.userId;
                People.showUserProfile(userId);
            });
        });
        
        document.querySelectorAll('.people-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('button')) {
                    const userId = card.dataset.userId;
                    People.showUserProfile(userId);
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

    // Инициализация навигации
    function initNavigation() {
        navItems.forEach(item => item.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(item.dataset.page);
        }));
        
        logoHome.addEventListener('click', () => navigateTo('home'));
    }

    return {
        navigateTo,
        initNavigation
    };
})();