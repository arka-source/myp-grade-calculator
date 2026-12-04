
# MYP Grade Calculator

An interactive, statistics-driven grade calculator designed for the **IB Middle Years Programme (MYP)**.

Rather than simply averaging assessment scores, this calculator analyzes criterion-level performance, compares previous and current results, and uses a customizable calibration model to estimate an overall percentage grade.

Built with vanilla HTML, CSS, and JavaScript, with a clean, minimal interface inspired by Apple's design language.

## Features

### 1. Criterion-Based Grade Tracking

- Track assessment results across all four MYP criteria:
  - **Criterion A:** Knowing and Understanding
  - **Criterion B:** Investigating Patterns
  - **Criterion C:** Communicating
  - **Criterion D:** Applying Mathematics
- Add or remove assessments dynamically.
- Adjust individual assessment scores using interactive sliders.
- Automatically calculate criterion averages.
- Each assessment is weighted equally within its respective criterion.

### 2. Statistical Grade Estimation

The calculator uses a calibration model to estimate a percentage grade based on changes in criterion performance.

Instead of treating the MYP criterion total as a direct percentage conversion, it compares the current criterion averages against a previous performance baseline.

The calculation follows this model:

**Step 1 — Calculate criterion averages**

For each criterion:

\[
\bar{x}=\frac{\sum_{i=1}^{n}x_i}{n}
\]

**Step 2 — Calculate the change in each criterion**

\[
\Delta_i=\bar{x}_{current,i}-\bar{x}_{previous,i}
\]

**Step 3 — Calculate the mean criterion change**

\[
\Delta_{mean}=\frac{\sum_{i=1}^{4}\Delta_i}{4}
\]

**Step 4 — Convert the change into percentage points**

\[
Adjustment=\frac{\Delta_{mean}}{8}\times100
\]

**Step 5 — Apply the calibration sensitivity**

\[
Estimated\ Grade=
Baseline+(Adjustment\times Sensitivity)
\]

The final estimate is constrained between 0% and 100%.

### 3. Customizable Calibration

- Set a custom baseline percentage.
- Adjust calibration sensitivity.
- Observe how changes in criterion performance affect the estimated grade.
- Experiment with different assumptions without modifying the underlying assessment data.

A sensitivity of 100% applies the full calculated adjustment. A sensitivity of 0% keeps the estimate at the baseline.

### 4. Statistical Analysis

The calculator includes a statistical analysis panel with:

- Mean
- Median
- Mode
- Minimum and maximum
- Range
- Population variance
- Population standard deviation
- First quartile (Q1)
- Third quartile (Q3)
- Interquartile range (IQR)

These statistics provide additional insight into assessment performance and consistency.

### 5. Interactive Visualizations

The dashboard includes graphical representations of assessment data, including:

- Assessment performance trends
- Criterion average comparisons
- Score distributions
- Criterion-level changes
- Performance consistency

Charts update automatically when assessment scores change.

### 6. MYP Criterion Total

The calculator separately displays the MYP criterion total.

Each criterion average is rounded down before being added:

\[
Total=\sum_{i=1}^{4}\lfloor\bar{x}_i\rfloor
\]

The result is expressed out of 32.

**Important:** The MYP criterion total and calibrated percentage estimate are separate measurements. They should not be interpreted as interchangeable grading systems.

## Project Structure

```text
myp-grade-calculator/
│
├── calculator.html    # Application structure
├── style.css          # Styling and responsive layout
├── script.js          # Calculations, statistics, and interactions
│
└── README.md
```

## Getting Started

No installation, dependencies, or build tools are required.

### Run Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   ```

2. Navigate into the project directory:

   ```bash
   cd YOUR-REPOSITORY
   ```

3. Open `calculator.html` in your browser.

Alternatively, use the VS Code Live Server extension or another local development server.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling, layout, and responsive design |
| JavaScript | Calculations, statistics, and interactivity |
| HTML Canvas | Data visualizations |

The project uses vanilla JavaScript and does not require external frameworks or dependencies.

## Methodology and Limitations

This calculator is an estimation tool, not an official IB grading system.

Its percentage estimate depends on the selected baseline, calibration sensitivity, previous assessment data, and current assessment results.

A few important considerations:

- Equal weighting is assumed for all assessments within a criterion.
- The model assumes the previous and current assessment datasets are reasonably comparable.
- The baseline percentage is supplied by the user.
- Calibration sensitivity is a user-controlled parameter, not an officially established IB weighting.
- Statistical summaries describe the entered assessment data; they do not independently determine an official grade.
- Actual school grading policies may use different weighting systems, achievement-level conversions, or professional judgment.

The estimate should therefore be treated as an analytical reference rather than a guaranteed report-card result.

## Future Improvements

Potential additions include:

- Importing and exporting assessment data.
- Saving multiple courses.
- Historical performance tracking.
- More advanced statistical forecasting.
- Custom assessment weighting.
- Exporting grade reports.
- Improved data visualization.

**Built to make MYP grade tracking more analytical, transparent, and interactive.**
