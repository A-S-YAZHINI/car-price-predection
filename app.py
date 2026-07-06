import os
import joblib
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify, render_template

app = Flask(__name__, template_folder='templates', static_folder='static')

# Load the saved model and metadata
model_path = 'car_price_model.joblib'
metadata_path = 'model_metadata.joblib'

if not os.path.exists(model_path) or not os.path.exists(metadata_path):
    print("Warning: Model or metadata files not found. Please run train_model.py first.")
    model = None
    metadata = None
else:
    model = joblib.load(model_path)
    metadata = joblib.load(metadata_path)

# Load data for analytics
df_raw = None
try:
    df_raw = pd.read_csv("car_data.csv", encoding='latin1')
except Exception as e:
    print(f"Error loading car_data.csv for stats: {e}")

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/metadata', methods=['GET'])
def get_metadata():
    if metadata:
        return jsonify(metadata)
    return jsonify({"error": "Metadata not loaded"}), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    if not model:
        return jsonify({"error": "Model is not loaded on server."}), 500
        
    try:
        data = request.json
        
        # Extract features and convert types correctly
        features = {
            'brand': data.get('brand'),
            'vehicle_age': int(data.get('vehicle_age')),
            'km_driven': int(data.get('km_driven')),
            'seller_type': data.get('seller_type'),
            'fuel_type': data.get('fuel_type'),
            'transmission_type': data.get('transmission_type'),
            'mileage': float(data.get('mileage')),
            'engine': float(data.get('engine')),
            'max_power': float(data.get('max_power')),
            'seats': int(data.get('seats'))
        }
        
        # Convert to DataFrame (pipeline expects raw pandas dataframe columns)
        input_df = pd.DataFrame([features])
        
        # Run prediction
        prediction = model.predict(input_df)[0]
        
        # Cap prediction at 0
        predicted_price = max(0.0, float(prediction))
        
        return jsonify({
            'status': 'success',
            'predicted_price': round(predicted_price, 2),
            'currency': 'INR',
            'predicted_price_lakhs': round(predicted_price / 100000.0, 2)
        })
        
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 400

@app.route('/api/stats', methods=['GET'])
def get_stats():
    if df_raw is None:
        return jsonify({"error": "Dataset not available"}), 500
        
    try:
        # 1. Average price by brand (Top 10 brands)
        top_brands = df_raw['brand'].value_counts().head(10).index.tolist()
        brand_prices = df_raw[df_raw['brand'].isin(top_brands)].groupby('brand')['selling_price'].mean().reset_index()
        brand_prices = brand_prices.sort_values(by='selling_price', ascending=False)
        brand_stats = {
            'labels': brand_prices['brand'].tolist(),
            'prices': [round(p, 2) for p in brand_prices['selling_price'].tolist()]
        }
        
        # 2. Fuel Type distribution
        fuel_counts = df_raw['fuel_type'].value_counts()
        fuel_stats = {
            'labels': fuel_counts.index.tolist(),
            'counts': fuel_counts.values.tolist()
        }
        
        # 3. Transmission Type prices
        trans_prices = df_raw.groupby('transmission_type')['selling_price'].mean()
        trans_stats = {
            'labels': trans_prices.index.tolist(),
            'prices': [round(p, 2) for p in trans_prices.values.tolist()]
        }
        
        # 4. Age vs Price Scatter (Sample of 150 points for neat plotting)
        scatter_sample = df_raw.sample(150, random_state=42)
        scatter_stats = {
            'ages': scatter_sample['vehicle_age'].tolist(),
            'prices': scatter_sample['selling_price'].tolist(),
            'brands': scatter_sample['brand'].tolist()
        }
        
        return jsonify({
            'brand_stats': brand_stats,
            'fuel_stats': fuel_stats,
            'trans_stats': trans_stats,
            'scatter_stats': scatter_stats
        })
        
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
