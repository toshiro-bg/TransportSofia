// Initialize the map centered on Sofia
let map;
let routeLayers = [];
let metroMarkers = [];
let currentRoutes = [];

// Initialize map
function initMap() {
    // Sofia coordinates
    map = L.map('map').setView([42.6977, 23.3219], 12);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);

    // Add a marker for Sofia center
    L.marker([42.6977, 23.3219]).addTo(map)
        .bindPopup('<b>Sofia</b><br>City Center')
        .openPopup();
}

// Get route color based on type
function getRouteColor(type) {
    const colors = {
        'bus': '#007bff',
        'tram': '#28a745',
        'trolley': '#ffc107',
        'metro': '#dc3545'
    };
    return colors[type] || '#6c757d';
}

// Get route icon
function getRouteIcon(type) {
    const icons = {
        'bus': 'fa-bus',
        'tram': 'fa-train',
        'trolley': 'fa-bus-alt',
        'metro': 'fa-subway'
    };
    return icons[type] || 'fa-route';
}

// Load routes from API
async function loadRoutes() {
    const loadBtn = document.getElementById('loadRoutesBtn');
    loadBtn.disabled = true;
    loadBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Loading...';

    try {
        const response = await fetch('/api/routes');
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        currentRoutes = data;
        displayRoutes(data);
        updateStats();

        loadBtn.innerHTML = '<i class="fas fa-check"></i> Routes Loaded';
        setTimeout(() => {
            loadBtn.innerHTML = '<i class="fas fa-route"></i> Reload Routes';
            loadBtn.disabled = false;
        }, 2000);

    } catch (error) {
        console.error('Error loading routes:', error);
        alert('Failed to load routes: ' + error.message);
        loadBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
        loadBtn.disabled = false;
    }
}

// Display routes on map
function displayRoutes(routes) {
    // Clear existing route layers
    routeLayers.forEach(layer => map.removeLayer(layer));
    routeLayers = [];

    if (!routes || !Array.isArray(routes)) {
        console.error('Invalid routes data');
        return;
    }

    const filters = {
        bus: document.getElementById('showBuses').checked,
        tram: document.getElementById('showTrams').checked,
        trolley: document.getElementById('showTrolleys').checked,
        metro: document.getElementById('showMetro').checked
    };

    routes.forEach(route => {
        // Determine route type based on name or type field
        let routeType = 'bus';
        if (route.type) {
            routeType = route.type.toLowerCase();
        } else if (route.name && route.name.includes('TM')) {
            routeType = 'tram';
        } else if (route.name && route.name.includes('TB')) {
            routeType = 'trolley';
        }

        // Apply filters
        if (!filters[routeType]) {
            return;
        }

        // Parse coordinates if they exist
        if (route.geometry && route.geometry.coordinates) {
            const coordinates = route.geometry.coordinates;

            // Convert coordinates to Leaflet format [lat, lng]
            const latLngs = coordinates.map(coord => {
                // Check if coordinates are in [lng, lat] format (GeoJSON standard)
                if (Array.isArray(coord) && coord.length >= 2) {
                    return [coord[1], coord[0]]; // Swap to [lat, lng]
                }
                return coord;
            });

            // Create polyline
            const polyline = L.polyline(latLngs, {
                color: getRouteColor(routeType),
                weight: 3,
                opacity: 0.7
            }).addTo(map);

            // Add popup with route information
            const popupContent = `
                <b>${route.name || 'Unknown Route'}</b><br>
                Type: ${routeType.toUpperCase()}<br>
                ${route.description ? 'Description: ' + route.description : ''}
            `;
            polyline.bindPopup(popupContent);

            routeLayers.push(polyline);
        }
    });
}

// Load metro stations
async function loadMetroStations() {
    const loadBtn = document.getElementById('loadMetroBtn');
    loadBtn.disabled = true;
    loadBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Loading...';

    try {
        const response = await fetch('/api/metro/stations');
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        displayMetroStations(data);
        document.getElementById('metroStationsPanel').style.display = 'block';
        updateStats();

        loadBtn.innerHTML = '<i class="fas fa-check"></i> Metro Loaded';
        setTimeout(() => {
            loadBtn.innerHTML = '<i class="fas fa-subway"></i> Reload Metro';
            loadBtn.disabled = false;
        }, 2000);

    } catch (error) {
        console.error('Error loading metro stations:', error);
        alert('Failed to load metro stations: ' + error.message);
        loadBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
        loadBtn.disabled = false;
    }
}

