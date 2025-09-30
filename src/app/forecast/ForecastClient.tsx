'use client';
import { useWeather } from '@/context/WeatherContext';
import LongRangeForecast from '@/components/LongRangeForecast/LongRangeForecast';

export default function ForecastClient() {
    const { latitude, longitude, loading } = useWeather();

    return (
        <main id="main-content">
            {latitude && longitude && (
                <LongRangeForecast latitude={latitude} longitude={longitude} isLoading={loading} />
            )}
        </main>
    );
}
