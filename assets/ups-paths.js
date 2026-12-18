"use strict";
(() => {
  const root=document.querySelector("#ups-paths");
  if (!root) return;
  const control=root.querySelector("select");
  const modes=[
    ["Grid → central rectifier → DC link → inverter → AC racks","Grid → AC distribution → local UPS → rack supplies","Grid → rectifier → 800 V DC bus → rack DC conversion"],
    ["Battery → common DC link → inverter → racks","Local batteries → supported rack groups","Sidecar storage → DC bus → protected racks"],
    ["Grid → static bypass → AC racks","Check each local bypass or transfer path","Check DC source redundancy and DC protection"],
    ["Check common return delay and charge limit","Check overlap between rack return schedules","Check rectifier ramp and sidecar recharge"]
  ];
  const notes=[
    "Normal supply. Locate the storage connection in each row. Cooling remains a separate load in this illustration.",
    "Dip with storage supporting IT. These are support paths. The rectifier may still take grid power. Check its current limit and input command before assigning a meter value.",
    "Alternative path. Assume an eligible synchronized AC bypass only in the central example. A bypass can expose its downstream load to the disturbance. Verify actual switch states and interlocks.",
    "Return. Meter power includes restored demand plus net charging and losses. Independent controllers can still return simultaneously."
  ];
  function refresh(){
    const i=control.selectedIndex;
    root.querySelectorAll(".arch-flow").forEach((row,k)=>{
      const parts=modes[i][k].split(" → ");
      row.replaceChildren();
      parts.forEach((t,n)=>{
        if(n)row.append(" → ");
        const cell=document.createElement("span");cell.textContent=t;row.append(cell);
      });
    });
    root.querySelector(".arch-note").textContent=notes[i];
  }
  control.addEventListener("change",refresh);refresh();
})();
