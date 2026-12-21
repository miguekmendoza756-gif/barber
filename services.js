(function () {
    const STORAGE_KEY = 'barber_services';
    const SCHEDULE_STORAGE_KEY = 'barber_schedule';
    const BOOKING_ENABLED_STORAGE_KEY = 'barber_booking_enabled';
    const ADMIN_ACCESS_HASH_STORAGE_KEY = 'barber_admin_access_hash';
    const DEFAULT_SCHEDULE = {
        openDays: [1, 2, 3, 4, 5, 6],
        openTime: '09:00',
        closeTime: '18:00',
        slotMinutes: 30
    };
    const DEFAULT_SERVICES = [
        {id: 1, name: "CORTES SOMBREADO + MASCARILLA + CAFE", duration: "35 min", price: 7},
        {id: 2, name: "CORTE DE NIÑO + BEBIDA DE CORTESIA", duration: "25 min", price: 6},
        {id: 3, name: "LIMPIEZA FACIAL + BEBIDA DE CORTESIA", duration: "30 min", price: 8},
        {id: 4, name: "CORTE + BARBA + BEBIDA DE CORTESIA", duration: "50 min", price: 10},
        {id: 5, name: "CORTE + MASCARILLA FACIAL", duration: "70 min", price: 15},
        {id: 6, name: "⭐ SERVICIO VIP ⭐", duration: "80 min", price: 20}
    ];

    function isValidServices(services) {
        const ids = new Set();
        return Array.isArray(services)
            && services.length > 0
            && services.some(service => service && service.active !== false)
            && services.every(service => {
                if (!service || !Number.isInteger(service.id) || service.id < 1 || ids.has(service.id)
                    || typeof service.name !== 'string' || service.name.trim() === ''
                    || typeof service.duration !== 'string' || !/^[1-9]\d* min$/.test(service.duration)
                    || !Number.isFinite(service.price) || service.price < 0
                    || (service.active !== undefined && typeof service.active !== 'boolean')) {
                    return false;
                }
                ids.add(service.id);
                return true;
            });
    }

    function load() {
        const savedServices = localStorage.getItem(STORAGE_KEY);
        if (savedServices === null) {
            return DEFAULT_SERVICES.map(service => ({...service}));
        }

        const services = JSON.parse(savedServices);
        if (!isValidServices(services)) {
            throw new Error('El catálogo guardado no tiene un formato válido.');
        }
        return services;
    }

    function save(services) {
        if (!isValidServices(services)) {
            throw new Error('No se puede guardar un catálogo de servicios inválido.');
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
    }

    function isValidSchedule(schedule) {
        return schedule
            && Array.isArray(schedule.openDays)
            && schedule.openDays.every(day => Number.isInteger(day) && day >= 0 && day <= 6)
            && new Set(schedule.openDays).size === schedule.openDays.length
            && typeof schedule.openTime === 'string'
            && /^([01]\d|2[0-3]):[0-5]\d$/.test(schedule.openTime)
            && typeof schedule.closeTime === 'string'
            && /^([01]\d|2[0-3]):[0-5]\d$/.test(schedule.closeTime)
            && schedule.openTime < schedule.closeTime
            && Number.isInteger(schedule.slotMinutes)
            && schedule.slotMinutes >= 5
            && schedule.slotMinutes <= 120;
    }

    function loadSchedule() {
        const savedSchedule = localStorage.getItem(SCHEDULE_STORAGE_KEY);
        if (savedSchedule === null) {
            return {...DEFAULT_SCHEDULE, openDays: [...DEFAULT_SCHEDULE.openDays]};
        }

        const schedule = JSON.parse(savedSchedule);
        if (!isValidSchedule(schedule)) {
            throw new Error('El horario guardado no tiene un formato válido.');
        }
        return schedule;
    }

    function saveSchedule(schedule) {
        if (!isValidSchedule(schedule) || schedule.openDays.length === 0) {
            throw new Error('No se puede guardar un horario inválido.');
        }
        localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(schedule));
    }

    function loadBookingEnabled() {
        const savedSetting = localStorage.getItem(BOOKING_ENABLED_STORAGE_KEY);
        if (savedSetting === null || savedSetting === 'true') return true;
        if (savedSetting === 'false') return false;
        throw new Error('El estado de las reservas guardado no es válido.');
    }

    function saveBookingEnabled(enabled) {
        if (typeof enabled !== 'boolean') {
            throw new Error('El estado de las reservas debe ser verdadero o falso.');
        }
        localStorage.setItem(BOOKING_ENABLED_STORAGE_KEY, String(enabled));
    }

    function hasAdminAccessKey() {
        return localStorage.getItem(ADMIN_ACCESS_HASH_STORAGE_KEY) !== null;
    }

    async function hashAdminAccessKey(password) {
        if (!window.crypto || !window.crypto.subtle || typeof TextEncoder === 'undefined') {
            throw new Error('Este navegador no permite verificar la clave de acceso.');
        }
        const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
        return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    }

    async function saveAdminAccessKey(password) {
        if (typeof password !== 'string' || password.trim().length < 6) {
            throw new Error('La clave debe tener al menos 6 caracteres.');
        }
        const hash = await hashAdminAccessKey(password.trim());
        localStorage.setItem(ADMIN_ACCESS_HASH_STORAGE_KEY, hash);
    }

    async function verifyAdminAccessKey(password) {
        if (typeof password !== 'string' || !hasAdminAccessKey()) return false;
        const hash = await hashAdminAccessKey(password.trim());
        return hash === localStorage.getItem(ADMIN_ACCESS_HASH_STORAGE_KEY);
    }

    window.BarberServices = {
        STORAGE_KEY,
        SCHEDULE_STORAGE_KEY,
        BOOKING_ENABLED_STORAGE_KEY,
        ADMIN_ACCESS_HASH_STORAGE_KEY,
        load,
        save,
        loadSchedule,
        saveSchedule,
        loadBookingEnabled,
        saveBookingEnabled,
        hasAdminAccessKey,
        saveAdminAccessKey,
        verifyAdminAccessKey
    };
})();
