# Car Price Prediction

## Overview
This project predicts the selling price of used cars using machine learning techniques. It demonstrates data preprocessing, feature engineering, model training, and evaluation.

## Dataset
* Source: Cardekho dataset (Kaggle)
* Features:
  * Present_Price
  * Kms_Driven
  * Fuel_Type
  * Seller_Type
  * Transmission
  * Owner
* Preprocessing:
  * Removed irrelevant columns
  * Created "Car Age" feature
  * Applied one-hot encoding

## Models Used
* Linear Regression
* Random Forest Regressor

## Evaluation Metrics

* RMSE (Root Mean Squared Error)
* R² Score

## Results

* Random Forest performed better than Linear Regression
* Captured non-linear relationships effectively

* Use advanced models (XGBoost)
* Deploy as a web app
