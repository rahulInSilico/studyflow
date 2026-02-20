
    // Default Configuration
    const defaultConfig = {
      app_title: 'StudyFlow Pro',
      welcome_message: 'Welcome back!',
      motivational_quote: 'Stay focused, achieve greatness!',
      primary_color: '#6366f1',
      secondary_color: '#a855f7',
      background_color: '#0f172a',
      text_color: '#ffffff',
      accent_color: '#22c55e'
    };
    
    // App State
    let appState = {
      isLoggedIn: false,
      currentUser: null,
      currentSection: 'dashboard',
      timerRunning: false,
      timerPaused: false,
      timerSeconds: 25 * 60,
      timerDuration: 25 * 60,
      timerInterval: null,
      focusDuration: 25,
      musicEnabled: true,
      distractionBlockEnabled: true,
      isFullscreen: false,
      currentWallpaper: 1,
      dailyGoalHours: 4,
      calendarMonth: new Date().getMonth(),
      calendarYear: new Date().getFullYear(),
      selectedSubjectColor: '#6366f1',
      selectedSubjectIcon: '📚'
    };
    
    // Data Storage
    let subjects = [];
    let goals = [];
    let sessions = [];
    let blockedKeywords = [];
    let achievements = [];
    
    // localStorage helpers
    function loadData() {
      const data = JSON.parse(localStorage.getItem('studyflow-data') || '[]');
      processData(data);
      updateUI();
    }
    
    function persistData() {
      const data = [...subjects, ...goals, ...sessions, ...blockedKeywords, ...achievements];
      localStorage.setItem('studyflow-data', JSON.stringify(data));
    }
    
    // Default blocked keywords categories
    const keywordCategories = {
      social: ['facebook', 'instagram', 'tiktok', 'twitter', 'snapchat', 'reddit', 'tumblr', 'pinterest'],
      gaming: ['steam', 'epic games', 'roblox', 'minecraft', 'fortnite', 'valorant', 'league of legends', 'online games'],
      video: ['youtube', 'netflix', 'twitch', 'hulu', 'disney+', 'hbo', 'prime video'],
      adult: ['porn', 'xxx', 'adult', 'nsfw', '18+', 'explicit'],
      shopping: ['amazon', 'ebay', 'aliexpress', 'walmart', 'target', 'shopping', 'deals']
    };
    
    // Default achievements
    const defaultAchievements = [
      { name: 'First Steps', icon: '🎯', description: 'Complete your first study session', condition: 'sessions >= 1' },
      { name: 'Dedicated Learner', icon: '📚', description: 'Study for 10 hours total', condition: 'totalHours >= 10' },
      { name: 'Week Warrior', icon: '⚔️', description: 'Maintain a 7-day streak', condition: 'streak >= 7' },
      { name: 'Month Master', icon: '👑', description: 'Maintain a 30-day streak', condition: 'streak >= 30' },
      { name: 'Goal Getter', icon: '🏆', description: 'Complete your first goal', condition: 'completedGoals >= 1' },
      { name: 'Subject Expert', icon: '🎓', description: 'Add 5 subjects', condition: 'subjects >= 5' },
      { name: 'Focus Champion', icon: '🧘', description: 'Complete a 60+ minute session', condition: 'longSession' },
      { name: 'Early Bird', icon: '🌅', description: 'Study before 7 AM', condition: 'earlySession' },
      { name: 'Night Owl', icon: '🦉', description: 'Study after 10 PM', condition: 'lateSession' },
      { name: 'Century Club', icon: '💯', description: 'Study for 100 hours total', condition: 'totalHours >= 100' },
      { name: 'Distraction Destroyer', icon: '🛡️', description: 'Complete 10 sessions with distraction blocking', condition: 'blockedSessions >= 10' },
      { name: 'Perfectionist', icon: '✨', description: 'Complete 5 goals', condition: 'completedGoals >= 5' }
    ];
    
    // mobile menu toggle handler
    document.addEventListener('DOMContentLoaded', () => {
      const btn = document.getElementById('mobile-menu-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          document.body.classList.toggle('sidebar-open');
        });
      }
      // hide sidebar when a nav item is clicked (phone)
      document.querySelectorAll('#sidebar .sidebar-item').forEach(item => {
        item.addEventListener('click', () => {
          if (window.innerWidth <= 412) document.body.classList.remove('sidebar-open');
        });
      });
    });

    // Initialize App
    async function initializeApp() {
      // Initialize Element SDK
      if (window.elementSdk) {
        window.elementSdk.init({
          defaultConfig,
          onConfigChange: async (config) => {
            document.getElementById('login-title').textContent = config.app_title || defaultConfig.app_title;
            document.getElementById('sidebar-title').textContent = (config.app_title || defaultConfig.app_title).split(' ')[0];
            document.getElementById('welcome-text').textContent = config.welcome_message || defaultConfig.welcome_message;
            document.getElementById('motivational-text').textContent = config.motivational_quote || defaultConfig.motivational_quote;
          },
          mapToCapabilities: (config) => ({
            recolorables: [
              { get: () => config.primary_color || defaultConfig.primary_color, set: (v) => window.elementSdk.setConfig({ primary_color: v }) },
              { get: () => config.secondary_color || defaultConfig.secondary_color, set: (v) => window.elementSdk.setConfig({ secondary_color: v }) },
              { get: () => config.background_color || defaultConfig.background_color, set: (v) => window.elementSdk.setConfig({ background_color: v }) },
              { get: () => config.text_color || defaultConfig.text_color, set: (v) => window.elementSdk.setConfig({ text_color: v }) },
              { get: () => config.accent_color || defaultConfig.accent_color, set: (v) => window.elementSdk.setConfig({ accent_color: v }) }
            ],
            borderables: [],
            fontEditable: undefined,
            fontSizeable: undefined
          }),
          mapToEditPanelValues: (config) => new Map([
            ['app_title', config.app_title || defaultConfig.app_title],
            ['welcome_message', config.welcome_message || defaultConfig.welcome_message],
            ['motivational_quote', config.motivational_quote || defaultConfig.motivational_quote]
          ])
        });
      }
      
      // load data from localStorage
      loadData();
      
      initializeDefaultBlockedKeywords();
      renderActivityChart();
      renderCalendar();
      renderHeatmap();
      renderStreakCalendar();
      renderAchievements();
    }
    
    // Process data from SDK
    function processData(data) {
      subjects = data.filter(d => d.type === 'subject');
      goals = data.filter(d => d.type === 'goal');
      sessions = data.filter(d => d.type === 'session');
      blockedKeywords = data.filter(d => d.type === 'blocked_keyword');
      achievements = data.filter(d => d.type === 'achievement');
    }
    
    // UI Update Functions
    function updateUI() {
      updateStats();
      updateSubjectsGrid();
      updateGoals();
      updateSessionSubjectDropdown();
      updateGoalSubjectDropdown();
      renderBlockedKeywords();
      renderRecentSessions();
      renderRecentSubjects();
      updateStreakInfo();
      checkAchievements();
    }
    
    function updateStats() {
      const today = new Date().toDateString();
      const todaySessions = sessions.filter(s => new Date(s.session_date).toDateString() === today);
      const todayMinutes = todaySessions.reduce((sum, s) => sum + (s.session_duration || 0), 0);
      
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekSessions = sessions.filter(s => new Date(s.session_date) >= weekStart);
      const weekMinutes = weekSessions.reduce((sum, s) => sum + (s.session_duration || 0), 0);
      
      const completedGoalsCount = goals.filter(g => g.goal_completed).length;
      
      document.getElementById('today-hours').textContent = formatTime(todayMinutes);
      document.getElementById('weekly-hours').textContent = Math.floor(weekMinutes / 60) + 'h';
      document.getElementById('goals-completed').textContent = completedGoalsCount;
      document.getElementById('subjects-count').textContent = subjects.length;
      
      // Update progress circle
      const goalMinutes = appState.dailyGoalHours * 60;
      const progress = Math.min((todayMinutes / goalMinutes) * 100, 100);
      const circumference = 2 * Math.PI * 80;
      const offset = circumference - (progress / 100) * circumference;
      
      document.getElementById('progress-circle').style.strokeDashoffset = offset;
      document.getElementById('progress-percent').textContent = Math.round(progress) + '%';
    }
    
    function formatTime(minutes) {
      const hrs = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
    }
    
    function updateSubjectsGrid() {
      const grid = document.getElementById('subjects-grid');
      let html = '';
      
      subjects.forEach(subject => {
        const subjectSessions = sessions.filter(s => s.session_subject_id === subject.id);
        const totalMinutes = subjectSessions.reduce((sum, s) => sum + (s.session_duration || 0), 0);
        
        html += `
          <div class="glass-card rounded-2xl p-6 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1" style="background: ${subject.subject_color}"></div>
            <div class="flex items-center gap-3 mb-4">
              <span class="text-3xl">${subject.subject_icon}</span>
              <div>
                <h4 class="font-semibold">${subject.subject_name}</h4>
                <p class="text-slate-400 text-sm">${formatTime(totalMinutes)} studied</p>
              </div>
            </div>
            <button onclick="startSessionWithSubject('${subject.id}')" class="w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 transition text-sm">
              Start Session
            </button>
            <button onclick="deleteSubject('${subject.__backendId}')" class="absolute top-4 right-4 p-1 rounded-lg hover:bg-red-500/30 transition text-red-400 opacity-50 hover:opacity-100">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        `;
      });
      
      html += `
        <div class="glass-card rounded-2xl p-6 border-2 border-dashed border-white/20 flex flex-col items-center justify-center min-h-[200px] cursor-pointer hover:border-indigo-500/50 transition" onclick="showAddSubjectModal()">
          <svg class="w-12 h-12 text-slate-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          <p class="text-slate-400">Add new subject</p>
        </div>
      `;
      
      grid.innerHTML = html;
    }
    
    function updateGoals() {
      const activeContainer = document.getElementById('active-goals');
      const completedContainer = document.getElementById('completed-goals');
      
      const activeGoals = goals.filter(g => !g.goal_completed);
      const completedGoals = goals.filter(g => g.goal_completed);
      
      if (activeGoals.length === 0) {
        activeContainer.innerHTML = '<p class="text-slate-400 text-center py-8">No active goals. Create one to get started!</p>';
      } else {
        activeContainer.innerHTML = activeGoals.map(goal => {
          const progress = Math.min((goal.goal_current_hours / goal.goal_target_hours) * 100, 100);
          const subject = subjects.find(s => s.id === goal.goal_subject_id);
          
          return `
            <div class="p-4 rounded-xl bg-white/5">
              <div class="flex items-center justify-between mb-2">
                <h4 class="font-medium">${goal.goal_title}</h4>
                <button onclick="deleteGoal('${goal.__backendId}')" class="p-1 rounded-lg hover:bg-red-500/30 transition text-red-400 opacity-50 hover:opacity-100">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
              ${subject ? `<p class="text-sm text-slate-400 mb-2">${subject.subject_icon} ${subject.subject_name}</p>` : ''}
              <div class="w-full h-2 rounded-full bg-white/10 mb-2">
                <div class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600" style="width: ${progress}%"></div>
              </div>
              <div class="flex justify-between text-sm text-slate-400">
                <span>${goal.goal_current_hours || 0}h / ${goal.goal_target_hours}h</span>
                <span>${goal.goal_deadline ? new Date(goal.goal_deadline).toLocaleDateString() : 'No deadline'}</span>
              </div>
            </div>
          `;
        }).join('');
      }
      
      if (completedGoals.length === 0) {
        completedContainer.innerHTML = '<p class="text-slate-400 text-center py-8">Complete your first goal to see it here!</p>';
      } else {
        completedContainer.innerHTML = completedGoals.map(goal => `
          <div class="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <h4 class="font-medium">${goal.goal_title}</h4>
            </div>
            <p class="text-sm text-slate-400 mt-1">${goal.goal_target_hours}h completed</p>
          </div>
        `).join('');
      }
    }
    
    function updateSessionSubjectDropdown() {
      const select = document.getElementById('session-subject');
      select.innerHTML = '<option value="">-- Select a subject --</option>' + 
        subjects.map(s => `<option value="${s.id}">${s.subject_icon} ${s.subject_name}</option>`).join('');
    }
    
    function updateGoalSubjectDropdown() {
      const select = document.getElementById('new-goal-subject');
      select.innerHTML = '<option value="">-- Any Subject --</option>' + 
        subjects.map(s => `<option value="${s.id}">${s.subject_icon} ${s.subject_name}</option>`).join('');
    }
    
    function renderRecentSessions() {
      const container = document.getElementById('recent-sessions');
      const recent = sessions.slice(-5).reverse();
      
      if (recent.length === 0) {
        container.innerHTML = '<p class="text-slate-400 text-center py-8">No sessions yet. Start studying!</p>';
        return;
      }
      
      container.innerHTML = recent.map(session => {
        const subject = subjects.find(s => s.id === session.session_subject_id);
        return `
          <div class="flex items-center gap-3 p-3 rounded-xl bg-white/5">
            <span class="text-2xl">${subject?.subject_icon || 'ðŸ“š'}</span>
            <div class="flex-1">
              <p class="font-medium text-sm">${subject?.subject_name || 'General Study'}</p>
              <p class="text-slate-400 text-xs">${new Date(session.session_date).toLocaleDateString()}</p>
            </div>
            <span class="text-indigo-400 font-medium">${formatTime(session.session_duration)}</span>
          </div>
        `;
      }).join('');
    }
    
    function renderRecentSubjects() {
      const container = document.getElementById('recent-subjects');
      
      if (subjects.length === 0) {
        container.innerHTML = '<p class="text-slate-400 text-sm">Add subjects to get started</p>';
        return;
      }
      
      container.innerHTML = subjects.slice(0, 3).map(subject => `
        <button onclick="startSessionWithSubject('${subject.id}')" class="w-full flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition text-left">
          <span class="text-xl">${subject.subject_icon}</span>
          <span class="text-sm">${subject.subject_name}</span>
        </button>
      `).join('');
    }
    
    function renderActivityChart() {
      const container = document.getElementById('activity-chart');
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const weekData = new Array(7).fill(0);
      
      // Calculate study time for each day of the week
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay() + 1);
      
      sessions.forEach(session => {
        const sessionDate = new Date(session.session_date);
        const dayDiff = Math.floor((sessionDate - weekStart) / (1000 * 60 * 60 * 24));
        if (dayDiff >= 0 && dayDiff < 7) {
          weekData[dayDiff] += session.session_duration || 0;
        }
      });
      
      const maxMinutes = Math.max(...weekData, 60);
      
      container.innerHTML = weekData.map((minutes, i) => {
        const height = Math.max((minutes / maxMinutes) * 100, 5);
        return `
          <div class="flex-1 flex flex-col items-center">
            <div class="w-full rounded-t-lg bg-gradient-to-t from-indigo-600 to-purple-500 transition-all duration-500" style="height: ${height}%"></div>
          </div>
        `;
      }).join('');
    }
    
    // Calendar Functions
    function renderCalendar() {
      const grid = document.getElementById('calendar-grid');
      const monthDisplay = document.getElementById('calendar-month');
      
      const date = new Date(appState.calendarYear, appState.calendarMonth, 1);
      const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      monthDisplay.textContent = monthName;
      
      const firstDay = date.getDay();
      const daysInMonth = new Date(appState.calendarYear, appState.calendarMonth + 1, 0).getDate();
      
      let html = '';
      
      // Empty cells for days before first day
      for (let i = 0; i < firstDay; i++) {
        html += '<div class="h-12 rounded-lg"></div>';
      }
      
      // Days of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const dayDate = new Date(appState.calendarYear, appState.calendarMonth, day);
        const dayStr = dayDate.toDateString();
        const daySessions = sessions.filter(s => new Date(s.session_date).toDateString() === dayStr);
        const dayMinutes = daySessions.reduce((sum, s) => sum + (s.session_duration || 0), 0);
        
        let bgClass = 'bg-white/5';
        if (dayMinutes > 0) {
          if (dayMinutes < 60) bgClass = 'bg-indigo-500/30';
          else if (dayMinutes < 120) bgClass = 'bg-indigo-500/50';
          else if (dayMinutes < 240) bgClass = 'bg-indigo-500/70';
          else bgClass = 'bg-indigo-500';
        }
        
        const isToday = dayDate.toDateString() === new Date().toDateString();
        const todayClass = isToday ? 'ring-2 ring-indigo-400' : '';
        
        html += `
          <div class="h-12 rounded-lg ${bgClass} ${todayClass} flex items-center justify-center text-sm font-medium cursor-pointer hover:ring-2 hover:ring-white/30 transition">
            ${day}
          </div>
        `;
      }
      
      grid.innerHTML = html;
    }
    
    function changeMonth(delta) {
      appState.calendarMonth += delta;
      if (appState.calendarMonth > 11) {
        appState.calendarMonth = 0;
        appState.calendarYear++;
      } else if (appState.calendarMonth < 0) {
        appState.calendarMonth = 11;
        appState.calendarYear--;
      }
      renderCalendar();
    }
    
    function renderHeatmap() {
      const container = document.getElementById('heatmap');
      const weeks = 12;
      const today = new Date();
      
      let html = '';
      
      for (let week = weeks - 1; week >= 0; week--) {
        let weekHtml = '<div class="flex flex-col gap-1">';
        for (let day = 0; day < 7; day++) {
          const date = new Date(today);
          date.setDate(date.getDate() - (week * 7 + (6 - day)));
          const dayStr = date.toDateString();
          
          const daySessions = sessions.filter(s => new Date(s.session_date).toDateString() === dayStr);
          const dayMinutes = daySessions.reduce((sum, s) => sum + (s.session_duration || 0), 0);
          
          let bgClass = 'bg-white/5';
          if (dayMinutes > 0) {
            if (dayMinutes < 30) bgClass = 'bg-indigo-500/30';
            else if (dayMinutes < 60) bgClass = 'bg-indigo-500/50';
            else if (dayMinutes < 120) bgClass = 'bg-indigo-500/70';
            else bgClass = 'bg-indigo-500';
          }
          
          weekHtml += `<div class="heatmap-cell w-3 h-3 rounded-sm ${bgClass}" title="${date.toLocaleDateString()}: ${formatTime(dayMinutes)}"></div>`;
        }
        weekHtml += '</div>';
        html += weekHtml;
      }
      
      container.innerHTML = html;
    }
    
    function renderStreakCalendar() {
      const container = document.getElementById('streak-calendar');
      const today = new Date();
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      
      let html = '';
      
      // Day headers
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(day => {
        html += `<div class="h-8 flex items-center justify-center text-xs text-slate-400">${day}</div>`;
      });
      
      // Empty cells
      for (let i = 0; i < monthStart.getDay(); i++) {
        html += '<div class="h-8"></div>';
      }
      
      // Days
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(today.getFullYear(), today.getMonth(), day);
        const dayStr = date.toDateString();
        const hasSession = sessions.some(s => new Date(s.session_date).toDateString() === dayStr);
        
        const bgClass = hasSession ? 'bg-orange-500' : 'bg-white/10';
        const isToday = date.toDateString() === today.toDateString();
        const todayClass = isToday ? 'ring-2 ring-white' : '';
        
        html += `<div class="h-8 rounded-lg ${bgClass} ${todayClass} flex items-center justify-center text-xs">${day}</div>`;
      }
      
      container.innerHTML = html;
    }
    
    function updateStreakInfo() {
      const streak = calculateStreak();
      const longestStreak = calculateLongestStreak();
      const totalDays = new Set(sessions.map(s => new Date(s.session_date).toDateString())).size;
      
      const thisMonth = new Date().getMonth();
      const thisYear = new Date().getFullYear();
      const thisMonthDays = new Set(
        sessions
          .filter(s => {
            const d = new Date(s.session_date);
            return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
          })
          .map(s => new Date(s.session_date).toDateString())
      ).size;
      
      document.getElementById('current-streak').textContent = streak;
      document.getElementById('streak-count').textContent = streak;
      document.getElementById('longest-streak').textContent = longestStreak;
      document.getElementById('total-days').textContent = totalDays;
      document.getElementById('this-month-days').textContent = thisMonthDays;
    }
    
    function calculateStreak() {
      const dates = [...new Set(sessions.map(s => new Date(s.session_date).toDateString()))].sort((a, b) => new Date(b) - new Date(a));
      
      if (dates.length === 0) return 0;
      
      let streak = 0;
      let currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      
      for (const dateStr of dates) {
        const sessionDate = new Date(dateStr);
        sessionDate.setHours(0, 0, 0, 0);
        
        const diffDays = Math.floor((currentDate - sessionDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 1) {
          streak++;
          currentDate = sessionDate;
        } else {
          break;
        }
      }
      
      return streak;
    }
    
    function calculateLongestStreak() {
      const dates = [...new Set(sessions.map(s => new Date(s.session_date).toDateString()))]
        .map(d => new Date(d))
        .sort((a, b) => a - b);
      
      if (dates.length === 0) return 0;
      
      let maxStreak = 1;
      let currentStreak = 1;
      
      for (let i = 1; i < dates.length; i++) {
        const diff = Math.floor((dates[i] - dates[i - 1]) / (1000 * 60 * 60 * 24));
        if (diff === 1) {
          currentStreak++;
          maxStreak = Math.max(maxStreak, currentStreak);
        } else {
          currentStreak = 1;
        }
      }
      
      return maxStreak;
    }
    
    // Achievement Functions
    function renderAchievements() {
      const container = document.getElementById('achievements-grid');
      
      const totalMinutes = sessions.reduce((sum, s) => sum + (s.session_duration || 0), 0);
      const totalHours = totalMinutes / 60;
      const streak = calculateStreak();
      const completedGoalsCount = goals.filter(g => g.goal_completed).length;
      
      container.innerHTML = defaultAchievements.map(achievement => {
        let unlocked = false;
        
        // Check conditions
        if (achievement.condition === 'sessions >= 1') unlocked = sessions.length >= 1;
        else if (achievement.condition === 'totalHours >= 10') unlocked = totalHours >= 10;
        else if (achievement.condition === 'totalHours >= 100') unlocked = totalHours >= 100;
        else if (achievement.condition === 'streak >= 7') unlocked = streak >= 7;
        else if (achievement.condition === 'streak >= 30') unlocked = streak >= 30;
        else if (achievement.condition === 'completedGoals >= 1') unlocked = completedGoalsCount >= 1;
        else if (achievement.condition === 'completedGoals >= 5') unlocked = completedGoalsCount >= 5;
        else if (achievement.condition === 'subjects >= 5') unlocked = subjects.length >= 5;
        else if (achievement.condition === 'longSession') unlocked = sessions.some(s => s.session_duration >= 60);
        else if (achievement.condition === 'earlySession') unlocked = sessions.some(s => new Date(s.session_date).getHours() < 7);
        else if (achievement.condition === 'lateSession') unlocked = sessions.some(s => new Date(s.session_date).getHours() >= 22);
        else if (achievement.condition === 'blockedSessions >= 10') unlocked = sessions.filter(s => s.session_notes?.includes('blocked')).length >= 10;
        
        return `
          <div class="glass-card rounded-2xl p-6 text-center ${unlocked ? '' : 'opacity-50 grayscale'}">
            <div class="text-5xl mb-3">${achievement.icon}</div>
            <h4 class="font-semibold mb-1">${achievement.name}</h4>
            <p class="text-slate-400 text-sm">${achievement.description}</p>
            ${unlocked ? '<p class="text-green-400 text-xs mt-2">âœ“ Unlocked</p>' : '<p class="text-slate-500 text-xs mt-2">ðŸ”’ Locked</p>'}
          </div>
        `;
      }).join('');
    }
    
    function checkAchievements() {
      // Achievement checking is handled in renderAchievements
      renderAchievements();
    }
    
    // Distraction Block Functions
    function initializeDefaultBlockedKeywords() {
      renderBlockedKeywords();
    }
    
    function renderBlockedKeywords() {
      const container = document.getElementById('blocked-keywords-list');
      
      if (blockedKeywords.length === 0) {
        container.innerHTML = '<p class="text-slate-400 text-center py-4">No keywords blocked yet. Add some or use quick categories.</p>';
        return;
      }
      
      container.innerHTML = blockedKeywords.map(kw => `
        <div class="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/30">
          <span>${kw.blocked_keyword}</span>
          <button onclick="removeBlockedKeyword('${kw.__backendId}')" class="p-1 rounded hover:bg-red-500/30 transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
      `).join('');
    }
    
    function addBlockedKeyword() {
      const input = document.getElementById('block-keyword-input');
      const keyword = input.value.trim().toLowerCase();
      
      if (!keyword) return;
      if (blockedKeywords.some(k => k.blocked_keyword === keyword)) {
        showToast('Keyword already blocked');
        return;
      }
      if (blockedKeywords.length >= 999) {
        showToast('Maximum keywords reached');
        return;
      }

      const item = {
        type: 'blocked_keyword',
        id: Date.now().toString(),
        __backendId: Date.now().toString(),
        blocked_keyword: keyword
      };
      blockedKeywords.push(item);
      persistData();
      updateUI();

      input.value = '';
      showToast('Keyword blocked');
    }
    
    function removeBlockedKeyword(backendId) {
      blockedKeywords = blockedKeywords.filter(k => k.__backendId !== backendId);
      persistData();
      updateUI();
      showToast('Keyword removed');
    }
    
    function addCategoryKeywords(category) {
      const keywords = keywordCategories[category] || [];
      let added = 0;
      
      for (const keyword of keywords) {
        if (!blockedKeywords.some(k => k.blocked_keyword === keyword) && blockedKeywords.length + added < 999) {
          const item = {
            type: 'blocked_keyword',
            id: Date.now().toString() + Math.random(),
            __backendId: Date.now().toString() + Math.random(),
            blocked_keyword: keyword
          };
          blockedKeywords.push(item);
          added++;
        }
      }
      
      if (added) {
        persistData();
        updateUI();
      }
      showToast(`Added ${added} keywords from ${category}`);
    }
    
    // Timer Functions
    function setFocusDuration(minutes) {
      appState.focusDuration = minutes;
      appState.timerSeconds = minutes * 60;
      appState.timerDuration = minutes * 60;
      
      document.getElementById('custom-duration').value = minutes;
      document.getElementById('duration-display').textContent = `${minutes} minutes`;
      updateTimerDisplay();
      
      // Update button styles
      document.querySelectorAll('.focus-duration-btn').forEach(btn => {
        btn.classList.remove('bg-indigo-500/30', 'border', 'border-indigo-500');
        btn.classList.add('bg-white/10');
      });
      event.target.classList.remove('bg-white/10');
      event.target.classList.add('bg-indigo-500/30', 'border', 'border-indigo-500');
    }
    
    function updateCustomDuration(value) {
      appState.focusDuration = parseInt(value);
      appState.timerSeconds = parseInt(value) * 60;
      appState.timerDuration = parseInt(value) * 60;
      document.getElementById('duration-display').textContent = `${value} minutes`;
      updateTimerDisplay();
    }
    
    function updateTimerDisplay() {
      const minutes = Math.floor(appState.timerSeconds / 60);
      const seconds = appState.timerSeconds % 60;
      const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      
      document.getElementById('timer-time').textContent = timeStr;
      document.getElementById('fullscreen-timer').textContent = timeStr;
      
      // Update progress ring
      const progress = appState.timerSeconds / appState.timerDuration;
      const circumference = 2 * Math.PI * 110;
      const offset = circumference * progress;
      document.getElementById('timer-progress').style.strokeDashoffset = circumference - offset;
      
      const fullscreenCircumference = 2 * Math.PI * 140;
      const fullscreenOffset = fullscreenCircumference * progress;
      document.getElementById('fullscreen-timer-progress').style.strokeDashoffset = fullscreenCircumference - fullscreenOffset;
    }
    
    function startTimer() {
      if (appState.timerRunning && !appState.timerPaused) return;
      
      appState.timerRunning = true;
      appState.timerPaused = false;
      
      document.getElementById('timer-status').textContent = 'Focus time!';
      document.getElementById('fullscreen-status').textContent = 'Focus Time';
      
      document.getElementById('start-btn').classList.add('hidden');
      document.getElementById('pause-btn').classList.remove('hidden');
      document.getElementById('stop-btn').classList.remove('hidden');
      
      appState.timerInterval = setInterval(() => {
        if (appState.timerSeconds > 0) {
          appState.timerSeconds--;
          updateTimerDisplay();
        } else {
          completeTimer();
        }
      }, 1000);
      
      // Update subject display
      const subjectId = document.getElementById('session-subject').value;
      const subject = subjects.find(s => s.id === subjectId);
      document.getElementById('fullscreen-subject').textContent = subject ? `${subject.subject_icon} ${subject.subject_name}` : 'Focus Session';
    }
    
    function pauseTimer() {
      if (!appState.timerRunning) return;
      
      appState.timerPaused = true;
      clearInterval(appState.timerInterval);
      
      document.getElementById('timer-status').textContent = 'Paused';
      document.getElementById('fullscreen-status').textContent = 'Paused';
      
      document.getElementById('start-btn').classList.remove('hidden');
      document.getElementById('start-btn').innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/></svg> Resume';
      document.getElementById('pause-btn').classList.add('hidden');
    }
    
    function stopTimer() {
      const elapsed = appState.timerDuration - appState.timerSeconds;
      const elapsedMinutes = Math.floor(elapsed / 60);
      
      clearInterval(appState.timerInterval);
      appState.timerRunning = false;
      appState.timerPaused = false;
      
      if (elapsedMinutes > 0) {
        saveSession(elapsedMinutes);
      }
      
      resetTimerUI();
      exitFullscreenFocus();
    }
    
    async function completeTimer() {
      clearInterval(appState.timerInterval);
      appState.timerRunning = false;
      
      const minutes = appState.focusDuration;
      await saveSession(minutes);
      
      showToast(`Great job! ${minutes} minute session completed! ðŸŽ‰`);
      
      resetTimerUI();
      exitFullscreenFocus();
    }
    
    async function saveSession(minutes) {
      const subjectId = document.getElementById('session-subject').value;
      const distractionBlocked = document.getElementById('distraction-block-toggle').checked;
      
      const item = {
        type: 'session',
        id: Date.now().toString(),
        __backendId: Date.now().toString(),
        session_date: new Date().toISOString(),
        session_duration: minutes,
        session_subject_id: subjectId || null,
        session_notes: distractionBlocked ? 'blocked' : ''
      };
      sessions.push(item);

      // Update goal progress
      if (subjectId) {
        const goal = goals.find(g => g.goal_subject_id === subjectId && !g.goal_completed);
        if (goal) {
          const newHours = (goal.goal_current_hours || 0) + (minutes / 60);
          const completed = newHours >= goal.goal_target_hours;
          goal.goal_current_hours = newHours;
          goal.goal_completed = completed;
        }
      }

      persistData();
      updateUI();
    }
    
    function resetTimerUI() {
      appState.timerSeconds = appState.focusDuration * 60;
      appState.timerDuration = appState.focusDuration * 60;
      
      document.getElementById('timer-status').textContent = 'Ready to start';
      document.getElementById('fullscreen-status').textContent = 'Focus Time';
      
      document.getElementById('start-btn').classList.remove('hidden');
      document.getElementById('start-btn').innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/></svg> Start';
      document.getElementById('pause-btn').classList.add('hidden');
      document.getElementById('stop-btn').classList.add('hidden');
      
      updateTimerDisplay();
    }
    
    function toggleFullscreen() {
      appState.isFullscreen = !appState.isFullscreen;
      document.getElementById('focus-fullscreen').classList.toggle('hidden', !appState.isFullscreen);
      
      if (appState.isFullscreen && !appState.timerRunning) {
        startTimer();
      }
    }
    
    function exitFullscreenFocus() {
      appState.isFullscreen = false;
      document.getElementById('focus-fullscreen').classList.add('hidden');
    }
    
    function showDistractionWarning() {
      document.getElementById('distraction-warning').classList.remove('hidden');
    }
    
    function hideDistractionWarning() {
      document.getElementById('distraction-warning').classList.add('hidden');
    }
    
    function startSessionWithSubject(subjectId) {
      navigateTo('session');
      document.getElementById('session-subject').value = subjectId;
    }
    
    // Navigation
    function navigateTo(section) {
      appState.currentSection = section;
      
      // Hide all sections
      document.querySelectorAll('main > section').forEach(s => s.classList.add('hidden'));
      
      // Show target section
      document.getElementById(`section-${section}`).classList.remove('hidden');
      
      // Update sidebar
      document.querySelectorAll('.sidebar-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === section) {
          item.classList.add('active');
        }
      });
      
      // Refresh data for specific sections
      if (section === 'calendar') {
        renderCalendar();
        renderHeatmap();
      } else if (section === 'streaks') {
        renderStreakCalendar();
        updateStreakInfo();
      } else if (section === 'achievements') {
        renderAchievements();
      } else if (section === 'dashboard') {
        renderActivityChart();
      }
    }
    
    // Modal Functions
    function showAddSubjectModal() {
      document.getElementById('modal-overlay').classList.remove('hidden');
      document.getElementById('add-subject-modal').classList.remove('hidden');
    }
    
    function showAddGoalModal() {
      document.getElementById('modal-overlay').classList.remove('hidden');
      document.getElementById('add-goal-modal').classList.remove('hidden');
      updateGoalSubjectDropdown();
    }
    
    function showResetConfirm() {
      document.getElementById('modal-overlay').classList.remove('hidden');
      document.getElementById('reset-confirm-modal').classList.remove('hidden');
    }
    
    function closeModal() {
      document.getElementById('modal-overlay').classList.add('hidden');
      document.querySelectorAll('#modal-overlay > div').forEach(m => m.classList.add('hidden'));
    }
    
    function selectSubjectColor(color) {
      appState.selectedSubjectColor = color;
      document.querySelectorAll('.subject-color-btn').forEach(btn => {
        btn.classList.remove('border-white');
        btn.classList.add('border-transparent');
      });
      event.target.classList.remove('border-transparent');
      event.target.classList.add('border-white');
    }
    
    function selectSubjectIcon(icon) {
      appState.selectedSubjectIcon = icon;
      document.querySelectorAll('.subject-icon-btn').forEach(btn => {
        btn.classList.remove('bg-indigo-500/30');
        btn.classList.add('bg-white/10');
      });
      event.target.classList.remove('bg-white/10');
      event.target.classList.add('bg-indigo-500/30');
    }
    
    function saveSubject() {
      const name = document.getElementById('new-subject-name').value.trim();
      if (!name) {
        showToast('Please enter a subject name');
        return;
      }
      
      if (subjects.length >= 999) {
        showToast('Maximum subjects reached');
        return;
      }
      
      const item = {
        type: 'subject',
        id: Date.now().toString(),
        __backendId: Date.now().toString(),
        subject_name: name,
        subject_color: appState.selectedSubjectColor,
        subject_icon: appState.selectedSubjectIcon
      };
      subjects.push(item);
      persistData();
      updateUI();

      document.getElementById('new-subject-name').value = '';
      closeModal();
      showToast('Subject added!');
    }
    
    function deleteSubject(backendId) {
      subjects = subjects.filter(s => s.__backendId !== backendId);
      persistData();
      updateUI();
      showToast('Subject deleted');
    }
    
    function saveGoal() {
      const title = document.getElementById('new-goal-title').value.trim();
      const hours = parseInt(document.getElementById('new-goal-hours').value);
      const subjectId = document.getElementById('new-goal-subject').value;
      const deadline = document.getElementById('new-goal-deadline').value;
      
      if (!title || !hours) {
        showToast('Please fill in title and target hours');
        return;
      }
      
      if (goals.length >= 999) {
        showToast('Maximum goals reached');
        return;
      }
      
      const item = {
        type: 'goal',
        id: Date.now().toString(),
        __backendId: Date.now().toString(),
        goal_title: title,
        goal_target_hours: hours,
        goal_current_hours: 0,
        goal_subject_id: subjectId || null,
        goal_deadline: deadline || null,
        goal_completed: false
      };
      goals.push(item);
      persistData();
      updateUI();
      
      document.getElementById('new-goal-title').value = '';
      document.getElementById('new-goal-hours').value = '';
      document.getElementById('new-goal-deadline').value = '';
      closeModal();
      showToast('Goal created!');
    }
    
    function deleteGoal(backendId) {
      goals = goals.filter(g => g.__backendId !== backendId);
      persistData();
      updateUI();
      showToast('Goal deleted');
    }
    
    // Settings Functions
    function setWallpaper(num) {
      appState.currentWallpaper = num;
      document.getElementById('main-content').className = `flex-1 overflow-y-auto scrollbar-thin wallpaper-${num}`;
      document.getElementById('focus-fullscreen').className = `fixed inset-0 z-[100] wallpaper-${num}`;
    }
    
    function updateDailyGoal(value) {
      appState.dailyGoalHours = parseInt(value);
      document.getElementById('daily-goal-display').textContent = `${value} hours`;
      updateStats();
    }
    
    function updateDefaultDuration(value) {
      document.getElementById('default-duration-display').textContent = `${value} minutes`;
      setFocusDuration(parseInt(value));
    }
    
    function exportData() {
      const data = {
        subjects,
        goals,
        sessions,
        blockedKeywords,
        exportDate: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'studyflow-data.json';
      a.click();
      URL.revokeObjectURL(url);
      
      showToast('Data exported!');
    }
    
    function resetAllData() {
      // clear arrays and persist
      subjects = [];
      goals = [];
      sessions = [];
      blockedKeywords = [];
      achievements = [];
      persistData();
      updateUI();
      
      closeModal();
      showToast('All data reset');
    }
    
    // Auth Functions
    function showLogin() {
      document.getElementById('login-form').classList.remove('hidden');
      document.getElementById('register-form').classList.add('hidden');
    }
    
    function showRegister() {
      document.getElementById('login-form').classList.add('hidden');
      document.getElementById('register-form').classList.remove('hidden');
    }
    
    function handleLogin() {
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      
      if (!email || !password) {
        showToast('Please enter email and password');
        return;
      }
      
      // Demo login - accept any credentials
      appState.isLoggedIn = true;
      appState.currentUser = { email, username: email.split('@')[0] };
      
      document.getElementById('login-page').classList.add('hidden');
      document.getElementById('dashboard-page').classList.remove('hidden');
      document.getElementById('user-avatar').textContent = appState.currentUser.username[0].toUpperCase();
      
      showToast('Welcome back!');
    }
    
    function handleRegister() {
      const firstname = document.getElementById('reg-firstname').value;
      const lastname = document.getElementById('reg-lastname').value;
      const email = document.getElementById('reg-email').value;
      const username = document.getElementById('reg-username').value;
      const password = document.getElementById('reg-password').value;
      
      if (!firstname || !email || !username || !password) {
        showToast('Please fill in all required fields');
        return;
      }
      
      appState.isLoggedIn = true;
      appState.currentUser = { email, username, firstname, lastname };
      appState.dailyGoalHours = parseInt(document.getElementById('reg-target').value);
      
      document.getElementById('login-page').classList.add('hidden');
      document.getElementById('dashboard-page').classList.remove('hidden');
      document.getElementById('user-avatar').textContent = firstname[0].toUpperCase();
      
      showToast(`Welcome, ${firstname}!`);
    }
    
    function handleLogout() {
      appState.isLoggedIn = false;
      appState.currentUser = null;
      
      document.getElementById('dashboard-page').classList.add('hidden');
      document.getElementById('login-page').classList.remove('hidden');
      
      // Reset forms
      document.getElementById('login-email').value = '';
      document.getElementById('login-password').value = '';
      
      showToast('Logged out successfully');
    }
    
    // Toast Function
    function showToast(message) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-message').textContent = message;
      toast.classList.remove('translate-y-20', 'opacity-0');
      
      setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
      }, 3000);
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && appState.isFullscreen) {
        exitFullscreenFocus();
      }
    });
    
    // Initialize app
    initializeApp();
  
