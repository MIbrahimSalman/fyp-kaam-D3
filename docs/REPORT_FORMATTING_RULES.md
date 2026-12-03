# FAST-NUCES FYP Report: Complete Formatting Rules (Reviewer Checklist)

Purpose: a self-contained list of every formatting rule the Manzil (F26-104) report was built and checked against, so a reviewer (human or Claude agent) can audit **any** FYP report against the same standard.

Sources, in order of authority:

1. **[E]** Evaluator's formatting feedback, `Formatting Issues (1).docx` (repo root). These are the points the FYP committee marks.
2. **[T]** FAST template: `FYPFast/FastFyp.cls` (layout) and `FYPFast/main.tex` (instructions written inside the template).
3. **[S]** Sample-report conventions (ParkEase, JobLens, GeoSync, SynapSure, FictionGenie, Recruit Ease in `FYP Sample Reports/`).
4. **[M]** Rules the Manzil team added on top (`Manzil_FYP_Context.md` §36, §50.16–50.22; `Manzil_D2_Report/REVIEW_NOTES.md`; `D3_REPORT_FIXES.md`). Project-specific ones are marked *(Manzil only)* and should not be enforced on other reports.

---

## 1. File and Submission

| # | Rule | Src |
|---|---|---|
| 1.1 | File name follows the committee's naming convention: `<GroupID>_<Deliverable>_Report.pdf`, e.g. `F26-104_Deliverable-3_Report.pdf`. | E |
| 1.2 | The report follows the FAST template; no different chapters or headings invented in place of the template's. | E, T |
| 1.3 | No predefined/template placeholder text anywhere (e.g. "Write goals here", "This chapter is mandatory", red NOTE lines, example inventory-app text, "Example LR 1"), including **after** the references section. | E |
| 1.4 | No sentences that mention the template, the "sample report" or "reference report" ("following the sample report's format…"). | M |

## 2. Page Layout and Typography (from `FastFyp.cls`)

| # | Rule | Src |
|---|---|---|
| 2.1 | A4, portrait on **every** page. No landscape/rotated pages; wide content is wrapped, simplified or split. | T, M |
| 2.2 | Margins 1 inch (2.54 cm) top, bottom, left, right. Nothing (figures, tables, GUIs, code, URLs) crosses the margins. | T, E |
| 2.3 | Base font 11 pt, Times-style serif (`mathptmx`). | T |
| 2.4 | Line spacing 1.5 (`\setstretch{1.5}`) in body text. | T |
| 2.5 | Paragraph spacing 6 pt between paragraphs (`parskip`), **no first-line indent** (block paragraphs). Consistent everywhere. | T, E |
| 2.6 | Body text **justified**. | E |
| 2.7 | One-sided book layout. | T |

## 3. Page Headers and Page Numbers

| # | Rule | Src |
|---|---|---|
| 3.1 | Body pages: header shows **chapter name on the left** and **page number on the right**, with a 1 pt rule under the header. No footer rule. | T, E |
| 3.2 | Pages **before the Table of Contents** (title, blank page, declarations, abstract, executive summary) have **no header and no page number**. | E, T |
| 3.3 | Front matter (from ToC) uses roman page numbers; Chapter 1 starts at arabic page 1. | T |

## 4. Front Matter (order and content)

Required order: Title page → blank page → Anti-Plagiarism Declaration + Authors' Declaration (same page) → Abstract → Executive Summary → Table of Contents → List of Figures → List of Tables → Chapter 1.

| # | Rule | Src |
|---|---|---|
| 4.1 | **Title page:** NU logo top-left, FAST logo top-right; centred, bold, large university name ("National University of Computer and Emerging Sciences, Lahore"); central FAST crest; project title huge and bold; one row per student (Name, Roll No., BS(CS/DS/SE)); "Supervisor: Name"; "Final Year Project"; a **fixed** submission date (not `\today`). No extra labels (deliverable number, department line, unconfirmed IDs). | T, S, M |
| 4.2 | A blank page follows the title page. | T |
| 4.3 | **Anti-Plagiarism Declaration** present, heading centred, title of project in bold, the template declaration text, **date filled in**, and **Name + Signature for every student** (right-aligned block). | E, T |
| 4.4 | **Authors' Declaration** present and placed **below the anti-plagiarism block on the same page**, separated by a horizontal rule. Wrong placement is a marked error. | E, T |
| 4.5 | **Abstract**: on its own page, **one paragraph**, **50–125 words**, about half a page at most; states purpose, findings and conclusion without evaluating the work. | T, M |
| 4.6 | **Executive Summary**: own page, **one to two pages**, written for non-technical stakeholders/decision makers; must not repeat the abstract. | T, M |
| 4.7 | Abstract and Executive Summary headings are unnumbered (starred); this is the only place, besides ToC/LoF/LoT/Bibliography, where unnumbered headings are allowed. | M |

