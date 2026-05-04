// src/pages/VisitRequests.jsx
import { useEffect, useState } from "react";
import API from "../services/api";

export default function VisitRequests() {
  const [data,setData]=useState([]);

  const fetch=async()=>{
    const res=await API.get("/bookings");
    setData(res.data);
  };

  useEffect(()=>{fetch()},[]);

  const update=async(id,status)=>{
    await API.put(`/bookings/${id}`,{status});
    fetch();
  };

  return (
    <div>
      <h2>Visit Requests</h2>

      {data.map(v=>(
        <div key={v._id}>
          {v.apartment?.title} - {v.status}

          {v.status==="pending" && (
            <>
              <button onClick={()=>update(v._id,"approved")}>Approve</button>
              <button onClick={()=>update(v._id,"rejected")}>Reject</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}