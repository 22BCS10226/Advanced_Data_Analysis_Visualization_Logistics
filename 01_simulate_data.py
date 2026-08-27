"""
01_simulate_data.py
--------------------
Simulates a hypothetical logistics operations dataset for a mid-sized
freight/parcel company operating across multiple regions.

Key variables generated:
- shipment_id        : unique identifier
- date               : shipment date (1 year of daily data)
- region              : origin region (categorical)
- transport_mode      : Road / Rail / Air / Sea
- shipment_volume_kg  : weight of shipment in kilograms
- distance_km         : distance travelled
- delivery_time_hr    : actual time taken to deliver (hours)
- promised_time_hr    : promised/SLA delivery time (hours)
- transportation_cost : cost incurred to move the shipment (currency units)
- fuel_cost           : fuel component of cost
- delay_flag          : 1 if delivered late, 0 otherwise
- customer_rating     : 1-5 satisfaction score
"""

import numpy as np
import pandas as pd

np.random.seed(42)

N = 2000  # number of shipment records

regions = ["North", "South", "East", "West", "Central"]
modes = ["Road", "Rail", "Air", "Sea"]
mode_weights = [0.55, 0.20, 0.15, 0.10]

dates = pd.date_range("2025-01-01", "2025-12-31", freq="D")

df = pd.DataFrame({
    "shipment_id": [f"SHP{100000+i}" for i in range(N)],
    "date": np.random.choice(dates, N),
    "region": np.random.choice(regions, N, p=[0.25, 0.2, 0.2, 0.2, 0.15]),
    "transport_mode": np.random.choice(modes, N, p=mode_weights),
})

# Distance depends loosely on mode (air/sea = longer hauls on average)
base_distance = {
    "Road": np.random.gamma(shape=4, scale=60, size=N),
    "Rail": np.random.gamma(shape=5, scale=90, size=N),
    "Air": np.random.gamma(shape=6, scale=180, size=N),
    "Sea": np.random.gamma(shape=7, scale=220, size=N),
}
df["distance_km"] = [base_distance[m][i] for i, m in enumerate(df["transport_mode"])]
df["distance_km"] = df["distance_km"].round(1)

# Shipment volume (kg) - varies by mode
vol_scale = {"Road": 400, "Rail": 1200, "Air": 250, "Sea": 3000}
df["shipment_volume_kg"] = [
    max(5, np.random.exponential(vol_scale[m])) for m in df["transport_mode"]
]
df["shipment_volume_kg"] = df["shipment_volume_kg"].round(1)

# Speed (km/hr) assumptions per mode, used to derive a baseline transit time
speed_map = {"Road": 45, "Rail": 55, "Air": 550, "Sea": 35}
handling_overhead = {"Road": 2, "Rail": 6, "Air": 4, "Sea": 18}
baseline_time = (
    df["distance_km"] / df["transport_mode"].map(speed_map)
    + df["transport_mode"].map(handling_overhead)
)

# Promised SLA time = baseline plus a planning buffer (set at booking time)
sla_buffer = {"Road": 1.15, "Rail": 1.20, "Air": 1.10, "Sea": 1.25}
df["promised_time_hr"] = (baseline_time * pd.Series(sla_buffer)[df["transport_mode"]].values).round(1)

# Actual delivery time = baseline * operational noise (traffic, congestion,
# customs, weather, handling variability). Noise > 1 => runs long, can breach SLA.
noise = np.random.normal(1.05, 0.22, N)  # slight positive bias reflects real-world friction
df["delivery_time_hr"] = (baseline_time * noise).round(1)
df["delivery_time_hr"] = df["delivery_time_hr"].clip(lower=0.5)

df["delay_flag"] = (df["delivery_time_hr"] > df["promised_time_hr"]).astype(int)

# Cost model: base rate per km per mode + weight factor + fuel volatility
rate_per_km = {"Road": 3.2, "Rail": 1.8, "Air": 9.5, "Sea": 1.1}
df["transportation_cost"] = (
    df["distance_km"] * df["transport_mode"].map(rate_per_km)
    + df["shipment_volume_kg"] * 0.35
)
fuel_share = np.random.uniform(0.28, 0.42, N)
df["fuel_cost"] = (df["transportation_cost"] * fuel_share).round(2)
df["transportation_cost"] = df["transportation_cost"].round(2)

# Customer rating: worse when delayed, with noise
base_rating = 4.4 - df["delay_flag"] * 1.1
df["customer_rating"] = (base_rating + np.random.normal(0, 0.4, N)).clip(1, 5).round(1)

df = df.sort_values("date").reset_index(drop=True)

out_path = "/home/claude/logistics_project/data/logistics_dataset.csv"
df.to_csv(out_path, index=False)
print(f"Saved {len(df)} records to {out_path}")
print(df.head())
print(df.describe(include='all').T)
