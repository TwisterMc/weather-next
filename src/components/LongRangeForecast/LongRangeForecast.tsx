import React, { useEffect, useState } from 'react';
import { getWeatherIcon, getConditionText } from '../../utils/weatherUtils';
import './LongRangeForecastStyles.css';

interface LongRangeForecastProps {
    latitude: number;
    longitude: number;
    isLoading?: boolean;
}

interface ForecastDay {
    date: string;
    maxF: number | null;
    minF: number | null;
    maxC: string | null;
    minC: string | null;
    code: number;
}

export default function LongRangeForecast({ latitude, longitude, isLoading }: LongRangeForecastProps) {
    const [forecast, setForecast] = useState<ForecastDay[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const abortController = new AbortController();

        const fetchWeatherData = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code&temperature_unit=fahrenheit&timezone=America%2FChicago&forecast_days=16`,
                    { signal: abortController.signal }
                );
                if (!response.ok) throw new Error('Failed to fetch forecast');

                const data = await response.json();
                if (!data.daily?.temperature_2m_max || !data.daily?.temperature_2m_min || !data.daily?.weather_code) {
                    setForecast([]);
                    setLoading(false);
                    return;
                }

                const forecastDays: ForecastDay[] = data.daily.time.map((date: string, i: number) => {
                    const maxF = data.daily.temperature_2m_max[i];
                    const minF = data.daily.temperature_2m_min[i];
                    const maxC = ((maxF - 32) * (5 / 9)).toFixed(1);
                    const minC = ((minF - 32) * (5 / 9)).toFixed(1);

                    return {
                        date,
                        maxF,
                        minF,
                        maxC,
                        minC,
                        code: data.daily.weather_code[i],
                    };
                });

                setForecast(forecastDays);
                setLoading(false);
            } catch (err) {
                if (abortController.signal.aborted) return;
                setError(err instanceof Error ? err.message : 'Failed to fetch forecast');
                setLoading(false);
            }
        };

        void fetchWeatherData();

        return () => abortController.abort();
    }, [latitude, longitude]);

    if (loading || isLoading) {
        return (
            <div className="forecast-loading" role="status" aria-live="polite">
                Loading 16-day forecast...
            </div>
        );
    }

    if (error) {
        return (
            <div className="forecast-error" role="alert" aria-live="assertive">
                Error loading forecast: {error}
            </div>
        );
    }

    return (
        <div className="long-range-forecast" role="region" aria-label="16-Day Weather Forecast">
            <div className="forecast-grid" role="list">
                {forecast.map((day) => {
                    const date = new Date(day.date);
                    const formattedDate = date.toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                    });
                    const weatherCondition = getConditionText(day.code);

                    return (
                        <article
                            key={day.date}
                            className="forecast-card"
                            role="listitem"
                            aria-labelledby={`date-${day.date}`}
                        >
                            <h2 id={`date-${day.date}`} className="forecast-date">
                                {formattedDate}
                            </h2>
                            <div className="forecast-icon" aria-hidden="true">
                                {getWeatherIcon(day.code)}
                            </div>
                            <div className="forecast-condition" role="text">
                                {weatherCondition}
                            </div>
                            <div className="forecast-temps-container">
                                <div
                                    className="forecast-temps fahrenheit"
                                    role="group"
                                    aria-label="Temperature in Fahrenheit"
                                >
                                    <span className="high">High: {Math.round(day.maxF || 0)}°F</span>
                                    <span className="low">Low: {Math.round(day.minF || 0)}°F</span>
                                </div>
                                <div
                                    className="forecast-temps celsius"
                                    role="group"
                                    aria-label="Temperature in Celsius"
                                >
                                    <span className="high">High: {day.maxC}°C</span>
                                    <span className="low">Low: {day.minC}°C</span>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
