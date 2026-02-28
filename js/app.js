// ==================== ГЛАВНЫЙ ФАЙЛ ПРИЛОЖЕНИЯ ====================

// Инициализация приложения
(function() {
    // Инициализация данных
    AppData.initData();
    
    // Настройка слушателей
    setupTimeInputListener();
    
    // Инициализация навигации
    Navigation.initNavigation();
    
    // Инициализация модальных окон
    Auth.initAuthModals();
    Comments.initCommentsModals();
    Calendar.initCalendarHandlers();
    
    // Инициализация обработчика подтверждения удаления
    initConfirmModalHandlers();
    
    // Обновление UI для текущего пользователя
    Auth.updateUIForLoggedUser();
    
    // Запуск с главной страницы
    Navigation.navigateTo('home');
    
    // Настройка обработчика Escape
    setupEscapeHandlers();
})();

// Обработчик подтверждения удаления
function initConfirmModalHandlers() {
    const confirmModal = document.getElementById('confirmModal');
    
    function closeConfirmModal() {
        confirmModal.classList.remove('active');
        document.body.style.overflow = '';
        AppData.setPendingDelete({
            postId: null,
            postTab: null,
            commentId: null
        });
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
            const pendingDelete = AppData.getPendingDelete();
            if (pendingDelete.postId && pendingDelete.postTab && pendingDelete.commentId) {
                if (Comments.deleteComment(pendingDelete.postId, pendingDelete.postTab, pendingDelete.commentId)) {
                    const commentsModal = document.getElementById('commentsModal');
                    if (commentsModal && commentsModal.renderComments) {
                        commentsModal.renderComments();
                    }
                    if (document.querySelector('.main-grid')) {
                        Navigation.navigateTo('home', pendingDelete.postTab);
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
}

// Настройка обработчиков Escape
function setupEscapeHandlers() {
    const escapeCallbacks = [
        () => {
            const confirmModal = document.getElementById('confirmModal');
            if (confirmModal.classList.contains('active')) {
                confirmModal.classList.remove('active');
                document.body.style.overflow = '';
                AppData.setPendingDelete({ postId: null, postTab: null, commentId: null });
            }
        },
        () => {
            const authModal = document.getElementById('authModal');
            if (authModal.classList.contains('active')) {
                authModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        },
        () => {
            const commentsModal = document.getElementById('commentsModal');
            if (commentsModal.classList.contains('active')) {
                commentsModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        },
        () => {
            const eventModal = document.getElementById('eventModal');
            if (eventModal.classList.contains('active')) {
                eventModal.classList.remove('active');
                document.body.style.overflow = '';
                document.getElementById('eventForm').reset();
                delete eventModal.dataset.editId;
                const submitBtn = eventModal.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Добавить событие';
            }
        },
        () => {
            const eventViewModal = document.getElementById('eventViewModal');
            if (eventViewModal.classList.contains('active')) {
                eventViewModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        },
        () => {
            const editProfileModal = document.getElementById('editProfileModal');
            if (editProfileModal && editProfileModal.classList.contains('active')) {
                editProfileModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        },
        () => {
            const userProfileModal = document.getElementById('userProfileModal');
            if (userProfileModal && userProfileModal.classList.contains('active')) {
                userProfileModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    ];

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            for (const callback of escapeCallbacks) {
                callback();
            }
        }
    });
}