"""Generate the synthetic CSVs and student pack from case.json; no external libraries."""
import csv
import json
import math
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent

def build():
    cfg = json.loads((HERE / "case.json").read_text(encoding="utf8"))
    with (HERE / "hourly-demand.csv").open("w", newline="", encoding="utf8") as file:
        out = csv.writer(file,lineterminator="\n")
        out.writerow(["hour_start_local", "IT_MW", "cooling_MW", "gross_import_MW"])
        for hour in range(24):
            it, cooling = ((165, 45) if hour < 6 else (195, 50) if hour < 10
                           else (225, 55) if hour < 17 else (240, 60) if hour < 19
                           else (210, 50) if hour < 22 else (180, 45))
            out.writerow([hour, it, cooling, it + cooling])
    freq = dict(cfg["oscillation"], frequency_Hz=2, peak_MW=12)
    with (HERE / "meter-oscillation.csv").open("w", newline="", encoding="utf8") as file:
        out = csv.writer(file,lineterminator="\n")
        out.writerow(["time_s", "PCC_import_MW"])
        for tick in range(freq["sample_rate_Hz"] * freq["duration_s"]):
            time = tick / freq["sample_rate_Hz"]
            p = 280 + freq["peak_MW"] * math.sin(2 * math.pi * freq["frequency_Hz"] * time)
            out.writerow([f"{time:.8f}", f"{p:.8f}"])
    files = ["test-evidence-record.csv", "case.json", "one-line.svg", "hourly-demand.csv", "meter-oscillation.csv",
             "student-assignment.md", "rubric.md", "sensitivity.py"]
    with ZipFile(HERE / "student-pack.zip", "w", ZIP_DEFLATED) as archive:
        for name in files:
            archive.write(HERE / name, name)
    if not (HERE / "solution.html").is_file():
        return  # A standalone student pack contains no instructor files.
    with ZipFile(HERE / "reference-solution.zip", "w", ZIP_DEFLATED) as archive:
        for name in ("build_assets.py","test-evidence-record.csv","case.json","hourly-demand.csv","meter-oscillation.csv","reference-calculation.py",
                     "sensitivity.py","sensitivity-results.csv","independent_capstone.py","student-assignment.md","one-line.svg","rubric.md"):
            archive.write(HERE / name, name)
        solution=(HERE/"solution.html").read_text(encoding="utf8").replace("../../labs/lab.css","solution.css")
        for old, new in [('<a href="../../index.html">Data Center Grid Integration</a>',"Data Center Grid Integration"),
                         ('href="../capstone-300.html"','href="student-assignment.md"'),
                         ('<a href="../../labs/index.html">Engineering labs</a>','<a href="one-line.svg">Study diagram</a>'),
                         ('<a href="reference-solution.zip" download>Download the reference solution, data and script (ZIP)</a>',
                          '<a href="independent_capstone.py">Independent audit calculation (Python)</a>')]:
            solution=solution.replace(old,new)
        import re
        solution=re.sub(r'<div class="private25">.*?</div>', '',solution)
        solution=re.sub(r'<link[^>]+reader25[.]css"[^>]*>|<script[^>]+reader25[.]js"[^>]*></script>', '',solution)
        solution=re.sub(r'<a [^>]*href="reference-solution[.]zip"[^>]*>.*?</a>', '<a href="independent_capstone.py">Independent audit calculation (Python)</a>',solution)
        solution=re.sub(r'<link[^>]+(?:shared26[.]css|rel="canonical")[^>]*>|<script[^>]+shared26[.]js"[^>]*></script>','',solution)
        solution=solution.replace('../../index.html','student-assignment.md').replace('../../labs/index.html','one-line.svg').replace('../capstone-300.html','student-assignment.md')
        archive.writestr("solution.html",solution)
        archive.write(HERE.parent.parent / "labs/lab.css", "solution.css")

if __name__ == "__main__":
    build()
