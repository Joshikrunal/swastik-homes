// src/pages/AdminApartments.jsx
import { useEffect, useState } from "react";
import API from "../services/api";

export default function AdminApartments() {
  const [list, setList] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [form, setForm] = useState({ title:"", city:"", rent:"", building:"" });

  const fetch = async () => {
    const a = await API.get("/apartments");
    const b = await API.get("/buildings");
    setList(a.data);
    setBuildings(b.data);
  };

  useEffect(()=>{fetch()},[]);

  const submit = async(e)=>{
    e.preventDefault();
    await API.post("/apartments",form);
    fetch();
  };

  return (
    <div>
      <h2>Apartments</h2>

      <form onSubmit={submit}>
        <input placeholder="Title" onChange={e=>setForm({...form,title:e.target.value})}/>
        <input placeholder="City" onChange={e=>setForm({...form,city:e.target.value})}/>
        <input placeholder="Rent" onChange={e=>setForm({...form,rent:e.target.value})}/>

        <select onChange={e=>setForm({...form,building:e.target.value})}>
          <option>Select Building</option>
          {buildings.map(b=>(
            <option key={b._id} value={b._id}>{b.name}</option>
          ))}
        </select>

        <button>Create</button>
      </form>

      {list.map(a=>(
        <div key={a._id}>{a.title} - {a.city}</div>
      ))}
    </div>
  );
}