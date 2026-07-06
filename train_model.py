import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score

# Try to import xgboost
try:
    from xgboost import XGBRegressor
    XGBOOST_AVAILABLE = True
except (ImportError, Exception) as e:
    XGBOOST_AVAILABLE = False
    print(f"XGBoost import failed: {e}. Using Random Forest only.")

# Load dataset
df = pd.read_csv("car_data.csv", encoding='latin1')

# Drop columns
df.drop(['Unnamed: 0', 'car_name', 'model'], axis=1, inplace=True, errors='ignore')

# Separate X and y
X = df.drop('selling_price', axis=1)
y = df['selling_price']

# Train-Test Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Define preprocessor
categorical_cols = ['brand', 'seller_type', 'fuel_type', 'transmission_type']
numerical_cols = ['vehicle_age', 'km_driven', 'mileage', 'engine', 'max_power', 'seats']

preprocessor = ColumnTransformer(
    transformers=[
        ('num', StandardScaler(), numerical_cols),
        ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), categorical_cols)
    ])

# Define models (reducing size slightly and using compression to keep joblib files small)
rf_pipeline = Pipeline(steps=[
    ('preprocessor', preprocessor),
    ('regressor', RandomForestRegressor(n_estimators=80, max_depth=15, min_samples_leaf=2, random_state=42, n_jobs=-1))
])

# Train and evaluate RF
print("Training Random Forest model...")
rf_pipeline.fit(X_train, y_train)
rf_pred = rf_pipeline.predict(X_test)
rf_r2 = r2_score(y_test, rf_pred)
rf_rmse = np.sqrt(mean_squared_error(y_test, rf_pred))
print(f"Random Forest - R2: {rf_r2:.4f}, RMSE: {rf_rmse:.2f}")

best_pipeline = rf_pipeline
best_name = "Random Forest"

# Train and evaluate XGBoost if available
if XGBOOST_AVAILABLE:
    xgb_pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('regressor', XGBRegressor(n_estimators=100, learning_rate=0.08, max_depth=6, random_state=42, n_jobs=-1))
    ])
    try:
        print("Training XGBoost model...")
        xgb_pipeline.fit(X_train, y_train)
        xgb_pred = xgb_pipeline.predict(X_test)
        xgb_r2 = r2_score(y_test, xgb_pred)
        xgb_rmse = np.sqrt(mean_squared_error(y_test, xgb_pred))
        print(f"XGBoost - R2: {xgb_r2:.4f}, RMSE: {xgb_rmse:.2f}")
        
        if xgb_r2 > rf_r2:
            best_pipeline = xgb_pipeline
            best_name = "XGBoost"
    except Exception as e:
        print(f"Error training XGBoost model: {e}. Falling back to Random Forest.")

print(f"\nSaving best model ({best_name}) to car_price_model.joblib with compression...")
# Use compress=3 to shrink the file size well below GitHub's 100MB limit
joblib.dump(best_pipeline, 'car_price_model.joblib', compress=3)

# Save mapping structure to assist frontend forms and Flask backend
metadata = {
    'brands': sorted(X['brand'].unique().tolist()),
    'seller_types': sorted(X['seller_type'].unique().tolist()),
    'fuel_types': sorted(X['fuel_type'].unique().tolist()),
    'transmission_types': sorted(X['transmission_type'].unique().tolist()),
    'numerical_ranges': {col: {'min': float(X[col].min()), 'max': float(X[col].max()), 'median': float(X[col].median())} for col in numerical_cols}
}
joblib.dump(metadata, 'model_metadata.joblib')
print("Model metadata saved successfully!")
