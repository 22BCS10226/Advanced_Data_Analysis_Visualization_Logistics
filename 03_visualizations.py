"""
03_visualizations.py
---------------------
Generates all charts used in the logistics analysis report.
Each chart is chosen deliberately to answer a specific operational
question (see report narrative for justification of each choice).
"""

import pandas as pd
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns

sns.set_theme(style="whitegrid", palette="deep")
IMG_DIR = "/home/claude/logistics_project/images"

df = pd.read_csv("/home/claude/logistics_project/data/logistics_dataset.csv", parse_dates=["date"])
df["cost_per_km"] = df["transportation_cost"] / df["distance_km"]
df["month"] = df["date"].dt.to_period("M").astype(str)

# ---------------------------------------------------------------
# 1. Distribution of delivery time (histogram + KDE)
# ---------------------------------------------------------------
plt.figure(figsize=(8, 5))
sns.histplot(df["delivery_time_hr"], bins=40, kde=True, color="#3468C0")
plt.title("Distribution of Delivery Time (hours)")
plt.xlabel("Delivery Time (hr)")
plt.ylabel("Number of Shipments")
plt.tight_layout()
plt.savefig(f"{IMG_DIR}/01_delivery_time_distribution.png", dpi=150)
plt.close()

# ---------------------------------------------------------------
# 2. Transportation cost by mode (boxplot) - shows spread + outliers
# ---------------------------------------------------------------
plt.figure(figsize=(8, 5))
order = df.groupby("transport_mode")["transportation_cost"].median().sort_values(ascending=False).index
sns.boxplot(data=df, x="transport_mode", y="transportation_cost", order=order, palette="Set2")
plt.title("Transportation Cost by Mode")
plt.xlabel("Transport Mode")
plt.ylabel("Cost (currency units)")
plt.tight_layout()
plt.savefig(f"{IMG_DIR}/02_cost_by_mode_boxplot.png", dpi=150)
plt.close()

# ---------------------------------------------------------------
# 3. Correlation heatmap among numeric variables
# ---------------------------------------------------------------
numeric_cols = ["distance_km", "shipment_volume_kg", "promised_time_hr",
                 "delivery_time_hr", "transportation_cost", "fuel_cost", "customer_rating"]
plt.figure(figsize=(8, 6.5))
corr = df[numeric_cols].corr()
sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", center=0, square=True,
            cbar_kws={"label": "Pearson r"})
plt.title("Correlation Matrix of Key Logistics Metrics")
plt.tight_layout()
plt.savefig(f"{IMG_DIR}/03_correlation_heatmap.png", dpi=150)
plt.close()

# ---------------------------------------------------------------
# 4. Scatter: distance vs cost, colored by mode - relationship + efficiency
# ---------------------------------------------------------------
plt.figure(figsize=(8, 5.5))
sns.scatterplot(data=df, x="distance_km", y="transportation_cost", hue="transport_mode",
                 alpha=0.6, s=35, palette="Set1")
plt.title("Transportation Cost vs. Distance by Mode")
plt.xlabel("Distance (km)")
plt.ylabel("Transportation Cost")
plt.legend(title="Mode")
plt.tight_layout()
plt.savefig(f"{IMG_DIR}/04_cost_vs_distance_scatter.png", dpi=150)
plt.close()

# ---------------------------------------------------------------
# 5. Delay rate by transport mode & region (grouped bar)
# ---------------------------------------------------------------
delay_pivot = df.pivot_table(index="region", columns="transport_mode", values="delay_flag", aggfunc="mean") * 100
plt.figure(figsize=(9, 5.5))
delay_pivot.plot(kind="bar", ax=plt.gca(), colormap="viridis")
plt.title("SLA Delay Rate (%) by Region and Transport Mode")
plt.xlabel("Region")
plt.ylabel("Delay Rate (%)")
plt.legend(title="Mode", bbox_to_anchor=(1.02, 1), loc="upper left")
plt.xticks(rotation=0)
plt.tight_layout()
plt.savefig(f"{IMG_DIR}/05_delay_rate_region_mode.png", dpi=150)
plt.close()

# ---------------------------------------------------------------
# 6. Monthly shipment volume & average cost trend (dual-axis line)
# ---------------------------------------------------------------
monthly = df.groupby("month").agg(shipments=("shipment_id", "count"),
                                   avg_cost=("transportation_cost", "mean")).reset_index()
fig, ax1 = plt.subplots(figsize=(10, 5.5))
ax2 = ax1.twinx()
ax1.plot(monthly["month"], monthly["shipments"], color="#2A6F97", marker="o", label="Shipment Count")
ax2.plot(monthly["month"], monthly["avg_cost"], color="#E76F51", marker="s", label="Avg Cost")
ax1.set_xlabel("Month")
ax1.set_ylabel("Shipment Count", color="#2A6F97")
ax2.set_ylabel("Average Cost", color="#E76F51")
plt.title("Monthly Shipment Volume vs. Average Transportation Cost")
ax1.tick_params(axis="x", rotation=45)
fig.tight_layout()
plt.savefig(f"{IMG_DIR}/06_monthly_volume_cost_trend.png", dpi=150)
plt.close()

# ---------------------------------------------------------------
# 7. Customer rating vs delay flag (violin plot)
# ---------------------------------------------------------------
plt.figure(figsize=(7, 5.5))
sns.violinplot(data=df, x="delay_flag", y="customer_rating", palette=["#52B788", "#E63946"])
plt.xticks([0, 1], ["On-Time", "Delayed"])
plt.title("Customer Rating Distribution: On-Time vs Delayed Shipments")
plt.xlabel("")
plt.ylabel("Customer Rating (1-5)")
plt.tight_layout()
plt.savefig(f"{IMG_DIR}/07_rating_vs_delay_violin.png", dpi=150)
plt.close()

# ---------------------------------------------------------------
# 8. Cost efficiency (cost per km) by mode - bar chart
# ---------------------------------------------------------------
eff = df.groupby("transport_mode")["cost_per_km"].mean().sort_values(ascending=False)
plt.figure(figsize=(7.5, 5))
sns.barplot(x=eff.index, y=eff.values, palette="magma")
plt.title("Average Cost per Kilometre by Transport Mode")
plt.xlabel("Transport Mode")
plt.ylabel("Cost per km")
for i, v in enumerate(eff.values):
    plt.text(i, v + 0.15, f"{v:.2f}", ha="center", fontweight="bold")
plt.tight_layout()
plt.savefig(f"{IMG_DIR}/08_cost_per_km_by_mode.png", dpi=150)
plt.close()

print("All 8 visualizations saved to", IMG_DIR)
import os
for f in sorted(os.listdir(IMG_DIR)):
    print(" -", f)
