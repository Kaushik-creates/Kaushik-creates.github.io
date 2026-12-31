import {
  CORPORATE_ANALYZER_GITHUB,
  CORPORATE_ANALYZER_IMG,
  EMAIL_ADDRESS,
  GITHUB_URL,
  HERO_PORTRAIT_URL,
  LINKEDIN_URL,
  MRP_PDF_URL,
  RESUME_URL,
  RETAIL_MIS_IMG,
  RETAIL_TRANSACTION_GITHUB,
  RETAIL_TRANSACTION_IMG,
} from '../config/portfolioConfig';
import { PortfolioBundle } from '../types/portfolio';

export const CERTIFICATIONS = [
  { title: 'Python Micro Course', issuer: 'SkillCourse', date: 'Nov 2026' },
  { title: 'Power BI Micro Course', issuer: 'SkillCourse', date: 'Oct 2026' },
  { title: 'Certificate of Completion — Power Query', issuer: 'SkillCourse', date: 'Sep 2026' },
  { title: 'Business Analysis Basics', issuer: 'Simplilearn', date: 'Aug 2026' },
  { title: 'Microsoft Excel: Beginner to Advanced', issuer: 'SkillCourse', date: 'Jul 2026' },
];

export const ACHIEVEMENTS = [
  {
    title: 'Participant — Prakalp 7th International Internship & Project Competition',
    org: 'International Competition',
    date: 'Nov 2026',
  },
  {
    title: 'Lead Audio & Video Coordinator — College Annual Event',
    org: 'IPS Academy, Indore',
    date: 'Feb 2026',
  },
];

export const SERVICES = [
  {
    index: '01',
    title: 'Data Analysis & Cleaning',
    description:
      'Transforming raw, multi-sheet CSV and Excel datasets into reliable, structured models using Python (Pandas, NumPy), Power Query, and statistical methods.',
    deliverables: 'EDA · Data Hygiene · KPI Modeling',
  },
  {
    index: '02',
    title: 'BI Dashboards & MIS Reporting',
    description:
      'Designing interactive Power BI and Excel MIS dashboards with slicers, trend lines, regional breakdowns, and automated reporting suites for faster decisions.',
    deliverables: 'Power BI · Excel MIS · Automation',
  },
  {
    index: '03',
    title: 'Business & Research Analytics',
    description:
      'Gathering requirements, running structured primary surveys, testing hypotheses, and synthesizing findings into clear executive presentations and recommendations.',
    deliverables: 'Survey Design · Hypothesis Testing · Insights',
  },
];

