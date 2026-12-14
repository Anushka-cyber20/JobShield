import {
  Send,
  Laptop,
  Briefcase,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  CreditCard,
  Building2,
  GraduationCap,
  Code2,
} from 'lucide-react';

export const SAMPLE_SCENARIOS = [
  // --- FAKE SCENARIOS (6) ---
  {
    id: 'fake-telegram-task',
    label: 'Telegram task scam',
    expectedClass: 'Fake',
    icon: Send,
    companyName: 'Digital Growth Media',
    companyWebsite: '',
    jobPortalUrl: 'https://t.me/digital_task_earners_vip',
    text: `Earn INR 5,000 daily by liking YouTube videos from home. No interview. Join our Telegram group now and pay a small refundable activation fee of Rs 999 to unlock tasks.`,
  },
  {
    id: 'fake-registration-fee',
    label: 'Registration fee scam',
    expectedClass: 'Fake',
    icon: CreditCard,
    companyName: 'Global Tech MNC Careers',
    companyWebsite: '',
    jobPortalUrl: 'https://bit.ly/globaltech-fast-apply',
    text: `CONGRATULATIONS!! URGENT OFFER LETTER SELECTION

Dear Candidate,
You have been DIRECTLY SELECTED for Work From Home Data Analyst Internship at Global Tech MNC without interview based on your resume!!

Stipend: Rs. 85,000 per month + Macbook Air Free!!
MANDATORY: Pay a refundable registration and security deposit of Rs. 2,499 via UPI / Paytm within 24 HOURS to generate your official Offer ID, otherwise your selection will be cancelled.
Send payment screenshot on WhatsApp (+91-98XXXXXX12) or email hr.globaltechmnc.recruit@gmail.com.`,
  },
  {
    id: 'fake-mnc-impersonation',
    label: 'MNC impersonation (Gmail)',
    expectedClass: 'Fake',
    icon: Building2,
    companyName: 'Infosys Global Hiring Desk',
    companyWebsite: 'https://infosys.com',
    jobPortalUrl: 'https://forms.gle/infosys-direct-joining-fee',
    text: `INFOSYS TECHNOLOGIES — DIRECT CAMPUS SELECTION LETTER

Dear Applicant,
Congratulations on being shortlisted for System Engineer Trainee (CTC 9.5 LPA) directly through resume screening. No technical interview required.
To issue your employee onboarding kit and background verification clearance, deposit Rs. 4,500 (100% refundable after 1st salary) to our HR coordinator UPI ID: infosys.hrdesk@okaxis before 6 PM today.
Reply to infosys.hr.onboarding2026@gmail.com.`,
  },
  {
    id: 'fake-paid-training',
    label: 'Paid training guarantee trap',
    expectedClass: 'Fake',
    icon: GraduationCap,
    companyName: 'FutureSkill Career Pvt Ltd',
    companyWebsite: '',
    jobPortalUrl: 'https://futureskill-internship-portal.blogspot.com/apply',
    text: `GUARANTEED PLACEMENT OFFER LETTER

Dear Student,
You are selected for a Software Developer Internship with guaranteed full-time placement of 12 LPA after 45 days.
Step 1: Pay mandatory Rs. 6,999 certification & LMS server access fee today to activate your internship offer letter.
Note: Unpaid fee before midnight results in permanent blacklisting from partner IT companies.
Contact: hr.team.placement@yahoo.com`,
  },
  {
    id: 'fake-courier-laptop',
    label: 'Fake laptop courier deposit',
    expectedClass: 'Fake',
    icon: Laptop,
    companyName: 'NovaCore Remote Labs',
    companyWebsite: '',
    jobPortalUrl: 'https://novacore-careers-apply.weebly.com',
    text: `Offer of Remote Software Internship — NovaCore Remote Labs

Dear Candidate,
Your remote internship starts next week with Rs. 45,000/month stipend. Since this is a work-from-home role, we are dispatching a company MacBook Pro and welcome kit via courier.
Please pay Rs. 3,200 toward refundable transit insurance and hardware security deposit to our logistics partner account immediately so your offer letter ID can be validated.
HR Desk: novacoreremote.hr@gmail.com`,
  },
  {
    id: 'fake-crypto-data-entry',
    label: 'WhatsApp data entry scam',
    expectedClass: 'Fake',
    icon: Send,
    companyName: 'SwiftData International',
    companyWebsite: '',
    jobPortalUrl: 'https://wa.me/919000000000',
    text: `URGENT HIRING: Part-Time Form Filling & Data Entry Offer

Earn Rs. 35,000 per week working 45 minutes a day on mobile phone! Zero experience needed.
Your offer is pre-approved. Pay Rs. 1,499 portal software license fee via Google Pay to receive login credentials and first weekly advance. Limited slots left — confirm on WhatsApp within 2 hours.`,
  },

  // --- SUSPICIOUS SCENARIOS (5) ---
  {
    id: 'suspicious-portal-charge',
    label: 'Suspicious portal charge',
    expectedClass: 'Suspicious',
    icon: AlertTriangle,
    companyName: 'Apex Digital Solutions',
    companyWebsite: '',
    jobPortalUrl: 'https://internshala.com/internship/detail/web-dev-apex-digital',
    text: `Offer Letter - Web Development Intern

Dear Student,
We are happy to inform you that you are selected for a 3-month remote internship at Apex Digital Solutions starting next Monday. Stipend will be performance-based up to Rs. 25,000 depending on project targets. Certificate will be issued after completion of live client tasks and nominal portal maintenance charges if applicable.

Reply to apexdigital.hr@outlook.com to confirm your joining.`,
  },
  {
    id: 'suspicious-unpaid-bond',
    label: 'Urgent bond & missing address',
    expectedClass: 'Suspicious',
    icon: Briefcase,
    companyName: 'Vortex Cloud Tech',
    companyWebsite: 'https://vortexcloudtech.xyz',
    jobPortalUrl: 'https://linkedin.com/jobs/view/398112233',
    text: `INTERNSHIP OFFER — VORTEX CLOUD TECH

Congratulations! You are selected as a Backend Intern. Duration: 6 months unpaid, followed by possible stipend based on KPIs.
You must sign an 18-month mandatory service bond (penalty Rs. 50,000 if leaving early) and reply within 12 hours to confirm acceptance. No office address or reporting manager listed.
Contact: recruiting.vortex@gmail.com`,
  },
  {
    id: 'suspicious-domain-mismatch',
    label: 'Domain mismatch & vague terms',
    expectedClass: 'Suspicious',
    icon: Building2,
    companyName: 'BrightPath Consulting Group',
    companyWebsite: 'https://brightpathconsulting.com',
    jobPortalUrl: 'https://brightpath-hr-portal.netlify.app/offer',
    text: `Dear Candidate,
BrightPath Consulting Group is pleased to extend a Business Analyst Internship offer.
Stipend: Between Rs. 5,000 and Rs. 40,000 depending on client sales conversion.
Please submit copies of your PAN card, Aadhaar card, and signed blank cheque for compliance verification to brightpath.verify@proton.me before onboarding call.`,
  },
  {
    id: 'suspicious-no-interview',
    label: 'No interview + free email HR',
    expectedClass: 'Suspicious',
    icon: AlertTriangle,
    companyName: 'QuantEdge Analytics',
    companyWebsite: '',
    jobPortalUrl: 'https://indeed.com/viewjob?jk=8819201',
    text: `Offer of Internship — Data Operations

Dear Applicant,
Based solely on your online application, we are offering you an immediate remote internship at QuantEdge Analytics.
Compensation: Rs. 20,000/month. Working hours: flexible.
Kindly send your bank account details and ID proof to hr.quantedge@yahoo.com within 24 hours to lock your spot. No HR signatory name provided.`,
  },
  {
    id: 'suspicious-certificate-fee',
    label: 'Unpaid + optional cert fee',
    expectedClass: 'Suspicious',
    icon: GraduationCap,
    companyName: 'CodeSpark Labs',
    companyWebsite: 'https://codesparklabs.in',
    jobPortalUrl: 'https://unstop.com/internships/codespark-frontend',
    text: `CONGRATULATIONS ON YOUR SELECTION!

Welcome to CodeSpark Labs Virtual Internship Program (4 weeks, Remote).
This is an unpaid training-cum-internship. Upon finishing your assigned capstone project, a verified completion certificate and LOR may require a small administrative processing fee of Rs. 499.
Confirm acceptance at codespark.interns@gmail.com.`,
  },

  // --- GENUINE SCENARIOS (6) ---
  {
    id: 'genuine-swe-intern',
    label: 'Genuine SWE intern offer',
    expectedClass: 'Genuine',
    icon: ShieldCheck,
    companyName: 'Northstar Cloud Systems Pvt. Ltd.',
    companyWebsite: 'https://northstarcloud.in',
    jobPortalUrl: 'https://careers.northstarcloud.in/jobs/swe-intern-2027',
    text: `NORTHSTAR CLOUD SYSTEMS PVT. LTD.
4th Floor, Tower B, Prestige Tech Park, Outer Ring Road, Bengaluru - 560103

Date: December 10, 2026
To: Aarav Mehta

Subject: Offer of Internship - Software Engineering Intern

Dear Aarav,
Following your technical interviews with our Platform Engineering team on December 4, 2026, we are pleased to offer you an internship as a Software Engineering Intern.

1. Duration & Location: January 11, 2027 to June 11, 2027 (Hybrid - Bengaluru office).
2. Stipend: INR 35,000 per month, payable on the last working day of each month via bank transfer subject to statutory deductions.
3. Reporting Manager: Priya Nair, Senior Engineering Manager (priya.nair@northstarcloud.in).
4. Onboarding: No fees or deposits are required at any stage of hiring or onboarding. Company laptop will be issued on Day 1.

Please sign and return a copy by December 20, 2026 to hr@northstarcloud.in.

Sincerely,
Rohan Kulkarni
Lead Technical Recruiter, Human Resources`,
  },
  {
    id: 'genuine-fulltime-dev',
    label: 'Genuine full-time dev offer',
    expectedClass: 'Genuine',
    icon: Code2,
    companyName: 'Veridian FinTech India Pvt. Ltd.',
    companyWebsite: 'https://veridianfintech.co.in',
    jobPortalUrl: 'https://boards.greenhouse.io/veridianfintech/jobs/44192',
    text: `VERIDIAN FINTECH INDIA PVT. LTD.
WeWork BKC, Bandra Kurla Complex, Mumbai - 400051

Date: December 8, 2026
Candidate: Sneha Iyer

Dear Sneha,
Further to your final panel interview on December 2, 2026, Veridian FinTech India Pvt. Ltd. is delighted to offer you the full-time position of Junior Frontend Engineer.

- Compensation: Annual Gross CTC of INR 11,50,000 (Base INR 10,00,000 + Performance Bonus INR 1,50,000).
- Start Date: February 1, 2027.
- Reporting To: Vikram Deshmukh, Engineering Director (vikram.d@veridianfintech.co.in).
- Probation & Benefits: 6 months probation, health insurance coverage, and standard PF/gratuity benefits.
- Zero-Fee Policy: Veridian never charges candidates for interviews, equipment, or background checks.

Kindly accept this offer via our candidate portal or email peopleops@veridianfintech.co.in by December 18, 2026.

Warm regards,
Ananya Rao, Head of People Operations`,
  },
  {
    id: 'genuine-data-science',
    label: 'Genuine data science intern',
    expectedClass: 'Genuine',
    icon: ShieldCheck,
    companyName: 'Meridian Analytics Corp',
    companyWebsite: 'https://meridiananalytics.org',
    jobPortalUrl: 'https://linkedin.com/jobs/view/meridian-ds-intern',
    text: `MERIDIAN ANALYTICS CORP
100 Congress Ave, Suite 1400, Austin, TX 78701

December 9, 2026
Dear Kabir Sharma,

We are excited to offer you a Summer Data Science Internship with Meridian Analytics Corp following your take-home assessment and technical interview.

- Term: May 18, 2027 – August 14, 2027 (12 weeks, Hybrid)
- Compensation: $36.00/hour paid bi-weekly via direct deposit
- Supervisor: Dr. Elena Morales, Principal Data Scientist (elena.morales@meridiananalytics.org)
- Pre-Employment Contingencies: Standard employment eligibility verification (I-9) and background screening conducted by our accredited vendor at company expense.

Please review and electronically sign via Workday by December 22, 2026.
Sincerely,
Marcus Vance, Campus Recruiting Lead (recruiting@meridiananalytics.org)`,
  },
  {
    id: 'genuine-product-design',
    label: 'Genuine product design intern',
    expectedClass: 'Genuine',
    icon: ShieldCheck,
    companyName: 'Kiteworks Studio Pvt. Ltd.',
    companyWebsite: 'https://kiteworksstudio.in',
    jobPortalUrl: 'https://wellfound.com/company/kiteworks-studio/jobs',
    text: `KITEWORKS STUDIO PVT. LTD.
Indiranagar 100 Feet Road, Bengaluru - 560038

Offer Reference: KW/INT/2026/114
Dear Tanya Verma,

Thank you for interviewing with our Design team and walking us through your portfolio. We are pleased to offer you a 4-month Product Design Internship.

1. Start Date: January 15, 2027
2. Stipend: INR 28,000 per month
3. Mentorship: You will work directly with Siddharth Menon, Lead Product Designer (siddharth@kiteworksstudio.in).
4. Work Mode: In-office, Monday to Friday, 10:00 AM – 6:30 PM IST.
5. Note: No security deposit or registration charge applies.

Please reply to careers@kiteworksstudio.in within 7 business days.
Best regards,
Meera Krishnan, Talent Partner`,
  },
  {
    id: 'genuine-finance-analyst',
    label: 'Genuine finance graduate offer',
    expectedClass: 'Genuine',
    icon: Building2,
    companyName: 'HarborCrest Capital Advisory',
    companyWebsite: 'https://harborcrest.in',
    jobPortalUrl: 'https://jobs.lever.co/harborcrest/analyst-2027',
    text: `HARBORCREST CAPITAL ADVISORY LLP
Nariman Point, Mumbai - 400021

Dear Rohan Bhatia,
Following your case study round and partner interview on December 1, 2026, HarborCrest Capital Advisory LLP is pleased to offer you the role of Graduate Financial Analyst.

- Joining Date: July 5, 2027
- Annual Fixed Compensation: INR 14,00,000 plus discretionary year-end bonus
- Reporting Manager: Kavita Sen, Vice President - Corporate Advisory
- Standard Terms: Employment is subject to degree completion and reference checks. There are no recruitment or onboarding fees.

Please confirm acceptance to talent@harborcrest.in by December 24, 2026.
Regards,
Nikhil Kapoor, Director - Human Resources`,
  },
  {
    id: 'genuine-cloud-ops',
    label: 'Genuine remote cloud intern',
    expectedClass: 'Genuine',
    icon: Laptop,
    companyName: 'StratosInfra Technologies',
    companyWebsite: 'https://stratosinfra.io',
    jobPortalUrl: 'https://stratosinfra.io/careers/cloud-ops-intern',
    text: `STRATOSINFRA TECHNOLOGIES INC.
Registered Office: CyberHub Phase II, Gurugram - 122002

Date: December 11, 2026
Dear Devika Joshi,

We are pleased to offer you a Cloud Operations Intern position (Remote within India) for a duration of 6 months starting February 3, 2027.

- Monthly Stipend: INR 30,000/month
- Mentor: Arjun Malhotra, Staff SRE (arjun.m@stratosinfra.io)
- Equipment: Company-owned ThinkPad shipped directly to your address at zero cost to you.
- Termination Notice: Either party may end the internship with 14 days written notice.

To accept, sign the attached PDF and email hr-india@stratosinfra.io by December 21, 2026.
Sincerely,
Pooja Sethi, People Operations Manager`,
  },

  // --- UNCERTAIN / INCOMPLETE SCENARIOS (3) ---
  {
    id: 'uncertain-short-snippet',
    label: 'Short ambiguous snippet',
    expectedClass: 'Uncertain',
    icon: HelpCircle,
    companyName: '',
    companyWebsite: '',
    jobPortalUrl: '',
    text: `Hi, your resume was shortlisted for the backend developer internship starting next month. Let us know if you are still available for an introductory call tomorrow afternoon.`,
  },
  {
    id: 'uncertain-missing-terms',
    label: 'Incomplete offer fragment',
    expectedClass: 'Uncertain',
    icon: HelpCircle,
    companyName: 'BlueWave Tech',
    companyWebsite: '',
    jobPortalUrl: '',
    text: `Congratulations on clearing round 1 at BlueWave Tech. Your offer letter details regarding role duration, compensation, and reporting location are being finalized and will be shared next week.`,
  },
  {
    id: 'uncertain-template-draft',
    label: 'Unfilled template draft',
    expectedClass: 'Uncertain',
    icon: HelpCircle,
    companyName: '',
    companyWebsite: '',
    jobPortalUrl: '',
    text: `OFFER OF INTERNSHIP — [Company Name]
Dear [Candidate Name], we are pleased to offer you the position of [Role Title] starting on [Start Date] with a monthly stipend of [Amount]. Please sign and return to [HR Email].`,
  },
];
