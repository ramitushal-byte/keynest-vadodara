import React, { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";
import { ArrowLeft, LogOut, RefreshCw, LayoutDashboard, Building2, MessageSquare, CalendarDays, UserRound, Plus, ShieldCheck } from "lucide-react";

export default function Dashboard({ user, onBack, onSignOut }) {
  const role = user.user_metadata?.account_type || "owner";
  const isSuperAdmin = user.app_metadata?.role === "super_admin";
  const [tab, setTab] = useState("overview");
  const [properties, setProperties] = useState([]);
  const [projects, setProjects] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [kind, setKind] = useState("property");
  const [form, setForm] = useState({title:"",name:"",purpose:"buy",property_type:"Apartment",locality:"",price:"",bedrooms:"",area_sqft:""});

  const load = async () => {
    setLoading(true);
    const [p, pr, e] = await Promise.all([
      (isSuperAdmin ? supabase.from("properties").select("*") : supabase.from("properties").select("*").eq("owner_id", user.id)).order("created_at",{ascending:false}),
      (isSuperAdmin ? supabase.from("projects").select("*") : supabase.from("projects").select("*").eq("owner_id", user.id)).order("created_at",{ascending:false}),
      (isSuperAdmin ? supabase.from("enquiries").select("id,buyer_name,buyer_phone,buyer_email,message,enquiry_type,preferred_visit_at,created_at,properties!inner(title,owner_id)") : supabase.from("enquiries").select("id,buyer_name,buyer_phone,buyer_email,message,enquiry_type,preferred_visit_at,created_at,properties!inner(title,owner_id)").eq("properties.owner_id",user.id)).order("created_at",{ascending:false})
    ]);
    setProperties(p.data || []); setProjects(pr.data || []); setEnquiries(e.data || []);
    if (p.error || pr.error || e.error) setMessage((p.error || pr.error || e.error).message);
    setLoading(false);
  };
  useEffect(() => { load(); }, [user.id]);

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setMessage("");
    const base = {owner_id:user.id,locality:form.locality.trim(),city:"Vadodara",approval_status:"pending",is_active:true};
    const result = kind === "project"
      ? await supabase.from("projects").insert({...base,name:form.name.trim(),starting_price:form.price?Number(form.price):null,project_status:"New Launch"})
      : await supabase.from("properties").insert({...base,title:form.title.trim(),purpose:form.purpose,property_type:form.property_type,price:form.price?Number(form.price):null,bedrooms:form.bedrooms?Number(form.bedrooms):null,area_sqft:form.area_sqft?Number(form.area_sqft):null});
    if (result.error) setMessage(result.error.message);
    else { setMessage("Submitted. Your listing is pending admin approval."); setForm({title:"",name:"",purpose:"buy",property_type:"Apartment",locality:"",price:"",bedrooms:"",area_sqft:""}); await load(); }
    setSaving(false);
  };

  const updateListing = async (table, id, values) => {
    setMessage("");
    const { data, error } = await supabase
      .from(table)
      .update(values)
      .eq("id", id)
      .select("id,approval_status,is_active")
      .maybeSingle();

    if (error) {
      setMessage("Approval failed: " + error.message);
      return;
    }
    if (!data) {
      setMessage("No listing was updated. Please check the Super Admin database permissions (RLS).");
      await load();
      return;
    }

    setMessage("Saved successfully. Status: " + (data.approval_status || "updated"));
    await load();
  };

  const nav = [["overview","Overview",LayoutDashboard],["listings","My Listings",Building2],["enquiries","My Enquiries",MessageSquare],["visits","Site Visits",CalendarDays],["profile","My Profile",UserRound], ...(isSuperAdmin ? [["admin","Admin Review",ShieldCheck]] : [])];
  return <main className="dashboard-page">
    <header className="dashboard-top"><button onClick={onBack}><ArrowLeft size={16}/> Public website</button><strong>key<span>nest</span><small>PARTNER SPACE</small></strong><button onClick={onSignOut}><LogOut size={16}/> Log out</button></header>
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar"><div className="dashboard-user"><b>{user.user_metadata?.full_name || user.email}</b><small>{isSuperAdmin ? "Super administrator" : role === "broker" ? "Broker account" : "Property owner account"}</small></div>{nav.map(([id,label,Icon])=><button key={id} className={tab===id?"dashboard-nav active":"dashboard-nav"} onClick={()=>setTab(id)}><Icon size={17}/>{label}</button>)}</aside>
      <section className="dashboard-content">
        <div className="dashboard-heading"><div><div className="eyebrow"><span/> {isSuperAdmin ? "KEYNEST ADMIN CONSOLE" : "KEYNEST PARTNER SPACE"}</div><h1>{nav.find(x=>x[0]===tab)?.[1] || "Dashboard"}</h1><p>{isSuperAdmin ? "Review submissions and manage platform listings." : "Manage your property activity in one place."}</p></div><button className="dashboard-refresh" onClick={load}><RefreshCw size={15}/> Refresh</button></div>
        {message && <p className="dashboard-message">{message}</p>}
        {loading ? <p>Loading your workspace…</p> : <>
          {tab==="overview" && <><div className="dashboard-stats"><article><small>My properties</small><b>{properties.length}</b></article><article><small>My projects</small><b>{projects.length}</b></article><article><small>Enquiries received</small><b>{enquiries.length}</b></article></div><div className="dashboard-panel"><h2>Quick actions</h2><button className="dashboard-submit" onClick={()=>setTab("listings")}> <Plus size={16}/> Add a listing</button></div><p className="dashboard-note">New listings remain pending until KeyNest admin approval.</p></>}
          {tab==="listings" && <><div className="dashboard-panel"><div className="dashboard-panel-title"><h2>Add a listing</h2><select value={kind} onChange={e=>setKind(e.target.value)}><option value="property">Property</option><option value="project">Project</option></select></div><form className="dashboard-form" onSubmit={submit}>
            {kind==="property"?<><label>Property title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Purpose<select value={form.purpose} onChange={e=>setForm({...form,purpose:e.target.value})}><option value="buy">For sale</option><option value="rent">For rent</option></select></label><label>Property type<select value={form.property_type} onChange={e=>setForm({...form,property_type:e.target.value})}>{["Apartment","Villa","Plot","Independent House","Shop","Office","Warehouse"].map(x=><option key={x}>{x}</option>)}</select></label><label>Bedrooms<input type="number" min="0" value={form.bedrooms} onChange={e=>setForm({...form,bedrooms:e.target.value})}/></label><label>Area (sq.ft.)<input type="number" min="0" value={form.area_sqft} onChange={e=>setForm({...form,area_sqft:e.target.value})}/></label></>:<label>Project name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}
            <label>Locality<input required value={form.locality} onChange={e=>setForm({...form,locality:e.target.value})} placeholder="Gotri"/></label><label>Price (INR)<input type="number" min="0" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><button className="dashboard-submit" disabled={saving}>{saving?"Submitting…":"Submit for approval"}</button>
          </form></div><div className="dashboard-panel"><h2>Your submitted listings</h2>{[...properties.map(x=>({...x,label:x.title,type:"Property"})),...projects.map(x=>({...x,label:x.name,type:"Project"}))].map(x=><div className="dashboard-row" key={x.id}><div><b>{x.label}</b><small>{x.type} · {x.locality}</small></div><span>{x.approval_status}</span></div>)}{properties.length+projects.length===0&&<p>No listings submitted yet.</p>}</div></>}
          {tab==="enquiries" && <div className="dashboard-panel"><h2>Enquiries on your listings</h2>{enquiries.length===0?<p>No enquiries yet. They will appear here when buyers contact you.</p>:enquiries.map(x=><article className="enquiry-card" key={x.id}><b>{x.buyer_name}</b><small>{x.properties?.title}</small><p><a href={"tel:"+x.buyer_phone}>{x.buyer_phone}</a> {x.buyer_email||""}</p><p>{x.message}</p><small>{new Date(x.created_at).toLocaleString("en-IN")}</small></article>)}</div>}
          {tab==="visits" && <div className="dashboard-panel"><h2>Site visit requests</h2>{enquiries.filter(x=>x.enquiry_type==="site_visit").map(x=><article className="enquiry-card" key={x.id}><b>{x.buyer_name}</b><p>{x.properties?.title}</p><p>{x.buyer_phone}</p><small>{x.preferred_visit_at||"Time to be confirmed"}</small></article>)}{!enquiries.some(x=>x.enquiry_type==="site_visit")&&<p>No site visits requested yet.</p>}</div>}
          {tab==="profile" && <div className="dashboard-panel"><h2>Account information</h2><p>Name: {user.user_metadata?.full_name||"Not provided"}</p><p>Email: {user.email}</p><p>Account type: {isSuperAdmin ? "Super administrator" : role}</p></div>}
          {tab==="admin" && isSuperAdmin && <><div className="dashboard-panel"><h2>Pending property approvals</h2>{properties.filter(x=>x.approval_status==="pending").length===0?<p>No pending property approvals.</p>:properties.filter(x=>x.approval_status==="pending").map(x=><article className="enquiry-card" key={x.id}><b>{x.title}</b><small>{x.locality}, {x.city} · {x.purpose} · {x.approval_status} · Owner: {x.owner_id}</small><div className="admin-actions"><button onClick={()=>updateListing("properties",x.id,{approval_status:"approved",is_active:true})}>Approve</button><button onClick={()=>updateListing("properties",x.id,{approval_status:"rejected"})}>Reject</button><button onClick={()=>updateListing("properties",x.id,{is_active:false})}>Deactivate</button></div></article>)}</div><div className="dashboard-panel"><h2>Pending project approvals</h2>{projects.filter(x=>x.approval_status==="pending").length===0?<p>No pending project approvals.</p>:projects.filter(x=>x.approval_status==="pending").map(x=><article className="enquiry-card" key={x.id}><b>{x.name}</b><small>{x.locality}, {x.city} · {x.approval_status} · Owner: {x.owner_id}</small><div className="admin-actions"><button onClick={()=>updateListing("projects",x.id,{approval_status:"approved",is_active:true})}>Approve</button><button onClick={()=>updateListing("projects",x.id,{approval_status:"rejected"})}>Reject</button><button onClick={()=>updateListing("projects",x.id,{is_active:false})}>Deactivate</button></div></article>)}</div></> }
        </>}
      </section>
    </div>
  </main>;
}
