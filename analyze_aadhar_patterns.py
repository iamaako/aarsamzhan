
import pandas as pd
import numpy as np

# File Paths
enrolment_path = 'c:/Users/iamaa/Downloads/uidai/api_data_aadhar_enrolment/api_data_aadhar_enrolment/api_data_aadhar_enrolment_0_500000.csv'
demo_path = 'c:/Users/iamaa/Downloads/uidai/api_data_aadhar_demographic/api_data_aadhar_demographic/api_data_aadhar_demographic_0_500000.csv'

print("--- STARTING AADHAAR DATA PATTERN ANALYSIS ---\n")

try:
    # 1. Load Data
    print("Loading datasets...")
    df_enrol = pd.read_csv(enrolment_path)
    df_demo = pd.read_csv(demo_path)

    # Convert Date columns
    df_enrol['date'] = pd.to_datetime(df_enrol['date'], format='%d-%m-%Y', errors='coerce')
    df_demo['date'] = pd.to_datetime(df_demo['date'], format='%d-%m-%Y', errors='coerce')

    print(f"Enrolment Records: {len(df_enrol)}")
    print(f"Demographic Update Records: {len(df_demo)}")
    print("\n" + "="*50 + "\n")

    # ==========================================
    # ANALYSIS 1: ENROLMENT PATTERNS (New Aadhaar)
    # ==========================================
    print("### 1. ENROLMENT PATTERNS (New Aadhaar Generation)")
    print(f"\nTotal New Enrolments in dataset: {total_new:,}")
    if total_new > 0:
        print(f" - Children (0-5): {total_0_5:,} ({total_0_5/total_new:.1%}) -> Expected (Births)")
        print(f" - School Age (5-17): {total_5_17:,} ({total_5_17/total_new:.1%})")
        print(f" - Adults (18+): {total_18_plus:,} ({total_18_plus/total_new:.1%}) -> INTERESTING CATEGORY")
    else:
        print(" - No enrolment data available to calculate percentages.")
    # A. Age Group Distribution
    total_0_5 = df_enrol['age_0_5'].sum()
    total_5_17 = df_enrol['age_5_17'].sum()
    total_18_plus = df_enrol['age_18_greater'].sum()
    total_new = total_0_5 + total_5_17 + total_18_plus

    print(f"\nTotal New Enrolments in dataset: {total_new:,}")
    print(f" - Children (0-5): {total_0_5:,} ({total_0_5/total_new:.1%}) -> Expected (Births)")
    print(f" - School Age (5-17): {total_5_17:,} ({total_5_17/total_new:.1%})")
    print(f" - Adults (18+): {total_18_plus:,} ({total_18_plus/total_new:.1%}) -> INTERESTING CATEGORY")

    # B. Adult Enrolment Hotspots (Anomalies?)
    # High adult enrollment in widely saturated areas might indicate migration or potentially fake entries.
    print("\n[INSIGHT] Top 5 Districts with Highest Adult (18+) New Enrolments:")
    district_adults = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().sort_values(ascending=False).head(5)
    for (state, district), count in district_adults.items():
        print(f"   - {district}, {state}: {count:,}")

    # C. "Spike" Detection (Time based)
    # Group by date to see if there are specific days with massive spikes
    daily_enrol = df_enrol.groupby('date')['age_18_greater'].sum()
    mean_daily = daily_enrol.mean()
    std_daily = daily_enrol.std()
    spikes = daily_enrol[daily_enrol > mean_daily + 2*std_daily] # > 2 Sigma
    
    if not spikes.empty:
        print(f"\n[ANOMALY] Found {len(spikes)} days with unusually high Adult Enrolments (Potential enrollment camps or data dump):")
        for date, val in spikes.items():
            print(f"   - {date.strftime('%Y-%m-%d')}: {val:,} (Normal avg: {int(mean_daily)})")
    else:
        print("\n[NORMAL] No significant daily spikes detected in Adult Enrollment.")

    print("\n" + "="*50 + "\n")

    # ==========================================
    # ANALYSIS 2: DEMOGRAPHIC UPDATE PATTERNS (Correction/Changes)
    # ==========================================
    print("### 2. DEMOGRAPHIC UPDATE PATTERNS")

    # A. Update Categories
    # Note: Column names in demo file based on previous 'view_file': 'demo_age_5_17', 'demo_age_17_' (likely 17+)
    total_update_kids = df_demo['demo_age_5_17'].sum()
    total_update_adults = df_demo['demo_age_17_'].sum()
    total_updates = total_update_kids + total_update_adults

    print(f"\nTotal Demographic Updates: {total_updates:,}")
    print(f" - Children/Students (5-17): {total_update_kids:,} ({total_update_kids/total_updates:.1%})")
    print(f" - Adults (17+): {total_update_adults:,} ({total_update_adults/total_updates:.1%})")

    # B. High Intensity Update Districts
    # Where are people changing their details the most?
    print("\n[INSIGHT] Top 5 Districts where People are Updating Aadhaar (High Activity):")
    district_updates = df_demo.groupby(['state', 'district'])[['demo_age_5_17', 'demo_age_17_']].sum()
    district_updates['total'] = district_updates['demo_age_5_17'] + district_updates['demo_age_17_']
    district_updates = district_updates.sort_values(by='total', ascending=False).head(5)

    for (state, district), row in district_updates.iterrows():
        print(f"   - {district}, {state}: {int(row['total']):,}")

    # C. Correlation Check: New Enrolment vs Updates
    # Do districts with new people also have high updates? 
    # (Merging on State+District)
    grp_enrol = df_enrol.groupby(['state', 'district'])['age_18_greater'].sum().reset_index()
    grp_demo = df_demo.groupby(['state', 'district'])['demo_age_17_'].sum().reset_index()
    
    merged = pd.merge(grp_enrol, grp_demo, on=['state', 'district'], suffixes=('_new', '_update'))
    merged['ratio_update_to_new'] = merged['demo_age_17_'] / (merged['age_18_greater'] + 1) # Avoid div by 0
    
    # Weird Pattern: Places with HIGH updates but LOW new enrolment (Established population fixing errors?)
    print("\n[PATTERN] Established Areas (High Updates vs Low New Enrolments):")
    established = merged[merged['age_18_greater'] > 100].sort_values(by='ratio_update_to_new', ascending=False).head(5)
    for idx, row in established.iterrows():
        print(f"   - {row['district']}, {row['state']}: {int(row['demo_age_17_'])} updates for every {int(row['age_18_greater'])} new adults (Ratio: {row['ratio_update_to_new']:.1f}x)")

except Exception as e:
    print(f"\nERROR in Analysis: {e}")
