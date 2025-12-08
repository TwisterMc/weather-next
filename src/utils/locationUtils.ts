// Types for location input
export interface LocationInput {
    city?: string;
    state?: string;
    zip?: string;
}

export interface LatLon {
    lat: number;
    lon: number;
}

export interface LocationDetails {
    city: string;
    state: string;
    zip: string;
}

// Utility to fetch lat/lon from city/state or zip using Nominatim
export async function getLatLonFromLocation({ city, state, zip }: LocationInput): Promise<LatLon> {
    // console.log(city, state, zip);
    let query = '';
    if (zip) {
        query = encodeURIComponent(zip);
    } else if (city && state) {
        query = encodeURIComponent(`${city}, ${state}`);
    } else {
        throw new Error('Please provide a city and state or a zip code.');
    }
    const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`;
    const response = await fetch(url, { headers: { 'Accept-Language': 'en' } });
    if (!response.ok) throw new Error('Location lookup failed');
    const data: Array<{ lat: string; lon: string }> = await response.json();
    if (data.length === 0 || !data[0]) throw new Error('Location not found');
    return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
    };
}

export async function getLocationFromLatLon(lat: number, lon: number): Promise<LocationDetails> {
    // console.log('getLocationFromLatLon');

    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;
    const response = await fetch(url, {
        headers: {
            'Accept-Language': 'en',
            'User-Agent': 'WeatherApp/1.0',
        },
    });

    if (!response.ok) throw new Error('Location lookup failed');

    const data = await response.json();
    if (!data.address) throw new Error('Location details not found');

    const address = data.address;
    // console.log('Address:', address);
    return {
        city: address.city || address.town || address.village || address.hamlet || address.county || '',
        state: address.state || '',
        zip: address.postcode || '',
    };
}

export async function getLocationFromZip(
    zipCode: string
): Promise<{ city: string; state: string; latitude: number; longitude: number }> {
    try {
        // Validate zip code format (5 digits)
        if (!/^\d{5}$/.test(zipCode)) {
            throw new Error('Invalid zip code format');
        }

        const response = await fetch(`https://api.zippopotam.us/us/${zipCode}`);
        if (!response.ok) {
            throw new Error('Failed to lookup zip code');
        }

        let data;
        try {
            data = await response.json();
        } catch (jsonError) {
            throw new Error('Invalid response format');
        }

        // Validate response format - check that it has the expected structure
        if (!data || typeof data !== 'object' || !('places' in data)) {
            throw new Error('Invalid response format');
        }

        if (!Array.isArray(data.places) || data.places.length === 0) {
            throw new Error('No location found for this zip code');
        }

        const place = data.places[0];
        if (
            !place['place name'] ||
            !place['state abbreviation'] ||
            place.latitude === undefined ||
            place.longitude === undefined
        ) {
            throw new Error('Incomplete location data');
        }

        const latitude = parseFloat(place.latitude);
        const longitude = parseFloat(place.longitude);

        if (isNaN(latitude) || isNaN(longitude)) {
            throw new Error('Invalid coordinates in location data');
        }

        return {
            city: place['place name'],
            state: place['state abbreviation'],
            latitude,
            longitude,
        };
    } catch (error: unknown) {
        if (error instanceof Error) {
            // If it's one of our custom errors, re-throw it
            const message = error.message;
            if (
                message === 'Invalid zip code format' ||
                message === 'Invalid response format' ||
                message === 'No location found for this zip code' ||
                message === 'Incomplete location data' ||
                message === 'Invalid coordinates in location data' ||
                message === 'Failed to lookup zip code'
            ) {
                throw error;
            }
            // For any other error (fetch errors, JSON errors, etc.), return generic message
            throw new Error('Failed to lookup zip code');
        }
        throw new Error('Failed to lookup zip code');
    }
}
