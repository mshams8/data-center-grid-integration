(() => {
  const form = document.getElementById("reader-form");
  const chapter = document.getElementById("chapter");
  const figure = document.getElementById("figure");
  const note = document.getElementById("reader-note");
  const source = document.getElementById("reader-source");
  const status = document.getElementById("feedback-status");
  const fallback = document.getElementById("copy-fallback");
  const edition = form.dataset.edition;
  const recipient = form.dataset.recipient;
  const params = new URLSearchParams(location.search);
  const kind = document.getElementById("feedback-kind");
  const online = document.getElementById("send-online");
  const info = document.getElementById("network-info");
  const draft = document.getElementById("email-draft");
  const again = document.getElementById("new-feedback");
  let receiptKey = "", pending = false;
  const allFigures = Array.from(figure.options).slice(1);

  const context=params.get("context")||"";
  const parts=/^(book|lab|guide|question)-(\d{1,2})$/.exec(context);
  const row=parts&&window.studyDirectory?.labs.find(r=>r.number===Number(parts[2]));
  const inCourse=form.dataset.medium==="Self-paced course";
  const base=new URL(inCourse?"../":"./",location.href);
  const tag=document.createElement("p");
  let ref=null;
  if(row){
    const id=String(row.number).padStart(2,"0");
    const target={lab:["Lab "+id,row.url],book:["Lab "+id,"chapter-"+String(row.chapter).padStart(2,"0")+".html"+new URL(row.url,base).hash],guide:["Worked guide "+id,row.guide+"index.html"],question:["Question for Lab "+id,row.question+"index.html"]}[parts[1]];
    ref={label:target[0],url:new URL(target[1],base),chapter:row.chapter};
  }else if(context==="capstone"||context==="solution"){
    ref={label:context==="capstone"?"300 MW capstone":"Capstone solution",url:new URL("course/"+(context==="capstone"?"capstone-300.html":"capstone-data/solution.html"),base),chapter:13};
  }
  if(ref){
    tag.className="feedback-context";tag.textContent="Feedback for "+ref.label;
    form.prepend(tag);
    if(row)kind.value="Experiment issue";
  }
  function hasContext(){return ref&&chapter.value===(inCourse?"l":"")+ref.chapter&&!figure.value}
  function contextText(){
    if(!hasContext())return "";
    const u=new URL(ref.url);
    return ref.label+" · "+new URL(u.pathname.slice(base.pathname.length)+u.search+u.hash,"https://mshams8.github.io/data-center-grid-integration/").href+"\n";
  }
  function updateLocation() {
    const link = document.getElementById("return-to-book");
    tag.hidden=!hasContext();
    if(hasContext()){
      const dest=new URL(ref.url),route=params.get("path");
      if(["full","reliability","affordability","foundations"].includes(route)&&dest.hash)dest.searchParams.set("path",route);
      link.href=dest.href;
      link.textContent="Return to "+ref.label;
      return;
    }
    const place = chapter.selectedOptions[0];
    const detail = figure.selectedOptions[0];
    const file = place.dataset.file || form.dataset.home;
    const target = new URL(file, location.href);
    const path = params.get("path");
    if (["full","reliability","affordability","foundations"].includes(path)) target.searchParams.set("path", path);
    if (detail && detail.dataset.anchor) target.hash = detail.dataset.anchor;
    link.href = path && target.searchParams.has("path") ? target.href : file + (detail && detail.dataset.anchor ? "#" + detail.dataset.anchor : "");
    link.textContent = "Return to " + (detail?.dataset.label || place.dataset.label || "contents");
  }
  function filterFigures() {
    figure.length = 1;
    allFigures.filter(option => option.dataset.parent === chapter.value)
              .forEach(option => figure.add(option));
    figure.disabled = figure.length === 1;
    updateLocation();
  }
  const initialChapter = params.get("chapter");
  if (Array.from(chapter.options).some(option => option.value === initialChapter)) chapter.value = initialChapter;
  filterFigures();
  if (Array.from(figure.options).some(option => option.value === params.get("figure"))) figure.value = params.get("figure");
  if (figure.value==="lab") kind.value="Experiment issue";
  updateLocation();
  chapter.addEventListener("change", filterFigures);
  figure.addEventListener("change", updateLocation);
  form.addEventListener("input", () => {
    receiptKey = "";
    status.textContent = "";
    fallback.hidden = true;
    note.setCustomValidity("");
  });

  function message() {
    const where = (chapter.selectedOptions[0].dataset.label || chapter.selectedOptions[0].textContent) + (figure.value ? ", " + figure.selectedOptions[0].dataset.label : "");
    const subject = "Data Center Grid Integration · " + (form.dataset.medium === "Self-paced course" ? "Course edition " : "Edition ") + edition + " · " + where;
    const body = [form.dataset.medium + " " + edition + " | " + where, kind.value, "", contextText()+note.value.trim()];
    if (source.value.trim()) body.push("", "Suggested correction or source", source.value.trim());
    return {subject, body: body.join("\n")};
  }
  function valid() {
    note.setCustomValidity(note.value.trim() ? "" : "Please describe what was unclear or inaccurate.");
    return form.reportValidity();
  }
  function copyManually(text) {
    fallback.hidden = false;
    const field = document.getElementById("copy-text");
    field.value = text;
    field.focus();
    field.select();
    status.textContent = "The message is selected below. Copy it into your email app.";
  }
  draft.addEventListener("click", event => {
    event.preventDefault();
    if (!valid()) return;
    const {subject, body} = message();
    const url = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    if (url.length > 1900) {
      copyManually("To: " + recipient + "\nSubject: " + subject + "\n\n" + body);
      return;
    }
    status.textContent = "Select Send in your email app when ready. If a draft did not open, use Copy message.";
    location.href = url;
  });
  document.getElementById("copy-note").addEventListener("click", async () => {
    if (!valid()) return;
    const {subject, body} = message();
    const text = "To: " + recipient + "\nSubject: " + subject + "\n\n" + body;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Message copied, including the recipient and subject. Paste it into your email app to send.";
    } catch {
      copyManually(text);
    }
  });
  const ghBtn=document.getElementById('github-issue');
  if(ghBtn){
    const pane=document.createElement('section');
    pane.hidden=true;pane.id='public-preview';
    pane.innerHTML='<h2>Review your public feedback</h2><p>Anyone can read a published GitHub issue. Remove personal details, employer information and project data. Nothing from this form is sent to GitHub automatically.</p><label>Public draft<textarea rows="7" style="width:100%;box-sizing:border-box"></textarea></label><p><button type="button">Copy public draft</button> <a target="_blank" rel="noopener noreferrer" href="https://github.com/mshams8/data-center-grid-integration/issues/new">Open a blank GitHub issue ↗</a></p><span role="status"></span>';
    form.after(pane);
    const draft=pane.querySelector('textarea');
    ghBtn.setAttribute('aria-controls',pane.id);
    ghBtn.setAttribute('aria-expanded','false');
    ghBtn.onclick=()=>{
      if(!pane.hidden){pane.hidden=true;draft.value='';ghBtn.setAttribute('aria-expanded','false');return;}
      if(!valid())return;
      const {subject,body}=message();
      draft.value=subject+'\n\n'+body;
      pane.hidden=false;ghBtn.setAttribute('aria-expanded','true');draft.focus();
    };
    pane.querySelector('button').onclick=async()=>{
      const notice=pane.querySelector('[role=status]');
      try{await navigator.clipboard.writeText(draft.value);notice.textContent='Copied. Paste the reviewed text into GitHub when ready.';}
      catch{draft.select();notice.textContent='Use your browser’s Copy command.';}
    };
  }
  form.hidden = false;
  const endpoint = new URL("api/feedback",location.href);
  if (/^https?:$/.test(location.protocol) && !["127.0.0.1","localhost"].includes(location.hostname) && !location.hostname.endsWith(".github.io")) {
    info.hidden=false;
    info.textContent="Checking for online feedback…";
    fetch(endpoint,{cache:"no-store",credentials:"omit",redirect:"error",signal:AbortSignal.timeout(5000)})
      .then(async r=>{
        if (!r.ok || (await r.json()).service!=="dcgi-feedback-v1") throw new Error();
        info.textContent="Submit directly to the author’s private inbox. The form sends the edition, selected location, feedback type and your comments. No account is needed. Keep the receipt shown after submission.";
        document.getElementById("offline-note").hidden=true;
        online.hidden=false;
      }).catch(()=>{info.textContent="Email feedback is available for this copy.";});
  }
  const fields=Array.from(form.querySelectorAll("textarea,select,.reader-actions button"));
  function busy(locked){
    for(const field of fields)field.disabled=locked;
    if(!locked)figure.disabled=figure.length===1;
  }
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(online.hidden || pending || !again.hidden || !valid())return;
    const bytes=crypto.getRandomValues(new Uint8Array(16));
    if (!receiptKey) receiptKey=Array.from(bytes,x=>x.toString(16).padStart(2,"0")).join("");
    const payload={id:receiptKey,medium:form.dataset.medium,edition,chapter:chapter.value,
      figure:figure.value,category:kind.value,note:contextText()+note.value.trim(),source:source.value.trim()};
    pending=true;busy(true);
    status.textContent="Submitting…";
    try {
      const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify(payload),credentials:"omit",redirect:"error",signal:AbortSignal.timeout(10000)});
      if(!response.ok)throw new Error();
      const data=await response.json();
      if(!/^DG-[A-F0-9]{12}$/.test(data.receipt))throw new Error();
      status.textContent="Feedback received. Thank you for helping improve this edition.";
      const receipt=document.createElement("strong");
      receipt.className="receipt-id";
      receipt.textContent="Receipt "+data.receipt;
      status.append(receipt);
      status.classList.add("receipt-note");
      form.querySelector(".reader-actions").hidden=true;
      again.hidden=false;
    } catch {
      busy(false);
      status.textContent="We couldn’t confirm delivery. Your text is still here. Retry the same submission or copy it for email.";
    } finally {pending=false;status.focus();}
  });
  again.onclick=()=>{
    note.value="";source.value="";receiptKey="";
    again.hidden=true;fallback.hidden=true;
    form.querySelector(".reader-actions").hidden=false;
    status.textContent="";status.classList.remove("receipt-note");
    busy(false);note.focus();
  };
})();
