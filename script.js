// Default timezones to display
const DEFAULT_TIMEZONES = [
    'America/New_York',
    'Europe/London',
    'Asia/Tokyo',
    'Australia/Sydney',
    'America/Los_Angeles',
    'Europe/Paris'
];

// All available timezones
const ALL_TIMEZONES = [
    // Americas
    'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
    'America/Anchorage', 'America/Toronto', 'America/Mexico_City', 'America/Argentina/Buenos_Aires',
    'America/Sao_Paulo', 'America/Caracas', 'America/Bogota', 'America/Lima',
    
    // Europe
    'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Amsterdam', 'Europe/Madrid',
    'Europe/Rome', 'Europe/Vienna', 'Europe/Prague', 'Europe/Warsaw', 'Europe/Moscow',
    'Europe/Istanbul', 'Europe/Athens', 'Europe/Dublin', 'Europe/Stockholm', 'Europe/Zurich',
    
    // Asia
    'Asia/Dubai', 'Asia/Kolkata', 'Asia/Bangkok', 'Asia/Singapore', 'Asia/Hong_Kong',
    'Asia/Shanghai', 'Asia/Tokyo', 'Asia/Seoul', 'Asia/Jakarta', 'Asia/Manila',
    'Asia/Ho_Chi_Minh', 'Asia/Taipei', 'Asia/Kabul', 'Asia/Karachi', 'Asia/Tehran',
    
    // Australia & Oceania
    'Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth',
    'Australia/Adelaide', 'Australia/Darwin', 'Pacific/Auckland', 'Pacific/Fiji',
    'Pacific/Honolulu', 'Pacific/Apia',
    
    // Africa
    'Africa/Cairo', 'Africa/Johannesburg', 'Africa/Lagos', 'Africa/Nairobi',
    'Africa/Casablanca', 'Africa/Harare', 'Africa/Dar_es_Salaam',
    
    // UTC
    'UTC'
];

class MultiTimeClock {
    constructor() {
        this.activeTzs = DEFAULT_TIMEZONES;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.populateTimezoneList();
        this.renderClocks();
        this.startUpdating();
    }

    setupEventListeners() {
        document.getElementById('addBtn').addEventListener('click', () => this.handleAddTimezone());
        document.getElementById('resetBtn').addEventListener('click', () => this.handleReset());
        document.getElementById('timezoneInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleAddTimezone();
        });
    }

    populateTimezoneList() {
        const listContainer = document.getElementById('timezoneList');
        listContainer.innerHTML = '';

        ALL_TIMEZONES.forEach(tz => {
            const item = document.createElement('div');
            item.className = 'timezone-item';
            item.textContent = tz;
            item.addEventListener('click', () => this.addTimezone(tz));
            listContainer.appendChild(item);
        });
    }

    handleAddTimezone() {
        const input = document.getElementById('timezoneInput');
        const tz = input.value.trim();

        if (!tz) {
            alert('Please enter a timezone');
            return;
        }

        if (!this.isValidTimezone(tz)) {
            alert(`Invalid timezone: ${tz}. Check the available timezones list below.`);
            return;
        }

        if (this.activeTzs.includes(tz)) {
            alert(`${tz} is already displayed`);
            return;
        }

        this.addTimezone(tz);
        input.value = '';
    }

    addTimezone(tz) {
        this.activeTzs.push(tz);
        this.renderClocks();
    }

    removeTimezone(tz) {
        this.activeTzs = this.activeTzs.filter(t => t !== tz);
        this.renderClocks();
    }

    handleReset() {
        this.activeTzs = [...DEFAULT_TIMEZONES];
        this.renderClocks();
    }

    isValidTimezone(tz) {
        try {
            Intl.DateTimeFormat(undefined, { timeZone: tz });
            return true;
        } catch (ex) {
            return false;
        }
    }

    getTimeData(tz) {
        const now = new Date();
        const tzTime = new Date(now.toLocaleString('en-US', { timeZone: tz }));
        
        const hours = String(tzTime.getHours()).padStart(2, '0');
        const minutes = String(tzTime.getMinutes()).padStart(2, '0');
        const seconds = String(tzTime.getSeconds()).padStart(2, '0');
        const date = tzTime.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
        
        // Calculate GMT offset
        const offset = this.calculateGMTOffset(tz, tzTime);
        
        return {
            time: `${hours}:${minutes}:${seconds}`,
            date,
            offset,
            hours: parseInt(hours),
            minutes: parseInt(minutes),
            seconds: parseInt(seconds)
        };
    }

    calculateGMTOffset(tz, date) {
        const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
        const diff = date - utcDate;
        const offsetHours = diff / (1000 * 60 * 60);
        const sign = offsetHours >= 0 ? '+' : '';
        const offset = String(Math.abs(offsetHours)).padStart(2, '0');
        return `GMT ${sign}${offsetHours >= 0 ? Math.floor(offsetHours) : Math.ceil(offsetHours)}`;
    }

    renderClocks() {
        const container = document.getElementById('clocksContainer');
        container.innerHTML = '';

        this.activeTzs.forEach(tz => {
            const data = this.getTimeData(tz);
            const card = this.createClockCard(tz, data);
            container.appendChild(card);
        });
    }

    createClockCard(tz, data) {
        const card = document.createElement('div');
        card.className = 'clock-card';
        card.innerHTML = `
            <button class="remove-btn" onclick="clock.removeTimezone('${tz}')">×</button>
            <div class="timezone-name">${this.formatTimezoneName(tz)}</div>
            <div class="digital-time">${data.time}</div>
            <div class="time-details">
                <div class="detail-item">
                    <span class="detail-label">Date</span>
                    <span class="detail-value">${data.date}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Offset</span>
                    <span class="detail-value">${data.offset}</span>
                </div>
            </div>
            <div class="gmt-offset">Last updated: ${new Date().toLocaleTimeString()}</div>
        `;
        return card;
    }

    formatTimezoneName(tz) {
        return tz.replace(/_/g, ' ').split('/').pop();
    }

    startUpdating() {
        // Update every second
        setInterval(() => this.renderClocks(), 1000);
    }
}

// Initialize the clock when the page loads
let clock;
document.addEventListener('DOMContentLoaded', () => {
    clock = new MultiTimeClock();
});
