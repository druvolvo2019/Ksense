import {
  Patient,
  ProcessedPatient,
  ProcessedData,
  RiskAssessment
} from "../types";

interface BloodPressureValues {
  systolic: number | null;
  diastolic: number | null;
  isValid: boolean;
}

/**
 * Parse blood pressure string (e.g., "120/80") into systolic and diastolic values
 */
function parseBloodPressure(bpString: string | null): BloodPressureValues {
  if (!bpString || typeof bpString !== "string") {
    return { systolic: null, diastolic: null, isValid: false };
  }

  const parts = bpString.split("/");
  if (parts.length !== 2) {
    return { systolic: null, diastolic: null, isValid: false };
  }

  const systolic = parseInt(parts[0].trim(), 10);
  const diastolic = parseInt(parts[1].trim(), 10);

  // Check if both values are valid numbers
  if (isNaN(systolic) || isNaN(diastolic)) {
    return { systolic: null, diastolic: null, isValid: false };
  }

  return { systolic, diastolic, isValid: true };
}

/**
 * Calculate blood pressure risk score
 * Returns 0-4 points based on BP readings
 */
export function calculateBPRisk(bloodPressure: string | null): RiskAssessment {
  const { systolic, diastolic, isValid } = parseBloodPressure(bloodPressure);

  if (!isValid) {
    return { score: 0, reason: "Invalid/Missing BP data", category: "Invalid" };
  }

  // Determine blood pressure category based on systolic and diastolic
  // Use the higher risk category if they differ
  let score = 1; // Default to Normal
  let category = "Normal";

  // Stage 2: Systolic ≥140 OR Diastolic ≥90
  if (systolic! >= 140 || diastolic! >= 90) {
    score = 4;
    category = "Stage 2";
  }
  // Stage 1: Systolic 130-139 OR Diastolic 80-89
  else if (
    (systolic! >= 130 && systolic! < 140) ||
    (diastolic! >= 80 && diastolic! < 90)
  ) {
    score = 3;
    category = "Stage 1";
  }
  // Elevated: Systolic 120-129 AND Diastolic <80
  else if (systolic! >= 120 && systolic! < 130 && diastolic! < 80) {
    score = 2;
    category = "Elevated";
  }
  // Normal: Systolic <120 AND Diastolic <80
  else {
    score = 1;
    category = "Normal";
  }

  return {
    score,
    reason: `${category} (${systolic}/${diastolic})`,
    category
  };
}

/**
 * Calculate temperature risk score
 * Returns 0-2 points based on temperature
 */
export function calculateTempRisk(
  temperature: number | string | null
): RiskAssessment {
  // Handle invalid or missing temperature
  let temp: number;

  if (temperature == null || temperature === "") {
    return {
      score: 0,
      reason: "Invalid/Missing temperature",
      category: "Invalid"
    };
  }

  if (typeof temperature === "string") {
    temp = parseFloat(temperature);
    if (isNaN(temp)) {
      return {
        score: 0,
        reason: "Invalid/Missing temperature",
        category: "Invalid"
      };
    }
  } else if (typeof temperature === "number") {
    temp = temperature;
  } else {
    return {
      score: 0,
      reason: "Invalid/Missing temperature",
      category: "Invalid"
    };
  }

  if (isNaN(temp)) {
    return {
      score: 0,
      reason: "Invalid/Missing temperature",
      category: "Invalid"
    };
  }

  if (temp >= 101.0) {
    return {
      score: 2,
      reason: `High Fever (${temp}°F)`,
      category: "High Fever"
    };
  } else if (temp >= 99.6) {
    return { score: 1, reason: `Low Fever (${temp}°F)`, category: "Low Fever" };
  } else {
    return { score: 0, reason: `Normal (${temp}°F)`, category: "Normal" };
  }
}

/**
 * Calculate age risk score
 * Returns 1-2 points based on age
 */
