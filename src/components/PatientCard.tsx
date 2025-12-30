import React from "react";
import "./PatientCard.css";
import { ProcessedPatient } from "../types";

interface PatientCardProps {
  patient: ProcessedPatient;
}

function PatientCard({ patient }: PatientCardProps) {
  const getRiskBadgeClass = (score: number): string => {
    if (score >= 4) return "badge-high";
    if (score >= 2) return "badge-medium";
    return "badge-low";
  };

  return (
    <div className="patient-card">
      <div className="patient-header">
        <h3>{patient.patientId}</h3>
        <span className={`risk-badge ${getRiskBadgeClass(patient.totalScore)}`}>
          Risk: {patient.totalScore}
        </span>
      </div>

      <div className="patient-info">
        <p>
          <strong>Name:</strong> {patient.name}
        </p>
      </div>

      <div className="risk-details">
        <div className="risk-item">
          <span className="risk-label">Blood Pressure:</span>
          <span className="risk-value">
            {patient.bpRisk.reason} ({patient.bpRisk.score} pts)
          </span>
        </div>
        <div className="risk-item">
          <span className="risk-label">Temperature:</span>
          <span className="risk-value">
            {patient.tempRisk.reason} ({patient.tempRisk.score} pts)
          </span>
        </div>
        <div className="risk-item">
          <span className="risk-label">Age:</span>
          <span className="risk-value">
            {patient.ageRisk.reason} ({patient.ageRisk.score} pts)
          </span>
        </div>
      </div>

      <div className="patient-flags">
        {patient.isHighRisk && (
          <span className="flag flag-danger">⚠️ High Risk</span>
        )}
        {patient.hasFever && (
          <span className="flag flag-warning">🌡️ Fever</span>
        )}
        {patient.hasDataQualityIssues && (
          <span className="flag flag-info">📋 Data Issues</span>
        )}
      </div>
    </div>
  );
}

export default PatientCard;
