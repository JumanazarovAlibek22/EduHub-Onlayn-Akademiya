    // ==================== DATA ====================
    let users = JSON.parse(localStorage.getItem('users')) || [];
    let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    let courses = JSON.parse(localStorage.getItem('courses')) || [
        {
            id: 1,
            title: "JavaScript Full Course",
            description: "JavaScript asoslaridan tortib, DOM, Events, AJAX gacha. 20+ soatlik video darslar.",
            price: 0,
            icon: "💻",
            lessons: [
                { name: "1-dars: Kirish va asoslar", videoId: "dQw4w9WgXcQ" },
                { name: "2-dars: Variables va Data Types", videoId: "dQw4w9WgXcQ" },
                { name: "3-dars: Functions va Scope", videoId: "dQw4w9WgXcQ" },
                { name: "4-dars: Arrays va Objects", videoId: "dQw4w9WgXcQ" },
                { name: "5-dars: DOM Manipulation", videoId: "dQw4w9WgXcQ" }
            ],
            enrolled: [],
            progress: {}
        },
        {
            id: 2,
            title: "React JS 2025",
            description: "React hooks, components, state management, Redux, Next.js asoslari",
            price: 199000,
            icon: "⚛️",
            lessons: [
                { name: "1-dars: React asoslari", videoId: "dQw4w9WgXcQ" },
                { name: "2-dars: Components va Props", videoId: "dQw4w9WgXcQ" },
                { name: "3-dars: State va Lifecycle", videoId: "dQw4w9WgXcQ" },
                { name: "4-dars: Hooks (useState, useEffect)", videoId: "dQw4w9WgXcQ" }
            ],
            enrolled: [],
            progress: {}
        },
        {
            id: 3,
            title: "Python Dasturlash",
            description: "Python sintaksisi, OOP, modullar, kutubxonalar bilan ishlash",
            price: 149000,
            icon: "🐍",
            lessons: [
                { name: "1-dars: Print va Variables", videoId: "dQw4w9WgXcQ" },
                { name: "2-dars: Loops va Conditions", videoId: "dQw4w9WgXcQ" },
                { name: "3-dars: Functions", videoId: "dQw4w9WgXcQ" },
                { name: "4-dars: OOP asoslari", videoId: "dQw4w9WgXcQ" }
            ],
            enrolled: [],
            progress: {}
        }
    ];

    // Save data function
    function saveData() {
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        localStorage.setItem('courses', JSON.stringify(courses));
    }

    // Get YouTube video ID from URL or ID
    function getYouTubeId(url) {
        if (!url) return null;
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?#]+)/,
            /^([a-zA-Z0-9_-]{11})$/
        ];
        for (let pattern of patterns) {
            const match = url.match(pattern);
            if (match) return match[1];
        }
        return url;
    }

    // ==================== AUTH ====================
    function checkAuth() {
        if (!currentUser) {
            let name = prompt("👋 Xush kelibsiz!\nIsmingizni kiriting:\n\n(Admin bo'lish uchun 'Admin' yozing)");
            if (name && name.trim()) {
                name = name.trim();
                let existingUser = users.find(u => u.name === name);
                if (existingUser) {
                    currentUser = existingUser;
                } else {
                    currentUser = {
                        id: Date.now(),
                        name: name,
                        enrolledCourses: [],
                        isAdmin: name === "Admin" || name === "admin",
                        progress: {}
                    };
                    users.push(currentUser);
                }
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                saveData();
            } else {
                // Default user if nothing entered
                currentUser = {
                    id: Date.now(),
                    name: "Student",
                    enrolledCourses: [],
                    isAdmin: false,
                    progress: {}
                };
                users.push(currentUser);
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                saveData();
            }
        }

        document.getElementById('userDisplay').innerHTML = `👤 ${currentUser.name}`;
        if (currentUser.isAdmin) {
            document.getElementById('adminLink').style.display = 'block';
        }

        renderAll();
    }

    function logout() {
        currentUser = null;
        localStorage.removeItem('currentUser');
        location.reload();
    }

    // ==================== PROGRESS ====================
    function getCourseProgress(courseId) {
        const course = courses.find(c => c.id === courseId);
        if (!course) return { completed: [], percent: 0 };
        
        if (!currentUser.progress[courseId]) {
            currentUser.progress[courseId] = { completedLessons: [] };
            saveData();
        }
        
        const completed = currentUser.progress[courseId].completedLessons || [];
        const percent = course.lessons.length > 0 ? (completed.length / course.lessons.length) * 100 : 0;
        return { completed, percent };
    }

    function toggleLessonComplete(courseId, lessonIndex) {
        const course = courses.find(c => c.id === courseId);
        if (!course) return;
        
        if (!currentUser.progress[courseId]) {
            currentUser.progress[courseId] = { completedLessons: [] };
        }
        
        const completed = currentUser.progress[courseId].completedLessons;
        const idx = completed.indexOf(lessonIndex);
        
        if (idx === -1) {
            completed.push(lessonIndex);
        } else {
            completed.splice(idx, 1);
        }
        
        saveData();
        renderAll();
        
        // Refresh modal if open
        if (currentCourseId === courseId) {
            openCourseModal(courseId);
        }
    }

    // ==================== ENROLLMENT ====================
    function enrollCourse(courseId) {
        const course = courses.find(c => c.id === courseId);
        if (!course) return;
        
        if (course.price === 0) {
            if (!currentUser.enrolledCourses.includes(courseId)) {
                currentUser.enrolledCourses.push(courseId);
                if (!course.enrolled.includes(currentUser.id)) {
                    course.enrolled.push(currentUser.id);
                }
                saveData();
                alert(`✅ "${course.title}" kursiga bepul yozildingiz!`);
                renderAll();
            }
        } else {
            if (confirm(`💰 "${course.title}" kursi narxi ${course.price.toLocaleString()} so'm.\n\nSotib olasizmi?`)) {
                if (!currentUser.enrolledCourses.includes(courseId)) {
                    currentUser.enrolledCourses.push(courseId);
                    if (!course.enrolled.includes(currentUser.id)) {
                        course.enrolled.push(currentUser.id);
                    }
                    saveData();
                    alert(`✅ "${course.title}" kursi sotib olindi!`);
                    renderAll();
                }
            }
        }
    }

    // ==================== RENDER FUNCTIONS ====================
    function renderStats() {
        // Home stats
        const homeStats = document.getElementById('homeStats');
        if (homeStats) {
            const totalCourses = courses.length;
            const freeCourses = courses.filter(c => c.price === 0).length;
            const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);
            
            homeStats.innerHTML = `
                <div class="stat-card">
                    <div class="stat-number">${totalCourses}</div>
                    <div class="stat-label">Jami kurslar</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${freeCourses}</div>
                    <div class="stat-label">Bepul kurslar</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${totalLessons}</div>
                    <div class="stat-label">Video darslar</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${currentUser.enrolledCourses.length}</div>
                    <div class="stat-label">Mening kurslarim</div>
                </div>
            `;
        }
        
        // My courses stats
        const myStats = document.getElementById('myStats');
        if (myStats) {
            const myCourses = courses.filter(c => currentUser.enrolledCourses.includes(c.id));
            const totalProgress = myCourses.reduce((sum, c) => {
                const { percent } = getCourseProgress(c.id);
                return sum + percent;
            }, 0);
            const avgProgress = myCourses.length > 0 ? Math.round(totalProgress / myCourses.length) : 0;
            const completedLessons = myCourses.reduce((sum, c) => {
                const { completed } = getCourseProgress(c.id);
                return sum + completed.length;
            }, 0);
            const totalLessons = myCourses.reduce((sum, c) => sum + c.lessons.length, 0);
            
            myStats.innerHTML = `
                <div class="stat-card">
                    <div class="stat-number">${myCourses.length}</div>
                    <div class="stat-label">Mening kurslarim</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${avgProgress}%</div>
                    <div class="stat-label">O'rtacha progress</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${completedLessons}/${totalLessons}</div>
                    <div class="stat-label">Tugallangan darslar</div>
                </div>
            `;
        }
    }

    function renderCourses() {
        const container = document.getElementById('coursesList');
        if (!container) return;
        
        if (courses.length === 0) {
            container.innerHTML = '<div class="empty-state">📭 Hozircha kurslar mavjud emas. Admin panelga kiring va kurs qo\'shing.</div>';
            return;
        }
        
        container.innerHTML = courses.map(course => {
            const isEnrolled = currentUser.enrolledCourses.includes(course.id);
            const priceText = course.price === 0 ? 'BEPUL' : `${course.price.toLocaleString()} so'm`;
            
            return `
                <div class="course-card">
                    <div class="course-img">
                        ${course.icon || '📚'}
                        <div class="price-badge ${course.price === 0 ? 'free' : ''}">${priceText}</div>
                    </div>
                    <div class="course-info">
                        <h3>${course.title}</h3>
                        <p>${course.description.substring(0, 100)}${course.description.length > 100 ? '...' : ''}</p>
                        <div class="course-meta">
                            <span><i>📹</i> ${course.lessons.length} dars</span>
                            <span><i>👥</i> ${course.enrolled.length} o'quvchi</span>
                        </div>
                        ${isEnrolled ? 
                            `<button class="btn btn-watch" onclick="openCourseModal(${course.id})">▶️ Davom etish</button>` :
                            `<button class="btn btn-buy" onclick="enrollCourse(${course.id})">🛒 Yozilish</button>`
                        }
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderMyCourses() {
        const container = document.getElementById('myCoursesList');
        if (!container) return;
        
        const myCourses = courses.filter(c => currentUser.enrolledCourses.includes(c.id));
        
        if (myCourses.length === 0) {
            container.innerHTML = '<div class="empty-state">📭 Siz hali hech qanday kursga yozilmagansiz. Bosh sahifadan kurs tanlang!</div>';
            return;
        }
        
        container.innerHTML = myCourses.map(course => {
            const { percent } = getCourseProgress(course.id);
            return `
                <div class="course-card">
                    <div class="course-img" style="background: linear-gradient(135deg, #27ae60, #219a52);">
                        ${course.icon || '📚'}
                    </div>
                    <div class="course-info">
                        <h3>${course.title}</h3>
                        <div class="progress-bar" style="background:#e0e0e0; border-radius:10px; height:8px; margin:10px 0;">
                            <div style="width:${percent}%; height:100%; background:#27ae60; border-radius:10px;"></div>
                        </div>
                        <p>📊 ${Math.round(percent)}% tugallangan</p>
                        <button class="btn btn-watch" onclick="openCourseModal(${course.id})">▶️ Davom etish</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // ==================== ADMIN FUNCTIONS ====================
    let currentCourseId = null;

    function addLessonField() {
        const container = document.getElementById('lessonsContainer');
        const div = document.createElement('div');
        div.className = 'lesson-item-admin';
        div.innerHTML = `
            <input type="text" placeholder="Dars nomi" class="lesson-name" style="flex: 2;">
            <input type="text" placeholder="YouTube video ID" class="lesson-video" style="flex: 2;">
            <button class="btn-delete" onclick="this.parentElement.remove()">❌</button>
        `;
        container.appendChild(div);
    }

    function addCourse() {
        if (!currentUser?.isAdmin) {
            alert("Faqat admin kurs qo'sha oladi!");
            return;
        }
        
        const title = document.getElementById('courseTitle').value.trim();
        const desc = document.getElementById('courseDesc').value.trim();
        const price = parseInt(document.getElementById('coursePrice').value);
        const icon = document.getElementById('courseIcon').value.trim() || '📚';
        
        if (!title || !desc || isNaN(price)) {
            alert("Kurs nomi, tavsifi va narxini to'ldiring!");
            return;
        }
        
        const lessonInputs = document.querySelectorAll('.lesson-item-admin');
        const lessons = [];
        
        lessonInputs.forEach(input => {
            const name = input.querySelector('.lesson-name')?.value.trim();
            const videoId = input.querySelector('.lesson-video')?.value.trim();
            if (name && videoId) {
                lessons.push({ name: name, videoId: videoId });
            }
        });
        
        if (lessons.length === 0) {
            alert("Hech bo'lmaganda 1 ta dars qo'shing!");
            return;
        }
        
        const newCourse = {
            id: Date.now(),
            title: title,
            description: desc,
            price: price,
            icon: icon,
            lessons: lessons,
            enrolled: [],
            progress: {}
        };
        
        courses.push(newCourse);
        saveData();
        
        // Clear form
        document.getElementById('courseTitle').value = '';
        document.getElementById('courseDesc').value = '';
        document.getElementById('coursePrice').value = '';
        document.getElementById('courseIcon').value = '📚';
        document.getElementById('lessonsContainer').innerHTML = `
            <div class="lesson-item-admin">
                <input type="text" placeholder="Dars nomi" class="lesson-name" style="flex: 2;">
                <input type="text" placeholder="YouTube video ID" class="lesson-video" style="flex: 2;">
                <button class="btn-delete" onclick="this.parentElement.remove()">❌</button>
            </div>
        `;
        
        alert(`✅ "${title}" kursi qo'shildi! ${lessons.length} ta video dars bilan.`);
        renderAll();
    }

    function deleteCourse(courseId) {
        if (confirm("Kursni o'chirmoqchimisiz? Bu kursga yozilgan foydalanuvchilarning progressi ham o'chadi!")) {
            courses = courses.filter(c => c.id !== courseId);
            // Remove from users
            users.forEach(user => {
                user.enrolledCourses = user.enrolledCourses.filter(id => id !== courseId);
                if (user.progress) {
                    delete user.progress[courseId];
                }
            });
            if (currentUser) {
                currentUser.enrolledCourses = currentUser.enrolledCourses.filter(id => id !== courseId);
                if (currentUser.progress) {
                    delete currentUser.progress[courseId];
                }
            }
            saveData();
            renderAll();
            alert("❌ Kurs o'chirildi!");
        }
    }

    function renderAdminCourses() {
        const container = document.getElementById('adminCoursesList');
        if (!container) return;
        
        if (!currentUser?.isAdmin) {
            container.innerHTML = '';
            return;
        }
        
        if (courses.length === 0) {
            container.innerHTML = '<div class="empty-state">📭 Hozircha kurslar mavjud emas</div>';
            return;
        }
        
        container.innerHTML = courses.map(course => `
            <div class="admin-course-card">
                <div>
                    <strong>${course.icon} ${course.title}</strong><br>
                    <small>📹 ${course.lessons.length} dars | 💰 ${course.price === 0 ? 'BEPUL' : course.price.toLocaleString() + ' so\'m'} | 👥 ${course.enrolled.length} o'quvchi</small>
                </div>
                <button class="btn-delete" onclick="deleteCourse(${course.id})">🗑️ O'chirish</button>
            </div>
        `).join('');
    }

    // ==================== VIDEO MODAL ====================
    function openCourseModal(courseId) {
        const course = courses.find(c => c.id === courseId);
        if (!course) return;
        
        currentCourseId = courseId;
        const { completed } = getCourseProgress(courseId);
        
        document.getElementById('modalTitle').innerHTML = `${course.icon} ${course.title}`;
        
        // Show first video
        const firstVideoId = getYouTubeId(course.lessons[0]?.videoId);
        document.getElementById('videoContainer').innerHTML = firstVideoId ? 
            `<iframe src="https://www.youtube.com/embed/${firstVideoId}?autoplay=0" frameborder="0" allowfullscreen></iframe>` :
            `<div style="background:#333; padding:50px; text-align:center; color:white;">Video mavjud emas</div>`;
        
        // Render lessons
        const lessonsHtml = `
            <h3>📚 Darslar</h3>
            ${course.lessons.map((lesson, index) => {
                const isCompleted = completed.includes(index);
                const videoId = getYouTubeId(lesson.videoId);
                return `
                    <div class="lesson-item ${isCompleted ? 'completed' : ''}">
                        <div class="lesson-info">
                            <div class="lesson-title">${lesson.name}</div>
                            ${videoId ? '<small>🎥 Video mavjud</small>' : '<small>⚠️ Video yo\'q</small>'}
                        </div>
                        <div class="lesson-actions">
                            ${videoId ? `<button class="watch-btn" onclick="playLessonVideo(${courseId}, ${index})">🎬 Ko'rish</button>` : ''}
                            <button class="complete-btn" onclick="toggleLessonComplete(${courseId}, ${index})">
                                ${isCompleted ? '❌ Bekor qilish' : '✅ Tugallandi'}
                            </button>
                        </div>
                    </div>
                `;
            }).join('')}
        `;
        
        document.getElementById('modalLessons').innerHTML = lessonsHtml;
        document.getElementById('videoModal').style.display = 'flex';
    }

    function playLessonVideo(courseId, lessonIndex) {
        const course = courses.find(c => c.id === courseId);
        if (!course) return;
        
        const lesson = course.lessons[lessonIndex];
        const videoId = getYouTubeId(lesson.videoId);
        
        if (videoId) {
            document.getElementById('videoContainer').innerHTML = `
                <iframe src="https://www.youtube.com/embed/${videoId}?autoplay=1" frameborder="0" allowfullscreen></iframe>
            `;
        } else {
            alert("Bu dars uchun video mavjud emas!");
        }
    }

    function closeModal() {
        document.getElementById('videoModal').style.display = 'none';
        renderAll();
    }

    // ==================== PAGE NAVIGATION ====================
    function showPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        if (page === 'home') {
            document.getElementById('homePage').classList.add('active');
            renderStats();
            renderCourses();
        }
        if (page === 'mycourses') {
            document.getElementById('mycoursesPage').classList.add('active');
            renderStats();
            renderMyCourses();
        }
        if (page === 'admin') {
            if (currentUser?.isAdmin) {
                document.getElementById('adminPage').classList.add('active');
                renderAdminCourses();
            } else {
                alert("Faqat adminlar uchun!");
                showPage('home');
            }
        }
    }

    function renderAll() {
        renderStats();
        renderCourses();
        renderMyCourses();
        renderAdminCourses();
    }

    // ==================== INIT ====================
    checkAuth();