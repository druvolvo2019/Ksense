import React, { useState } from "react";
import "./App.css";
import { fetchAllPatients, submitAssessment } from "./api/patientApi";
import { processPatients } from "./utils/riskScoring";
import PatientCard from "./components/PatientCard";
import SummaryPanel from "./components/SummaryPanel";
import {
  Patient,
  ProcessedData,
  SubmissionResult,
  FilterType,
  ProcessedPatient
} from "./types";

function App() {
  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<string>("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [processedData, setProcessedData] = useState<ProcessedData | null>(
    null
  );
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submissionResult, setSubmissionResult] =
    useState<SubmissionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");

  const handleFetchPatients = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    setProgress("Starting to fetch patients...");
    setSubmissionResult(null);

    try {
      const allPatients = await fetchAllPatients((progressInfo) => {
        setProgress(progressInfo.message);
      });

      setPatients(allPatients);
      setProgress(`Successfully fetched ${allPatients.length} patients!`);

      // Process patients
      const processed = processPatients(allPatients);
      setProcessedData(processed);

      setTimeout(() => setProgress(""), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(`Failed to fetch patients: ${errorMessage}`);
      setProgress("");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (): Promise<void> => {
    if (!processedData) return;

    setSubmitting(true);
    setSubmissionResult(null);

    try {
      const response = await submitAssessment(processedData.results);
      setSubmissionResult({
        success: true,
        data: response
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setSubmissionResult({
        success: false,
        error: errorMessage
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getFilteredPatients = (): ProcessedPatient[] => {
    if (!processedData) return [];

    switch (filter) {
      case "high-risk":
        return processedData.processedPatients.filter((p) => p.isHighRisk);
      case "fever":
        return processedData.processedPatients.filter((p) => p.hasFever);
      case "data-issues":
        return processedData.processedPatients.filter(
          (p) => p.hasDataQualityIssues
        );
      default:
        return processedData.processedPatients;
    }
  };

  const filteredPatients = getFilteredPatients();

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>🏥 Healthcare Risk Assessment System</h1>
          <p>Patient Risk Scoring and Analysis Dashboard</p>
        </header>

        {!processedData ? (
          <div className="fetch-section">
            <button
              className="fetch-button"
              onClick={handleFetchPatients}
              disabled={loading}
            >
              {loading ? "Fetching Patients..." : "Fetch & Analyze Patients"}
            </button>

            {progress && (
              <div className="progress-message">
                <div className="spinner"></div>
                <p>{progress}</p>
              </div>
            )}

            {error && (
              <div className="error-message">
                <p>{error}</p>
              </div>
            )}
          </div>
        ) : (
          <>
            <SummaryPanel
              results={processedData.results}
              onSubmit={handleSubmit}
              submitting={submitting}
              submissionResult={submissionResult}
            />

            <div className="filter-section">
              <h3>Filter Patients:</h3>
              <div className="filter-buttons">
                <button
                  className={filter === "all" ? "active" : ""}
                  onClick={() => setFilter("all")}
                >
                  All ({processedData.processedPatients.length})
                </button>
                <button
                  className={filter === "high-risk" ? "active" : ""}
                  onClick={() => setFilter("high-risk")}
                >
                  High Risk ({processedData.results.high_risk_patients.length})
                </button>
                <button
                  className={filter === "fever" ? "active" : ""}
                  onClick={() => setFilter("fever")}
                >
                  Fever ({processedData.results.fever_patients.length})
                </button>
                <button
                  className={filter === "data-issues" ? "active" : ""}
                  onClick={() => setFilter("data-issues")}
                >
                  Data Issues (
                  {processedData.results.data_quality_issues.length})
                </button>
              </div>
            </div>

            <div className="patients-grid">
              {filteredPatients.map((patient) => (
                <PatientCard key={patient.patientId} patient={patient} />
              ))}
            </div>

            <div className="refetch-section">
              <button
                className="refetch-button"
                onClick={handleFetchPatients}
                disabled={loading}
              >
                Refetch & Reanalyze
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
