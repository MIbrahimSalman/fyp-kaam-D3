# Instructions for refactoring the report chapters

These are Ibrahim's instructions for bringing reworded chapter text into the Deliverable III report, with the clarifications he gave while Chapter 1 was done (27–28 Nov 2026). Follow them for every chapter.

## Ibrahim's original instructions

> See the chapter text files in updated/ChX.txt
> compare with the original in txt_chapters/ChX.txt to ensure that the content & meaning is the same. Ignore new Headings, use the original headings.
> Remove hyphenated words. Ensure to use the actual references instead of the updated references, and ensure Table and Pictures are properly formatted and the content is correct. Ensure Table structure and field names and stuff are the same as original.
> Switch to American spellings.
>
> Afterwards tell me if there are any problems. Ask questions from me if you need any clarification or if there are any errors.
>
> Afterwards, update the latex document to include the updated text in the LaTeX document with correct formatting and original headings. Update the txt_chapters/ChX.txt and render the pdf.

## Files

| What | Where |
|---|---|
| Reworded text (input) | `updated/ChX.txt` |
| Original text (for comparison) | `txt_chapters/ChX.txt`, or `ChX_partK.txt` for long chapters |
| LaTeX source to change | `Manzil_D2_Report/chapters/NN_*.tex` |
| Bibliography | `Manzil_D2_Report/references.bib` |
| Final PDF | `F26-104_Deliverable-3_Report.pdf` (repo root) |

**"Original" always means the version from before refactoring started, at commit `a0d4eac`.** Once a chapter is done, its `txt_chapters/ChX.txt` and `.tex` hold the new text. To compare against the original, get it from git, for example `git show a0d4eac:txt_chapters/Ch1.txt` or `git show a0d4eac:Manzil_D2_Report/chapters/01_introduction.tex`.

## Rules

1. **Change as little as possible.** Use the text in `updated/ChX.txt` word for word. Edit it only where:
   - the meaning differs from the original;
   - one of the style rules below applies;
   - there is a plain error, such as a misspelling or a stray comma.

   Do not polish or rewrite Ibrahim's wording.
2. **Keep the meaning the same as the original.** Compare the files sentence by sentence. Typical errors to look for:
   - items merged or dropped from lists (for example, three controllers turned into one, or the safety filter lost);
   - technical terms swapped for different concepts (for example, "green wave" instead of "green corridor", "fail-safe" instead of "fallback", "validation" instead of "verification", "machine learning" instead of "reinforcement learning");
   - qualifiers dropped ("moving", "synthetic", "reproducible", "versioned", "tracked vehicles");
   - acronym expansions dropped (for example, YOLO = You Only Look Once);
   - sentences that no longer make sense or change a rule (for example, what counts as "implemented").

   Fix each of these with the smallest edit that restores the original meaning.
3. **Use the original headings.** Ignore new headings in the updated text. Keep the original `\chapter`, `\section` and `\subsection` titles and their `\label`s.
4. **Remove compound hyphens.** Write "time based", "rerouting", "preemption", "interrelated", "nonfunctional", "microsimulation", "real world" and so on. Keep hyphens that are part of a name or acronym: FYP-I, FYP-II, FAST--NUCES, UA-DETRAC, Deep Q-Network, model names, file names and code identifiers. Join words split by PDF line breaks ("imple-mentation" becomes "implementation").
5. **Use American spelling:** -ize/-yze (signalized, analyze, prioritized, utilizes, minimizes), behavior, "while" instead of "whilst".
6. **Use the real references.** Every `[n]` in the updated text must become the same `\cite{key}` the original LaTeX has at that point. Never invent a citation or change which source is cited.
7. **Tables and figures:**
   - Keep the original table structure, column names, field names, row order, captions and `\label`s.
   - Check every number and cell against the original. Numbers must never change.
   - Keep the original `\includegraphics` and its caption and label.
8. **Do not change any formatting. Everything else stays intact.** Only the wording of the text changes. Keep exactly as in the original:
   - the LaTeX structure and environments, description lists, `\ref`s, `$\times$`, en dashes, and macros such as `\testcase` and `\uctable`;
   - paragraph breaks, list layout, bold and italic, spacing settings and page layout;
   - table and figure placement, column widths and alignment, captions and labels;
   - section order, numbering, cross references and citations;
   - `main.tex`, the preamble, the template and every other chapter.

   Do not reformat, reorder, merge or split anything, and do not "tidy" the LaTeX while editing.

