import { useEffect, useState } from 'react';
import { Icon } from './Icon';

const zone = { timeZone: 'Asia/Manila' };
const TIME = new Intl.DateTimeFormat('en-PH', {
    ...zone,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
});
const DATE = new Intl.DateTimeFormat('en-PH', {
    ...zone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
});
const WEATHER_URL =
    'https://api.open-meteo.com/v1/forecast?latitude=12.4994&longitude=124.6377&current=temperature_2m,weather_code&timezone=Asia%2FManila';
const CONDITIONS = {
    0: 'Clear',
    1: 'Mostly clear',
    2: 'Partly cloudy',
    3: 'Cloudy',
    45: 'Fog',
    48: 'Fog',
    51: 'Light drizzle',
    53: 'Drizzle',
    55: 'Heavy drizzle',
    61: 'Light rain',
    63: 'Rain',
    65: 'Heavy rain',
    80: 'Rain showers',
    81: 'Rain showers',
    82: 'Heavy showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm',
    99: 'Thunderstorm',
};

function Clock() {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
    return (
        <>
            <span className="ub-item ub-time">
                <Icon name="clock" />
                <b>{TIME.format(now)}</b>
                <span className="ub-z">PST</span>
            </span>
            <span className="ub-item ub-date">
                <Icon name="calendar" />
                <span>{DATE.format(now)}</span>
            </span>
        </>
    );
}

/** Current temperature in Catarman from Open-Meteo. The item stays hidden when the service cannot be reached. */
function Weather() {
    const [weather, setWeather] = useState(null);
    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await fetch(WEATHER_URL);
                if (!res.ok) throw new Error(res.status);
                const { current } = await res.json();
                if (active) setWeather(current);
            } catch {
                if (active) setWeather(null);
            }
        };
        load();
        const timer = setInterval(load, 15 * 60 * 1000);
        return () => {
            active = false;
            clearInterval(timer);
        };
    }, []);
    if (!weather) return null;
    return (
        <span className="ub-item ub-wx">
            <Icon name="thermometer" />
            Catarman <b>{Math.round(weather.temperature_2m)}°C</b>
            <span>{CONDITIONS[weather.weather_code] || ''}</span>
        </span>
    );
}

export function UtilBar() {
    return (
        <div className="utilbar" role="region" aria-label="Date, time and weather">
            <div className="ub-in">
                <Clock />
                <Weather />
                <a
                    className="ub-item ub-link"
                    href="https://northernsamar.gov.ph"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <Icon name="globe" />
                    northernsamar.gov.ph <span aria-hidden="true">↗</span>
                </a>
            </div>
        </div>
    );
}
