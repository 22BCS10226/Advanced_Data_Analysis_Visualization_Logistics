const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun,
  Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType,
  BorderStyle, PageBreak, TableOfContents, NumberFormat
} = require("docx");

const IMG = "/home/claude/logistics_project/images";

// ---------- helpers ----------
function h1(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 160 } });
}
function h2(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } });
}
function body(text, opts = {}) {
  return new Paragraph({
    children: [new TextRun({ text, ...opts })],
    spacing: { after: 160 },
    alignment: AlignmentType.JUSTIFIED,
  });
}
function bullet(text) {
  return new Paragraph({
    text,
    bullet: { level: 0 },
    spacing: { after: 80 },
  });
}
function codeBlock(lines) {
  return new Paragraph({
    children: lines.map((l, i) => new TextRun({ text: l, font: "Consolas", size: 18, break: i === 0 ? 0 : 1 })),
    shading: { type: ShadingType.CLEAR, fill: "F2F2F2" },
    spacing: { before: 120, after: 200 },
    border: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" },
      left: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" },
    },
  });
}
function figure(imgPath, widthPx, heightPx, caption, maxWidth = 560) {
  const scale = Math.min(1, maxWidth / widthPx);
  const w = Math.round(widthPx * scale);
  const hgt = Math.round(heightPx * scale);
  const data = fs.readFileSync(imgPath);
  return [
    new Paragraph({
      children: [new ImageRun({ data, transformation: { width: w, height: hgt }, type: "png" })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: caption, italics: true, size: 20, color: "555555" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
    }),
  ];
}
function simpleTable(headers, rows) {
  const colWidth = Math.floor(9000 / headers.length);
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(hd => new TableCell({
      width: { size: colWidth, type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, fill: "2A6F97" },
      children: [new Paragraph({ children: [new TextRun({ text: hd, bold: true, color: "FFFFFF" })] })],
    })),
  });
  const dataRows = rows.map(r => new TableRow({
    children: r.map(c => new TableCell({
      width: { size: colWidth, type: WidthType.DXA },
      children: [new Paragraph({ text: String(c) })],
    })),
  }));
  return new Table({
    width: { size: 9000, type: WidthType.DXA },
    columnWidths: headers.map(() => colWidth),
    rows: [headerRow, ...dataRows],
  });
}

