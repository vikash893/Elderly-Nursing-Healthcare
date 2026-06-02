const getDistance = (
    sourceLat,
    sourceLng,
    destLat,
    destLng
) => {
    const R = 6371;

    const dLat = ((destLat - sourceLat) * Math.PI) / 180;
    const dLng = ((destLng - sourceLng) * Math.PI) / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((sourceLat * Math.PI) / 180) *
            Math.cos((destLat * Math.PI) / 180) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);

    const c =
        2 *
        Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

    return R * c;
};

module.exports = { getDistance };