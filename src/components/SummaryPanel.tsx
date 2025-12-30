import React from "react";
import "./SummaryPanel.css";
import { AssessmentResults, SubmissionResult } from "../types";

interface SummaryPanelProps {
  results: AssessmentResults;
  onSubmit: () => void;
  submitting: boolean;
  submissionResult: SubmissionResult | null;
}

function SummaryPanel({
  results,
  onSubmit,
  submitting,
  submissionResult
}: SummaryPanelProps) {
  return (
    <div className="summary-panel">
      <h2>Assessment Summary</h2>

      <div className="summary-grid">
        <div className="summary-card danger">
          <div className="summary-icon">⚠️</div>
          <div className="summary-content">
            <h3>High Risk Patients</h3>
            <p className="summary-count">{results.high_risk_patients.length}</p>
            <div className="summary-ids">
              {results.high_risk_patients.join(", ") || "None"}
            </div>
          </div>
        </div>

        <div className="summary-card warning">
          <div className="summary-icon">🌡️</div>
          <div className="summary-content">
            <h3>Fever Patients</h3>
            <p className="summary-count">{results.fever_patients.length}</p>
            <div className="summary-ids">
              {results.fever_patients.join(", ") || "None"}
            </div>
          </div>
        </div>

        <div className="summary-card info">
          <div className="summary-icon">📋</div>
          <div className="summary-content">
            <h3>Data Quality Issues</h3>
            <p className="summary-count">
              {results.data_quality_issues.length}
            </p>
            <div className="summary-ids">
              {results.data_quality_issues.join(", ") || "None"}
            </div>
          </div>
        </div>
      </div>

      <div className="submit-section">
        <button
          className="submit-button"
          onClick={onSubmit}
          disabled={submitting}
        >
          {submitting ? "Submitting..." : "Submit Assessment"}
        </button>

        {submissionResult && (
          <div
            className={`submission-result ${
              submissionResult.success ? "success" : "error"
            }`}
          >
            {submissionResult.success ? (
              <>
                <h4>✅ Submission Successful!</h4>
                <pre>{JSON.stringify(submissionResult.data, null, 2)}</pre>
              </>
            ) : (
              <>
                <h4>❌ Submission Failed</h4>
                <p>{submissionResult.error}</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SummaryPanel;
