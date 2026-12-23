"use strict";
function openEngineeringAnchor() {
  const target=document.getElementById(location.hash.slice(1));
  if (!target || !target.matches(".lab-method,.sys-lab")) return;
  for (let node=target;node;node=node.parentElement) {
    if (node.tagName==="DETAILS") node.open=true;
  }
}
window.addEventListener("DOMContentLoaded",openEngineeringAnchor);
window.addEventListener("hashchange",openEngineeringAnchor);
window.downloadEngineeringCase = function (name, input, result) {
  const safe = v => {
    const text = v === null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    const protectedText = typeof v === "string" && /^[=+@\-]/.test(text) ? "'" + text : text;
    return '"' + protectedText.replaceAll('"', '""') + '"';
  };
  const rows = [["Experiment", name], ["Input parameter", "Value"], ...Object.entries(input), [],
                ["Reference model output", "Value"], ...Object.entries(result)];
  const csv = rows.map(row => row.map(safe).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8"}));
  const download = document.createElement("a");
  download.href = url; download.download = name + "-results.csv"; download.click();
  setTimeout(() => URL.revokeObjectURL(url),1500);
};
