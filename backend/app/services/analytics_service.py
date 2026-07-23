"""
InsightFlow AI Platform — Analytics Service.

Performs advanced statistical computations on tables / CSV files including
descriptive summary statistics, data correlations, simple trend lines,
IQR outlier anomalies, and chart configurations.
"""

from __future__ import annotations

import logging
from io import BytesIO
from typing import Any

import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)


def analyze_csv(file_bytes: bytes) -> dict[str, Any]:
    """Parse CSV bytes and extract descriptive statistics, correlations, anomalies, and chart data."""
    try:
        df = pd.read_csv(BytesIO(file_bytes))
    except Exception as exc:
        logger.error("Failed to parse CSV in analysis: %s", exc)
        raise ValueError("Provided file bytes are not valid CSV data.") from exc

    row_count = len(df)
    columns = list(df.columns)
    
    # Missing values per column
    missing_values = df.isnull().sum().to_dict()
    missing_values = {col: int(val) for col, val in missing_values.items()}

    # Compute numeric summary stats
    numeric_df = df.select_dtypes(include=[np.number])
    numeric_summary = {}
    correlations = {}
    
    for col in numeric_df.columns:
        desc = numeric_df[col].describe()
        # Drop NaN values and cast to python native types
        numeric_summary[col] = {
            "mean": float(desc.get("mean", 0.0)),
            "median": float(df[col].median()),
            "std": float(desc.get("std", 0.0)) if not pd.isna(desc.get("std")) else 0.0,
            "min": float(desc.get("min", 0.0)),
            "max": float(desc.get("max", 0.0)),
        }

    # Correlation Matrix
    if len(numeric_df.columns) > 1:
        corr_matrix = numeric_df.corr().fillna(0.0)
        for col in corr_matrix.columns:
            correlations[col] = {other: float(val) for other, val in corr_matrix[col].items()}

    # Trend lines and anomalies
    anomalies = []
    trends = []
    
    # Anomaly detection using Interquartile Range (IQR)
    for col in numeric_df.columns:
        q1 = numeric_df[col].quantile(0.25)
        q3 = numeric_df[col].quantile(0.75)
        iqr = q3 - q1
        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr
        
        outliers = df[(df[col] < lower_bound) | (df[col] > upper_bound)]
        for idx, row in outliers.iterrows():
            anomalies.append({
                "column": col,
                "row_index": int(idx),
                "value": float(row[col]),
                "bounds": [float(lower_bound), float(upper_bound)],
                "description": f"Outlier detected in row {idx} for '{col}' with value {row[col]}."
            })

    # Trend detection (e.g. check if a numeric column is increasing or decreasing over rows)
    # If there is a potential Date/Time column, sort by it first
    time_col = None
    for col in columns:
        col_lower = col.lower()
        if "date" in col_lower or "time" in col_lower or "year" in col_lower or "month" in col_lower:
            time_col = col
            break

    if time_col:
        try:
            sorted_df = df.copy()
            sorted_df[time_col] = pd.to_datetime(sorted_df[time_col], errors="coerce")
            sorted_df = sorted_df.dropna(subset=[time_col]).sort_values(by=time_col)
        except Exception:
            sorted_df = df
    else:
        sorted_df = df

    # Fit a simple linear regression line (y = mx + c) to numeric columns to discover slope
    if len(sorted_df) > 2:
        x = np.arange(len(sorted_df))
        for col in numeric_df.columns:
            y = sorted_df[col].fillna(sorted_df[col].mean()).values
            if len(y) == len(x):
                try:
                    slope, intercept = np.polyfit(x, y, 1)
                    change_pct = ((y[-1] - y[0]) / y[0] * 100) if y[0] != 0 else 0.0
                    trends.append({
                        "column": col,
                        "slope": float(slope),
                        "direction": "upward" if slope > 0.01 else "downward" if slope < -0.01 else "stable",
                        "total_change_pct": float(change_pct),
                        "description": f"Column '{col}' shows a overall { 'upward' if slope > 0.01 else 'downward' if slope < -0.01 else 'stable' } trend."
                    })
                except Exception:
                    pass

    # Chart Suggestions & Data Packaging
    charts_data = []
    
    # Pack up raw rows data for charts (recharts format)
    # For large datasets, sample or aggregate
    chart_sample_limit = 50
    chart_df = sorted_df.head(chart_sample_limit)
    
    # We want to identify a label column (usually non-numeric, like Date or Category)
    label_col = time_col
    if not label_col:
        # find first object/string column
        string_cols = df.select_dtypes(include=["object"]).columns
        if len(string_cols) > 0:
            label_col = string_cols[0]
        else:
            label_col = "index"
            chart_df = chart_df.reset_index()

    # Convert chart_df rows to list of dicts with native python types
    chart_records = []
    for _, row in chart_df.iterrows():
        record = {}
        for col in chart_df.columns:
            val = row[col]
            if pd.isna(val):
                record[col] = None
            elif isinstance(val, (pd.Timestamp, pd.DatetimeIndex)):
                record[col] = str(val)
            elif isinstance(val, (int, np.integer)):
                record[col] = int(val)
            elif isinstance(val, (float, np.floating)):
                record[col] = float(val)
            else:
                record[col] = str(val)
        chart_records.append(record)

    # Suggest some charts
    numeric_cols = list(numeric_df.columns)
    if len(numeric_cols) >= 1:
        # Revenue/Trend line or area chart
        charts_data.append({
            "chartType": "area" if time_col else "bar",
            "title": f"Metrics over Time" if time_col else "Performance Overview",
            "data": chart_records,
            "xKey": label_col,
            "yKeys": numeric_cols[:3],  # Suggest first 3 numeric metrics
            "colors": ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b"]
        })
        
        # Performance bar chart
        if len(numeric_cols) >= 2:
            charts_data.append({
                "chartType": "bar",
                "title": f"Comparative metrics",
                "data": chart_records,
                "xKey": label_col,
                "yKeys": numeric_cols[:2],
                "colors": ["#a78bfa", "#10b981"]
            })

    return {
        "columns": columns,
        "row_count": row_count,
        "missing_values": missing_values,
        "numeric_summary": numeric_summary,
        "correlations": correlations,
        "anomalies": anomalies,
        "trends": trends,
        "charts_data": charts_data
    }
