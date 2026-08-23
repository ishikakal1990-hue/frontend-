const EARTH_RADIUS_KM = 6371;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function findNearestByType(facilities, point, topN = 3) {
  const byType = {};

  for (const facility of facilities) {
    const distanceKm = haversineDistanceKm(point.lat, point.lng, facility.lat, facility.lng);
    const enriched = { ...facility, distanceKm: Math.round(distanceKm * 10) / 10 };

    if (!byType[facility.type]) byType[facility.type] = [];
    byType[facility.type].push(enriched);
  }

  for (const type in byType) {
    byType[type].sort((a, b) => a.distanceKm - b.distanceKm);
    byType[type] = byType[type].slice(0, topN);
  }

  return byType;
}