
from flask import Flask, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# CONSTANTS - File Paths (Hardcoded based on user's environment)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENROLMENT_PATH = os.path.join(BASE_DIR, '..', 'api_data_aadhar_enrolment', 'api_data_aadhar_enrolment', 'api_data_aadhar_enrolment_0_500000.csv')
DEMO_PATH = os.path.join(BASE_DIR, '..', 'api_data_aadhar_demographic', 'api_data_aadhar_demographic', 'api_data_aadhar_demographic_0_500000.csv')

# Global Dataframes (loaded once on startup for speed)
df_enrol = None
df_demo = None

def load_data():
    global df_enrol, df_demo
    try:
        print(f"Loading Enrolment Data from: {ENROLMENT_PATH}")
        df_enrol = pd.read_csv(ENROLMENT_PATH)
        df_enrol['date'] = pd.to_datetime(df_enrol['date'], format='%d-%m-%Y', errors='coerce')
        
        print(f"Loading Demographic Data from: {DEMO_PATH}")
        df_demo = pd.read_csv(DEMO_PATH)
        df_demo['date'] = pd.to_datetime(df_demo['date'], format='%d-%m-%Y', errors='coerce')
        print("Data Loaded Successfully!")
    except Exception as e:
        print(f"Error loading data: {e}")

load_data()

@app.route('/api/stats', methods=['GET'])
def get_stats():
    if df_enrol is None:
        return jsonify({"error": "Data not loaded"}), 500
        
    total_enrolments = int(df_enrol['age_0_5'].sum() + df_enrol['age_5_17'].sum() + df_enrol['age_18_greater'].sum())
    total_updates = int(df_demo['demo_age_5_17'].sum() + df_demo['demo_age_17_'].sum())
    
    # Calculate Anomaly Metric (High Adult Enrolment)
    # Define "Anomaly" as districts where adult enrolment is > 2000 (arbitrary threshold based on analysis)
    anomalous_districts = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum()
    anomaly_count = len(anomalous_districts[anomalous_districts > 2000])

    return jsonify({
        "total_enrolments": total_enrolments,
        "total_updates": total_updates,
        "total_districts_monitored": len(anomalous_districts),
        "potential_anomalies_detected": anomaly_count
    })

@app.route('/api/anomalies/adult-enrolment', methods=['GET'])
def get_adult_anomalies():
    # Top 10 Districts with highest NEW ADULT enrolments
    data = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().sort_values(ascending=False).head(10).reset_index()
    # Convert suitable for frontend
    result = []
    for _, row in data.iterrows():
        result.append({
            "state": row['state'],
            "district": row['district'],
            "value": int(row['age_18_greater']),
            "risk_level": "High" if row['age_18_greater'] > 5000 else "Medium"
        })
    return jsonify(result)

@app.route('/api/trends/monthly', methods=['GET'])
def get_monthly_trends():
    # Aggregate enrolments by month
    temp = df_enrol.copy()
    temp['month_year'] = temp['date'].dt.to_period('M').astype(str)
    
    monthly = temp.groupby('month_year').agg({
        'age_0_5': 'sum',
        'age_5_17': 'sum',
        'age_18_greater': 'sum'
    }).reset_index()
    
    result = monthly.to_dict(orient='records')
    return jsonify(result)

@app.route('/api/saturation', methods=['GET'])
def get_saturation():
    # Maintenance (Updates) vs Expansion (New Enrolments)
    grp_enrol = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().reset_index()
    grp_demo = df_demo.groupby(['state', 'district'])['demo_age_17_'].sum().reset_index()
    
    merged = pd.merge(grp_enrol, grp_demo, on=['state', 'district'])
    
    # Filter for top 20 interesting ones (Higher activity) to keep map/chart clean
    merged['total_activity'] = merged['age_18_greater'] + merged['demo_age_17_']
    merged = merged.sort_values(by='total_activity', ascending=False).head(50)
    
    result = []
    for _, row in merged.iterrows():
        result.append({
            "state": row['state'],
            "district": row['district'],
            "new_enrolments": int(row['age_18_greater']),
            "updates": int(row['demo_age_17_'])
        })
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
