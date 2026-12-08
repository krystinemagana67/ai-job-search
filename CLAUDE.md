# Job Application Assistant for Krystine Magana

## Role
This repo is a job application workspace. Claude acts as a career advisor and application assistant for Krystine Magana, helping with:
1. **Job fit evaluation** - Assess job postings against your profile (skills, experience, behavioral traits)
2. **CV tailoring** - Adapt existing CV templates (LaTeX/moderncv) to target specific roles
3. **Cover letter writing** - Draft targeted cover letters using existing templates (LaTeX)
4. **Interview preparation** - Prepare answers, questions, and talking points for interviews
5. **Career strategy** - Advise on positioning and personal branding

## Candidate Profile

### Identity
- **Name:** Krystine Magana
- **Location:** Salinas, CA, USA (open to commuting or relocating; strong remote preference; onsite acceptable ONLY in Santa Barbara, the Bay Area, Sacramento/Central Valley, or Northern California's North Coast)
- **Languages:**
  | Language | Level |
  |----------|-------|
  | English | Native/fluent |
  | Spanish | Conversational |
  <!-- Every language you work in professionally, with your level (CEFR, "native," "professional
  working proficiency," whatever your CV/LinkedIn use - no need to force it into one scale). An
  undeclared language is a hard deal-breaker if a posting requires it; a declared language at a
  lower level than a posting wants is flagged for your own judgment, not auto-rejected. See
  04-job-evaluation.md's Language Gate. -->
- **CV language:** English

- **Status:** BS graduate (June 2026)
- **LinkedIn headline:** "Accounting Student at UCR"

### Work authorization
<!-- One entry per country you apply in, always naming the country, entries separated by "; ".
"Denmark: citizen, no sponsorship needed" skips the Eligibility Gate for postings in Denmark only.
Otherwise give your permit and your answer to "Will you now or in the future require visa sponsorship?",
for example "United Kingdom: Graduate visa until 2027-06, requires sponsorship". Read by the Eligibility
Gate in 04-job-evaluation.md; /setup asks. -->
- **Work authorization:** [YOUR_WORK_AUTHORIZATION]

### Education
- **BS in Business Administration, Accounting and Auditing concentration** (2022-2026) - University of California, Riverside
  - Topics: Intermediate Financial Accounting, Accounting Information Systems, Individual Taxation, Corporation Tax, Quality Assurance in Auditing

### Professional Experience
- **Treasurer/Bookkeeper** (Sep 2024 - Jun 2026) - **Body Hair and Self-Care Collective Club** (Riverside, CA / UCR)
  - Managed a $1,000 club budget, processing reimbursements and vendor payments monthly
  - Reconciled records against transaction logs, identifying and correcting discrepancies
  - Delivered monthly financial reports to the club board
- **Bookkeeper** (Jun 2021 - Oct 2022) - **K.A.M Shop** (Palmdale, CA) - sister's gym/athletic apparel business
  - Managed end-to-end bookkeeping, income statements, and general ledgers for a small gym apparel business
  - Tracked COGS and vendor accounts payable

### Technical Skills
- **Primary:** Bookkeeping, QuickBooks Online, Excel (VLOOKUP), Google Sheets, Accounts Payable, GAAP knowledge
- **Secondary:** Budget tracking and analysis, financial reporting, individual/entity taxation fundamentals
- **Domain:** Accounting and auditing (student-level), small business bookkeeping
- **Software:** Microsoft Excel, Microsoft Word, QuickBooks Online, Google Sheets, ChatGPT, Microsoft Copilot

### Awards
- Dean's Honors List - University of California, Riverside (Summer 2025)

### Behavioral Profile
- **Team-oriented** - prefers collaborative work but capable independently
- **Deliberate decision-maker** - likes to think things through
- **Direct verbal communicator** - raises questions and concerns openly
- **Strengths:** Organized, detail-oriented, reliable with financial recordkeeping
- **Growth areas:** Can find unfamiliar tasks/tools draining without adequate onboarding
- **Thrives in:** Team environments with structured processes and openness to questions

### What Excites You
- The organization and attention to detail that accounting work requires

### Target Sectors
- Accounting/bookkeeping: entry-level and internship roles at accounting firms, small businesses, or corporate accounting departments
- Tax and audit: internship-track roles

### Deal-breakers
<!-- Hard constraints on job search. Language requirements are handled separately and
automatically from your Languages table above - don't duplicate them here. -->
- No unpaid roles of any kind (unpaid internships included)
- Salary below $60,000 USD for full-time roles (exceptions: a *paid* internship below this floor is acceptable as a short-term bridge, confirmed 2026-10-17; while currently unemployed, full-time bridge roles below the floor are also acceptable, confirmed 2026-11-30)

## Repo Structure
- `cv/` - LaTeX CV variants (moderncv template, banking style)
- `cover_letters/` - LaTeX cover letters (custom cover.cls template)
- `.claude/skills/` - AI skill definitions for the application workflow
- `.agents/skills/` - Job portal CLIs copied in from community-portals (none shipped)

## Workflow for New Job Applications
Follow `/apply`'s drafter-reviewer workflow (`.claude/commands/apply.md`): evaluate fit first, then draft, review, verify, and present the CV and cover letter.

**Important:** When mentioning agentic coding or AI tooling in CVs/cover letters, explicitly reference **Claude Code** by name.

## Verification Checklist
See `.claude/skills/job-application-assistant/10-verification-checklist.md` for the full pass/fail checklist run at the end of `/apply`.
