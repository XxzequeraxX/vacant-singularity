// Pomodoro Timer Application
class PomodoroTimer {
    constructor() {
        // Timer settings
        this.workDuration = 25 * 60; // 25 minutes in seconds
        this.shortBreakDuration = 5 * 60; // 5 minutes
        this.longBreakDuration = 15 * 60; // 15 minutes
        this.sessionsBeforeLongBreak = 4;

        // Timer state
        this.timeRemaining = this.workDuration;
        this.isRunning = false;
        this.isPaused = false;
        this.sessionType = 'work'; // 'work', 'shortBreak', 'longBreak'
        this.completedSessions = 0;
        this.currentStreak = 0;
        this.totalTimeWorked = 0; // in seconds
        this.timerInterval = null;
        this.totalDuration = this.workDuration;

        // Settings
        this.autoStartBreaks = true;
        this.soundEnabled = true;

        // DOM elements
        this.timerDisplay = document.getElementById('timerDisplay');
        this.sessionTypeLabel = document.querySelector('.session-label');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.progressFill = document.getElementById('progressFill');
        this.completedSessionsEl = document.getElementById('completedSessions');
        this.currentStreakEl = document.getElementById('currentStreak');
        this.totalTimeEl = document.getElementById('totalTime');

        // Settings inputs
        this.workDurationInput = document.getElementById('workDuration');
        this.shortBreakInput = document.getElementById('shortBreak');
        this.longBreakInput = document.getElementById('longBreak');
        this.sessionsBeforeLongInput = document.getElementById('sessionsBeforeLong');
        this.autoStartBreaksInput = document.getElementById('autoStartBreaks');
        this.soundEnabledInput = document.getElementById('soundEnabled');

        this.init();
    }

    init() {
        // Load saved data from localStorage
        this.loadFromStorage();

        // Event listeners
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());

        // Settings event listeners
        this.workDurationInput.addEventListener('change', () => this.updateSettings());
        this.shortBreakInput.addEventListener('change', () => this.updateSettings());
        this.longBreakInput.addEventListener('change', () => this.updateSettings());
        this.sessionsBeforeLongInput.addEventListener('change', () => this.updateSettings());
        this.autoStartBreaksInput.addEventListener('change', () => {
            this.autoStartBreaks = this.autoStartBreaksInput.checked;
            this.saveToStorage();
        });
        this.soundEnabledInput.addEventListener('change', () => {
            this.soundEnabled = this.soundEnabledInput.checked;
            this.saveToStorage();
        });

        // Initial display update
        this.updateDisplay();
        this.updateStats();

        // Check for new day (reset daily stats)
        this.checkNewDay();
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.isPaused = false;
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;

