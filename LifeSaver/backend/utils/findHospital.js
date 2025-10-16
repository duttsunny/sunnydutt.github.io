// utils/findHospital.js
// Uses Google Places API Nearby Search to find hospitals near coordinates

const axios = require('axios');

async function findNearbyHospitals(lat, lng) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) throw new Error('Missing GOOGLE_MAPS_API_KEY');

  const params = new URLSearchParams({
    location: `${lat},${lng}`,
    radius: '5000', // 5km
    type: 'hospital',
    key: apiKey,
  });
  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?${params.toString()}`;

  const { data } = await axios.get(url);
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`Google Places API error: ${data.status}`);
  }
  const results = (data.results || []).map((r) => ({
    placeId: r.place_id,
    name: r.name,
    address: r.vicinity,
    location: r.geometry?.location,
    rating: r.rating,
    userRatingsTotal: r.user_ratings_total,
    openNow: r.opening_hours?.open_now,
  }));
  return { results };
}

module.exports = { findNearbyHospitals };
