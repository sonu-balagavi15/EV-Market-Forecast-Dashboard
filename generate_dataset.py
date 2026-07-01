import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

def generate_ev_dataset(num_rows=10000):
    np.random.seed(42)
    random.seed(42)

    # Base data
    years = [2018, 2019, 2020, 2021, 2022, 2023, 2024]
    months = list(range(1, 13))
    
    locations = {
        'USA': ['California', 'Texas', 'Florida', 'New York', 'Washington'],
        'China': ['Guangdong', 'Jiangsu', 'Shandong', 'Zhejiang', 'Henan'],
        'Germany': ['Bavaria', 'North Rhine-Westphalia', 'Baden-Württemberg', 'Lower Saxony', 'Hesse'],
        'Norway': ['Oslo', 'Viken', 'Vestland', 'Rogaland', 'Trøndelag'],
        'UK': ['England', 'Scotland', 'Wales', 'Northern Ireland']
    }
    
    manufacturers = {
        'Tesla': ['Model 3', 'Model Y', 'Model S', 'Model X'],
        'BYD': ['Han', 'Tang', 'Qin', 'Yuan'],
        'Volkswagen': ['ID.3', 'ID.4', 'ID.5', 'e-Golf'],
        'BMW': ['i3', 'i4', 'iX', 'iX3'],
        'Nissan': ['Leaf', 'Ariya'],
        'Ford': ['Mustang Mach-E', 'F-150 Lightning'],
        'Hyundai': ['Kona Electric', 'Ioniq 5', 'Ioniq 6'],
        'Audi': ['e-tron', 'Q4 e-tron', 'e-tron GT']
    }
    
    ev_types = ['BEV', 'PHEV']
    
    data = []
    
    for _ in range(num_rows):
        year = random.choice(years)
        month = random.choice(months)
        
        # Calculate a realistic date
        day = random.randint(1, 28)
        date_str = f"{year}-{month:02d}-{day:02d}"
        
        country = random.choice(list(locations.keys()))
        state = random.choice(locations[country])
        
        manufacturer = random.choice(list(manufacturers.keys()))
        model = random.choice(manufacturers[manufacturer])
        
        ev_type = np.random.choice(ev_types, p=[0.7, 0.3]) # 70% BEV, 30% PHEV
        
        # Base stats depending on type and year (growth trend)
        year_factor = (year - 2017) * 1.2
        
        units_sold = int(np.random.normal(loc=50 * year_factor, scale=20 * year_factor))
        units_sold = max(1, units_sold) # At least 1
        
        base_price = np.random.normal(loc=45000, scale=10000)
        avg_price = max(20000, base_price)
        revenue = units_sold * avg_price
        
        # Charging stations increasing over time
        charging_stations = int(np.random.normal(loc=500 * year_factor, scale=100 * year_factor))
        charging_stations = max(50, charging_stations)
        
        # Incentive
        gov_incentive = np.random.choice([0, 2500, 5000, 7500])
        
        # Battery Capacity and Range
        battery_capacity = int(np.random.normal(loc=70, scale=15))
        battery_capacity = max(30, min(battery_capacity, 120))
        
        vehicle_range = battery_capacity * np.random.normal(loc=4, scale=0.5) # approx 4 miles per kwh
        vehicle_range = int(max(100, min(vehicle_range, 500)))
        
        # Market Share (Mock calculation per entry, relative to some total)
        market_share = round(np.random.uniform(0.5, 15.0), 2)
        
        data.append([
            date_str, year, month, country, state, manufacturer, ev_type, model,
            units_sold, revenue, round(avg_price, 2), charging_stations,
            gov_incentive, battery_capacity, vehicle_range, market_share
        ])
        
    df = pd.DataFrame(data, columns=[
        'Date', 'Year', 'Month', 'Country', 'State', 'Manufacturer', 'EV Type',
        'Vehicle Model', 'Units Sold', 'Revenue', 'Average Price',
        'Charging Stations', 'Government Incentive', 'Battery Capacity',
        'Vehicle Range', 'Market Share'
    ])
    
    # Sort by date
    df['Date'] = pd.to_datetime(df['Date'])
    df = df.sort_values(by='Date').reset_index(drop=True)
    
    # Save to CSV
    df.to_csv('dataset/ev_sales_data.csv', index=False)
    print(f"Generated {num_rows} rows of EV sales data at 'dataset/ev_sales_data.csv'.")

if __name__ == '__main__':
    generate_ev_dataset(10000)
