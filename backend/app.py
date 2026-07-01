from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import pandas as pd
import numpy as np
import os
from sklearn.linear_model import LinearRegression

app = Flask(__name__)
CORS(app)

DATASET_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'dataset', 'ev_sales_data.csv')

def load_data():
    if os.path.exists(DATASET_PATH):
        df = pd.read_csv(DATASET_PATH)
        # Convert date to datetime if necessary for sorting, but keep it string in JSON
        # Replace NaN with None for JSON serialization
        df = df.replace({np.nan: None})
        return df
    return pd.DataFrame()

@app.route('/dashboard', methods=['GET'])
def get_dashboard_data():
    df = load_data()
    if df.empty:
        return jsonify({"error": "Dataset not found"}), 404
        
    # Apply filters
    year = request.args.get('year')
    country = request.args.get('country')
    manufacturer = request.args.get('manufacturer')
    ev_type = request.args.get('ev_type')
    
    if year:
        df = df[df['Year'] == int(year)]
    if country:
        df = df[df['Country'] == country]
    if manufacturer:
        df = df[df['Manufacturer'] == manufacturer]
    if ev_type:
        df = df[df['EV Type'] == ev_type]

    if df.empty:
        return jsonify({"message": "No data matching filters"})

    # KPIs
    total_sales = int(df['Units Sold'].sum())
    total_revenue = float(df['Revenue'].sum())
    avg_price = float(df['Average Price'].mean())
    total_manufacturers = int(df['Manufacturer'].nunique())
    num_countries = int(df['Country'].nunique())
    
    # Growth Percentage (compare to previous year)
    # Simple logic: overall growth from min year to max year in the filtered dataset, or just year-over-year
    # If year is filtered, compare to year-1. For simplicity, just calculate max year vs max year - 1
    max_year = df['Year'].max()
    sales_current_year = df[df['Year'] == max_year]['Units Sold'].sum()
    sales_prev_year = df[df['Year'] == max_year - 1]['Units Sold'].sum()
    growth_percentage = 0
    if sales_prev_year > 0:
        growth_percentage = ((sales_current_year - sales_prev_year) / sales_prev_year) * 100

    # Charts Data
    # 1. Year-wise EV Sales
    yearly_sales = df.groupby('Year')['Units Sold'].sum().reset_index().to_dict(orient='records')
    
    # 2. Monthly Sales Trend (aggregate over all years or specific year)
    monthly_sales = df.groupby('Month')['Units Sold'].sum().reset_index().to_dict(orient='records')
    
    # 3. Country-wise Sales
    country_sales = df.groupby('Country')['Units Sold'].sum().reset_index().to_dict(orient='records')
    
    # 4. Manufacturer-wise Sales
    manufacturer_sales = df.groupby('Manufacturer')['Units Sold'].sum().reset_index().to_dict(orient='records')
    
    # 5. EV Type Distribution
    ev_type_dist = df.groupby('EV Type')['Units Sold'].sum().reset_index().to_dict(orient='records')
    
    # 6. Top 10 Manufacturers
    top_manufacturers = df.groupby('Manufacturer')['Units Sold'].sum().nlargest(10).reset_index().to_dict(orient='records')
    
    # 7. Revenue by Country
    revenue_country = df.groupby('Country')['Revenue'].sum().reset_index().to_dict(orient='records')
    
    # 8. Market Share Pie Chart (just distribution by manufacturer or ev_type)
    market_share = df.groupby('Manufacturer')['Units Sold'].sum()
    market_share_perc = (market_share / market_share.sum() * 100).reset_index().round(2).to_dict(orient='records')
    
    # 9. Revenue by manufacturer
    revenue_manufacturer = df.groupby('Manufacturer')['Revenue'].sum().reset_index().to_dict(orient='records')
    
    # 10. Battery capacity distribution
    bins = [0, 50, 70, 90, 1000]
    labels = ['<50 kWh', '50-70 kWh', '70-90 kWh', '>90 kWh']
    # Safely handle if 'Battery Capacity' column doesn't exist, though it should
    if 'Battery Capacity' in df.columns:
        df_bucket = df.copy()
        df_bucket['Battery Bucket'] = pd.cut(df_bucket['Battery Capacity'], bins=bins, labels=labels, right=False)
        battery_dist = df_bucket.groupby('Battery Bucket', observed=False)['Units Sold'].sum().reset_index()
        battery_dist['Battery Bucket'] = battery_dist['Battery Bucket'].astype(str)
        battery_dist = battery_dist.to_dict(orient='records')
    else:
        battery_dist = []
        
    # 11. Charging station growth
    if 'Charging Stations' in df.columns:
        charging_growth = df.groupby('Year')['Charging Stations'].mean().reset_index().to_dict(orient='records')
    else:
        charging_growth = []
    
    response = {
        "kpis": {
            "totalSales": total_sales,
            "totalRevenue": total_revenue,
            "avgPrice": avg_price,
            "totalManufacturers": total_manufacturers,
            "numCountries": num_countries,
            "growthPercentage": round(growth_percentage, 2)
        },
        "charts": {
            "yearlySales": yearly_sales,
            "monthlySales": monthly_sales,
            "countrySales": country_sales,
            "manufacturerSales": manufacturer_sales,
            "evTypeDist": ev_type_dist,
            "topManufacturers": top_manufacturers,
            "revenueCountry": revenue_country,
            "marketShare": market_share_perc,
            "revenueManufacturer": revenue_manufacturer,
            "batteryDist": battery_dist,
            "chargingGrowth": charging_growth
        },
        "filterOptions": {
            "years": sorted(df['Year'].unique().tolist()),
            "countries": sorted(df['Country'].unique().tolist()),
            "manufacturers": sorted(df['Manufacturer'].unique().tolist()),
            "evTypes": sorted(df['EV Type'].unique().tolist())
        }
    }
    
    # Only return full filter options if no filters applied, or just compute them from the full dataset
    return jsonify(response)

