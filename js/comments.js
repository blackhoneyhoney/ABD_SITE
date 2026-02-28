// ==================== КОММЕНТАРИИ ====================

const Comments = (function() {
    // Добавить комментарий
    function addComment(postId, tab, text) {
        if (!text.trim()) return false;
        
        const currentUser = AppData.getCurrentUser();
        
        if (!currentUser) {
            alert('Войдите, чтобы комментировать');
            return false;
        }
        
        const posts = AppData.getPosts();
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
        AppData.setPosts(posts);
        
        Profile.updateUserStats(currentUser.id);
        
        const users = AppData.getUsers();
        const user = users.find(u => u.id === currentUser.id);
        if (user) {
            user.rating = (user.rating || 0) + 10;
            if (currentUser.id === user.id) {
                const updatedCurrentUser = { ...currentUser, rating: user.rating };
                AppData.setCurrentUser(updatedCurrentUser);
                AppData.saveCurrentUser();
            }
            AppData.saveUsers();
        }
        
        if (post.userId && post.userId !== currentUser.id) {
            const postAuthor = users.find(u => u.id === post.userId);
            if (postAuthor) {
                postAuthor.rating = (postAuthor.rating || 0) + 2;
                AppData.saveUsers();
            }
        }
        
        Auth.updateUIForLoggedUser();
        
        return true;
    }

    // Лайк комментария
    function toggleCommentLike(postId, tab, commentId) {
        const posts = AppData.getPosts();
        const post = posts[tab]?.find(p => p.id === postId);
        if (!post) return false;
        
        const comment = post.comments.find(c => c.id === commentId);
        if (!comment) return false;
        
        const currentUser = AppData.getCurrentUser();
        const users = AppData.getUsers();
        
        if (comment.liked) {
            comment.likes -= 1;
            comment.liked = false;
            
            if (comment.userId) {
                const user = users.find(u => u.id === comment.userId);
                if (user) {
                    user.rating = (user.rating || 0) - 3;
                    AppData.saveUsers();
                    
                    if (currentUser && currentUser.id === comment.userId) {
                        const updatedCurrentUser = { ...currentUser, rating: user.rating };
                        AppData.setCurrentUser(updatedCurrentUser);
                        AppData.saveCurrentUser();
                    }
                }
            }
            
            if (currentUser && currentUser.id !== comment.userId) {
                currentUser.rating = (currentUser.rating || 0) - 1;
                const user = users.find(u => u.id === currentUser.id);
                if (user) {
                    user.rating = currentUser.rating;
                }
                AppData.saveUsers();
                AppData.saveCurrentUser();
            }
        } else {
            comment.likes += 1;
            comment.liked = true;
            
            if (comment.userId) {
                const user = users.find(u => u.id === comment.userId);
                if (user) {
                    user.rating = (user.rating || 0) + 3;
                    AppData.saveUsers();
                    
                    if (currentUser && currentUser.id === comment.userId) {
                        const updatedCurrentUser = { ...currentUser, rating: user.rating };
                        AppData.setCurrentUser(updatedCurrentUser);
                        AppData.saveCurrentUser();
                    }
                }
            }
            
            if (currentUser && currentUser.id !== comment.userId) {
                currentUser.rating = (currentUser.rating || 0) + 1;
                const user = users.find(u => u.id === currentUser.id);
                if (user) {
                    user.rating = currentUser.rating;
                }
                AppData.saveUsers();
                AppData.saveCurrentUser();
            }
        }
        
        AppData.setPosts(posts);
        
        if (currentUser) {
            Auth.updateUIForLoggedUser();
        }
        
        return true;
    }

    // Удалить комментарий
    function deleteComment(postId, tab, commentId) {
        const posts = AppData.getPosts();
        const post = posts[tab]?.find(p => p.id === postId);
        if (!post) return false;
        
        const commentIndex = post.comments.findIndex(c => c.id === commentId);
        if (commentIndex === -1) return false;
        
        const comment = post.comments[commentIndex];
        post.comments.splice(commentIndex, 1);
        AppData.setPosts(posts);
        
        if (comment.userId) {
            Profile.updateUserStats(comment.userId);
            
            const users = AppData.getUsers();
            const user = users.find(u => u.id === comment.userId);
            if (user) {
                user.rating = (user.rating || 0) - 8;
                const currentUser = AppData.getCurrentUser();
                if (currentUser && currentUser.id === comment.userId) {
                    const updatedCurrentUser = { ...currentUser, rating: user.rating };
                    AppData.setCurrentUser(updatedCurrentUser);
                    AppData.saveCurrentUser();
                }
                AppData.saveUsers();
            }
        }
        
        return true;
    }

    // Открыть модальное окно комментариев
    function openCommentsModal(postId, tab) {
        const posts = AppData.getPosts();
        const post = posts[tab]?.find(p => p.id === postId);
        if (!post) return;
        
        const modal = document.getElementById('commentsModal');
        const commentsList = document.getElementById('commentsList');
        
        modal.dataset.postId = postId;
        modal.dataset.postTab = tab;
        
        function renderComments() {
            const updatedPost = posts[tab]?.find(p => p.id === postId);
            if (!updatedPost) return;
            
            const currentUser = AppData.getCurrentUser();
            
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

    // Инициализация модальных окон комментариев
    function initCommentsModals() {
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
                    Navigation.navigateTo('home', postTab);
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
                AppData.setPendingDelete({
                    postId: postId,
                    postTab: postTab,
                    commentId: commentId
                });
                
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
                            Navigation.navigateTo('home', postTab);
                        }
                    }
                }
            }
        });
    }

    return {
        addComment,
        toggleCommentLike,
        deleteComment,
        openCommentsModal,
        initCommentsModals
    };
})();