export type LabTest = {
  id: string;
  name: string;
  price: number;
  category: string;
};

const tests: LabTest[] = [
  // Hematology
  { id: "cbc", name: "Complete Blood Count (CBC)", price: 12.5, category: "Hematology" },
  { id: "esr", name: "Erythrocyte Sedimentation Rate (ESR)", price: 8.0, category: "Hematology" },
  { id: "coag", name: "Coagulation Profile", price: 22.0, category: "Hematology" },
  { id: "bgrp", name: "Blood Grouping & Rh", price: 10.0, category: "Hematology" },

  // Clinical Chemistry
  { id: "bmp", name: "Basic Metabolic Panel (BMP)", price: 25.0, category: "Chemistry" },
  { id: "lipid", name: "Lipid Panel", price: 18.0, category: "Chemistry" },
  { id: "lft", name: "Liver Function Test (LFT)", price: 20.0, category: "Chemistry" },
  { id: "rft", name: "Renal Function Test (RFT)", price: 22.0, category: "Chemistry" },
  { id: "fbs", name: "Fasting Blood Sugar (FBS)", price: 6.0, category: "Chemistry" },
  { id: "hba1c", name: "HbA1c (Glycated Hemoglobin)", price: 28.0, category: "Chemistry" },

  // Serology / Immunology
  { id: "hiv", name: "HIV 1 & 2 Test", price: 30.0, category: "Serology" },
  { id: "hbsag", name: "Hepatitis B Surface Antigen", price: 15.0, category: "Serology" },
  { id: "hcv", name: "Hepatitis C Antibody", price: 18.0, category: "Serology" },
  { id: "crp", name: "C-Reactive Protein (CRP)", price: 14.0, category: "Serology" },
  { id: "widal", name: "Widal Test", price: 12.0, category: "Serology" },
  { id: "aso", name: "Anti-Streptolysin O (ASO)", price: 14.0, category: "Serology" },

  // Microbiology
  { id: "covid", name: "COVID-19 PCR", price: 40.0, category: "Microbiology" },
  { id: "urine", name: "Urine Culture & Sensitivity", price: 25.0, category: "Microbiology" },
  { id: "stool", name: "Stool Examination", price: 8.0, category: "Microbiology" },
  { id: "afb", name: "AFB (TB Smear)", price: 10.0, category: "Microbiology" },

  // Hormones
  { id: "tsh", name: "Thyroid Stimulating Hormone (TSH)", price: 35.0, category: "Hormones" },
  { id: "ft4", name: "Free T4", price: 30.0, category: "Hormones" },
  { id: "preg", name: "Pregnancy Test (Beta hCG)", price: 20.0, category: "Hormones" },
  { id: "psa", name: "Prostate Specific Antigen (PSA)", price: 40.0, category: "Hormones" },
];

export default tests;
