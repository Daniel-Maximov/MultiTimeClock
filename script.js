// Default timezones to display
const DEFAULT_TIMEZONES = [
    'America/New_York',
    'Europe/London',
    'Asia/Tokyo',
    'Australia/Sydney',
    'America/Los_Angeles',
    'Europe/Paris'
];

// All available timezones organized by continent
const ALL_TIMEZONES_BY_CONTINENT = {
    "Americas": [
        'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
        'America/Anchorage', 'America/Toronto', 'America/Mexico_City', 'America/Argentina/Buenos_Aires',
        'America/Sao_Paulo', 'America/Caracas', 'America/Bogota', 'America/Lima'
    ],
    "Europe": [
        'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Amsterdam', 'Europe/Madrid',
        'Europe/Rome', 'Europe/Vienna', 'Europe/Prague', 'Europe/Warsaw', 'Europe/Moscow',
        'Europe/Istanbul', 'Europe/Athens', 'Europe/Dublin', 'Europe/Stockholm', 'Europe/Zurich'
    ],
    "Asia": [
        'Asia/Dubai', 'Asia/Kolkata', 'Asia/Bangkok', 'Asia/Singapore', 'Asia/Hong_Kong',
        'Asia/Shanghai', 'Asia/Tokyo', 'Asia/Seoul', 'Asia/Jakarta', 'Asia/Manila',
        'Asia/Ho_Chi_Minh', 'Asia/Taipei', 'Asia/Kabul', 'Asia/Karachi', 'Asia/Tehran'
    ],
    "Australia & Oceania": [
        'Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth',
        'Australia/Adelaide', 'Australia/Darwin', 'Pacific/Auckland', 'Pacific/Fiji',
        'Pacific/Honolulu', 'Pacific/Apia'
    ],
    "Africa": [
        'Africa/Cairo', 'Africa/Johannesburg', 'Africa/Lagos', 'Africa/Nairobi',
        'Africa/Casablanca', 'Africa/Harare', 'Africa/Dar_es_Salaam'
    ],
    "UTC": [
        'UTC'
    ]
};

// For backward compatibility - this is not used anymore but kept for reference
const ALL_TIMEZONES = [];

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

        // Create continent containers
        for (const [continent, timezones] of Object.entries(ALL_TIMEZONES_BY_CONTINENT)) {
            const continentContainer = document.createElement('div');
            continentContainer.className = 'continent-container';
            
            const continentHeader = document.createElement('h4');
            continentHeader.textContent = continent;
            continentContainer.appendChild(continentHeader);
            
            const timezoneList = document.createElement('div');
            timezoneList.className = 'timezone-list-grid';
            
            timezones.forEach(tz => {
                const item = document.createElement('div');
                item.className = 'timezone-item';
                item.textContent = this.formatTimezoneName(tz);
                item.addEventListener('click', () => this.addTimezone(tz));
                timezoneList.appendChild(item);
            });
            
            continentContainer.appendChild(timezoneList);
            listContainer.appendChild(continentContainer);
        }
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

        // Normalize timezone name for comparison
        const normalizedTz = tz.trim();
        
        // Check if this timezone is already in dashboard
        if (this.activeTzs.includes(normalizedTz)) {
            alert(`${normalizedTz} is already displayed`);
            return;
        }

        this.addTimezone(normalizedTz);
        input.value = '';
    }

    addTimezone(tz) {
        // Normalize timezone name for comparison
        const normalizedTz = tz.trim();
        
        // Check if this timezone is already in dashboard
        if (this.activeTzs.includes(normalizedTz)) {
            alert(`${normalizedTz} is already displayed`);
            return;
        }
        
        this.activeTzs.push(normalizedTz);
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
            // Normalize timezone name
            const normalizedTz = tz.trim();
            if (!normalizedTz) return false;
            Intl.DateTimeFormat(undefined, { timeZone: normalizedTz });
            return true;
        } catch (ex) {
            return false;
        }
    }

    getTimeData(tz) {
        const now = new Date();
        
        // Get time in the specific timezone
        const tzTime = new Date(now.toLocaleString('en-US', { timeZone: tz }));
        
        // Military time (24-hour format)
        const militaryHours = String(tzTime.getHours()).padStart(2, '0');
        const militaryMinutes = String(tzTime.getMinutes()).padStart(2, '0');
        const militarySeconds = String(tzTime.getSeconds()).padStart(2, '0');
        const militaryTime = `${militaryHours}:${militaryMinutes}:${militarySeconds}`;
        
        // AM/PM time format
        const hours = tzTime.getHours();
        const minutes = String(tzTime.getMinutes()).padStart(2, '0');
        const seconds = String(tzTime.getSeconds()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const ampmTime = `${displayHours}:${minutes}:${seconds} ${ampm}`;
        
        const date = tzTime.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
        
        // Calculate GMT offset
        const offset = this.calculateGMTOffset(tz, tzTime);
        
        return {
            militaryTime,
            ampmTime,
            date,
            offset,
            hours: parseInt(militaryHours),
            minutes: parseInt(militaryMinutes),
            seconds: parseInt(militarySeconds)
        };
    }

    calculateGMTOffset(tz, date) {
        try {
            // Create a date in the specific timezone
            const tzDate = new Date(date.toLocaleString('en-US', { timeZone: tz }));
            
            // Calculate the difference from UTC
            const utcDate = new Date(date.toISOString());
            
            // Calculate timezone offset in hours (the getTimezoneOffset() method returns minutes, and is opposite sign)
            const offsetMinutes = (tzDate.getTime() - utcDate.getTime()) / (1000 * 60);
            const offsetHours = offsetMinutes / 60;
            
            // Format the offset properly  
            const sign = offsetHours >= 0 ? '+' : '-';
            const absHours = Math.abs(offsetHours);
            const hours = Math.floor(absHours);
            const minutes = Math.round((absHours - hours) * 60);
            
            return `GMT ${sign}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        } catch (error) {
            // Fallback if the calculation fails
            return 'GMT +00:00';
        }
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
            <div class="time-display">
                <div class="digital-time">${data.militaryTime}</div>
                <div class="ampm-time">${data.ampmTime}</div>
            </div>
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
        `;
        return card;
    }

    formatTimezoneName(tz) {
        return tz.replace(/_/g, ' ').split('/').pop();
    }

    startUpdating() {
        // Update every second
        setInterval(() => {
            this.renderClocks();
            this.updateGlobalTimestamp();
        }, 1000);
    }

    updateGlobalTimestamp() {
        const timestampElement = document.getElementById('timestamp');
        if (timestampElement) {
            timestampElement.textContent = new Date().toLocaleTimeString();
        }
    }
}

// Initialize the clock when the page loads
let clock;
document.addEventListener('DOMContentLoaded', () => {
    clock = new MultiTimeClock();
});
