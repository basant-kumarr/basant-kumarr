// Single source of truth for the public CV. The Word file, the PDF and the
// copy on the website are all generated from this list, so they cannot drift.
// Every line here is a published claim in identity/manifest.json (claim IDs in
// the trailing comments); add or change a claim there first.
const B = (s) => ({ b: s });     // bold run
const L = (text, href) => ({ text, href }); // link run

module.exports = [
  { type: 'name', text: 'Basant Kumar' },
  { type: 'tagline', text: 'Business & Data Analytics  |  Engineering Background' },
  { type: 'contact', runs: ['Celbridge, Co. Kildare, Ireland  ·  ', L('basantsingh607@gmail.com', 'mailto:basantsingh607@gmail.com'), '  ·  ',
    L('Portfolio', 'https://basant-kumar.netlify.app/'), '  ·  ', L('LinkedIn', 'https://www.linkedin.com/in/basantsingh-/'), '  ·  ', L('GitHub', 'https://github.com/basant-kumarr')] },

  { type: 'heading', text: 'Profile' },
  { type: 'para', runs: ['Business and data analytics graduate (MSc, Maynooth University) with an electronics and telecommunication engineering degree. I approach business problems through structured analytical thinking, defensible methodology, source-data validation and clear communication. For an employer, that means analysis that starts from the decision to be made, checks its inputs before drawing conclusions, separates what is measured from what is modelled, and is explained plainly to non-specialists. Project work: demand forecasting in R, an explainable fraud-detection model in Python, and comparative policy evidence for a client engagement with Age Friendly Ireland.'] }, // ID-POSITIONING

  { type: 'heading', text: 'Education' },
  { type: 'entry', title: 'MSc Business Analytics', right: '2024 – 2026', sub: 'Maynooth University, Ireland  ·  Awarded 14 October 2026' }, // EDU-MSC
  { type: 'entry', title: 'BEng Electronics & Telecommunication Engineering', right: '2016 – 2020', sub: 'Savitribai Phule Pune University, India' }, // EDU-BENG
  { type: 'bullet', runs: ['Final-year team project: Swarm Drone Coordination (see Projects).'] }, // PRJ-SWARM
  { type: 'bullet', runs: ['Head of the Electronics Engineering Association in the third year.'] }, // LEAD-EEA

  { type: 'heading', text: 'Research Experience' },
  { type: 'entry', title: 'Graduate Research Assistant, Maynooth University', right: 'During MSc', sub: 'Kildare, Ireland  ·  Research support' }, // EXP-MU-GRA
  { type: 'bullet', runs: ['Quality assurance of research interview transcripts: checked each transcript against its source for accuracy and completeness, so the qualitative analysis rested on a faithful record.'] }, // EXP-MU-QA

  { type: 'heading', text: 'Selected Projects' },
  { type: 'entry', title: 'Sales Demand Forecasting: ARIMA vs Prophet', right: '', sub: 'R  ·  forecast, prophet, dplyr, ggplot2' }, // PRJ-SALES
  { type: 'bullet', runs: ['Compared Auto ARIMA and Prophet on product sales data, with stationarity testing and rolling-window validation scored on RMSE, MAE and MAPE.'] },
  { type: 'bullet', runs: ['Qualitative finding: Prophet suited strongly seasonal series with holiday effects; ARIMA suited stationary, trend-driven series. The original error tables are not published, so no accuracy figures are claimed.'] },
  { type: 'entry', title: 'Housing Accessibility: client project for Age Friendly Ireland', right: '', sub: 'MSc team of four  ·  CSO Census 2022 (F4006), CSO population projections (PEC19, M2), Eurostat' }, // PRJ-AFI
  { type: 'bullet', runs: [B('My contribution: '), 'the comparative evidence base, from global and EU evidence through Australia, Sweden and Denmark to Ireland, and the alignment of the Census Q15(c) definition with Eurostat measures so the countries were compared on a consistent basis.'] }, // AFI-CONTRIB-COMP
  { type: 'bullet', runs: ['Wrote my individual consulting report (MI6274) and published the project dashboard, The Rising Step.'] }, // AFI-REPORT, AFI-DASH
  { type: 'bullet', runs: ['Team result: households with a member reporting difficulty in basic physical activities, modelled at 16.94% in 2022 and projected at 22.35% by 2050; five policy recommendations presented to the client.'] }, // AFI-SHARES, AFI-RECS
  { type: 'entry', title: 'Fraud Detection: explainable XGBoost model', right: '', sub: 'MSc team project, module MI6228  ·  Python, XGBoost, GridSearchCV, SHAP, scikit-learn, Gradio' }, // PRJ-FRAUD
  { type: 'bullet', runs: [B('My contribution: '), 'behavioural features (spend deviation from the cardholder average, distance to merchant, a card-not-present proxy), XGBoost tuning with a precision-first threshold, SHAP analysis and a Gradio demo.'] }, // FR-CONTRIB
  { type: 'bullet', runs: ['Team evaluation on a 166,716-transaction hold-out set of public synthetic data: 496 of 644 frauds caught, against 59 for a logistic regression baseline, with 11 false alerts.'] }, // FR-COUNTS
  { type: 'entry', title: 'BeBeyond: AI fitness and nutrition platform', right: '', sub: 'Personal product, private build, in development  ·  React Native, Expo, TypeScript, FastAPI, PostgreSQL, Three.js' }, // PRJ-BEB
  { type: 'bullet', runs: ['Designing and building a mobile app and API in which rule-based engines, not a language model, calculate every training and nutrition target, and each recommendation carries its explanation. In development; not yet released.'] },
  { type: 'entry', title: 'Swarm Drone Coordination System', right: '2018 – 2020', sub: 'BEng final-year team project  ·  Arduino, GPS, gyroscope, RF modules' }, // PRJ-SWARM
  { type: 'bullet', runs: ['Qualifier in the DST & Texas Instruments India Innovation Challenge Design Contest 2018, anchored by IIM Bangalore.'] }, // PRJ-SWARM-IIC
  { type: 'bullet', runs: ['Two-drone coordination prototype for disaster response, exploring supply delivery and search-and-rescue support.'] },

  { type: 'heading', text: 'Skills' },
  { type: 'labelled', label: 'Analysis', text: 'Python (pandas, scikit-learn) and R (forecast, prophet, ggplot2), used in the projects above; SQL, Tableau and spreadsheets through the Google Data Analytics certificate' }, // SK-*
  { type: 'labelled', label: 'Modelling', text: 'XGBoost, SHAP, model evaluation, time-series forecasting (ARIMA, Prophet)' },
  { type: 'labelled', label: 'Business analysis', text: 'problem framing, stakeholder communication, policy benchmarking, process improvement, project management' },
  { type: 'labelled', label: 'Engineering', text: 'FastAPI, PostgreSQL, React Native, TypeScript, Git and GitHub, Arduino' },

  { type: 'heading', text: 'Certifications' },
  { type: 'cert', title: 'Google Data Analytics Professional Certificate (eight courses)', right: 'Google, January 2024' }, // CERT-GDA
  { type: 'cert', title: 'Google Project Management Professional Certificate (six courses)', right: 'Google, June 2022' }, // CERT-GPM
  { type: 'labelled', label: 'Courses', text: 'AI For Everyone, DeepLearning.AI (2023) · Six Sigma Principles, University System of Georgia (2023) · Supply Chain Management Strategy, Rutgers (2022) · Programming for Everybody (Python), University of Michigan (2019)' }, // CERT-COURSES

];
