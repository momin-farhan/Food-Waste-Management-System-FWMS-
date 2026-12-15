import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const message = e => e.response?.data?.message || "Unable to complete the request. Please retry.";

export function Login({mode, onLogin}) {
  const setup = mode === "setup";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const {data} = await axios.post(setup ? "/auth/setup" : "/auth/login",body);
      if (["/","/login"].includes(location.pathname)) window.history.replaceState(null,"","/admin");
      onLogin(data);
    } catch (e) { setError(message(e)); }
    finally { setBusy(false); }
  }
  return <main className="login-shell">
    <section className="login-art">
      <strong>FWMS</strong>
      <svg viewBox="0 0 300 200" aria-hidden="true">
        <circle cx="150" cy="112" r="86" fill="#39735d"/>
        <path fill="#ace480" d="M145 110Q50 110 52 28q95 0 93 82"/>
        <path fill="#e2fa96" d="M152 110Q150 2 252 6q0 97-100 104"/>
        <path fill="none" stroke="#275745" strokeWidth="5" d="M88 60l62 57 66-77"/>
        <path fill="#ffca79" d="M57 115h186a95 75 0 0 1-186 0"/>
        <path fill="#ff9369" d="M85 169h130q-64 53-130 0"/>
        <rect x="46" y="108" width="208" height="15" rx="7" fill="#ffdfaa"/>
      </svg>
      <h1>Share food.<br/><em>Reduce waste.</em></h1>
    </section>
    <section className="auth-box">
      <p className="eyebrow">Administrator access</p>
      {mode==="checking" ? <p role="status">Checking session…</p> :
        mode==="offline" ? <><h2>Server unavailable</h2><p>Start the backend on port 5000 and try again.</p><button onClick={()=>location.reload()}>Retry</button></> :
        <form onSubmit={submit}>
          <h2>{setup ? "Create your admin account" : "Welcome back"}</h2>
          {setup && <>
            <p>Open <b>FWMS-setup-code.txt</b> in your Windows user folder. The code changes when the server restarts.</p>
            <label>Setup code<input required name="setupCode" autoComplete="one-time-code" /></label>
            <label>Display name<input required name="name" maxLength={60} autoComplete="name"/></label>
          </>}
          <label>Email address<input required name="email" type="email" maxLength={190} autoComplete="username"/></label>
          <label>Password<input required name="password" type={visible?"text":"password"} minLength={12} maxLength={128} autoComplete={setup?"new-password":"current-password"}/></label>
          {setup && <small>Use at least 12 characters.</small>}
          <label className="show-pass"><input type="checkbox" checked={visible} onChange={e=>setVisible(e.target.checked)}/> Show password</label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy}>{busy?"Please wait…":setup?"Create admin account":"Sign in"}</button>
        </form>}
    </section>
  </main>;
}

const types = {
  donors: ["Donor","donor_id","name","address"],
  ngos: ["NGO","ngo_id","ngo_name","location"],
  volunteers: ["Volunteer","volunteer_id","name"],
};

