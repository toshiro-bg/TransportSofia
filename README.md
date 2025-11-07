# Sofia Public Transport Tracker

A real-time web application for visualizing Sofia's public transport network, built with Flask (Python) and Bootstrap.

![Sofia Transport](https://img.shields.io/badge/Transport-Sofia-blue)
![Python](https://img.shields.io/badge/Python-3.8+-green)
![Flask](https://img.shields.io/badge/Flask-3.0-lightgrey)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-purple)

## Features

- **Interactive Map**: Visualize public transport routes on an OpenStreetMap-based interface using Leaflet.js
- **Real-time Arrivals**: Check arrival times for buses, trams, and trolleybuses at any stop
- **Metro Network**: View all metro stations with real-time arrival information
- **Route Filtering**: Filter between buses, trams, trolleybuses, and metro lines
- **Stop Search**: Search for stops using their 4-digit codes
- **Responsive Design**: Works on desktop and mobile devices

## Technologies Used

- **Backend**: Python 3.8+ with Flask web framework
- **Frontend**: Bootstrap 5.3 for responsive UI
- **Maps**: Leaflet.js for interactive mapping
- **Icons**: Font Awesome 6
- **API**: [Sofia Public Transport API](https://github.com/ivkos/Sofia-Public-Transport-API)

## API Endpoints

The application uses the following Sofia Public Transport API endpoints:

- `POST /v1/timing` - Get arrival times for a specific stop
- `POST /v1/routes/changes` - Get route information with coordinates
- `GET /v1/metro/all` - Get all metro stations
- `GET /v1/metro/times/:stationID` - Get arrival times for a metro station
- `GET /v1/config` - Get API configuration

## Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Internet connection (for API access and map tiles)

### Setup Steps

1. **Clone or download this repository**

```bash
cd TransportSofia
```

2. **Create a virtual environment (recommended)**

```bash
python -m venv venv

# On Linux/Mac:
source venv/bin/activate

# On Windows:
venv\Scripts\activate
```

3. **Install dependencies**

```bash
pip install -r requirements.txt
```

4. **Run the application**

```bash
python app.py
```

5. **Open your browser**

Navigate to: `http://localhost:5000`

## Usage

### Loading Routes

1. Click the **"Load Routes"** button in the left sidebar
2. Routes will appear on the map as colored lines:
   - **Blue**: Buses
   - **Green**: Trams
   - **Yellow**: Trolleybuses
   - **Red**: Metro

### Viewing Metro Stations

1. Click the **"Load Metro Stations"** button
2. Metro stations will appear as markers on the map
3. Click any station marker or name to view arrival times

### Searching for Stops

1. Enter a 4-digit stop code in the search box
2. Click the search button or press Enter
3. Arrival times will appear in the right sidebar

### Filtering Routes

Use the checkboxes in the left sidebar to show/hide:
- Buses
- Trams
- Trolleybuses
- Metro

## Project Structure

```
TransportSofia/
├── app.py                  # Flask application with API routes
├── requirements.txt        # Python dependencies
├── README.md              # This file
├── templates/
│   └── index.html         # Main HTML template with Bootstrap
└── static/
    ├── css/               # (Empty - styles in HTML)
    └── js/
        └── app.js         # JavaScript for map and API interactions
```

## API Proxy Routes

The Flask backend provides proxy routes to the Sofia Transport API:

- `GET /api/routes` - Fetch all routes
- `GET /api/timing/<stop_code>` - Get arrivals for a stop
- `GET /api/metro/stations` - Get all metro stations
- `GET /api/metro/times/<station_id>` - Get metro arrival times
- `GET /api/config` - Get API configuration

## Development

### Running in Development Mode

The application runs in debug mode by default:

```bash
python app.py
```

This enables:
- Auto-reload on code changes
- Detailed error messages
- Debug toolbar

### Production Deployment

For production, use a WSGI server like Gunicorn:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

Or use uWSGI:

```bash
pip install uwsgi
uwsgi --http 0.0.0.0:5000 --wsgi-file app.py --callable app --processes 4
```

## Troubleshooting

### API Connection Issues

If the app can't connect to the Sofia Transport API:
- Check your internet connection
- Verify the API is accessible: `http://drone.sumc.bg/api`
- Check if the API endpoints have changed

### Map Not Loading

If the map doesn't appear:
- Check browser console for JavaScript errors
- Verify Leaflet.js CDN is accessible
- Try a different browser

### No Data Showing

If routes or stations don't appear:
- Open browser Developer Tools (F12)
- Check the Network tab for failed API requests
- Check the Console tab for JavaScript errors

## Credits

- **API**: [Sofia Public Transport API](https://github.com/ivkos/Sofia-Public-Transport-API) by ivkos
- **Maps**: [OpenStreetMap](https://www.openstreetmap.org/) contributors
- **Map Library**: [Leaflet.js](https://leafletjs.com/)
- **UI Framework**: [Bootstrap](https://getbootstrap.com/)
- **Icons**: [Font Awesome](https://fontawesome.com/)

## License

This project is open source and available for educational and personal use.

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## Future Enhancements

Potential features to add:
- Vehicle position tracking
- Route planning between stops
- Favorite stops/routes
- Push notifications for arrivals
- Historical data visualization
- Multi-language support (Bulgarian/English)
- Dark mode
- PWA (Progressive Web App) support
- Offline mode with cached data

## Contact

For questions or issues, please open an issue on the GitHub repository.

---

Made with ❤️ for Sofia's public transport riders
