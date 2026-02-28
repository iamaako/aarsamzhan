
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np

# File Paths
enrolment_path = 'c:/Users/iamaa/Downloads/uidai/api_data_aadhar_enrolment/api_data_aadhar_enrolment/api_data_aadhar_enrolment_0_500000.csv'
demo_path = 'c:/Users/iamaa/Downloads/uidai/api_data_aadhar_demographic/api_data_aadhar_demographic/api_data_aadhar_demographic_0_500000.csv'

print("--- STARTING PLOTTING ---")

# Load Data
df_enrol = pd.read_csv(enrolment_path)
df_demo = pd.read_csv(demo_path)

# Date conversion
df_enrol['date'] = pd.to_datetime(df_enrol['date'], format='%d-%m-%Y', errors='coerce')

# Set Style
sns.set_theme(style="whitegrid")
plt.rcParams['figure.figsize'] = (12, 6)

# ==========================================
# PLOT 1: Top Districts for Adult Enrolment (The Meghalaya Anomaly)
# ==========================================
print("Generating Plot 1: Adult Enrolment Anomaly...")
district_adults = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().sort_values(ascending=False).head(10).reset_index()
district_adults['label'] = district_adults['district'] + ", " + district_adults['state']

plt.figure(figsize=(14, 7))
palette = ['#e74c3c' if 'Meghalaya' in x else '#3498db' for x in district_adults['label']]
sns.barplot(data=district_adults, y='label', x='age_18_greater', palette=palette)
plt.title('Anomaly Alert: Top 10 Districts for NEW Adult Aadhaar Enrolments (18+)', fontsize=16, fontweight='bold')
plt.xlabel('Number of New Enrolments (Adults)', fontsize=12)
plt.ylabel('')
plt.tight_layout()
plt.savefig('aadhaar_anomaly_meghalaya.png', dpi=300)
print("Saved: aadhaar_anomaly_meghalaya.png")

# ==========================================
# PLOT 2: Time Series Spikes (The Data Dump Pattern)
# ==========================================
print("Generating Plot 2: Time Series Spikes...")
daily_enrol = df_enrol.groupby('date')['age_18_greater'].sum().reset_index()

plt.figure(figsize=(14, 6))
sns.lineplot(data=daily_enrol, x='date', y='age_18_greater', color='#2c3e50', linewidth=2)
# Highlight spikes
spikes = daily_enrol[daily_enrol['age_18_greater'] > daily_enrol['age_18_greater'].mean() + 2*daily_enrol['age_18_greater'].std()]
plt.scatter(spikes['date'], spikes['age_18_greater'], color='red', s=100, zorder=5, label='Anomalous Spikes')

plt.title('Timeline of Adult Enrolments: "First of Month" Spikes Detected', fontsize=16, fontweight='bold')
plt.xlabel('Date', fontsize=12)
plt.ylabel('Daily New Enrolments (18+)', fontsize=12)
plt.legend()
plt.grid(True, linestyle='--', alpha=0.7)
plt.tight_layout()
plt.savefig('aadhaar_time_spikes.png', dpi=300)
print("Saved: aadhaar_time_spikes.png")

# ==========================================
# PLOT 3: Updates vs New Enrolment (Saturation)
grp_demo = df_demo.groupby(['state', 'district'])['demo_age_18_greater'].sum().reset_index()
merged = pd.merge(grp_enrol, grp_demo, on=['state', 'district'])
plt.figure(figsize=(10, 6))
sns.scatterplot(data=merged, x='age_18_greater', y='demo_age_18_greater')
plt.title('New Enrolments vs Updates')
plt.savefig('saturation_map.png')
print('Saved: saturation_map.png')
print("Generating Plot 3: Saturation Map...")
grp_enrol = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().reset_index()
grp_demo = df_demo.groupby(['state', 'district'])['demo_age_17_'].sum().reset_index()
merged = pd.merge(grp_enrol, grp_demo, on=['state', 'district'])

# Filter for meaningful visualization (remove tiny districts)
merged = merged[merged['demo_age_17_'] > 1000]

plt.figure(figsize=(12, 8))
sns.scatterplot(data=merged, x='age_18_greater', y='demo_age_17_', alpha=0.6, color='#8e44ad', s=80)

# Annotate unexpected points (High new enrolment)
for i in range(merged.shape[0]):
    if merged.iloc[i]['age_18_greater'] > 3000: # High new enrolment threshold
        plt.text(merged.iloc[i]['age_18_greater']+100, merged.iloc[i]['demo_age_17_'], 
                 merged.iloc[i]['district'], fontsize=9, fontweight='bold', color='#c0392b')
    elif merged.iloc[i]['demo_age_17_'] > 120000: # High update threshold
        plt.text(merged.iloc[i]['age_18_greater']+100, merged.iloc[i]['demo_age_17_'], 
                 merged.iloc[i]['district'], fontsize=9, color='#2980b9')

plt.title('District Clustering: Maintenance Mode (High Updates) vs Expansion Mode (High New Enrolments)', fontsize=15, fontweight='bold')
plt.xlabel('New Adult Enrolments (Expansion)', fontsize=12)
plt.ylabel('Demographic Updates (Maintenance)', fontsize=12)
plt.axvline(x=2000, color='gray', linestyle='--', alpha=0.5)
plt.text(2500, 10000, 'Potential Anomalies ->', color='gray')
plt.tight_layout()
plt.savefig('aadhaar_saturation_map.png', dpi=300)
print("Saved: aadhaar_saturation_map.png")

print("--- PLOTTING COMPLETE ---")