            this.timerInterval = setInterval(() => {
                this.tick();
            }, 1000);
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            this.isPaused = true;
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            clearInterval(this.timerInterval);
        }
    }

    reset() {
        this.isRunning = false;
        this.isPaused = false;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        clearInterval(this.timerInterval);

        // Reset to current session type duration
        if (this.sessionType === 'work') {
            this.timeRemaining = this.workDuration;
            this.totalDuration = this.workDuration;
        } else if (this.sessionType === 'shortBreak') {
            this.timeRemaining = this.shortBreakDuration;
            this.totalDuration = this.shortBreakDuration;
        } else {
            this.timeRemaining = this.longBreakDuration;
            this.totalDuration = this.longBreakDuration;
        }

        this.updateDisplay();
    }

    tick() {
        if (this.timeRemaining > 0) {
            this.timeRemaining--;

            // Track work time
            if (this.sessionType === 'work') {
                this.totalTimeWorked++;
            }

            this.updateDisplay();
        } else {
            // Session complete
            this.completeSession();
        }
    }

    completeSession() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;

        // Play notification sound
        if (this.soundEnabled) {
            this.playNotificationSound();
        }

        // Update stats and switch session
        if (this.sessionType === 'work') {
            this.completedSessions++;
            this.currentStreak++;

            // Determine next break type
            if (this.completedSessions % this.sessionsBeforeLongBreak === 0) {
                this.switchSession('longBreak');
            } else {
                this.switchSession('shortBreak');
            }
        } else {
            // Break complete, switch to work
            this.switchSession('work');
        }

        this.updateStats();
        this.saveToStorage();

        // Auto-start breaks if enabled
        if (this.autoStartBreaks && this.sessionType !== 'work') {
            setTimeout(() => this.start(), 1000);
        }
    }

    switchSession(type) {
        this.sessionType = type;

        if (type === 'work') {
            this.timeRemaining = this.workDuration;
            this.totalDuration = this.workDuration;
            this.sessionTypeLabel.textContent = 'Work Session';
        } else if (type === 'shortBreak') {
            this.timeRemaining = this.shortBreakDuration;
            this.totalDuration = this.shortBreakDuration;
            this.sessionTypeLabel.textContent = 'Short Break';
        } else {
            this.timeRemaining = this.longBreakDuration;
            this.totalDuration = this.longBreakDuration;
            this.sessionTypeLabel.textContent = 'Long Break';
        }

        this.updateDisplay();
    }

    updateDisplay() {
        // Update timer display
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        this.timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // Update progress bar
        const progress = ((this.totalDuration - this.timeRemaining) / this.totalDuration) * 100;
        this.progressFill.style.width = `${progress}%`;

        // Update document title
        document.title = `${this.timerDisplay.textContent} - Pomodoro Timer`;
    }

    updateStats() {
        this.completedSessionsEl.textContent = this.completedSessions;
        this.currentStreakEl.textContent = this.currentStreak;

        const hours = Math.floor(this.totalTimeWorked / 3600);
        const minutes = Math.floor((this.totalTimeWorked % 3600) / 60);

        if (hours > 0) {
            this.totalTimeEl.textContent = `${hours}h ${minutes}m`;
        } else {
            this.totalTimeEl.textContent = `${minutes}m`;
        }
    }

    updateSettings() {
        // Only update if timer is not running
        if (!this.isRunning) {
            this.workDuration = parseInt(this.workDurationInput.value) * 60;
            this.shortBreakDuration = parseInt(this.shortBreakInput.value) * 60;
            this.longBreakDuration = parseInt(this.longBreakInput.value) * 60;
            this.sessionsBeforeLongBreak = parseInt(this.sessionsBeforeLongInput.value);

            // Reset current session to new duration
            if (this.sessionType === 'work') {
                this.timeRemaining = this.workDuration;
                this.totalDuration = this.workDuration;
            } else if (this.sessionType === 'shortBreak') {
                this.timeRemaining = this.shortBreakDuration;
                this.totalDuration = this.shortBreakDuration;
            } else {
                this.timeRemaining = this.longBreakDuration;
                this.totalDuration = this.longBreakDuration;
            }

            this.updateDisplay();
            this.saveToStorage();
        }
    }

    playNotificationSound() {
        // Create a simple beep sound using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    saveToStorage() {
        const data = {
            completedSessions: this.completedSessions,
            currentStreak: this.currentStreak,
            totalTimeWorked: this.totalTimeWorked,
            workDuration: this.workDuration / 60,
            shortBreakDuration: this.shortBreakDuration / 60,
            longBreakDuration: this.longBreakDuration / 60,
            sessionsBeforeLongBreak: this.sessionsBeforeLongBreak,
            autoStartBreaks: this.autoStartBreaks,
            soundEnabled: this.soundEnabled,
            lastActiveDate: new Date().toDateString()
        };

        localStorage.setItem('pomodoroData', JSON.stringify(data));
    }

    loadFromStorage() {
        const data = localStorage.getItem('pomodoroData');

        if (data) {
            const parsed = JSON.parse(data);

            // Load settings
            this.workDuration = (parsed.workDuration || 25) * 60;
            this.shortBreakDuration = (parsed.shortBreakDuration || 5) * 60;
            this.longBreakDuration = (parsed.longBreakDuration || 15) * 60;
            this.sessionsBeforeLongBreak = parsed.sessionsBeforeLongBreak || 4;
            this.autoStartBreaks = parsed.autoStartBreaks !== undefined ? parsed.autoStartBreaks : true;
            this.soundEnabled = parsed.soundEnabled !== undefined ? parsed.soundEnabled : true;

            // Update input values
            this.workDurationInput.value = this.workDuration / 60;
            this.shortBreakInput.value = this.shortBreakDuration / 60;
            this.longBreakInput.value = this.longBreakDuration / 60;
            this.sessionsBeforeLongInput.value = this.sessionsBeforeLongBreak;
            this.autoStartBreaksInput.checked = this.autoStartBreaks;
            this.soundEnabledInput.checked = this.soundEnabled;

            // Load stats (only if same day)
            if (parsed.lastActiveDate === new Date().toDateString()) {
                this.completedSessions = parsed.completedSessions || 0;
                this.currentStreak = parsed.currentStreak || 0;
                this.totalTimeWorked = parsed.totalTimeWorked || 0;
            }

            // Set initial time
            this.timeRemaining = this.workDuration;
            this.totalDuration = this.workDuration;
        }
    }

    checkNewDay() {
        const data = localStorage.getItem('pomodoroData');

        if (data) {
            const parsed = JSON.parse(data);
            const lastDate = parsed.lastActiveDate;
            const today = new Date().toDateString();

            // If it's a new day, reset daily stats
            if (lastDate !== today) {
                this.completedSessions = 0;
                this.totalTimeWorked = 0;
                // Keep streak if it was yesterday, otherwise reset
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);

                if (lastDate !== yesterday.toDateString()) {
                    this.currentStreak = 0;
                }

                this.saveToStorage();
            }
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});