@app.route('/dashboard/filters', methods=['GET'])
def get_filters():
    df = load_data()
    if df.empty:
        return jsonify({})
    return jsonify({
        "years": sorted([int(y) for y in df['Year'].dropna().unique()]),
        "countries": sorted([str(c) for c in df['Country'].dropna().unique()]),
        "manufacturers": sorted([str(m) for m in df['Manufacturer'].dropna().unique()]),
        "evTypes": sorted([str(e) for e in df['EV Type'].dropna().unique()])
    })

@app.route('/forecast', methods=['GET'])
def get_forecast():
    df = load_data()
    if df.empty:
        return jsonify({"error": "Dataset not found"}), 404
        
    # Aggregate sales by year
    yearly_data = df.groupby('Year')['Units Sold'].sum().reset_index()
    X = yearly_data[['Year']].values
    y = yearly_data['Units Sold'].values
    
    model = LinearRegression()
    model.fit(X, y)
    
    max_year = int(yearly_data['Year'].max())
    future_years = np.array([[max_year + i] for i in range(1, 6)])
    predictions = model.predict(future_years)
    
    forecast_data = []
    for i, year in enumerate(future_years.flatten()):
        forecast_data.append({
            "year": int(year),
            "predictedSales": int(predictions[i])
        })
        
    # Return historical and predicted
    historical = [{"year": int(row['Year']), "sales": int(row['Units Sold'])} for _, row in yearly_data.iterrows()]
    
    return jsonify({
        "historical": historical,
        "forecast": forecast_data
    })

@app.route('/insights', methods=['GET'])
def get_insights():
    df = load_data()
    if df.empty:
        return jsonify({"error": "Dataset not found"}), 404
        
    # Fastest growing country
    max_year = df['Year'].max()
    prev_year = max_year - 1
    
    sales_curr = df[df['Year'] == max_year].groupby('Country')['Units Sold'].sum()
    sales_prev = df[df['Year'] == prev_year].groupby('Country')['Units Sold'].sum()
    
    growth = ((sales_curr - sales_prev) / sales_prev * 100).dropna()
    fastest_growing_country = growth.idxmax() if not growth.empty else "N/A"
    
    # Best-selling manufacturer
    best_selling_manufacturer = df.groupby('Manufacturer')['Units Sold'].sum().idxmax()
    
    # Highest revenue country
    highest_revenue_country = df.groupby('Country')['Revenue'].sum().idxmax()
    
    # Most popular EV type
    most_popular_ev_type = df.groupby('EV Type')['Units Sold'].sum().idxmax()
    
    insights = [
        {"title": "Fastest Growing Country", "value": fastest_growing_country, "description": "Based on year-over-year sales growth."},
        {"title": "Best-selling Manufacturer", "value": best_selling_manufacturer, "description": "Highest total units sold overall."},
        {"title": "Highest Revenue Country", "value": highest_revenue_country, "description": "Country generating the most total revenue."},
        {"title": "Most Popular EV Type", "value": most_popular_ev_type, "description": "Preferred choice among consumers."}
    ]
    
    return jsonify(insights)

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    if file and file.filename.endswith('.csv'):
        # Validate columns
        try:
            temp_df = pd.read_csv(file)
            required_cols = ['Date', 'Year', 'Month', 'Country', 'Manufacturer', 'Units Sold', 'Revenue']
            if not all(col in temp_df.columns for col in required_cols):
                return jsonify({"error": "Missing required columns in CSV"}), 400
            
            # Save it
            file.seek(0)
            file.save(DATASET_PATH)
            return jsonify({"message": "File uploaded successfully"}), 200
        except Exception as e:
            return jsonify({"error": str(e)}), 500
            
    return jsonify({"error": "Invalid file format. Please upload a CSV."}), 400

@app.route('/download', methods=['GET'])
def download_file():
    if os.path.exists(DATASET_PATH):
        return send_file(DATASET_PATH, as_attachment=True, download_name='ev_market_data.csv')
    return jsonify({"error": "Dataset not found"}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)
