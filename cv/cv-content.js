// Single source of truth for the public CV. The Word file, the PDF and the
// copy on the website are all generated from this list, so they cannot drift.
// Every line traces to the Candidate Master Record (12 Dec 2026) and to a claim
// in identity/manifest.json (claim IDs in the trailing comments).
// This version is a CANDIDATE: it must be independently approved before it is
// published.
const B = (s) => ({ b: s });     // bold run
const L = (text, href) => ({ text, href }); // link run

module.exports = [
  { type: 'name', text: 'Basant Kumar' },
  { type: 'tagline', text: 'Engineering & Analytics  |  Electronics R&D · Business Analytics · Software' },
  { type: 'contact', runs: ['Celbridge, Co. Kildare, Ireland  ·  ', L('basantsingh607@gmail.com', 'mailto:basantsingh607@gmail.com'), '  ·  ',
    L('Portfolio', 'https://basant-kumar.netlify.app/'), '  ·  ', L('LinkedIn', 'https://www.linkedin.com/in/basantsingh-/'), '  ·  ', L('GitHub', 'https://github.com/basant-kumarr')] },

  { type: 'heading', text: 'Profile' },
  { type: 'para', runs: ['Electronics and telecommunication engineer with 2.5 years of experience in hardware testing, validation and R&D at Bajaj Electricals, complemented by an MSc in Business Analytics from Maynooth University and part-time academic research experience. Skilled in technical problem-solving, failure analysis, data validation, Excel, Power BI and analytical modelling, with hands-on software product development experience. Brings a structured, evidence-led approach to engineering, analytics and technology-driven business challenges.'] }, // ID-PROFILE (exact text, owner acceptance brief 20 Dec 2026)

  { type: 'heading', text: 'Professional Experience' },
  { type: 'entry', title: 'Deli Assistant & Retail Operations Support, Nally\u2019s SuperValu', right: 'Sep 2025 – Present', sub: 'Co. Kildare, Ireland' }, // EXP-RETAIL
  { type: 'bullet', runs: ['Keep stock available, monitor expiry dates, and record waste and stock discrepancies; follow hygiene and compliance standards, handle customer queries and coordinate daily tasks.'] },
  { type: 'entry', title: 'Research Assistant (part-time), Maynooth University', right: 'Nov 2024 – Feb 2026', sub: 'Kildare, Ireland  ·  Active research work Nov 2024 – Sep 2025; contract concluded Feb 2026' }, // EXP-MU-RA
  { type: 'bullet', runs: ['Verified research transcripts against the original recordings and corrected discrepancies, working to the project\u2019s confidentiality and data-quality requirements.'] },
  { type: 'bullet', runs: ['Presented analysis in Tableau and coordinated research tasks and workflow in Jira.'] },
  { type: 'entry', title: 'R&D Engineer, Bajaj Electricals', right: 'Oct 2022 – Dec 2023', sub: 'India' }, // EXP-BAJAJ-RD
  { type: 'bullet', runs: ['Debugged prototypes and investigated board-level faults, working from schematics with bench instruments.'] },
  { type: 'bullet', runs: ['Weighed component reliability against cost and supported design for manufacturing.'] },
  { type: 'bullet', runs: ['Analysed laboratory and field-return failures, reported defects through Excel and Power BI dashboards, and presented findings in cross-functional design reviews.'] },
  { type: 'entry', title: 'Junior Engineer, Bajaj Electricals', right: 'Jul 2021 – Oct 2022', sub: 'India' }, // EXP-BAJAJ-JE
  { type: 'bullet', runs: ['Tested, validated and troubleshot hardware, keeping structured Excel test logs for traceability.'] },
  { type: 'bullet', runs: ['Maintained bill-of-materials accuracy, tracked engineering changes and wrote technical failure summaries that supported senior engineers\u2019 decisions.'] },

  { type: 'heading', text: 'Education' },
  { type: 'entry', title: 'MSc Business Analytics', right: '2024 – 2026', sub: 'Maynooth University, Ireland  ·  Awarded 14 October 2026  ·  Second Class Honours, Grade I (2:1)  ·  NFQ Level 9' }, // EDU-MSC
  { type: 'entry', title: 'Bachelor of Engineering, Electronics & Telecommunication Engineering', right: '2016 – 2020', sub: 'Savitribai Phule Pune University, India' }, // EDU-BENG
  { type: 'bullet', runs: ['Final-year team project: Swarm Drone Coordination (see Projects). Head of the Electronics Engineering Association in the third year.'] }, // LEAD-EEA

  { type: 'heading', text: 'Selected Projects', pageBreak: true }, // keeps all projects together on page 2
  { type: 'entry', title: 'Housing Accessibility: client project for Age Friendly Ireland', right: '', sub: 'MSc team of four  ·  CSO Census 2022, CSO PEC19 projections, Eurostat' }, // PRJ-AFI
  { type: 'bullet', runs: [B('My contribution: '), 'the comparative evidence base (global and EU evidence, Australia, Sweden and Denmark, Ireland) and alignment of the Census Q15(c) definition with Eurostat measures; my individual consulting report (MI6274); publishing the project dashboard.'] }, // AFI-CONTRIB-COMP
  { type: 'bullet', runs: ['Team result: households with a member reporting difficulty in basic physical activities, modelled at 16.94% in 2022 and projected at 22.35% by 2050; five recommendations to the client.'] }, // AFI-SHARES
  { type: 'entry', title: 'Fraud Detection: explainable XGBoost model', right: '', sub: 'MSc team coursework (MI6228), public synthetic data  ·  Python, XGBoost, SHAP, scikit-learn, Gradio' }, // PRJ-FRAUD
  { type: 'bullet', runs: [B('My contribution: '), 'behavioural features, XGBoost tuning with a precision-first threshold, SHAP analysis and a Gradio demo. Team evaluation on a 166,716-transaction hold-out set: the tuned model detected 496 of 644 fraudulent transactions (baseline: 59), with 11 false positives.'] }, // FR-CONTRIB, FR-COUNTS
  { type: 'entry', title: 'BeBeyond: fitness and nutrition app', right: '', sub: 'Personal product, in development  ·  React Native, TypeScript, FastAPI, PostgreSQL, Three.js' }, // PRJ-BEB
  { type: 'bullet', runs: ['Designing and building a mobile app and API in which rule-based engines calculate every training and nutrition target and explain each recommendation.'] },
  { type: 'entry', title: 'Swarm Drone Coordination System', right: '2018 – 2020', sub: 'BEng final-year team project  ·  Arduino, GPS, gyroscope, RF modules' }, // PRJ-SWARM
  { type: 'bullet', runs: ['Two-drone disaster-response prototype; my part was the lightweight wooden frame and contributions to the remote-controller design. The concept qualified in the DST & Texas Instruments India Innovation Challenge Design Contest 2018.'] },
  { type: 'entry', title: 'Sales Demand Forecasting: ARIMA vs Prophet', right: '', sub: 'Individual MSc project  ·  R, forecast, prophet, dplyr, ggplot2' }, // PRJ-SALES
  { type: 'bullet', runs: ['Compared Auto ARIMA and Prophet with stationarity testing and rolling-window validation on RMSE, MAE and MAPE. Prophet performed better on strongly seasonal series with holiday effects; ARIMA on stationary, trend-driven series.'] },

  { type: 'heading', text: 'Skills' },
  { type: 'labelled', label: 'Engineering (professional)', text: 'hardware testing and validation, schematic-led diagnostics, board-level fault investigation, component reliability, BOM and engineering change control, bench instruments, technical documentation' },
  { type: 'labelled', label: 'Analytics and reporting (professional)', text: 'Excel (PivotTables, XLOOKUP, SUMIFS, Power Query, dashboards), Power BI (defect dashboards, KPI cards), defect and KPI reporting, data quality' }, // SK-POWERBI, SK-POWERQUERY
  { type: 'labelled', label: 'Data and modelling (projects)', text: 'Python, R, SQL, Tableau, time-series forecasting (ARIMA, Prophet), machine learning (XGBoost, SHAP)' },
  { type: 'labelled', label: 'Software and coordination', text: 'React Native, TypeScript, FastAPI, PostgreSQL, Git; Jira, workflow tracking, design reviews, project management' },

  { type: 'heading', text: 'Certifications' },
  { type: 'cert', title: 'Google Data Analytics Professional Certificate (eight courses)', right: 'Google, January 2024' }, // CERT-GDA
  { type: 'cert', title: 'Google Project Management Professional Certificate (six courses)', right: 'Google, June 2022' }, // CERT-GPM
  { type: 'labelled', label: 'Courses', text: 'AI For Everyone, DeepLearning.AI (2023) · Six Sigma Principles, University System of Georgia (2023) · Supply Chain Management Strategy, Rutgers (2022) · Entrepreneurship 2, Wharton (2022) · Programming for Everybody (Python), University of Michigan (2019)' }, // CERT-COURSES
];
