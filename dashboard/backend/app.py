
from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import numpy as np
import os
import io

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024 
CORS(app)

# Session Store { 'session_id': { 'enrol': df, 'demo': df } }
user_sessions = {}

def get_user_store():
    # Only creating session if header is present
    sid = request.headers.get('X-Session-ID')
    if not sid: return None
    if sid not in user_sessions:
        user_sessions[sid] = {'enrol': None, 'demo': None}
    return user_sessions[sid]

def process_date(df):
    for fmt in ['%d-%m-%Y', '%Y-%m-%d', '%d/%m/%Y']:
        try:
            df['date'] = pd.to_datetime(df['date'], format=fmt, errors='coerce')
            if not df['date'].isna().all():
                break
        except:
            continue
    return df

def read_and_merge_files(file_list, required_cols=None):
    dfs = []
    for file in file_list:
        if not file or file.filename == '': continue
        try:
            df = pd.read_csv(file)
            if required_cols:
                if not all(col in df.columns for col in required_cols): continue
            dfs.append(df)
        except Exception: continue
            
    if not dfs: return None
    master_df = pd.concat(dfs, ignore_index=True)
    return process_date(master_df)

@app.route('/api/status', methods=['GET'])
def check_status():
    store = get_user_store()
    # If no session, they are just landing, allow them to see "not loaded"
    if not store: 
        return jsonify({
            "enrolment_loaded": False,
            "demographic_loaded": False,
            "enrolment_rows": 0
        })
    
    return jsonify({
        "enrolment_loaded": store['enrol'] is not None,
        "demographic_loaded": store['demo'] is not None,
        "enrolment_rows": len(store['enrol']) if store['enrol'] is not None else 0
    })

@app.route('/api/upload/enrolment', methods=['POST'])
def upload_enrolment():
    store = get_user_store()
    if not store: return jsonify({"error": "No Session ID provided"}), 400
    
    files = request.files.getlist('files')
    merged_df = read_and_merge_files(files, ['age_0_5', 'age_18_greater'])
    if merged_df is None: return jsonify({"error": "Invalid CSVs"}), 400
    
    store['enrol'] = merged_df
    return jsonify({"message": "Processed", "rows": len(store['enrol'])})

@app.route('/api/upload/demographic', methods=['POST'])
def upload_demographic():
    store = get_user_store()
    if not store: return jsonify({"error": "No Session ID provided"}), 400
    
    files = request.files.getlist('files')
    merged_df = read_and_merge_files(files)
    if merged_df is None: return jsonify({"error": "Invalid CSVs"}), 400
    
    store['demo'] = merged_df
    return jsonify({"message": "Processed", "rows": len(store['demo'])})

# --- EXISTING ENDPOINTS ---
@app.route('/api/stats', methods=['GET'])
def get_stats():
    store = get_user_store()
    if not store or store['enrol'] is None: return jsonify({"error": "Data not loaded"}), 404
    
    df_enrol = store['enrol']
    df_demo = store['demo']

    total_enrolments = int(df_enrol['age_0_5'].sum() + df_enrol['age_5_17'].sum() + df_enrol['age_18_greater'].sum())
    
    if not store: return jsonify({"error": "No Session ID"}), 400
    return jsonify({"enrolment_count": len(store['enrol']) if store['enrol'] is not None else 0})
    if df_demo is not None:
        cols = [c for c in df_demo.columns if 'age' in c]
        for c in cols: total_updates += df_demo[c].sum()
    
    anomalous_districts = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum()
    anomaly_count = len(anomalous_districts[anomalous_districts > 2000])

    return jsonify({
        "total_enrolments": total_enrolments,
        "total_updates": int(total_updates),
        "total_districts_monitored": len(anomalous_districts),
        "potential_anomalies_detected": anomaly_count
    })

