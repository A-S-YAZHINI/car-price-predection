# DriveValue - Premium Car Price Prediction Dashboard

An upgraded, end-to-end Machine Learning web application that predicts the resale price of used cars based on historical Cardekho data.

## Features
- **High-Accuracy Model**: Upgraded ML pipeline using Random Forest Regressor and preprocessing pipelines, achieving an **R² accuracy score of 93.30%**.
- **Interactive UI Dashboard**: Premium dark-theme glassmorphic frontend built with HTML, CSS, JavaScript, and FontAwesome.
- **Analytics & Data Insights**: Real-time interactive charts built on Chart.js visualizing top brand prices, fuel distribution, transmission stats, and age trends.
- **Predictive API**: Robust Flask web backend providing real-time estimation.

## Tech Stack
- **Backend**: Flask, Pandas, NumPy, Scikit-Learn, Joblib
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism design, custom transitions), JavaScript (ES6+), Chart.js

## Getting Started

### 1. Install Dependencies
Make sure you have python 3.11+ installed. Install the required libraries:
```bash
pip install pandas numpy scikit-learn flask joblib xgboost
```

### 2. Train the Model
You can optionally retrain the model and regenerate files:
```bash
python train_model.py
```

### 3. Run the Web App
Start the local server:
```bash
python app.py
```
Open **http://127.0.0.1:5000** in your browser to run valuations.