## Using the humanizer skill

Ibrahim added the `humanizer` skill (from https://github.com/blader/humanizer, version 4.0.0, MIT licence) at `.claude/skills/humanizer/`. It can be used to reword chapter text that has no `updated/` file, by working directly from the original `.tex`. **Only start rephrasing a chapter when Ibrahim says so.**

The rules in this file take priority over the skill wherever they conflict:

| Humanizer says | This report does instead |
|---|---|
| §10: keep the hyphen in compounds placed before a noun ("high-quality report") | Remove all compound hyphens (rule 4) |
| §8: no en dashes or em dashes | Prose dashes may go, but keep the en dashes in names and ranges (FAST--NUCES, page or number ranges) |
| Step 2: merge or split paragraphs and reorder sentences | Never: paragraphs, order and layout stay as they are (rule 8) |
| §20: sentence case headings | Keep the original headings exactly (rule 3) |
| §6, §19: merge triads, turn labelled lists into prose | Keep every list item and every fact; keep `description` and `enumerate` lists as lists |
| §2, §25: cut closing or self-describing sentences ("Table 2.1 shows…") | Keep sentences that introduce figures and tables, and keep each section's Conclusion |
| §21: straight quotes | Use LaTeX quotes (` ``…'' `) as the original does |

Use the skill's own checks too: every fact, name, number, citation and claim must survive. After rewording, run the same comparison with the original, the same build, the page span check, the txt update and the notes as for any other chapter.
9. **Report before editing.** First list the problems found (a table: what the updated text says, the original meaning, and the proposed fix) and ask any questions, one at a time. Wait for answers. Then edit the LaTeX.

## Build and check

From the repo root, in Git Bash. PowerShell's `build.ps1` stops on a harmless MiKTeX update warning, so run the steps directly:

```bash
cd Manzil_D2_Report
P="pdflatex --enable-installer -interaction=nonstopmode -halt-on-error -file-line-error -output-directory=build main.tex"
$P; (cd build && BIBINPUTS='..;' bibtex main); $P; $P
../.venv/Scripts/python check_report.py      # must print "report checks passed"
cp build/main.pdf ../F26-104_Deliverable-3_Report.pdf
```

- Fix any overfull box by rewording slightly, without changing the meaning.
- Check whether the chapter's page count changed. If it did, the later chapters' page headers in `txt_chapters/` are out of date and need to be extracted again too.
- Render a page or two with `pdftoppm -r 70 -png` and look at them.

## Update txt_chapters/ChX.txt

- Extract the chapter's pages with `pdftotext -enc UTF-8 -f <first> -l <last> F26-104_Deliverable-3_Report.pdf` (no `-layout`, so each paragraph is one line and there are no line-break hyphens).
- Then tidy the result:
  - write the page header as `CHAPTER N. TITLE  <page>`;
  - leave a blank line after each numbered heading;
  - put each definition or list item on its own line;
  - lay tables out readably.
- Save as UTF-8 with CRLF line endings. Long chapters stay split into parts of at most 2,000 words, at section boundaries.

## Notes, commit and push (required by CLAUDE.md)

1. Add one line to the **Session log** in `PLAN.md`.
2. Add a subsection to `Manzil_FYP_Context.md` §50 listing the meaning fixes made.
3. Stage only the specific files (the `.tex`, the PDF, `txt_chapters/ChX.txt`, `PLAN.md` and the Context file). Do not commit `updated/`.
4. Pull with rebase, then push to `main`.
5. Tell Ibrahim what was changed relative to his updated text.

## Done so far

| Chapter | Status |
|---|---|
| 1 | Done (28 Nov 2026), commit `2de8064` |
| 2 | Done (28 Nov 2026); humanized 29 Nov. 2.6–2.10 redone from Ibrahim's second `updated/Ch2_part2.txt`; Table 2.2 kept from the original because the updated table was scrambled |
| 3–10 | Waiting for `updated/ChX.txt` |
