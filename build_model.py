import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    roc_auc_score, classification_report, confusion_matrix,
    brier_score_loss, average_precision_score
)
import json
import warnings
warnings.filterwarnings('ignore')

# ── Load data ──
df = pd.read_csv('/mnt/user-data/uploads/operations.csv', encoding='utf-8-sig')
print(f"Total records: {len(df)}")
print(f"Columns: {list(df.columns)}")

# ── Target variables ──
# In-hospital death: non-null inhosp_death_time means patient died
df['died_inhosp'] = df['inhosp_death_time'].notna().astype(int)
# ICU admission: non-null icuin_time
df['icu_admit'] = df['icuin_time'].notna().astype(int)

print(f"\nIn-hospital deaths: {df['died_inhosp'].sum()} ({df['died_inhosp'].mean()*100:.2f}%)")
print(f"ICU admissions: {df['icu_admit'].sum()} ({df['icu_admit'].mean()*100:.2f}%)")

# ── Feature engineering ──

# BMI
df['bmi'] = df['weight'] / ((df['height']/100)**2)
df['bmi'] = df['bmi'].clip(10, 60)  # clip extreme values

# BMI categories
df['bmi_underweight'] = (df['bmi'] < 18.5).astype(int)
df['bmi_overweight'] = ((df['bmi'] >= 25) & (df['bmi'] < 30)).astype(int)
df['bmi_obese'] = (df['bmi'] >= 30).astype(int)

# Age (already numeric)
df['age'] = pd.to_numeric(df['age'], errors='coerce')

# Sex: male = 1
df['male'] = (df['sex'] == 'M').astype(int)

# ASA score
df['asa'] = pd.to_numeric(df['asa'], errors='coerce')

# Emergency flag
df['emergency'] = df['emop'].astype(int)

# OR duration in minutes
df['or_duration'] = df['orout_time'] - df['orin_time']
df['or_duration'] = df['or_duration'].clip(0, 2000)  # clip extreme

# Department encoding
dept_map = {
    'CS': 'Cardio-Thoracic',
    'NS': 'Neurosurgery', 
    'GS': 'General Surgery',
    'OL': 'Oto-laryngology',
    'OS': 'Orthopedic Surgery',
    'UR': 'Urology',
    'EY': 'Ophthalmology',
    'OG': 'Obs & Gynecology',
    'PS': 'Plastic Surgery',
    'DT': 'Dentistry',
    'OT': 'Other',
    'GY': 'Gynecology',
    'TS': 'Thoracic Surgery',
    'DR': 'Dermatology',
    'FM': 'Family Medicine',
}
print(f"\nDepartment codes: {df['department'].value_counts().to_dict()}")

# High-risk departments
df['dept_cardiothoracic'] = (df['department'] == 'CTS').astype(int)
df['dept_neurosurgery'] = (df['department'] == 'NS').astype(int)
df['dept_general_surgery'] = (df['department'] == 'GS').astype(int)

# Anesthesia type
print(f"\nAnesthesia types: {df['antype'].value_counts().to_dict()}")
df['an_general'] = (df['antype'] == 'General').astype(int)

# CPB (cardiopulmonary bypass)
df['cpb'] = df['cpbon_time'].notna().astype(int)
print(f"\nCPB cases: {df['cpb'].sum()}")

# ASA dummies (ASA 1 as reference)
df['asa2'] = (df['asa'] == 2).astype(int)
df['asa3'] = (df['asa'] == 3).astype(int)
df['asa4plus'] = (df['asa'] >= 4).astype(int)

# Age bands for nonlinearity
df['age_60_70'] = ((df['age'] >= 60) & (df['age'] < 70)).astype(int)
df['age_70_80'] = ((df['age'] >= 70) & (df['age'] < 80)).astype(int)
df['age_80plus'] = (df['age'] >= 80).astype(int)

# ── Select features ──
features = [
    'age', 'male', 'emergency',
    'asa2', 'asa3', 'asa4plus',
    'dept_cardiothoracic', 'dept_neurosurgery', 'dept_general_surgery',
    'or_duration',
    'bmi_underweight',
    'cpb',
    'an_general',
]

feature_labels = {
    'age': 'Age (years)',
    'male': 'Male sex',
    'emergency': 'Emergency operation',
    'asa2': 'ASA 2 (vs ASA 1)',
    'asa3': 'ASA 3 (vs ASA 1)',
    'asa4plus': 'ASA 4+ (vs ASA 1)',
    'dept_cardiothoracic': 'Cardio-Thoracic dept',
    'dept_neurosurgery': 'Neurosurgery dept',
    'dept_general_surgery': 'General Surgery dept',
    'or_duration': 'OR duration (min)',
    'bmi_underweight': 'Underweight (BMI <18.5)',
    'cpb': 'Cardiopulmonary bypass',
    'an_general': 'General anesthesia',
}

# ── Prepare data ──
# Drop rows with missing features
model_df = df[features + ['died_inhosp', 'icu_admit']].dropna()
print(f"\nRecords with complete features: {len(model_df)} / {len(df)}")

X = model_df[features].values
y_death = model_df['died_inhosp'].values
y_icu = model_df['icu_admit'].values

# ── Train/test split ──
X_train, X_test, y_death_train, y_death_test, y_icu_train, y_icu_test = train_test_split(
    X, y_death, y_icu, test_size=0.2, random_state=42, stratify=y_death
)

# ── Scale features ──
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

print("\n" + "="*70)
print("MODEL 1: IN-HOSPITAL MORTALITY")
print("="*70)