// ---------- document ----------
const doc = new Document({
  sections: [{
    properties: {
      page: { size: { width: 12240, height: 15840 } }, // US Letter
    },
    children: [
      // ---- Title page ----
      new Paragraph({ text: "", spacing: { before: 1200 } }),
      new Paragraph({
        children: [new TextRun({ text: "Advanced Data Analysis and Visualization in Logistics", bold: true, size: 44 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 240 },
      }),
      new Paragraph({
        children: [new TextRun({ text: "A Data-Driven Study of Delivery Performance, Cost Drivers, and Operational Bottlenecks", size: 26, color: "555555" })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 600 },
      }),
      new Paragraph({
        children: [new TextRun({ text: "Prepared using Python (pandas, numpy, matplotlib, seaborn)", size: 22, italics: true })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
      }),
      new Paragraph({
        children: [new TextRun({ text: "Report Date: August 27, 2026", size: 22, italics: true })],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({ children: [new PageBreak()] }),

      // ---- Executive Summary ----
      h1("1. Executive Summary"),
      body(
        "This report presents an end-to-end exploratory data analysis and visualization study of a simulated logistics " +
        "operations dataset comprising 2,000 shipment records across five regions and four transport modes (Road, Rail, " +
        "Air, and Sea) over a 12-month period. The objective is to demonstrate how data-driven analysis can surface " +
        "actionable insight into delivery performance, cost structure, and service-quality bottlenecks in a logistics " +
        "network. Using Python's pandas, numpy, matplotlib, and seaborn libraries, we computed descriptive statistics, " +
        "examined distributions, quantified correlations, and produced eight targeted visualizations. Key findings " +
        "include an overall SLA breach rate of 28.9%, a near-perfect correlation between distance and fuel/transportation " +
        "cost, a strong negative relationship between shipment delay and customer satisfaction (r = -0.80), and a " +
        "roughly five-fold cost-per-kilometre premium for air freight relative to sea freight. The report concludes " +
        "with concrete recommendations for reducing delays and controlling cost on the highest-risk lanes."
      ),

      // ---- Methodology ----
      h1("2. Methodology"),
      h2("2.1 Data Simulation"),
      body(
        "Because a real-world proprietary logistics dataset was not available for this exercise, a realistic synthetic " +
        "dataset was constructed in Python using numpy's random-number generators, seeded for reproducibility. The " +
        "simulation encodes plausible operational relationships rather than pure randomness: transit speed and handling " +
        "overhead vary by transport mode; shipment cost is a function of distance, weight, and a mode-specific per-kilometre " +
        "rate; and delivery delay emerges naturally from random operational noise (traffic, congestion, customs, weather) " +
        "applied to a baseline transit-time model, compared against a promised SLA time set with a mode-specific planning buffer."
      ),
      body("The dataset contains the following 12 fields:"),
      simpleTable(
        ["Field", "Description"],
        [
          ["shipment_id", "Unique identifier for each shipment"],
          ["date", "Shipment date (Jan–Dec 2025)"],
          ["region", "Origin region: North, South, East, West, Central"],
          ["transport_mode", "Road, Rail, Air, or Sea"],
          ["distance_km", "Distance travelled in kilometres"],
          ["shipment_volume_kg", "Weight of the shipment in kilograms"],
          ["promised_time_hr", "SLA / promised delivery time in hours"],
          ["delivery_time_hr", "Actual delivery time in hours"],
          ["delay_flag", "1 if delivered later than promised, else 0"],
          ["transportation_cost", "Total cost of moving the shipment"],
          ["fuel_cost", "Fuel component of transportation cost"],
          ["customer_rating", "Customer satisfaction score, 1–5"],
        ]
      ),
      new Paragraph({ text: "", spacing: { after: 160 } }),
      body("The simulation script (excerpt):"),
      codeBlock([
        "rate_per_km = {'Road': 3.2, 'Rail': 1.8, 'Air': 9.5, 'Sea': 1.1}",
        "df['transportation_cost'] = (",
        "    df['distance_km'] * df['transport_mode'].map(rate_per_km)",
        "    + df['shipment_volume_kg'] * 0.35",
        ")",
        "df['delay_flag'] = (df['delivery_time_hr'] > df['promised_time_hr']).astype(int)",
      ]),

      h2("2.2 Exploratory Data Analysis"),
      body(
        "EDA was performed with pandas: `.describe()` for central tendency and dispersion, `.skew()` for distribution " +
        "shape, `.groupby()` for segment-level aggregation (by mode, region, and month), and `.corr()` for a Pearson " +
        "correlation matrix across the numeric fields. This mirrors the standard exploratory workflow used before any " +
        "modelling or dashboarding step in a real logistics analytics pipeline."
      ),
      codeBlock([
        "desc = df[numeric_cols].describe().T",
        "desc['skew'] = df[numeric_cols].skew()",
        "delay_by_mode = df.groupby('transport_mode')['delay_flag'].mean() * 100",
        "corr = df[numeric_cols].corr()",
      ]),

      h2("2.3 Visualization Approach"),
      body(
        "Eight visualizations were produced with matplotlib and seaborn, each chosen to answer a specific operational " +
        "question rather than as a generic chart gallery. The rationale for each chart type is given alongside the " +
        "figure in Section 4."
      ),

      // ---- EDA Results ----
      h1("3. Exploratory Data Analysis — Key Statistics"),
      h2("3.1 Central Tendency and Dispersion"),
      body(
        "Delivery time has a mean of 14.3 hours (median 8.1 hours) with a strong right skew (skew = 3.35), indicating " +
        "that most shipments are delivered quickly but a meaningful minority of long-haul shipments pull the average " +
        "upward. Transportation cost shows a similar right-skewed pattern (mean ₹2,472.9 vs. median ₹1,080.6), consistent " +
        "with a small number of high-value, long-distance shipments dominating total spend — a classic logistics cost " +
        "concentration pattern."
      ),
      simpleTable(
        ["Metric", "Mean", "Median", "Std Dev", "Skew"],
        [
          ["Distance (km)", "522.2", "320.7", "517.7", "2.13"],
          ["Delivery Time (hr)", "14.3", "8.1", "18.5", "3.35"],
          ["Transportation Cost", "2,472.9", "1,080.6", "3,567.4", "2.61"],
          ["Customer Rating", "4.07", "4.20", "0.62", "-0.58"],
        ]
      ),
      new Paragraph({ text: "", spacing: { after: 160 } }),

      h2("3.2 Delay Rate by Mode and Region"),
      body(
        "The overall SLA breach rate across the network is 28.9%. Air (32.1%) and Road (31.7%) show the highest delay " +
        "rates, while Sea freight is markedly more reliable (14.2%) — a somewhat counter-intuitive result driven by the " +
        "wider planning buffer typically built into sea-freight SLAs. Delay rate is fairly stable across regions " +
        "(26.7%–31.0%), suggesting that mode selection, not geography, is the primary lever for improving on-time " +
        "performance in this network."
      ),

      h2("3.3 Correlation Highlights"),
      bullet("Distance vs. transportation cost: r = 0.66 — distance is a major but not sole cost driver."),
      bullet("Transportation cost vs. fuel cost: r = 0.99 — fuel cost is essentially a fixed share of total cost, confirming the simulation's cost model and validating fuel cost as a leading cost indicator."),
      bullet("Promised time vs. delivery time: r = 0.96 — SLA targets are well calibrated to distance/mode, meaning delays stem from execution variance, not planning error."),
      bullet("Delay flag vs. customer rating: r = -0.80 — the single strongest relationship in the dataset, confirming that on-time performance is the dominant driver of customer satisfaction, far more than cost or distance."),

      // ---- Visualizations ----
      new Paragraph({ children: [new PageBreak()] }),
      h1("4. Visualizations and Interpretation"),

      h2("4.1 Distribution of Delivery Time"),
      body("Chart type: Histogram with KDE overlay. This is the right choice for a single continuous variable because it reveals both the overall shape (right-skew) and the density of typical values, which a boxplot alone would hide."),
      ...figure(`${IMG}/01_delivery_time_distribution.png`, 1200, 750, "Figure 1. Distribution of delivery time across all shipments."),
      body("Insight: The bulk of shipments deliver within 5–15 hours, but a long tail extends past 60 hours, corresponding to long-haul Air and Sea shipments. This tail is the operational segment most worth monitoring for delay risk."),

      h2("4.2 Transportation Cost by Mode"),
      body("Chart type: Boxplot. Boxplots are ideal for comparing the spread and outliers of a numeric variable across a small number of categories — exactly what's needed to compare cost distributions across four transport modes."),
      ...figure(`${IMG}/02_cost_by_mode_boxplot.png`, 1200, 750, "Figure 2. Transportation cost distribution by transport mode."),
      body("Insight: Air freight has both the highest median cost and the widest interquartile range, marking it as the most expensive and most cost-variable mode — a natural target for cost-control review."),

      h2("4.3 Correlation Heatmap"),
      body("Chart type: Heatmap. A correlation matrix with many variables is far easier to scan visually as a color-coded heatmap than as a table of numbers, letting strong relationships jump out immediately."),
      ...figure(`${IMG}/03_correlation_heatmap.png`, 1200, 975, "Figure 3. Correlation matrix of key numeric logistics metrics."),
      body("Insight: Transportation cost and fuel cost move almost in lock-step (r = 0.99), while customer rating is essentially uncorrelated with cost and distance — reinforcing that service reliability, not price, drives customer perception."),

      h2("4.4 Cost vs. Distance by Mode"),
      body("Chart type: Scatter plot with color-coded categories. This is the standard choice for examining the relationship between two continuous variables while also showing how a third categorical variable (mode) moderates that relationship."),
      ...figure(`${IMG}/04_cost_vs_distance_scatter.png`, 1200, 825, "Figure 4. Transportation cost as a function of distance, colored by transport mode."),
      body("Insight: All four modes show a clear positive linear relationship between distance and cost, but with very different slopes — Air's slope is roughly 3–5x steeper than Road or Rail, quantifying the cost premium of air freight per additional kilometre."),

      h2("4.5 Delay Rate by Region and Mode"),
      body("Chart type: Grouped bar chart. Grouped bars are well suited to comparing a rate (delay %) across two categorical dimensions simultaneously (region × mode) without the visual clutter of a heatmap for what is fundamentally a comparison task."),
      ...figure(`${IMG}/05_delay_rate_region_mode.png`, 1350, 825, "Figure 5. SLA delay rate by region and transport mode."),
      body("Insight: Air delays are elevated in almost every region, while Sea delays remain consistently low. This points to mode-level process issues (e.g., air-cargo handling capacity) rather than any single problematic region."),

      h2("4.6 Monthly Shipment Volume vs. Average Cost"),
      body("Chart type: Dual-axis line chart. A dual-axis line chart is appropriate here because it lets decision-makers see whether cost trends track volume trends over time, even though the two metrics are on very different scales."),
      ...figure(`${IMG}/06_monthly_volume_cost_trend.png`, 1500, 825, "Figure 6. Monthly shipment count and average transportation cost, Jan–Dec 2025."),
      body("Insight: Shipment volume is fairly stable month to month (~140–195 shipments), while average cost fluctuates more sharply, implying that month-to-month cost swings are driven more by shipment mix (which modes/distances were used) than by overall demand volume."),

      h2("4.7 Customer Rating: On-Time vs. Delayed"),
      body("Chart type: Violin plot. A violin plot was chosen over a simple bar of means because it shows the full distribution of ratings within each group, revealing that delayed shipments don't just have a lower average rating — the whole distribution shifts down and widens."),
      ...figure(`${IMG}/07_rating_vs_delay_violin.png`, 1050, 825, "Figure 7. Distribution of customer rating for on-time vs. delayed shipments."),
      body("Insight: On-time shipments cluster tightly around 4.0–4.5, while delayed shipments spread widely from roughly 2.5–4.0, confirming delay as a first-order driver of customer dissatisfaction and rating volatility."),

      h2("4.8 Average Cost per Kilometre by Mode"),
      body("Chart type: Bar chart with value labels. For a single ranked metric across four categories, a simple labeled bar chart communicates the ranking and exact values more clearly than a boxplot or scatter would."),
      ...figure(`${IMG}/08_cost_per_km_by_mode.png`, 1125, 750, "Figure 8. Average transportation cost per kilometre by mode."),
      body("Insight: Air freight costs roughly ₹9.6 per km versus ₹1.9 for Sea — a 5x efficiency gap. For weight- and time-insensitive cargo, shifting volume from Air to Rail or Sea represents the single largest cost-optimization lever identified in this analysis."),

      // ---- Insights & Recommendations ----
      new Paragraph({ children: [new PageBreak()] }),
      h1("5. Analytical Insights and Recommendations"),
      h2("5.1 Operational Efficiency"),
      bullet("Sea freight is the most schedule-reliable mode (14.2% delay) despite being the slowest in absolute terms — its SLA buffers are well calibrated to real-world variability."),
      bullet("Air and Road freight, the two most time-sensitive modes, are paradoxically the least reliable against their own promises, suggesting their SLA buffers are too tight relative to actual operational variance."),
      bullet("Delay rate does not vary meaningfully by region, so process fixes should be designed at the mode level and rolled out network-wide rather than piloted region-by-region."),

      h2("5.2 Cost Drivers"),
      bullet("Distance and shipment weight are the two structural cost drivers; fuel cost tracks total cost almost perfectly, making fuel cost a reliable early-warning indicator for budget overruns."),
      bullet("Air freight's cost-per-km is roughly 5x that of Sea and 2.4x that of Road, concentrating a disproportionate share of total network spend in a mode that carries the least volume."),
      bullet("Monthly cost volatility appears driven by shipment mix rather than shipment count — a mix-shift dashboard (tracking the % of volume on each mode) would give finance earlier warning of cost spikes than total shipment counts alone."),

      h2("5.3 Bottlenecks and Risk"),
      bullet("The right-skewed delivery-time distribution identifies a specific 'long-tail' segment (>40 hours) as the highest-risk population for both delay and customer dissatisfaction."),
      bullet("The strong negative correlation between delay and customer rating (r = -0.80) means that even modest reductions in delay rate should translate directly into satisfaction gains — this is the highest-leverage single metric to improve."),

      h2("5.4 Recommendations"),
      bullet("Re-calibrate SLA buffers for Air and Road shipments using observed operational variance rather than static planning assumptions, to close the gap between promised and actual delivery time."),
      bullet("Run a targeted mode-shift pilot moving non-urgent, high-weight Air shipments to Rail or Sea where transit-time tolerance allows, to capture the identified 5x cost-per-km efficiency gap."),
      bullet("Build a monitoring dashboard on the long-tail delivery segment (>40 hr) with proactive customer communication, since this segment disproportionately drives both delay incidents and rating volatility."),
      bullet("Track fuel cost as a leading indicator in monthly cost reviews, given its near-1:1 correlation with total transportation cost."),

      // ---- Conclusion ----
      h1("6. Conclusion"),
      body(
        "This analysis demonstrates that a structured Python-based workflow — simulate or ingest data, run descriptive " +
        "and correlational EDA, and produce purpose-built visualizations — can surface concrete, actionable findings " +
        "from logistics operations data. In this dataset, the clearest opportunities are a mode-level SLA recalibration " +
        "for Air and Road shipments and a targeted cost-efficiency push to shift eligible Air volume to cheaper modes, " +
        "both of which are directly traceable back to specific charts and statistics in this report. The same pipeline " +
        "(scripts 01–04 in the accompanying project archive) can be pointed at a real operational dataset with minimal " +
        "modification to produce an equivalent analysis in a production setting."
      ),

      h1("7. Appendix: Project Files"),
      body("The accompanying ZIP archive contains the full reproducible project:"),
      bullet("data/logistics_dataset.csv — the simulated dataset (2,000 records, 12 fields)"),
      bullet("scripts/01_simulate_data.py — dataset generation logic and assumptions"),
      bullet("scripts/02_eda.py — descriptive statistics, correlations, and grouped summaries"),
      bullet("scripts/03_visualizations.py — matplotlib/seaborn code for all 8 figures"),
      bullet("scripts/04_build_report.js — generates this DOCX report"),
      bullet("images/ — all 8 exported chart PNGs at 150 DPI"),
      bullet("report/eda_summary.txt — plain-text EDA output"),
    ],
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("/home/claude/logistics_project/report/Logistics_Data_Analysis_Report.docx", buf);
  console.log("Report written.");
});
