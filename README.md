# Advanced Data Analysis and Visualization in Logistics — Project Description

This project delivers a complete, reproducible analytics workflow that demonstrates how
data-driven techniques can be applied to logistics operations to uncover insights about
delivery performance, cost structure, and service bottlenecks. Since a proprietary company
dataset was not available, the project begins by simulating a realistic logistics dataset in
Python: 2,000 shipment records spanning twelve months, five operating regions, and four
transport modes (Road, Rail, Air, and Sea). The simulation is not purely random — it encodes
believable operational relationships, such as mode-specific transit speeds, handling overhead,
per-kilometre cost rates, and SLA planning buffers, so that the resulting patterns resemble what
a real logistics network would produce.

From there, the project performs a structured exploratory data analysis using pandas, computing
central tendency, dispersion, distribution skew, and a full Pearson correlation matrix, alongside
grouped summaries by transport mode, region, and month. Eight purpose-built visualizations were
then created with matplotlib and seaborn — including a delivery-time histogram, cost boxplots,
a correlation heatmap, a cost-versus-distance scatter plot, grouped delay-rate bar charts, a
dual-axis monthly trend line, a rating-versus-delay violin plot, and a cost-per-kilometre bar
chart — each chosen deliberately for the specific analytical question it answers rather than as
generic filler.

All findings, code excerpts, and chart interpretations are consolidated into a professionally
formatted Word document (Logistics_Data_Analysis_Report.docx), which also contains an executive
summary, methodology section, and concrete operational recommendations such as SLA recalibration
for Air and Road shipments and a mode-shift opportunity to reduce network-wide cost. The
accompanying ZIP archive contains the dataset, all Python/Node scripts (data simulation, EDA,
visualization, and report generation), exported chart images, and the final DOCX report, making
the entire analysis fully reproducible end to end.