# Logistic regression for mortality
lr_death = LogisticRegression(
    max_iter=1000, 
    class_weight='balanced',  # handle class imbalance
    random_state=42,
    solver='lbfgs'
)
lr_death.fit(X_train_scaled, y_death_train)

# Predictions
y_death_prob = lr_death.predict_proba(X_test_scaled)[:, 1]
y_death_pred = lr_death.predict(X_test_scaled)

# Metrics
auc_death = roc_auc_score(y_death_test, y_death_prob)
brier_death = brier_score_loss(y_death_test, y_death_prob)
ap_death = average_precision_score(y_death_test, y_death_prob)

print(f"\nAUC-ROC: {auc_death:.4f}")
print(f"Brier Score: {brier_death:.4f}")
print(f"Average Precision (PR-AUC): {ap_death:.4f}")
print(f"\nClassification Report:")
print(classification_report(y_death_test, y_death_pred, target_names=['Survived', 'Died']))

# Cross-validation
cv_scores_death = cross_val_score(lr_death, X_train_scaled, y_death_train, cv=5, scoring='roc_auc')
print(f"5-Fold CV AUC: {cv_scores_death.mean():.4f} (+/- {cv_scores_death.std():.4f})")

# Coefficients
print(f"\n{'Feature':<30} {'Coeff':>8} {'Odds Ratio':>12}")
print("-"*52)
for feat, coef in sorted(zip(features, lr_death.coef_[0]), key=lambda x: abs(x[1]), reverse=True):
    or_val = np.exp(coef)
    print(f"{feature_labels[feat]:<30} {coef:>8.4f} {or_val:>12.4f}")
print(f"{'Intercept':<30} {lr_death.intercept_[0]:>8.4f}")

print("\n" + "="*70)
print("MODEL 2: ICU ADMISSION")
print("="*70)

# Logistic regression for ICU
lr_icu = LogisticRegression(
    max_iter=1000, 
    class_weight='balanced',
    random_state=42,
    solver='lbfgs'
)
lr_icu.fit(X_train_scaled, y_icu_train)

y_icu_prob = lr_icu.predict_proba(X_test_scaled)[:, 1]
y_icu_pred = lr_icu.predict(X_test_scaled)

auc_icu = roc_auc_score(y_icu_test, y_icu_prob)
brier_icu = brier_score_loss(y_icu_test, y_icu_prob)
ap_icu = average_precision_score(y_icu_test, y_icu_prob)

print(f"\nAUC-ROC: {auc_icu:.4f}")
print(f"Brier Score: {brier_icu:.4f}")
print(f"Average Precision (PR-AUC): {ap_icu:.4f}")
print(f"\nClassification Report:")
print(classification_report(y_icu_test, y_icu_pred, target_names=['No ICU', 'ICU']))

cv_scores_icu = cross_val_score(lr_icu, X_train_scaled, y_icu_train, cv=5, scoring='roc_auc')
print(f"5-Fold CV AUC: {cv_scores_icu.mean():.4f} (+/- {cv_scores_icu.std():.4f})")

print(f"\n{'Feature':<30} {'Coeff':>8} {'Odds Ratio':>12}")
print("-"*52)
for feat, coef in sorted(zip(features, lr_icu.coef_[0]), key=lambda x: abs(x[1]), reverse=True):
    or_val = np.exp(coef)
    print(f"{feature_labels[feat]:<30} {coef:>8.4f} {or_val:>12.4f}")
print(f"{'Intercept':<30} {lr_icu.intercept_[0]:>8.4f}")

# ── Export coefficients for browser-based calculator ──
# To use in JS: logit = intercept + sum(coef_i * (x_i - mean_i) / std_i)
# probability = 1 / (1 + exp(-logit))

export = {
    'mortality': {
        'intercept': float(lr_death.intercept_[0]),
        'coefficients': {feat: float(c) for feat, c in zip(features, lr_death.coef_[0])},
        'scaler_mean': {feat: float(m) for feat, m in zip(features, scaler.mean_)},
        'scaler_std': {feat: float(s) for feat, s in zip(features, scaler.scale_)},
        'metrics': {
            'auc_roc': float(auc_death),
            'brier_score': float(brier_death),
            'avg_precision': float(ap_death),
            'cv_auc_mean': float(cv_scores_death.mean()),
            'cv_auc_std': float(cv_scores_death.std()),
        }
    },
    'icu_admission': {
        'intercept': float(lr_icu.intercept_[0]),
        'coefficients': {feat: float(c) for feat, c in zip(features, lr_icu.coef_[0])},
        'scaler_mean': {feat: float(m) for feat, m in zip(features, scaler.mean_)},
        'scaler_std': {feat: float(s) for feat, s in zip(features, scaler.scale_)},
        'metrics': {
            'auc_roc': float(auc_icu),
            'brier_score': float(brier_icu),
            'avg_precision': float(ap_icu),
            'cv_auc_mean': float(cv_scores_icu.mean()),
            'cv_auc_std': float(cv_scores_icu.std()),
        }
    },
    'feature_labels': feature_labels,
    'n_train': int(len(X_train)),
    'n_test': int(len(X_test)),
    'n_total': int(len(model_df)),
}

with open('/home/claude/model_coefficients.json', 'w') as f:
    json.dump(export, f, indent=2)

print("\n" + "="*70)
print("EXPORTED: model_coefficients.json")
print("="*70)
print("Contains intercepts, coefficients, scaler params, and metrics")
print("for both mortality and ICU admission models.")
print("Ready for use in a browser-based JavaScript calculator.")
