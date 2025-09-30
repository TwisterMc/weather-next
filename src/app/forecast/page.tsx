'use client';
import { useWeather } from '@/context/WeatherContext';
import LongRangeForecast from '@/components/LongRangeForecast/LongRangeForecast';
import { useEffect } from 'react';

export default function ForecastPage() {
    const { latitude, longitude, loading, city, state } = useWeather();

    // Update document title
    useEffect(() => {
        document.title = `16-Day Forecast${city && state ? ` for ${city}, ${state}` : ''} - Weather App`;
    }, [city, state]);

    return (
        <main id="main-content">
            {latitude && longitude && (
                <LongRangeForecast latitude={latitude} longitude={longitude} isLoading={loading} />
            )}
        </main>
    );
}
