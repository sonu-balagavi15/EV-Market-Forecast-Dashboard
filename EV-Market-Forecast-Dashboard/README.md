# EV Market Forecast Dashboard

A professional, full-stack web application designed to analyze Electric Vehicle market data and predict future EV sales using Machine Learning (Linear Regression).

## Features

- **Dashboard Home**: Real-time KPIs for Total Sales, Revenue, Average Price, and Global Reach.
- **Interactive Charts**: Year-wise, Monthly, Country-wise, Manufacturer-wise, and EV Type distributions using Recharts.
- **Data Filtering**: Filter the entire dashboard by Year, Country, Manufacturer, or EV Type.
- **Machine Learning Forecast**: Predicts EV sales for the next 5 years using a Scikit-Learn Linear Regression model based on historical data.
- **Business Insights**: AI-generated insights highlighting the fastest-growing countries, top manufacturers, and future opportunities.
- **Data Upload**: Upload your own CSV datasets to update the analysis dynamically.
- **Export**: Download the dashboard as a PDF or export the dataset as a CSV.
- **Modern UI**: Built with Tailwind CSS featuring a responsive layout, modern cards, and a toggleable Light/Dark mode.

## Technologies

**Frontend:**
- React (Vite)
- Tailwind CSS
- Recharts
- React Router
- Lucide React (Icons)
- jsPDF & html2canvas (Export)

**Backend:**
- Python 3
- Flask & Flask-CORS
- Pandas & NumPy
- Scikit-learn (Machine Learning)

## Project Structure

- `frontend/`: Contains the React/Vite application.
- `backend/`: Contains the Flask API and Machine Learning models.
- `dataset/`: Contains the generated synthetic dataset (`ev_sales_data.csv`).
- `generate_dataset.py`: Python script used to generate a 10,000-row realistic synthetic dataset.

## Installation Steps

### 1. Generate Dataset & Set up Backend
```bash
# Generate the initial synthetic dataset
python generate_dataset.py

# Navigate to backend
cd backend

# Create a virtual environment and activate it
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Run the Flask server
python app.py
```
The backend API will run on `http://127.0.0.1:5000`.

### 2. Set up Frontend
Open a new terminal window.
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```
The frontend application will be available at `http://localhost:5173`.

## Screenshots
*(Save your screenshots in the `/screenshots` directory)*

## Future Scope
- **Advanced Forecasting**: Implement more complex models like ARIMA or Prophet for time-series forecasting.
- **User Authentication**: Add login functionality to protect sensitive market data.
- **Real-Time Data**: Integrate with live EV market APIs for real-time updates.
- **More Granular Filters**: Filter by State, Government Incentives, and Battery Capacity.