## 5. Table of Contents, List of Figures, List of Tables

| # | Rule | Src |
|---|---|---|
| 5.1 | ToC titled "Table of Contents" and starts on its own page. | T, M |
| 5.2 | ToC is auto-generated, correctly formatted, and contains **no "Error! Bookmark not defined."** or broken entries. | E |
| 5.3 | List of Figures and List of Tables each on a new page, correctly formatted (entries bold per the class), and each appears **as an entry in the ToC**. | E, T |
| 5.4 | Remove the List of Tables if the report has no tables; remove the List of Figures if it has no figures. | E, T |
| 5.5 | LoF/LoT entries must not run into the page number; long captions get a short list entry (`\caption[short]{long}`). | M |
| 5.6 | ToC depth: chapters, sections, subsections (tocdepth 2). | M |

## 6. Chapter Structure

| # | Rule | Src |
|---|---|---|
| 6.1 | Chapter heading form: "Chapter N  Title", bold, Large, left-aligned. | T |
| 6.2 | **Every chapter opens with an introduction paragraph** directly under the chapter heading (not a heading straight after it, not one line). | E, T |
| 6.3 | **Every chapter ends with a Conclusion** (a closing section/paragraph). | E, T |
| 6.4 | Chapter 1 (Introduction) is mandatory; its **last paragraph outlines the whole report, one line per chapter**. Sections: Purpose of this Document; Intended Audience; Definitions, Acronyms, and Abbreviations; Conclusion. | T, S |
| 6.5 | Chapter 2 Project Vision (mandatory): Problem Domain Overview; Problem Statement; Problem Elaboration; Goals and Objectives; Project Scope; Sustainable Development Goal (SDG); Constraints; Business Opportunity; Stakeholders Description/User Characteristics (with Stakeholders Summary; Key High-Level Goals and Problems of Stakeholders). 2.7–2.9 optional for research projects, compulsory for development projects. | T |
| 6.6 | Chapter 3 Literature Review/Related Work (mandatory): Definitions, Acronyms, and Abbreviations; Detailed Literature Review (categorised, with **real, appropriate subheadings**, not "Related Research Work 1"); Literature Review Summary Table; Conclusion. | T |
| 6.7 | Chapter 4 Software Requirement Specifications (compulsory for development, optional for research): List of Features; Functional Requirements; Quality Attributes; Non-Functional Requirements; Assumptions; Use Cases; Hardware and Software Requirements (Hardware / Software); Graphical User Interface; Database Design (ER Diagram, Data Dictionary); Risk Analysis. | T |
| 6.8 | Chapter 5 Proposed Approach and Methodology (compulsory for research). | T |
| 6.9 | Chapter 6 High-Level and Low-Level Design (compulsory for all): System Overview; Design Considerations (Assumptions and Dependencies, General Constraints, Goals and Guidelines, Development Methods); System Architecture (diagram compulsory) + Subsystem Architecture; Architectural Strategies; Domain Model/Class Diagram; Policies and Tactics. Strategy/policy subsections get **real names**, not "Strategy-1". | T |
| 6.10 | Chapter 7 Implementation and Test Cases: Implementation; Test Case Design and Description; Test Metrics; Conclusion. | T, S |
| 6.11 | Chapter 8 User Manual (compulsory for development projects). | T |
| 6.12 | Chapter 9 Experimental Results and Discussion (compulsory for research): results tables + plain-English discussion; ends with Discussion / Conclusion. | T, S |
| 6.13 | Chapter 10 Conclusions (mandatory): findings, whether scope and objectives were met, challenges, what was left out and why, future work. **For FYP-I a plan of FYP-II work is mandatory.** Must summarise, not copy, earlier conclusions. | T |
| 6.14 | Bibliography after the last chapter, listed in the ToC; appendices only if needed and with proper titles. | T |

## 7. Headings