// Display metro stations on map
function displayMetroStations(stations) {
    // Clear existing metro markers
    metroMarkers.forEach(marker => map.removeLayer(marker));
    metroMarkers = [];

    const stationsList = document.getElementById('metroStationsList');
    stationsList.innerHTML = '';

    if (!stations || !Array.isArray(stations)) {
        console.error('Invalid stations data');
        return;
    }

    stations.forEach(station => {
        // Add marker to map
        if (station.lat && station.lon) {
            const marker = L.marker([station.lat, station.lon], {
                icon: L.divIcon({
                    className: 'custom-metro-icon',
                    html: '<i class="fas fa-subway" style="color: #dc3545; font-size: 24px;"></i>',
                    iconSize: [30, 30]
                })
            }).addTo(map);

            marker.bindPopup(`
                <b>${station.name}</b><br>
                Station Code: ${station.code || station.id || 'N/A'}<br>
                <button class="btn btn-sm btn-primary mt-2" onclick="loadMetroTimes('${station.id || station.code}')">
                    View Arrivals
                </button>
            `);

            metroMarkers.push(marker);
        }

        // Add to stations list
        const stationDiv = document.createElement('div');
        stationDiv.className = 'metro-station';
        stationDiv.innerHTML = `
            <i class="fas fa-subway"></i> ${station.name}
        `;
        stationDiv.onclick = () => {
            map.setView([station.lat, station.lon], 15);
            if (station.id || station.code) {
                loadMetroTimes(station.id || station.code);
            }
        };
        stationsList.appendChild(stationDiv);
    });

    document.getElementById('metroCount').textContent = stations.length;
}

// Load metro arrival times
async function loadMetroTimes(stationId) {
    const arrivalsPanel = document.getElementById('arrivalsPanel');
    arrivalsPanel.innerHTML = '<div class="loading"><div class="spinner-border text-primary"></div><p>Loading arrivals...</p></div>';

    try {
        const response = await fetch(`/api/metro/times/${stationId}`);
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        displayArrivals(data, 'Metro Station');

    } catch (error) {
        console.error('Error loading metro times:', error);
        arrivalsPanel.innerHTML = `<div class="alert alert-danger">Failed to load arrival times: ${error.message}</div>`;
    }
}

// Search for stop by code
async function searchStop() {
    const stopCode = document.getElementById('stopCodeInput').value.trim();

    if (!stopCode) {
        alert('Please enter a stop code');
        return;
    }

    const arrivalsPanel = document.getElementById('arrivalsPanel');
    arrivalsPanel.innerHTML = '<div class="loading"><div class="spinner-border text-primary"></div><p>Loading arrivals...</p></div>';

    try {
        const response = await fetch(`/api/timing/${stopCode}`);
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        displayArrivals(data, `Stop ${stopCode}`);

    } catch (error) {
        console.error('Error loading stop times:', error);
        arrivalsPanel.innerHTML = `<div class="alert alert-danger">Failed to load arrivals: ${error.message}</div>`;
    }
}

// Display arrivals
function displayArrivals(data, title) {
    const arrivalsPanel = document.getElementById('arrivalsPanel');

    if (!data || (Array.isArray(data) && data.length === 0)) {
        arrivalsPanel.innerHTML = '<p class="text-muted text-center">No arrivals found</p>';
        return;
    }

    let html = `<h6>${title}</h6><hr>`;

    // Handle different data formats
    if (Array.isArray(data)) {
        data.forEach(arrival => {
            const time = arrival.time || arrival.arrivalTime || 'N/A';
            const line = arrival.line || arrival.lineName || 'Unknown';
            const destination = arrival.destination || arrival.direction || '';

            html += `
                <div class="arrival-time">
                    <strong><i class="fas fa-bus"></i> Line ${line}</strong><br>
                    <small>Arrives in: ${time}</small><br>
                    ${destination ? `<small class="text-muted">${destination}</small>` : ''}
                </div>
            `;
        });
    } else if (typeof data === 'object') {
        // Handle object format
        Object.keys(data).forEach(key => {
            const value = data[key];
            if (Array.isArray(value)) {
                value.forEach(item => {
                    html += `
                        <div class="arrival-time">
                            <strong>${key}</strong><br>
                            <small>${JSON.stringify(item)}</small>
                        </div>
                    `;
                });
            } else {
                html += `
                    <div class="arrival-time">
                        <strong>${key}</strong><br>
                        <small>${value}</small>
                    </div>
                `;
            }
        });
    }

    arrivalsPanel.innerHTML = html;
}

// Update statistics
function updateStats() {
    document.getElementById('routesCount').textContent = currentRoutes.length || 0;
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Initialize map
    initMap();

    // Load routes button
    document.getElementById('loadRoutesBtn').addEventListener('click', loadRoutes);

    // Load metro button
    document.getElementById('loadMetroBtn').addEventListener('click', loadMetroStations);

    // Search stop button
    document.getElementById('searchStopBtn').addEventListener('click', searchStop);

    // Search on Enter key
    document.getElementById('stopCodeInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchStop();
        }
    });

    // Filter checkboxes
    ['showBuses', 'showTrams', 'showTrolleys', 'showMetro'].forEach(id => {
        document.getElementById(id).addEventListener('change', () => {
            if (currentRoutes.length > 0) {
                displayRoutes(currentRoutes);
            }
        });
    });
});

// Make loadMetroTimes available globally for popup buttons
window.loadMetroTimes = loadMetroTimes;
