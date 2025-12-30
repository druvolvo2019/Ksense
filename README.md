# Healthcare Risk Assessment System

A React application for analyzing patient data and calculating risk scores based on blood pressure, temperature, and age.

## Features

- **API Integration**: Fetches patient data from the Healthcare API with retry logic and rate limiting handling
- **Risk Scoring System**: Calculates risk scores based on:
  - Blood Pressure (0-4 points)
  - Temperature (0-2 points)
  - Age (0-2 points)
- **Patient Categorization**:
  - High-risk patients (total score ≥ 4)
  - Fever patients (temperature ≥ 99.6°F)
  - Data quality issues (invalid/missing data)
- **Interactive Dashboard**: Filter and view patients by category
- **Assessment Submission**: Submit results to the API for evaluation

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. Click "Fetch & Analyze Patients" to retrieve and process patient data
2. View the summary of high-risk patients, fever patients, and data quality issues
3. Filter patients by category to see detailed information
4. Click "Submit Assessment" to send results to the API

## Risk Scoring Details

### Blood Pressure Risk (0-4 points)
- Normal (systolic <120 AND diastolic <80): 1 point
- Elevated (systolic 120-129 AND diastolic <80): 2 points
- Stage 1 (systolic 130-139 OR diastolic 80-89): 3 points
- Stage 2 (systolic ≥140 OR diastolic ≥90): 4 points
- Invalid/Missing: 0 points

### Temperature Risk (0-2 points)
- Normal (≤99.5°F): 0 points
- Low Fever (99.6-100.9°F): 1 point
- High Fever (≥101.0°F): 2 points
- Invalid/Missing: 0 points

### Age Risk (0-2 points)
- Under 40: 1 point
- 40-65: 1 point
- Over 65: 2 points
- Invalid/Missing: 0 points

## Technologies Used

- React 18
- Modern CSS with Grid and Flexbox
- Fetch API for HTTP requests
- Functional components with React Hooks
