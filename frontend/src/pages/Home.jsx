import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

function Home() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, pending: 0, distributed: 0, picked: 0 });

  useEffect(() => {
    axios.get("http://localhost:5000/donations").then((res) => {
      const data = res.data;
      setStats({
        total: data.length,
        pending: data.filter((d) => d.status === "Pending").length,
        distributed: data.filter((d) => d.status === "Distributed").length,
        picked: data.filter((d) => d.status === "Picked").length,
      });
    });
  }, []);

  const actions = [
    ["/add","Add donation","Record surplus food", "M12 5v14M5 12h14"],
    ["/pickup","Assign pickup","Choose a volunteer","M2 17V6h12v11H8M14 10h4l4 4v3h-2M14 17h2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0"],
    ["/distribution","Distribution","Record a delivery","M3 7l9-4 9 4v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5"],
    ["/reports","Reports","Review donation trends","M4 4v16h17M9 15v-4m5 4V6m5 9V9"]
  ];
  return (
    <main className="overview">
      <section className="welcome">
        <div>
          <p className="kicker">Food waste management</p>
          <h1>Share food.<br/><em>Reduce waste.</em></h1>
          <p>Coordinate donations, pickups and deliveries with volunteers and local NGOs.</p>
          <button onClick={() => navigate("/dashboard")}>Open dashboard <span>→</span></button>
        </div>
        <svg className="harvest" viewBox="0 0 460 330" aria-hidden="true">
          <circle cx="230" cy="163" r="148" fill="#417563"/>
          <ellipse cx="238" cy="302" rx="173" ry="14" fill="#0b352e"/>
          <g fill="#e0f99e"><path id="star" d="M54 83q0 19 17 19-17 0-17 19 0-19-17-19 17 0 17-19"/><use href="#star" x="347" y="65"/><use href="#star" x="226" y="-61"/></g>
          <g transform="rotate(26 319 130)">
            <rect x="290" y="22" width="66" height="220" rx="33" fill="#f7b15b"/>
            <path d="M294 80l34-30m-34 69 34-30m-34 69 34-30" stroke="#ffe1a3" strokeWidth="11" strokeLinecap="round"/>
          </g>
          <path d="M176 218Q39 142 86 122Q43 52 126 83Q153 14 184 88Q246 50 176 218" fill="#a7da65"/>
          <path d="M169 199L125 84m28 68 23-53m-29 37-44-19" fill="none" stroke="#438654" strokeWidth="6" strokeLinecap="round"/>
          <circle cx="227" cy="143" r="54" fill="#ff7256"/>
          <path d="M219 98l-31-15 32 3 10-28 4 29 29-2-24 13 2 17-16-11-19 12z" fill="#174d39"/>
          <g fill="#75b958"><circle cx="273" cy="171" r="39"/><circle cx="321" cy="145" r="35"/><circle cx="350" cy="183" r="40"/></g>
          <circle cx="144" cy="191" r="47" fill="#ffbd42"/>
          <path d="M83 184h300l-24 113H107z" fill="#d48a51"/>
          <path d="M72 175h322v37H72zm17 45h288v35H89zm9 43h270v34H98z" fill="#ffd69c"/>
          <circle cx="233" cy="237" r="43" fill="#fff6de"/>
          <path d="M233 260l-22-23c-15-19 10-32 22-14 12-18 37-5 22 14z" fill="#ed6749"/>
        </svg>
      </section>
      <dl className="metrics">
        {[["Total donations",stats.total],["Pending",stats.pending],["Picked up",stats.picked],["Distributed",stats.distributed]].map(([name,count]) =>
          <div key={name}><dt>{name}</dt><dd>{count}</dd></div>)}
      </dl>
      <h2>Quick actions</h2>
      <div className="actions">
        {actions.map(([path,title,desc,d]) =>
          <button key={path} onClick={() => navigate(path)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>
            <strong>{title}</strong>{desc}
          </button>)}
      </div>
      <section className="workflow"><h2>How it works</h2><p>Donors offer food → Volunteers collect it → NGOs distribute it to people in the community.</p></section>
    </main>
  );
}

export default Home;