export function calculateAgeRisk(age: number | string | null): RiskAssessment {
  // Handle invalid or missing age
  let ageNum: number;

  if (age == null || age === "") {
    return { score: 0, reason: "Invalid/Missing age", category: "Invalid" };
  }

  // Handle string ages
  if (typeof age === "string") {
    ageNum = parseInt(age, 10);
    if (isNaN(ageNum)) {
      return { score: 0, reason: "Invalid/Missing age", category: "Invalid" };
    }
  } else if (typeof age === "number") {
    ageNum = age;
  } else {
    return { score: 0, reason: "Invalid/Missing age", category: "Invalid" };
  }

  if (isNaN(ageNum)) {
    return { score: 0, reason: "Invalid/Missing age", category: "Invalid" };
  }

  if (ageNum > 65) {
    return {
      score: 2,
      reason: `Over 65 (${ageNum} years)`,
      category: "Over 65"
    };
  } else if (ageNum >= 40) {
    return { score: 1, reason: `40-65 (${ageNum} years)`, category: "40-65" };
  } else {
    return {
      score: 1,
      reason: `Under 40 (${ageNum} years)`,
      category: "Under 40"
    };
  }
}

/**
 * Calculate total risk score for a patient
 */
export function calculateRiskScore(patient: Patient): ProcessedPatient {
  const bpRisk = calculateBPRisk(patient.blood_pressure);
  const tempRisk = calculateTempRisk(patient.temperature);
  const ageRisk = calculateAgeRisk(patient.age);

  const totalScore = bpRisk.score + tempRisk.score + ageRisk.score;

  // Check if patient has data quality issues
  const hasDataQualityIssues =
    bpRisk.category === "Invalid" ||
    tempRisk.category === "Invalid" ||
    ageRisk.category === "Invalid";

  // Calculate fever status
  let hasFever = false;
  if (patient.temperature != null) {
    const temp =
      typeof patient.temperature === "string"
        ? parseFloat(patient.temperature)
        : patient.temperature;
    hasFever = !isNaN(temp) && temp >= 99.6 && tempRisk.category !== "Invalid";
  }

  return {
    patientId: patient.patient_id,
    name: patient.name,
    totalScore,
    bpRisk,
    tempRisk,
    ageRisk,
    hasDataQualityIssues,
    hasFever,
    isHighRisk: totalScore >= 4
  };
}

/**
 * Process all patients and categorize them
 */
export function processPatients(patients: Patient[]): ProcessedData {
  console.log(`Processing ${patients.length} patients...`);
  const processedPatients = patients.map(calculateRiskScore);

  const highRiskPatients = processedPatients
    .filter((p) => p.isHighRisk)
    .map((p) => p.patientId);

  const feverPatients = processedPatients
    .filter((p) => p.hasFever)
    .map((p) => p.patientId);

  const dataQualityIssues = processedPatients
    .filter((p) => p.hasDataQualityIssues)
    .map((p) => p.patientId);

  console.log("Results:", {
    highRiskCount: highRiskPatients.length,
    feverCount: feverPatients.length,
    dataQualityCount: dataQualityIssues.length,
    highRiskPatients,
    feverPatients,
    dataQualityIssues
  });

  // Log ALL high-risk patients with their scores for debugging
  const highRiskDetails = processedPatients
    .filter((p) => p.isHighRisk)
    .map((p) => ({
      id: p.patientId,
      total: p.totalScore,
      bp: `${p.bpRisk.score}(${p.bpRisk.category})`,
      temp: `${p.tempRisk.score}(${p.tempRisk.category})`,
      age: `${p.ageRisk.score}(${p.ageRisk.category})`
    }));
  console.log("High-risk patient details:", highRiskDetails);
  console.log("Sample processed patients:", processedPatients.slice(0, 3));

  return {
    processedPatients,
    results: {
      high_risk_patients: highRiskPatients,
      fever_patients: feverPatients,
      data_quality_issues: dataQualityIssues
    }
  };
}
