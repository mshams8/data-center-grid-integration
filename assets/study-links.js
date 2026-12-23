// Resolve only destinations built from the course catalogue, including offline copies.
(() => {
  const root=new URL("../",document.currentScript.src);
  const current=new URL(location.href);
  const {labs}=window.studyDirectory;
  const at=relative=>new URL(relative,root);
  const path=current.searchParams.get("path");
  function link(box,label,url){
    const a=document.createElement("a");
    a.textContent=label;a.href=url;box.append(a);return a;
  }
  function feedback(row,where){
    const book=where==="book";
    const url=at(book?"reader-feedback.html":"course/course-feedback.html");
    url.searchParams.set("chapter",(book?"":"l")+row.chapter);
    url.searchParams.set("context",where+"-"+row.number);
    if(["foundations","reliability","affordability","full"].includes(path))url.searchParams.set("path",path);
    return url;
  }
  function tools(row,container,where){
    const box=document.createElement("div");box.className="lab-resources";
    const info=document.createElement("details");
    const heading=document.createElement("summary");
    heading.textContent="Engineering takeaway · Lab "+String(row.number).padStart(2,"0");
    const p=document.createElement("p");p.textContent=row.note;
    info.append(heading,p);box.append(info);
    const nav=document.createElement("nav");nav.setAttribute("aria-label","Lab "+row.number+" resources");
    link(nav,"Worked guide",at(row.guide+"index.html"));
    if(row.question)link(nav,"Related question",at(row.question+"index.html"));
    if(where!=="book")link(nav,"Chapter "+row.chapter,at("chapter-"+String(row.chapter).padStart(2,"0")+".html"));
    const report=feedback(row,where);
    const old=container.querySelector("a[href*='feedback.html'][href*='figure=lab']");
    if(old){old.href=report;old.classList.remove("lab-fine");old.textContent="Report an issue with Lab "+row.number;nav.append(old)}
    else link(nav,"Report an issue",report);
    box.append(nav);container.append(box);
  }
  if(current.pathname.endsWith("/labs/bench.html")){
    const key=current.searchParams.get("lab")||"dc-hold-up";
    const row=labs.find(x=>at(x.url).searchParams.get("lab")===key);
    if(row)tools(row,document.querySelector("main"),"lab");
  }else if(current.pathname.endsWith("/capstone-300.html")||current.pathname.endsWith("/capstone-data/solution.html")){
    const sol=current.pathname.endsWith("/solution.html");
    const box=document.createElement("div");box.className="lab-resources";
    link(box,"Report an issue with the "+(sol?"capstone solution":"300 MW capstone"),at("course/course-feedback.html?chapter=l13&context="+(sol?"solution":"capstone")));
    document.querySelector("main").append(box);
  }else{
    for(const row of labs){
      const dest=at(row.url);
      if(!dest.hash)continue;
      const book=current.pathname===at("chapter-"+String(row.chapter).padStart(2,"0")+".html").pathname;
      if(!book&&dest.pathname!==location.pathname)continue;
      const host=document.getElementById(dest.hash.slice(1));
      if(host)tools(row,host,book?"book":"lab");
    }
  }
})();