| # | Rule | Src |
|---|---|---|
| 7.1 | **Every** body heading is numbered (1, 1.1, 1.1.1, 1.1.1.1 allowed; secnumdepth 3). No unnumbered headings in the body. | E, T, M |
| 7.2 | **Caption/Title Case**: first letter of each word capitalised, except stop words (a, an, the, and, or, of, on, in, for, at, to, with…). | E |
| 7.3 | **No empty headings**: every heading has paragraph text under it. **No heading directly followed by another heading**; add an intro paragraph first. | E, T |
| 7.4 | Consistent heading indentation (all flush left). | E |
| 7.5 | Consistent space between heading number and name (1 em). | E, T |
| 7.6 | Consistent space before/after headings; no extra blank lines between a heading and its paragraph. | E |
| 7.7 | Sizes: section = Large bold; subsection = large bold; subsubsection = normal-size bold. | T |
| 7.8 | Use subheadings for paragraphs, **not numbered lists** acting as headings. | E |
| 7.9 | **No subheadings for individual GUIs, use-case tables, or data-dictionary tables**; keep them all under one generic heading (e.g. one "Use Cases" section). Remove GUI subheadings that have no text. | E, T |
| 7.10 | Bold repeated table header rows on multi-page tables must not look like stray unnumbered headings; continuation pages carry a "(continued)" caption. | M |

## 8. Paragraphs and Prose

| # | Rule | Src |
|---|---|---|
| 8.1 | Paragraph length about **150–250 words** (Manzil target 150–200); no one- or two-line paragraphs and no inconsistent lengths. Exception: short lead-ins that introduce a figure, table, list, equation or algorithm. | E, M |
| 8.2 | **No unnecessary bold** (or italics/underline) in paragraphs, the abstract or the summary. Bold only in headings, table headers, diagram labels, and template-controlled elements. | E, M |
| 8.3 | Abbreviations defined **once only**, at first use ("Artificial Intelligence (AI)"), then only the short form. No re-definitions in later chapters. Terms used from Chapter 1 must be defined in Chapter 1's definitions list. | E, M |
| 8.4 | Definitions lists (1.3 and 3.1): alphabetical, normal weight labels, aligned to the text margin (not sticking into the left margin). | M |
| 8.5 | No extra blank lines between headings and paragraphs or between paragraphs. | E |
| 8.6 | Every figure and table is referred to and explained in the text (not just dropped in). | M |
| 8.7 | Tense: implemented work in present/past tense, planned work in future tense; clear line between implemented, simulated, mocked and planned. | M |
| 8.8 | No sentences describing the document's own layout ("the table continues across portrait pages…"). | M |
| 8.9 | *(Manzil only)* American spelling; compound hyphens removed except in names (FYP-I, UA-DETRAC); no "changed / deviation from D2 / version 2" wording. | M |

## 9. Bullets and Lists

| # | Rule | Src |
|---|---|---|
| 9.1 | **No "bold label: text" bullets** (e.g. "**Speed:** the system…"). Bullets are complete plain statements. | E, M |
| 9.2 | Functional and non-functional requirements are given as bullets or numbered lists (or numbered requirement tables). | E |
| 9.3 | Use bullets instead of subheadings when each item is only 1–2 lines. | E |
| 9.4 | Use subheadings instead of bullets when an item runs past 5–6 lines. | E |
| 9.5 | Use bullets only for a real set of items, not to chop up prose. | M |

## 10. Figures

| # | Rule | Src |
|---|---|---|
| 10.1 | **Every figure has a caption**, placed **below** the figure. | E, T |
| 10.2 | Caption style: bold label and bold text, centred, small font ("Figure 3.2 …"). | T |
| 10.3 | Captions are short and concise; **must not start with "This figure…"**. | E |
| 10.4 | **One caption only; no subcaptions** (no (a)/(b) subfigure captions). | E, M |
| 10.5 | Figures **centred**. | E |
| 10.6 | Good resolution; **all text in the figure readable** at print size. ER, architecture and class diagrams especially. No overlapping labels or arrows running through text. | E, D3 fixes |
| 10.7 | Not too big or too small; within the margins; aspect ratio preserved (never force both width and height). | E, M |
| 10.8 | Figures not made by the team: **cite the source in the caption** (website reference with link and access date in the bibliography). | E |
| 10.9 | SDG figure: show **only the relevant SDG(s)**, not the full 17-goal chart; must not take half a page. | E |
| 10.10 | GUI screenshots: resized to fit the margins, no large empty areas; marked with the use case/function they cover. | E, T |
| 10.11 | Numbered automatically by chapter and cross-referenced with `\label`/`\ref`; never hard-coded ("Figure 3" typed by hand). | T |
| 10.12 | No large extra space above or below figures. Avoid leaving large blank areas on pages. | E |
| 10.13 | A class diagram must be real UML, not a flowchart; architecture diagram is compulsory. | T, S |

## 11. Tables

