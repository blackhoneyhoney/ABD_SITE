// ==================== ПОСТЫ ====================

const Posts = (function() {
    // Получить посты по вкладке
    function getPostsByTab(tab) {
        const posts = AppData.getPosts();
        return posts[tab] || posts['Учебное'];
    }

    // Добавить пост
    function addPost(tab, content) {
        if (!content.trim()) return false;
        
        const currentUser = AppData.getCurrentUser();
        
        if (!currentUser) {
            alert('Войдите, чтобы публиковать посты');
            return false;
        }
        
        const posts = AppData.getPosts();
        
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
        AppData.setPosts(posts);
        
        Profile.updateUserStats(currentUser.id);
        
        const users = AppData.getUsers();
        const user = users.find(u => u.id === currentUser.id);
        if (user) {
            user.rating = (user.rating || 0) + 20;
            if (currentUser.id === user.id) {
                const updatedCurrentUser = { ...currentUser, rating: user.rating };
                AppData.setCurrentUser(updatedCurrentUser);
                AppData.saveCurrentUser();
            }
            AppData.saveUsers();
        }
        
        Auth.updateUIForLoggedUser();
        
        return true;
    }

    // Поставить лайк
    function toggleLike(postId, tab) {
        const posts = AppData.getPosts();
        const post = posts[tab].find(p => p.id === postId);
        
        if (!post) return false;
        
        const currentUser = AppData.getCurrentUser();
        const users = AppData.getUsers();
        
        if (post.liked) {
            post.likes -= 1;
            post.liked = false;
            
            if (post.userId) {
                const user = users.find(u => u.id === post.userId);
                if (user) {
                    user.rating = (user.rating || 0) - 5;
                    AppData.saveUsers();
                    
                    if (currentUser && currentUser.id === post.userId) {
                        const updatedCurrentUser = { ...currentUser, rating: user.rating };
                        AppData.setCurrentUser(updatedCurrentUser);
                        AppData.saveCurrentUser();
                    }
                }
            }
            
            if (currentUser && currentUser.id !== post.userId) {
                currentUser.rating = (currentUser.rating || 0) - 2;
                const user = users.find(u => u.id === currentUser.id);
                if (user) {
                    user.rating = currentUser.rating;
                }
                AppData.saveUsers();
                AppData.saveCurrentUser();
            }
        } else {
            post.likes += 1;
            post.liked = true;
            
            if (post.userId) {
                const user = users.find(u => u.id === post.userId);
                if (user) {
                    user.rating = (user.rating || 0) + 5;
                    AppData.saveUsers();
                    
                    if (currentUser && currentUser.id === post.userId) {
                        const updatedCurrentUser = { ...currentUser, rating: user.rating };
                        AppData.setCurrentUser(updatedCurrentUser);
                        AppData.saveCurrentUser();
                    }
                }
            }
            
            if (currentUser && currentUser.id !== post.userId) {
                currentUser.rating = (currentUser.rating || 0) + 2;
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

    // Удалить пост
    function deletePost(postId, tab) {
        const posts = AppData.getPosts();
        const postIndex = posts[tab].findIndex(p => p.id === postId);
        
        if (postIndex === -1) return false;
        
        const post = posts[tab][postIndex];
        posts[tab].splice(postIndex, 1);
        AppData.setPosts(posts);
        
        if (post.userId) {
            const users = AppData.getUsers();
            const user = users.find(u => u.id === post.userId);
            if (user) {
                user.rating = (user.rating || 0) - 15;
                const currentUser = AppData.getCurrentUser();
                if (currentUser && currentUser.id === post.userId) {
                    const updatedCurrentUser = { ...currentUser, rating: user.rating };
                    AppData.setCurrentUser(updatedCurrentUser);
                    AppData.saveCurrentUser();
                }
                AppData.saveUsers();
            }
        }
        
        Profile.updateUserStats(post.userId);
        Auth.updateUIForLoggedUser();
        
        return true;
    }

    return {
        getPostsByTab,
        addPost,
        toggleLike,
        deletePost
    };
})();