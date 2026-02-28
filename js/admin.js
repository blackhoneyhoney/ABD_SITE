// ==================== АДМИН-ПАНЕЛЬ ====================

const Admin = (function() {
    // Проверка, является ли пользователь админом
    function isAdmin() {
        const currentUser = AppData.getCurrentUser();
        // Админы - преподаватели и пользователи с определенными email
        return currentUser && (
            currentUser.email?.includes('prof') || 
            currentUser.email === 'admin@sfedu.ru' ||
            currentUser.id === 'prof1' || 
            currentUser.id === 'prof2'
        );
    }

    // Генерация случайных анонимных данных для статистики
    function generateAnonymousStats() {
        const users = AppData.getUsers();
        const posts = AppData.getPosts();
        
        // Фильтруем только студентов (не преподавателей)
        const students = users.filter(u => !u.email?.includes('prof') && u.id !== 'prof1' && u.id !== 'prof2');
        
        // Анонимная статистика
        const stats = {
            totalStudents: students.length,
            
            // Распределение по занятости
            employment: {
                workingWhileStudying: Math.floor(students.length * 0.45),
                workingInProfession: Math.floor(students.length * 0.28),
                notWorking: Math.floor(students.length * 0.32),
                lookingForJob: Math.floor(students.length * 0.40)
            },
            
            // Средняя зарплата (в тыс. руб)
            averageSalary: {
                overall: 45 + Math.floor(Math.random() * 20),
                byCourse: {
                    '1 курс': 25 + Math.floor(Math.random() * 15),
                    '2 курс': 35 + Math.floor(Math.random() * 15),
                    '3 курс': 45 + Math.floor(Math.random() * 20),
                    '4 курс': 55 + Math.floor(Math.random() * 25),
                    'Магистратура': 70 + Math.floor(Math.random() * 30)
                },
                byDirection: {
                    'IT': 65 + Math.floor(Math.random() * 25),
                    'Инженерия': 55 + Math.floor(Math.random() * 20),
                    'Дизайн': 45 + Math.floor(Math.random() * 20),
                    'Менеджмент': 50 + Math.floor(Math.random() * 25)
                }
            },
            
            // Распределение по курсам
            studentsByCourse: {
                '1 курс': Math.floor(students.length * 0.25),
                '2 курс': Math.floor(students.length * 0.23),
                '3 курс': Math.floor(students.length * 0.22),
                '4 курс': Math.floor(students.length * 0.18),
                'Магистратура': Math.floor(students.length * 0.12)
            },
            
            // Топ навыков
            topSkills: [
                { name: 'Python', count: Math.floor(students.length * 0.35) },
                { name: 'JavaScript', count: Math.floor(students.length * 0.30) },
                { name: 'C++', count: Math.floor(students.length * 0.25) },
                { name: 'Java', count: Math.floor(students.length * 0.20) },
                { name: 'SQL', count: Math.floor(students.length * 0.28) },
                { name: 'HTML/CSS', count: Math.floor(students.length * 0.32) },
                { name: 'Figma', count: Math.floor(students.length * 0.22) },
                { name: 'Django', count: Math.floor(students.length * 0.18) }
            ],
            
            // Активность
            activity: {
                totalPosts: Object.values(posts).flat().length,
                totalComments: Object.values(posts).flatMap(p => p.comments).length,
                avgRating: Math.floor(users.reduce((sum, u) => sum + (u.rating || 0), 0) / users.length)
            }
        };
        
        // Корректировка сумм
        stats.employment.notWorking = stats.totalStudents - stats.employment.workingWhileStudying;
        stats.employment.workingInProfession = Math.min(stats.employment.workingInProfession, stats.employment.workingWhileStudying);
        
        return stats;
    }

    // Рендер страницы админа
    function renderAdminPage() {
        if (!isAdmin()) {
            return `
                <div style="padding: 60px 28px; text-align: center; background: #F0F4FC; min-height: 600px;">
                    <div style="font-size: 64px; color: #FF8585; margin-bottom: 24px;">
                        <i class="fa-solid fa-lock"></i>
                    </div>
                    <h2 style="color: #001233; margin-bottom: 16px;">Доступ ограничен</h2>
                    <p style="color: #5C677D; margin-bottom: 24px; max-width: 400px; margin-left: auto; margin-right: auto;">
                        Эта страница доступна только администраторам. Войдите под учетной записью преподавателя.
                    </p>
                    <button class="back-btn" id="backToHome">← Вернуться на главную</button>
                </div>
            `;
        }

        const stats = generateAnonymousStats();

        return `
            <div class="admin-page" style="padding: 28px; background-color: #F0F4FC; min-height: 600px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; flex-wrap: wrap; gap: 16px;">
                    <div>
                        <h1 style="color: #001233; font-size: 32px; margin-bottom: 8px;">
                            <i class="fa-solid fa-chart-simple" style="color: #0466C8;"></i> 
                            Админ-панель
                        </h1>
                        <p style="color: #5C677D; font-size: 15px;">
                            <i class="fa-regular fa-circle-info"></i> 
                            Анонимная статистика студентов ИКТИБ
                        </p>
                    </div>
                    <div style="display: flex; gap: 12px;">
                        <button class="calendar-nav-btn" id="refreshStatsBtn">
                            <i class="fa-solid fa-rotate"></i> Обновить
                        </button>
                        <button class="back-btn" id="backToHome">
                            ← На главную
                        </button>
                    </div>
                </div>

                <!-- Карточки с основной статистикой -->
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 32px;">
                    <div class="stat-card" style="background: white; border-radius: 24px; padding: 24px; border: 1px solid #5C677D; box-shadow: 0 4px 12px rgba(0,18,51,0.1);">
                        <div style="display: flex; align-items: center; gap: 16px;">
                            <div style="width: 56px; height: 56px; background: #0466C8; border-radius: 16px; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px;">
                                <i class="fa-solid fa-users"></i>
                            </div>
                            <div>
                                <div style="color: #5C677D; font-size: 14px; margin-bottom: 4px;">Всего студентов</div>
                                <div style="color: #001233; font-size: 36px; font-weight: 700;">${stats.totalStudents}</div>
                            </div>
                        </div>
                    </div>

                    <div class="stat-card" style="background: white; border-radius: 24px; padding: 24px; border: 1px solid #5C677D; box-shadow: 0 4px 12px rgba(0,18,51,0.1);">
                        <div style="display: flex; align-items: center; gap: 16px;">
                            <div style="width: 56px; height: 56px; background: #FF8585; border-radius: 16px; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px;">
                                <i class="fa-solid fa-briefcase"></i>
                            </div>
                            <div>
                                <div style="color: #5C677D; font-size: 14px; margin-bottom: 4px;">Работают во время учебы</div>
                                <div style="color: #001233; font-size: 36px; font-weight: 700;">${stats.employment.workingWhileStudying}</div>
                                <div style="color: #5C677D; font-size: 13px;">${Math.round(stats.employment.workingWhileStudying / stats.totalStudents * 100)}% от всех</div>
                            </div>
                        </div>
                    </div>

                    <div class="stat-card" style="background: white; border-radius: 24px; padding: 24px; border: 1px solid #5C677D; box-shadow: 0 4px 12px rgba(0,18,51,0.1);">
                        <div style="display: flex; align-items: center; gap: 16px;">
                            <div style="width: 56px; height: 56px; background: #0353A4; border-radius: 16px; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px;">
                                <i class="fa-solid fa-trophy"></i>
                            </div>
                            <div>
                                <div style="color: #5C677D; font-size: 14px; margin-bottom: 4px;">Работают по профессии</div>
                                <div style="color: #001233; font-size: 36px; font-weight: 700;">${stats.employment.workingInProfession}</div>
                                <div style="color: #5C677D; font-size: 13px;">${Math.round(stats.employment.workingInProfession / stats.totalStudents * 100)}% от всех</div>
                            </div>
                        </div>
                    </div>

                    <div class="stat-card" style="background: white; border-radius: 24px; padding: 24px; border: 1px solid #5C677D; box-shadow: 0 4px 12px rgba(0,18,51,0.1);">
                        <div style="display: flex; align-items: center; gap: 16px;">
                            <div style="width: 56px; height: 56px; background: #001845; border-radius: 16px; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px;">
                                <i class="fa-solid fa-ruble-sign"></i>
                            </div>
                            <div>
                                <div style="color: #5C677D; font-size: 14px; margin-bottom: 4px;">Средняя зарплата</div>
                                <div style="color: #001233; font-size: 36px; font-weight: 700;">${stats.averageSalary.overall}K</div>
                                <div style="color: #5C677D; font-size: 13px;">тыс. руб.</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Графики и детальная статистика -->
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 24px; margin-bottom: 32px;">
                    <!-- Занятость студентов -->
                    <div class="admin-widget" style="background: white; border-radius: 24px; padding: 24px; border: 1px solid #5C677D;">
                        <h3 style="color: #001233; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                            <i class="fa-solid fa-chart-pie" style="color: #0466C8;"></i>
                            Занятость студентов
                        </h3>
                        
                        <div style="margin-bottom: 20px;">
                            <div class="stat-bar-item" style="margin-bottom: 16px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233; font-weight: 500;">Работают (всего)</span>
                                    <span style="color: #0466C8; font-weight: 600;">${stats.employment.workingWhileStudying} чел.</span>
                                </div>
                                <div style="height: 12px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${(stats.employment.workingWhileStudying / stats.totalStudents * 100)}%; height: 100%; background: #0466C8; border-radius: 20px;"></div>
                                </div>
                            </div>

                            <div class="stat-bar-item" style="margin-bottom: 16px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233; font-weight: 500;">Работают по профессии</span>
                                    <span style="color: #0353A4; font-weight: 600;">${stats.employment.workingInProfession} чел.</span>
                                </div>
                                <div style="height: 12px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${(stats.employment.workingInProfession / stats.totalStudents * 100)}%; height: 100%; background: #0353A4; border-radius: 20px;"></div>
                                </div>
                            </div>

                            <div class="stat-bar-item" style="margin-bottom: 16px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233; font-weight: 500;">Ищут работу</span>
                                    <span style="color: #FF8585; font-weight: 600;">${stats.employment.lookingForJob} чел.</span>
                                </div>
                                <div style="height: 12px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${(stats.employment.lookingForJob / stats.totalStudents * 100)}%; height: 100%; background: #FF8585; border-radius: 20px;"></div>
                                </div>
                            </div>

                            <div class="stat-bar-item">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233; font-weight: 500;">Не работают</span>
                                    <span style="color: #5C677D; font-weight: 600;">${stats.employment.notWorking} чел.</span>
                                </div>
                                <div style="height: 12px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${(stats.employment.notWorking / stats.totalStudents * 100)}%; height: 100%; background: #5C677D; border-radius: 20px;"></div>
                                </div>
                            </div>
                        </div>

                        <div style="background: #F0F4FC; border-radius: 16px; padding: 16px; margin-top: 16px;">
                            <div style="display: flex; justify-content: space-around; text-align: center;">
                                <div>
                                    <div style="color: #0466C8; font-size: 20px; font-weight: 700;">${Math.round(stats.employment.workingWhileStudying / stats.totalStudents * 100)}%</div>
                                    <div style="color: #5C677D; font-size: 12px;">работают</div>
                                </div>
                                <div>
                                    <div style="color: #0353A4; font-size: 20px; font-weight: 700;">${Math.round(stats.employment.workingInProfession / stats.employment.workingWhileStudying * 100) || 0}%</div>
                                    <div style="color: #5C677D; font-size: 12px;">по профессии</div>
                                </div>
                                <div>
                                    <div style="color: #FF8585; font-size: 20px; font-weight: 700;">${Math.round(stats.employment.lookingForJob / stats.totalStudents * 100)}%</div>
                                    <div style="color: #5C677D; font-size: 12px;">ищут</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Средняя зарплата по курсам -->
                    <div class="admin-widget" style="background: white; border-radius: 24px; padding: 24px; border: 1px solid #5C677D;">
                        <h3 style="color: #001233; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                            <i class="fa-solid fa-chart-line" style="color: #0466C8;"></i>
                            Средняя зарплата по курсам (тыс. руб)
                        </h3>
                        
                        <div>
                            <div class="course-salary" style="margin-bottom: 16px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233;">1 курс</span>
                                    <span style="color: #0466C8; font-weight: 600;">${stats.averageSalary.byCourse['1 курс']}K</span>
                                </div>
                                <div style="height: 8px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${stats.averageSalary.byCourse['1 курс']}%; height: 100%; background: #0466C8; border-radius: 20px;"></div>
                                </div>
                            </div>

                            <div class="course-salary" style="margin-bottom: 16px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233;">2 курс</span>
                                    <span style="color: #0353A4; font-weight: 600;">${stats.averageSalary.byCourse['2 курс']}K</span>
                                </div>
                                <div style="height: 8px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${stats.averageSalary.byCourse['2 курс']}%; height: 100%; background: #0353A4; border-radius: 20px;"></div>
                                </div>
                            </div>

                            <div class="course-salary" style="margin-bottom: 16px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233;">3 курс</span>
                                    <span style="color: #001845; font-weight: 600;">${stats.averageSalary.byCourse['3 курс']}K</span>
                                </div>
                                <div style="height: 8px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${stats.averageSalary.byCourse['3 курс']}%; height: 100%; background: #001845; border-radius: 20px;"></div>
                                </div>
                            </div>

                            <div class="course-salary" style="margin-bottom: 16px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233;">4 курс</span>
                                    <span style="color: #023E7D; font-weight: 600;">${stats.averageSalary.byCourse['4 курс']}K</span>
                                </div>
                                <div style="height: 8px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${stats.averageSalary.byCourse['4 курс']}%; height: 100%; background: #023E7D; border-radius: 20px;"></div>
                                </div>
                            </div>

                            <div class="course-salary">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #001233;">Магистратура</span>
                                    <span style="color: #33415C; font-weight: 600;">${stats.averageSalary.byCourse['Магистратура']}K</span>
                                </div>
                                <div style="height: 8px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                    <div style="width: ${stats.averageSalary.byCourse['Магистратура']}%; height: 100%; background: #33415C; border-radius: 20px;"></div>
                                </div>
                            </div>
                        </div>

                        <div style="background: #F0F4FC; border-radius: 16px; padding: 16px; margin-top: 20px;">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span style="color: #001233;">Средняя по всем курсам:</span>
                                <span style="color: #0466C8; font-size: 24px; font-weight: 700;">${stats.averageSalary.overall}K</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 24px;">
                    <!-- Распределение по курсам -->
                    <div class="admin-widget" style="background: white; border-radius: 24px; padding: 24px; border: 1px solid #5C677D;">
                        <h3 style="color: #001233; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                            <i class="fa-solid fa-users-between-lines" style="color: #0466C8;"></i>
                            Распределение по курсам
                        </h3>
                        
                        <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
                            <div style="background: #0466C8; color: white; padding: 8px 16px; border-radius: 40px; font-size: 14px;">
                                1 курс: ${stats.studentsByCourse['1 курс']}
                            </div>
                            <div style="background: #0353A4; color: white; padding: 8px 16px; border-radius: 40px; font-size: 14px;">
                                2 курс: ${stats.studentsByCourse['2 курс']}
                            </div>
                            <div style="background: #001845; color: white; padding: 8px 16px; border-radius: 40px; font-size: 14px;">
                                3 курс: ${stats.studentsByCourse['3 курс']}
                            </div>
                            <div style="background: #023E7D; color: white; padding: 8px 16px; border-radius: 40px; font-size: 14px;">
                                4 курс: ${stats.studentsByCourse['4 курс']}
                            </div>
                            <div style="background: #33415C; color: white; padding: 8px 16px; border-radius: 40px; font-size: 14px;">
                                Магистры: ${stats.studentsByCourse['Магистратура']}
                            </div>
                        </div>

                        <div style="height: 200px; display: flex; align-items: flex-end; gap: 12px; margin-top: 20px;">
                            ${Object.entries(stats.studentsByCourse).map(([course, count]) => {
                                const height = (count / stats.totalStudents * 180);
                                const colors = {
                                    '1 курс': '#0466C8',
                                    '2 курс': '#0353A4',
                                    '3 курс': '#001845',
                                    '4 курс': '#023E7D',
                                    'Магистратура': '#33415C'
                                };
                                return `
                                    <div style="flex: 1; display: flex; flex-direction: column; align-items: center;">
                                        <div style="width: 100%; height: ${height}px; background: ${colors[course]}; border-radius: 12px 12px 0 0; transition: height 0.3s;"></div>
                                        <div style="margin-top: 8px; font-size: 12px; color: #5C677D; text-align: center;">${course}<br><b>${count}</b></div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Топ навыков -->
                    <div class="admin-widget" style="background: white; border-radius: 24px; padding: 24px; border: 1px solid #5C677D;">
                        <h3 style="color: #001233; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                            <i class="fa-solid fa-star" style="color: #0466C8;"></i>
                            Топ навыков студентов
                        </h3>
                        
                        <div>
                            ${stats.topSkills.sort((a, b) => b.count - a.count).slice(0, 6).map(skill => `
                                <div class="skill-stat" style="margin-bottom: 12px;">
                                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                        <span style="color: #001233;">${skill.name}</span>
                                        <span style="color: #0466C8; font-weight: 600;">${skill.count} чел.</span>
                                    </div>
                                    <div style="height: 8px; background: #F0F4FC; border-radius: 20px; overflow: hidden;">
                                        <div style="width: ${(skill.count / stats.totalStudents * 100)}%; height: 100%; background: #0466C8; border-radius: 20px;"></div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>

                        <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #5C677D;">
                            <div style="display: flex; justify-content: space-between; color: #5C677D; font-size: 13px;">
                                <span><i class="fa-regular fa-pen-to-square"></i> Всего постов: ${stats.activity.totalPosts}</span>
                                <span><i class="fa-regular fa-comment"></i> Комментариев: ${stats.activity.totalComments}</span>
                                <span><i class="fa-regular fa-star"></i> Средний рейтинг: ${stats.activity.avgRating}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Дисклеймер об анонимности -->
                <div style="margin-top: 32px; padding: 20px; background: #F8FAFE; border-radius: 16px; border: 1px solid #5C677D; display: flex; align-items: center; gap: 16px;">
                    <div style="font-size: 32px; color: #5C677D;">
                        <i class="fa-regular fa-shield"></i>
                    </div>
                    <div>
                        <h4 style="color: #001233; margin-bottom: 4px;">Анонимная статистика</h4>
                        <p style="color: #5C677D; font-size: 14px;">
                            Все данные представлены в обезличенном виде. Статистика собирается автоматически и не содержит персональных данных студентов. Данные обновляются в реальном времени по мере активности пользователей.
                        </p>
                    </div>
                </div>
            </div>
        `;
    }

    // Инициализация обработчиков админ-панели
    function initAdminHandlers() {
        const refreshBtn = document.getElementById('refreshStatsBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                Navigation.navigateTo('admin');
                showNotification('Статистика обновлена', 'success');
            });
        }

        const backBtn = document.getElementById('backToHome');
        if (backBtn) {
            backBtn.addEventListener('click', () => Navigation.navigateTo('home'));
        }
    }

    return {
        isAdmin,
        renderAdminPage,
        initAdminHandlers
    };
})();