| # | Rule | Src |
|---|---|---|
| 11.1 | **Every table has a caption**, placed **above** the table. | E, T |
| 11.2 | Caption style: bold, centred, small; **must not start with "This table…"**; one caption, **no subcaptions**. | E, T |
| 11.3 | Correct table margins: table fits inside the text width, not past page margins. | E |
| 11.4 | Table numbers automatic and cross-referenced; never hard-coded. | T |
| 11.5 | Multi-page tables repeat the header row and carry "(continued)" captions. | M |
| 11.6 | Every column has a clear bold header; units in headers where values have units. | T, M |
| 11.7 | No extra space before/after tables. | E |
| 11.8 | **Literature Review Summary Table is mandatory**, with **at least 15 relevant studies**, each row cited. Research format columns: Author / Method / Results / Limitations; development format: Application / Features / Relevance / Limitations. | E, T |
| 11.9 | **Use-case tables** follow the template format (Name, Actors, Summary, Pre-Conditions, Post-Conditions, Special Requirements, Basic Flow with Actor Action / System Response, Alternative Flow) and **have captions**; all under one generic Use Cases heading. | T |
| 11.10 | **Test-case tables** follow the template (Software Component; Reference; Test Case ID; Test Case Version; Test Date; Use Case Reference(s); Revision History; Objective; Product/Ver/Module; Environment; Assumptions; Pre-Requisite; Step No. / Execution Description / Procedure Result; Comments; Passed/Failed/Not Executed). *(Manzil chose to omit QA Engineer / Reviewed By names.)* | T, M |
| 11.11 | **Test Metrics table** rows: Number of Test Cases, Passed, Failed, Test Case Defect Density (failed×100/executed), Test Case Effectiveness (defects found by tests×100/total defects), Traceability Matrix. Values not measured must say so, not be invented. | T, M |
| 11.12 | Data dictionary tables under the Database Design section (or equivalent for NoSQL). | T |

## 12. Equations, Algorithms, Code

| # | Rule | Src |
|---|---|---|
| 12.1 | Equations in math mode, numbered automatically and referenced as "(n)"; no hard-coded numbers. | T |
| 12.2 | Algorithms as pseudo-code (algorithm environment), numbered and referenced automatically. | T |
| 12.3 | Program code only in appendices (listings), not in the body. Command lines in tables keep their spaces. | T, M |

## 13. References and Citations

| # | Rule | Src |
|---|---|---|
| 13.1 | References section present; **IEEE style**, numbered in order of first citation (not alphabetical). | E, T |
| 13.2 | **Every listed reference is cited** in the text, and every citation resolves (no "[?]"). | E |
| 13.3 | In the literature review, each study is cited **at the point it is discussed**. | E |
| 13.4 | Replace **arXiv** entries with the journal/conference version where published. | E |
| 13.5 | Every entry includes the journal or conference name. | E |
| 13.6 | Correct author names, journal and conference names; protected capitals (e.g. "SUMO", "ByteTrack" not "sumo", "bytetrack"). | E, M |
| 13.7 | **Website references give the URL and the access date.** | E |
| 13.8 | No template/predefined text after the references. | E |
| 13.9 | At least 15 studies in the literature review (see 11.8). | T |

## 14. Build Hygiene (LaTeX reports)

| # | Rule | Src |
|---|---|---|
| 14.1 | No LaTeX errors, no overfull boxes (text past margin), no undefined or duplicate labels, no unresolved citations. | M |
| 14.2 | Every `\label` is referenced; no `\ref` without a label. | M |
| 14.3 | Floats not forced into bad positions; a table must not split a bullet list. | M |

---

## How to Use This With a Review Agent

Give the agent the PDF (and the source if available) with this prompt:

> Audit the attached FYP report against every numbered rule in `docs/REPORT_FORMATTING_RULES.md`. Skip rules marked *(Manzil only)*. Go page by page; render pages as images to check headers, figure readability, centring, margins and spacing. For each violation report: rule number, page number, section, the exact offending text or element, and the fix. Group findings by section of the checklist, list the evaluator's [E] rules first, and end with a count per section. Report a rule as "not checkable" rather than guessing if the PDF cannot show it.

Mechanical checks the agent can script: abstract word count (50–125), paragraph word counts (flag < 150 and > 250, excluding figure/table lead-ins), bold runs inside body paragraphs, "bold label:" bullet pattern, captions starting with "This figure/This table", headings not in title case, headings without numbers, heading followed directly by heading, abbreviations defined more than once, references never cited, arXiv in references, web references without an access date. `Manzil_D2_Report/check_report.py` shows how several of these are done on LaTeX source.
