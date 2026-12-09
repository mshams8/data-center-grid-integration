Data Center Grid Integration • Mohamed Shamseldein • web book 1.13
These files accompany the edition and have no independent DOI. Cite the edition, chapter, observation and underlying source. Third-party works retain their own rights.
Each CSV includes the same records as its JSON counterpart. Section paths resolve relative to the edition home page.
Observations: one reported or derived quantity per row. Use case_id to group observations. Do not count rows as incidents. The two PJM 2026 case IDs describe the same event. Texas records come from two dates. Tesla reports a test. Empty date or time means the source detail was unavailable or inapplicable. Source clock labels are preserved without timezone conversion. Do not combine the transfer estimates with the net zone change.
Auction prices: market outcomes by delivery year. UCAP means unforced capacity. Rates are USD per MW-day, not an invoice.
Model selection: an author synthesis for assessment scoping. Local requirements govern. The four model types can complement one another.
Connection case: attributes ending in MW are active power. Opening is Year 0. Uncovered MW is the remaining gap after guaranteed relief. The monthly charge is illustrative and distinct from the physical path limit.
Reproduce the decision with Python 3 by running python connection-40mw.py. No packages or network required.
Run connection-planner.py with Python 3 to test custom inputs. Edit the five values at the top. The CSV and JSON named connection-40mw are the fixed book baseline.

The additional engineering experiments are illustrative. Run each .py file with Python 3. No additional packages are required.

Field studies 13–15 cover a rolling counter, a ride-through screen and holdout validation. See benchmark.csv for the optional import format.
