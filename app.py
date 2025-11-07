from flask import Flask, render_template, jsonify, request
import requests
from datetime import datetime

app = Flask(__name__)

# Sofia Public Transport API base URL
API_BASE_URL = "http://drone.sumc.bg/api"

@app.route('/')
def index():
    """Main page with the transport visualization map"""
    return render_template('index.html')

@app.route('/api/routes', methods=['GET'])
def get_routes():
    """Fetch all routes with their coordinates"""
    try:
        # Get timestamp parameter if provided
        timestamp = request.args.get('timestamp', '')

        payload = {}
        if timestamp:
            payload['timestamp'] = timestamp

        response = requests.post(f"{API_BASE_URL}/v1/routes/changes", json=payload, timeout=10)
        response.raise_for_status()

        data = response.json()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/timing/<stop_code>', methods=['GET'])
def get_timing(stop_code):
    """Get arrival times for a specific stop"""
    try:
        payload = {'stopCode': stop_code}
        response = requests.post(f"{API_BASE_URL}/v1/timing", json=payload, timeout=10)
        response.raise_for_status()

        data = response.json()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/metro/stations', methods=['GET'])
def get_metro_stations():
    """Get all metro stations"""
    try:
        response = requests.get(f"{API_BASE_URL}/v1/metro/all", timeout=10)
        response.raise_for_status()

        data = response.json()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/metro/times/<station_id>', methods=['GET'])
def get_metro_times(station_id):
    """Get arrival times for a specific metro station"""
    try:
        response = requests.get(f"{API_BASE_URL}/v1/metro/times/{station_id}", timeout=10)
        response.raise_for_status()

        data = response.json()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/config', methods=['GET'])
def get_config():
    """Get API configuration"""
    try:
        response = requests.get(f"{API_BASE_URL}/v1/config", timeout=10)
        response.raise_for_status()

        data = response.json()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
