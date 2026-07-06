import pandas as pd

df = pd.read_csv("car_data.csv", encoding='latin1')
print("Columns:", df.columns.tolist())
print("\nNull counts:")
print(df.isnull().sum())

print("\nCategorical columns unique values:")
for col in ['brand', 'seller_type', 'fuel_type', 'transmission_type']:
    if col in df.columns:
        print(f"{col}: {df[col].unique().tolist()}")

print("\nNumerical columns summary:")
num_cols = ['vehicle_age', 'km_driven', 'mileage', 'engine', 'max_power', 'seats', 'selling_price']
for col in num_cols:
    if col in df.columns:
        print(f"{col}: min={df[col].min()}, max={df[col].max()}, median={df[col].median()}")
