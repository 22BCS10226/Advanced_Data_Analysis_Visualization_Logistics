"""
02_eda.py
---------
Exploratory Data Analysis on the simulated logistics dataset.
Computes central tendency, dispersion, distribution shape, and
correlation statistics, and writes them to a text summary file
that is later pulled into the DOCX report.
"""

import pandas as pd
import numpy as np

df = pd.read_csv("/home/claude/logistics_project/data/logistics_dataset.csv", parse_dates=["date"])

numeric_cols = [
    "distance_km", "shipment_volume_kg", "promised_time_hr",
    "delivery_time_hr", "transportation_cost", "fuel_cost", "customer_rating"
]

summary_lines = []
summary_lines.append("LOGISTICS DATASET — EXPLORATORY DATA ANALYSIS SUMMARY")
summary_lines.append("=" * 60)
summary_lines.append(f"Total shipment records: {len(df)}")
summary_lines.append(f"Date range: {df['date'].min().date()} to {df['date'].max().date()}")
summary_lines.append("")

# Central tendency & dispersion
desc = df[numeric_cols].describe().T
desc["skew"] = df[numeric_cols].skew()
summary_lines.append("1. CENTRAL TENDENCY, DISPERSION & SKEW")
summary_lines.append(desc.round(2).to_string())
summary_lines.append("")

# Delay rate overall and by mode/region
overall_delay_rate = df["delay_flag"].mean() * 100
summary_lines.append(f"2. OVERALL SLA BREACH (DELAY) RATE: {overall_delay_rate:.1f}%")
delay_by_mode = df.groupby("transport_mode")["delay_flag"].mean().sort_values(ascending=False) * 100
summary_lines.append("Delay rate by transport mode (%):")
summary_lines.append(delay_by_mode.round(1).to_string())
summary_lines.append("")
delay_by_region = df.groupby("region")["delay_flag"].mean().sort_values(ascending=False) * 100
summary_lines.append("Delay rate by region (%):")
summary_lines.append(delay_by_region.round(1).to_string())
summary_lines.append("")

# Cost by mode
cost_by_mode = df.groupby("transport_mode")["transportation_cost"].agg(["mean", "median", "sum"])
summary_lines.append("3. TRANSPORTATION COST BY MODE")
summary_lines.append(cost_by_mode.round(2).to_string())
summary_lines.append("")

# Cost per km by mode (efficiency)
df["cost_per_km"] = df["transportation_cost"] / df["distance_km"]
cost_per_km_by_mode = df.groupby("transport_mode")["cost_per_km"].mean().sort_values(ascending=False)
summary_lines.append("4. AVERAGE COST PER KM BY MODE (efficiency indicator)")
summary_lines.append(cost_per_km_by_mode.round(2).to_string())
summary_lines.append("")

# Correlation matrix
corr = df[numeric_cols].corr()
summary_lines.append("5. CORRELATION MATRIX (Pearson)")
summary_lines.append(corr.round(2).to_string())
summary_lines.append("")

# Correlation of interest: delay vs rating
delay_rating_corr = df["delay_flag"].corr(df["customer_rating"])
summary_lines.append(f"Correlation between delay_flag and customer_rating: {delay_rating_corr:.2f}")
summary_lines.append("")

# Monthly volume & cost trend
df["month"] = df["date"].dt.to_period("M")
monthly = df.groupby("month").agg(
    shipments=("shipment_id", "count"),
    avg_cost=("transportation_cost", "mean"),
    total_cost=("transportation_cost", "sum"),
    avg_delay_rate=("delay_flag", "mean"),
).reset_index()
summary_lines.append("6. MONTHLY TREND (shipments, avg cost, delay rate)")
summary_lines.append(monthly.round(2).to_string(index=False))
summary_lines.append("")

out_path = "/home/claude/logistics_project/report/eda_summary.txt"
with open(out_path, "w") as f:
    f.write("\n".join(summary_lines))

print("EDA summary written to", out_path)
print("\n".join(summary_lines[:40]))