export const DEFAULT_PORTFOLIO: PortfolioBundle = {
  profile: {
    fullName: 'Kaushik Jain',
    headline: 'Aspiring Business Analyst',
    bio: 'MBA Enthusiast focused on Business Analytics, with a strong interest in using data to understand business problems and support better decision-making. Looking to begin my career in an analytical role where I can apply my skills in Data Analysis, Microsoft Excel, Business Intelligence, and Statistical Analysis to turn data into actionable insights.',
    location: 'Sagar / Indore, Madhya Pradesh',
    availability: 'Aspiring Business Analyst · MBA 2025–27',
    heroImageUrl: HERO_PORTRAIT_URL,
    heroImageAlt: 'Kaushik Jain looking sideways in three-quarters corporate portrait against warm terracotta backdrop',
    publicEmail: EMAIL_ADDRESS,
    githubUrl: GITHUB_URL,
    linkedinUrl: LINKEDIN_URL,
    websiteUrl: RESUME_URL,
    metricOneValue: '',
    metricOneLabel: '',
    metricTwoValue: '04',
    metricTwoLabel: 'Analytics & Research Projects',
    metricThreeValue: '05',
    metricThreeLabel: 'Industry Certifications',
    isPublic: true,
  },
  projects: [
    {
      id: 'proj-mrp-research',
      title: 'Major Research Project: Personal Budgeting & Financial Stress',
      category: 'Research',
      year: 'Nov 2026',
      role: 'MBA Research · IPS Academy, IBMR',
      summary:
        '38-page primary survey study (N = 52) examining how personal budgeting habits, allowance bands, and living arrangements relate to financial stress among college students in Indore.',
      details:
        'Submitted to Devi Ahilya University, Indore (MBA FT, Batch 2025–27) under the guidance of Mr. Piyush Kumar Laad.\n\nCollected 52 complete, audited survey responses via Google Forms, cleaned and constructed composite scores in Microsoft Excel, tested hypotheses (H1 & H2), and visualized findings in Power BI. Key verified findings: 71.2% male / 28.8% female; 84.6% postgraduate; Mean Budgeting Score 2.94/5 (Median 3.00); Mean overall stress 5.94/10 with 30.8% reporting high stress (8–10); peak expense (32.7%) and stress (36.5%) occur in October–December; H1 supported (female mean stress 7.53 vs male 5.30); H2 (living arrangement vs budgeting) not supported.',
      highlights: [
        'Audited 52 complete primary responses with zero missing values or duplicates across 22 variables',
        'Identified October–December as the peak expense (32.7%) and peak financial stress (36.5%) quarter',
        'Supported H1: female students reported higher mean stress (7.53 vs 5.30) despite similar budgeting scores (2.96 vs 2.94)',
        'Delivered evidence-based recommendations for students and institutional wellness workshops',
      ],
      technologies: ['Survey Research', 'Microsoft Excel', 'Power BI', 'Statistical Analysis', 'Hypothesis Testing'],
      imageUrl: '',
      liveUrl: MRP_PDF_URL,
      repoUrl: '',
      featured: true,
      sortOrder: 0,
    },
    {
      id: 'proj-corporate-data-analyzer',
      title: 'Data Analyzer and Reporting Tool',
      category: 'Python & AI',
      year: 'Nov 2026',
      role: 'Creator & Developer',
      summary:
        'AI-assisted desktop application built with Python that reads CSV/Excel files, summarizes datasets, renders tables and charts, and exports reports as a packaged Windows .exe.',
      details:
        'Designed to eliminate repetitive manual spreadsheet cleaning and ad-hoc aggregation for business users. The interactive desktop GUI lets users browse local files, view dataset metadata (row/column counts and column headings), group by any dimension, apply aggregations (sum, mean, average, max, min, count, median), visualize charts, and export cleanly to Excel (.xlsx), CSV, or PNG formats.',
      highlights: [
        'Built AI (LLM) assisted desktop reporting suite reading CSV and Excel files end to end',
        'Added interactive Group By, aggregation selector (sum, mean, max, min, count, median), and instant table preview',
        'Packaged with Excel, CSV, and PNG exports as a standalone Windows .exe executable',
      ],
      technologies: ['Python', 'Pandas', 'NumPy', 'AI / LLM', 'GUI Automation'],
      imageUrl: CORPORATE_ANALYZER_IMG,
      liveUrl: CORPORATE_ANALYZER_GITHUB,
      repoUrl: CORPORATE_ANALYZER_GITHUB,
      featured: true,
      sortOrder: 1,
    },
    {
      id: 'proj-retail-transaction-dashboard',
      title: 'Retail Transaction Dashboard',
      category: 'Business Intelligence',
      year: 'Oct 2026',
      role: 'BI Developer · Power BI',
      summary:
        'Cleaned and modeled 8,045 retail transactions from 15 countries using Power Query, paired with trend, map, and funnel visuals and interactive KPI slicers.',
      details:
        'Built an end-to-end Business Intelligence dashboard transforming raw multi-country transaction logs into a structured star schema via Power Query. Enables stakeholders to slice regional sales, inspect customer buying behavior across geographies, and track performance trends through cohesive KPI cards, geographic maps, and funnel charts.',
      highlights: [
        'Cleaned and modeled 8,045 retail transaction records spanning 15 countries in Power Query',
        'Built interactive trend lines, geographic map visuals, and sales conversion funnel charts',
        'Added responsive KPI slicers to compare regional revenue and customer behavior instantaneously',
      ],
      technologies: ['Power BI', 'Power Query', 'Data Modeling', 'KPI Slicers', 'DAX'],
      imageUrl: RETAIL_TRANSACTION_IMG,
      liveUrl: RETAIL_TRANSACTION_GITHUB,
      repoUrl: RETAIL_TRANSACTION_GITHUB,
      featured: false,
      sortOrder: 2,
    },
    {
      id: 'proj-sales-profit-mis',
      title: 'Sales and Profit MIS Dashboard',
      category: 'Business Intelligence',
      year: 'Sep 2026',
      role: 'MIS Analyst · Microsoft Excel',
      summary:
        'Cleaned, organized, and analyzed 8,000+ retail orders across 15 European countries (2018–2021) to track profit, sub-category performance, and regional trends.',
      details:
        'Created a dynamic executive Excel MIS dashboard with country slicers covering Austria through the United Kingdom, rank-adjustable Top/Bottom States tables, Top Sub Categories profit breakdown (Art, Bookcases, Chairs, Copiers, Machines, Phones, Storage), and Year/Quarter profit growth share tracking from 8.21% (2018) to 56.90% (2021).',
      highlights: [
        'Analyzed 8,000+ retail orders across 15 European markets spanning 2018–2021',
        'Built country slicers, Top/Bottom state selectors, sub-category profit pie, and annual growth line chart',
        'Surfaced clear profit trajectory from 8.21% share in 2018 to 56.90% in 2021 (Norway view shown)',
      ],
      technologies: ['Microsoft Excel', 'Pivot Tables', 'MIS Reporting', 'Slicers', 'Data Visualization'],
      imageUrl: RETAIL_MIS_IMG,
      liveUrl: '',
      repoUrl: '',
      featured: false,
      sortOrder: 3,
    },
  ],
  experiences: [
    {
      id: 'exp-share-india',
      role: 'Relationship Management Intern',
      organization: 'Share India Securities',
      location: 'India',
      period: 'May 2026 – Jun 2026',
      summary:
        'Supported retail investor advisory by evaluating risk profiles, market trends, and product performance data in Microsoft Excel.',
      highlights: [
        'Analyzed client risk profiles and financial data in Microsoft Excel to prepare mutual fund (SIP), equity, and insurance portfolio suggestions for retail investors',
        'Reviewed market trends and product performance data to support recommendations matched to client goals',
      ],
      sortOrder: 0,
    },
    {
      id: 'exp-dhaapps',
      role: 'Python & AI Data Science Intern',
      organization: 'DHAAPPS Edutech (OPC) Pvt. Ltd.',
      location: 'India',
      period: 'May 2024 – Jul 2024',
      summary:
        'Worked across the Python data preparation lifecycle and delivered automated reporting scripts using AI-assisted workflows.',
      highlights: [
        'Extracted, cleaned, and prepared data using Python (Pandas, NumPy, and file handling)',
        'Organized large datasets using slicing, grouping, and filtering operations',
        'Used AI tools to create GUI-based scripts for automated reporting and completed a data analysis capstone project',
      ],
      sortOrder: 1,
    },
  ],
  skills: [
    {
      id: 'skill-research',
      groupName: 'Data Research',
      description: 'End-to-end collection, auditing, and preparation of reliable analytical datasets.',
      items: ['Data Collection', 'Data Extraction', 'Data Cleaning', 'Survey Research', 'Data Auditing'],
      sortOrder: 0,
    },
    {
      id: 'skill-excel-reporting',
      groupName: 'Excel & Reporting',
      description: 'Executive MIS packs, interactive pivot dashboards, and automated data shaping.',
      items: ['Microsoft Excel', 'Power Query', 'MIS Reporting', 'Interactive Dashboards', 'Pivot Tables'],
      sortOrder: 1,
    },
    {
      id: 'skill-tools',
      groupName: 'Tools & Programming',
      description: 'Modern BI platforms, scripting tools, and foundational business software.',
      items: ['Power BI', 'Python (Pandas, NumPy)', 'Tally Prime (Basic)', 'AI-Assisted Scripts'],
      sortOrder: 2,
    },
    {
      id: 'skill-analysis',
      groupName: 'Business Analysis',
      description: 'Turning numbers into clear business cases, insights, and recommendations.',
      items: [
        'Exploratory Data Analysis',
        'Statistical Analysis',
        'Requirements Gathering',
        'Self-Directed Learning & Research',
      ],
      sortOrder: 3,
    },
  ],
  education: [
    {
      id: 'edu-mba',
      degree: 'Master of Business Administration (Finance & Business Analytics)',
      institution: 'IPS Academy, Indore',
      location: 'Indore, Madhya Pradesh',
      period: '2025 – 2027',
      notes: '73.9% · Affiliated to Devi Ahilya University, Indore. Major Research Project on Personal Budgeting & Financial Stress.',
      sortOrder: 0,
    },
    {
      id: 'edu-bcom',
      degree: 'Bachelor of Commerce (B.Com)',
      institution: 'BT Institute of Excellence, Sagar',
      location: 'Sagar, Madhya Pradesh',
      period: '2022 – 2025',
      notes: '68.95% · Built strong grounding in commerce, accounting, and quantitative business fundamentals.',
      sortOrder: 1,
    },
    {
      id: 'edu-12',
      degree: 'Class XII (CBSE)',
      institution: 'Deepak Memorial Academy, Sagar',
      location: 'Sagar, Madhya Pradesh',
      period: '2021 – 2022',
      notes: '87.4% · Recipient of Young Jaina Award for Meritorious Academic Performance.',
      sortOrder: 2,
    },
    {
      id: 'edu-10',
      degree: 'Class X (CBSE)',
      institution: 'Deepak Memorial Academy, Sagar',
      location: 'Sagar, Madhya Pradesh',
      period: '2019 – 2020',
      notes: '81.6%',
      sortOrder: 3,
    },
  ],
};
