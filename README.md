# Data Center Grid Integration

[Book 2.13 and Course 2.16 online](https://mshams8.github.io/data-center-grid-integration/)

Book 2.13 and Course 2.16 · [211-page PDF](Data-Center-Grid-Integration-2.13.pdf)

Previous edition · [Book 2.12 and Course 2.15](https://doi.org/10.5281/zenodo.25749504)

Archived Book 2.5 and Course 2.8 · December 22, 2026 · [Zenodo DOI](https://doi.org/10.5281/zenodo.25516140) · [Previous edition](https://doi.org/10.5281/zenodo.25489257)

[Read the book](https://mshams8.github.io/data-center-grid-integration/) · [Open the course](https://mshams8.github.io/data-center-grid-integration/course/) · [48 experiments](https://mshams8.github.io/data-center-grid-integration/labs/) · [300 MW connection project](https://mshams8.github.io/data-center-grid-integration/course/capstone-300.html)

The 211-page book includes ten single-line studies. Follow changes at the meter during disturbances, try two recovery experiments and evaluate an import agreement using an hourly demand profile.

© Mohamed Shamseldein. All rights reserved for original material. The Dominion Energy load-return slide appears with permission in the book only. Source publications and third-party components retain their own terms. [Skulpt licence](assets/Skulpt-LICENSE.txt).

## Disturbance investigations

The December 16 online supplement adds three [interactive studies](labs/index.html) with Python downloads.

The December 18 online supplement includes four additional studies and a [reproducible Octave check](research/operating-cases/).

[PSCAD ride-through guide](https://mshams8.github.io/data-center-grid-integration/research/ride-through/) · December 19 web supplement, experiments 31–34. This edition includes the assessment guide and study kit.

[PSCAD Practical Workshop](https://mshams8.github.io/data-center-grid-integration/pscad/) · Online supplement with 13 tutorials, downloadable cases, comparison data, transcripts and a printable field guide.

## Testing without traffic

Use a local preview or an isolated browser profile for tests. Before opening other pages in a live review, load [review mode](https://mshams8.github.io/?qa=all) in that profile. This turns off both counters in the profile across the portfolio, book and course. Reload any tabs that were already open. Visit [resume counting](https://mshams8.github.io/?qa=0) when finished. For a single tab, append ?qa=1 (or &qa=1 after existing parameters). With storage disabled, apply the switch on each request. For automated runs also block external analytics requests. Avoid visiting archive downloads in repeated tests.

The automatic checks exclude WebDriver, common headless and crawler signatures and embedded pages. As a fallback, six page loads within eight seconds in the same tab suspend counting from the sixth load until a minute of inactivity. This heuristic can miss unmarked tests or exclude rapid navigation.

### Interpreting Umami events

From the reference-first update, use these definitions for new traffic only.

- course-start requires selection of a path launch or a deliberate learning action on the first lesson with that path selected. Deduplicated per path per tab session when storage is available. Earlier starts included passive first-lesson loads.
- experiment-start counts a control change, replay or valid calculation request once per lab or embedded activity category on a page. Predictions alone do not qualify. experiment-result confirms a successful Python workbench calculation. Some embedded activities have no lab number.
- path-complete records a selected short path when the last outstanding lesson is marked, once per path and edition in this browser.
- search-used counts a nonempty search on the results page, including suggested links. search-result-open counts a selected result once per category per page. Only fixed categories are allowed. No terms, answers, inputs or learner identifiers are sent.
- lesson-open, chapter-open and lab-open are page loads and may include previews. Lab pages include the model explorer and SSTI workshop. Test with ?qa=1 and block external requests during automated checks.

- challenge-complete counts a new challenge completion on a chapter or lesson page, excluding saved progress and answers.
- lesson-complete counts a new manual or quiz-based completion once per page load. Undo and reloading saved answers do not create completions.
- course-complete counts the first time all 13 lessons are marked complete for this course edition in this browser. It does not certify an exam pass. A short path alone does not qualify. Clearing browser storage or changing devices can count a learner again.
- return-day counts an opted-in browser visiting again on a later UTC day. returning-learner counts that browser opening a course lesson, lab workbench, model or SSTI workshop on another UTC day after a previous such visit. Each event counts at most once a day per browser under normal use. These are return days, not unique people. Neither event sends the stored dates or a learner identifier.
- Events begin when the page uses this tracking code. Do not divide completions by starts in the same week to estimate a cohort completion rate.

[Book 2.13 and Course 2.16 on Zenodo](https://doi.org/10.5281/zenodo.25781779)

Advanced SSTI workshop · Book 2.13, pp. 201–211 · Lesson 4
https://mshams8.github.io/data-center-grid-integration/ssti/
Nine PSCAD projects and Python verification · https://mshams8.github.io/data-center-grid-integration/ssti/SSTI-practice.zip

Labs 46–48 · UPS tuning, staggered workloads and active support · Chapters 4 and 6
https://mshams8.github.io/data-center-grid-integration/ssti/mitigation.html
25 PSCAD teaching projects and Python checks · https://mshams8.github.io/data-center-grid-integration/ssti/SSTI-25-projects.zip