function Directory({kind}) {
  const [title,id,name,place] = types[kind];
  const [rows,setRows] = useState(null);
  const [draft,setDraft] = useState(null);
  const [search,setSearch] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  useEffect(()=>{
    const controller = new AbortController();
    axios.get("/"+kind,{signal:controller.signal}).then(r=>setRows(r.data)).catch(e=>{
      if (!axios.isCancel(e)) setError(message(e));
    });
    return ()=>controller.abort();
  },[kind]);

  async function change(event,remove) {
    event.preventDefault();
    if (busy) return;
    if (remove && !confirm("Remove "+draft[name]+"? Only unlinked records can be deleted.")) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const target = "/"+kind;
    setBusy(true); setError(""); setNotice("");
    try {
      if (remove) await axios.delete(target+"/"+draft[id],{data:{}});
      else if (draft[id]) await axios.put(target+"/"+draft[id],data);
      else {
        const result = await axios.post(target,data);
        data[id] = result.data.id;
      }
      setRows(old=>remove ? old.filter(r=>r[id]!==draft[id]) :
        draft[id] ? old.map(r=>r[id]===draft[id]?{...r,...data}:r) : [data,...old]);
      setDraft(null);
      setNotice(title+(remove?" removed.":" saved."));
    } catch(e) {setError(message(e));}
    finally {setBusy(false);}
  }
  const shown = rows?.filter(r=>[r[name],r.contact_no,r[place]].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  return <section className="directory">
    {draft ? <form key={draft[id]||"new"} onSubmit={e=>change(e,e.nativeEvent.submitter?.value==="delete")}>
      <h2>{draft[id]?"Edit":"Add"} {title}</h2>
      <label>Name<input name={name} required maxLength={50} defaultValue={draft[name]||""}/></label>
      <label>Contact number {kind!=="donors" && "(optional)"}<input type="tel" name="contact_no" maxLength={15} required={kind==="donors"} defaultValue={draft.contact_no||""}/></label>
      {place && <label>{place==="address"?"Address (optional)":"Location"}<input name={place} maxLength={100} required={kind==="ngos"} defaultValue={draft[place]||""}/></label>}
      <div className="admin-tools">
        <button disabled={busy}>Save</button>
        <button type="button" className="quiet" disabled={busy} onClick={()=>{setDraft(null);setError("");}}>Cancel</button>
        {draft[id] && <button className="danger" formNoValidate value="delete" disabled={busy}>Delete</button>}
      </div>
    </form> : <>
      <div className="admin-tools">
        <input type="search" aria-label="Search directory" placeholder="Search by name or contact" value={search} onChange={e=>setSearch(e.target.value)}/>
        <button disabled={!rows} onClick={()=>{setDraft({});setNotice("");}}>+ Add {title}</button>
      </div>
      {notice && <p role="status">{notice}</p>}
      {shown ? <p>{shown.length} of {rows.length} records</p> : !error && <p>Loading…</p>}
      {shown?.map(r=><div className="record" key={r[id]}>
        <div><strong>{r[name]}</strong><p>{r.contact_no || "No contact"}{place && r[place] && " · "+r[place]}</p></div>
        <button className="quiet" onClick={()=>{setDraft(r);setNotice("");window.scrollTo(0,0);}}>Edit</button>
      </div>)}
    </>}
    {error && <p role="alert">{error}</p>}
  </section>;
}

export function Admin({account,onUpdate,logout}) {
  const [tab,setTab] = useState("donors");
  const [feedback,setFeedback] = useState("");
  async function save(e) {
    e.preventDefault();
    try {
      const result = await axios.put("/auth/me",{name:e.currentTarget.elements.displayName.value});
      onUpdate(result.data);
      setFeedback("Profile updated.");
    } catch(err){setFeedback(message(err));}
  }
  return <main className="admin-area">
    <header>
      <div><p className="eyebrow">Admin panel</p><h1>{account.name}</h1><p>{account.email}</p></div>
      <div className="admin-tools"><Link to="/dashboard">Donation dashboard →</Link><button className="quiet" onClick={logout}>Sign out</button></div>
    </header>
    <div className="admin-tabs">
      {Object.entries({donors:"Donors",ngos:"NGOs",volunteers:"Volunteers",profile:"Profile"}).map(([k,v])=>
        <button key={k} aria-pressed={tab===k} onClick={()=>{setTab(k);setFeedback("");}}>{v}</button>)}
    </div>
    {tab==="profile" ? <section className="directory"><form onSubmit={save}>
      <h2>Administrator profile</h2>
      <label>Display name<input required maxLength={60} name="displayName" defaultValue={account.name}/></label>
      <label>Sign-in email<input type="email" readOnly value={account.email}/></label>
      <button>Save profile</button><p role="status">{feedback}</p>
    </form></section> : <Directory key={tab} kind={tab}/>}
  </main>;
}