@app.route('/api/anomalies/adult-enrolment', methods=['GET'])
def get_adult_anomalies():
    store = get_user_store()
    if not store or store['enrol'] is None: return jsonify([])
    # Sort descending to show biggest problems first
    df_enrol = store['enrol']
    data = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().sort_values(ascending=False).head(10).reset_index()
    result = []
    for _, row in data.iterrows():
        result.append({
            "state": str(row['state']), # Force string to avoid component error
            "district": str(row['district']),
            "value": int(row['age_18_greater']),
            "risk_level": "High" if row['age_18_greater'] > 5000 else "Medium"
        })
    return jsonify(result)

@app.route('/api/saturation', methods=['GET'])
def get_saturation():
    store = get_user_store()
    if not store or store['enrol'] is None or store['demo'] is None: return jsonify([])
    
    df_enrol = store['enrol']
    df_demo = store['demo']

    grp_enrol = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().reset_index()
    demo_cols = [c for c in df_demo.columns if 'age' in c]
    grp_demo = df_demo.groupby(['state', 'district'])[demo_cols].sum().sum(axis=1).reset_index(name='updates')
    
    merged = pd.merge(grp_enrol, grp_demo, on=['state', 'district'])
    # Drop rows with NaN if any
    merged = merged.fillna(0)
    merged = merged.sort_values(by='age_18_greater', ascending=False).head(50)
    
    # Ensure types are native python int (not numpy int64) for JSON serialization
    result = []
    for _, row in merged.iterrows():
        result.append({
            "state": str(row['state']),
            "district": str(row['district']),
            "new_enrolments": int(row['age_18_greater']),
            "updates": int(row['updates'])
        })
    return jsonify(result)

# --- NEW FEATURES (TRENDS & PREDICTIONS) ---

@app.route('/api/trends/seasonality', methods=['GET'])
def get_seasonality():
    """Analyzes Month-wise trends to detect School Season spikes"""
    store = get_user_store()
    if not store or store['enrol'] is None: return jsonify([])
    
    df_enrol = store['enrol']
    
    # Copy to avoid mutating global
    temp = df_enrol.copy()
    
    # Extract month correctly
    temp['month_num'] = temp['date'].dt.month
    
    # Map for readable names but keeping numerical order
    month_map = {1:'Jan', 2:'Feb', 3:'Mar', 4:'Apr', 5:'May', 6:'Jun',
                 7:'Jul', 8:'Aug', 9:'Sep', 10:'Oct', 11:'Nov', 12:'Dec'}

    monthly = temp.groupby('month_num')[['age_5_17']].sum().reset_index()
    monthly = monthly.sort_values('month_num') # CRITICAL: Ensure Jan comes before Feb
    
    result = []
    for _, row in monthly.iterrows():
        m_num = int(row['month_num'])
        if m_num in month_map:
            result.append({
                "month": month_map[m_num],
                "student_enrolment": int(row['age_5_17'])
            })
    return jsonify(result)

@app.route('/api/predictions/migration', methods=['GET'])
def get_migration_prediction():
    """Predicts migration hotspots based on Adult Enrolment in Urban areas"""
    store = get_user_store()
    if not store or store['enrol'] is None: return jsonify([])
    
    df_enrol = store['enrol']

    district_adults = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().reset_index()
    
    if len(district_adults) < 2: return jsonify([]) # Not enough data for stats

    mean = district_adults['age_18_greater'].mean()
    std = district_adults['age_18_greater'].std()
    
    if std == 0: return jsonify([])

    # Z-Score Calculation
    district_adults['z_score'] = (district_adults['age_18_greater'] - mean) / std
    
    # Only pick Statistically Significant High Enrolment (> 2 Sigma)
    migration_hubs = district_adults[district_adults['z_score'] > 2].sort_values(by='age_18_greater', ascending=False).head(5)
    
    result = []
    for _, row in migration_hubs.iterrows():
        result.append({
            "district": str(row['district']),
            "state": str(row['state']),
            "indicator_score": int(row['age_18_greater']),
            "prediction": "High Inward Migration"
        })
    return jsonify(result)

@app.route('/api/reset', methods=['POST'])
def reset_data():
    store = get_user_store()
    if store:
        store['enrol'] = None
        store['demo'] = None
    return jsonify({"message": "Data cleared successfully"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
