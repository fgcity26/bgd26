"use client";
import { useMemo, useState } from "react";
const products=[
 {name:"Wireless Earbuds (Sample)",cat:"Electronics",cny:25,kg:0.2,emoji:"🎧"},
 {name:"Ladies Handbag (Sample)",cat:"Fashion",cny:38,kg:0.6,emoji:"👜"},
 {name:"Smart Watch (Sample)",cat:"Electronics",cny:55,kg:0.3,emoji:"⌚"},
 {name:"Sneakers (Sample)",cat:"Fashion",cny:68,kg:0.9,emoji:"👟"},
 {name:"LED Strip Light (Sample)",cat:"Home",cny:18,kg:0.4,emoji:"💡"},
 {name:"Kids Toy Car (Sample)",cat:"Toys",cny:22,kg:0.5,emoji:"🚗"},
];
export default function Page(){
 const [q,setQ]=useState(""); const [rate,setRate]=useState(18); const [ship,setShip]=useState(850); const [profit,setProfit]=useState(20); const [sel,setSel]=useState(products[0]); const [qty,setQty]=useState(10); const [name,setName]=useState(""); const [phone,setPhone]=useState(""); const [link,setLink]=useState("");
 const list=products.filter(p=>(p.name+p.cat).toLowerCase().includes(q.toLowerCase()));
 const unit=Math.round(sel.cny*rate + sel.kg*ship); const sell=Math.round(unit*(1+profit/100)); const total=sell*qty;
 const msg=encodeURIComponent(`Assalamu alaikum BGD26, 1688 sourcing order:\nProduct: ${sel.name}\n1688 link: ${link||"-"}\nQty: ${qty}\nEstimated unit: ৳${sell}\nEstimated total: ৳${total}\nName: ${name}\nPhone: ${phone}`);
 return <main style={{fontFamily:"sans-serif",maxWidth:1100,margin:"auto",padding:20}}>
 <h1>🇨🇳 1688 Sourcing — BGD26</h1>
 <p>চায়না থেকে পণ্য আনুন নিজের নামে। <b>Demo sample products</b> — live 1688 product আসবে API key যোগ হলে।</p>
 <input placeholder="Search product..." value={q} onChange={e=>setQ(e.target.value)} style={{width:"100%",padding:14,fontSize:18,borderRadius:10,border:"1px solid #ccc"}}/>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:12,margin:"16px 0"}}>
 {list.map(p=><button key={p.name} onClick={()=>setSel(p)} style={{padding:16,borderRadius:12,border:sel.name===p.name?"3px solid green":"1px solid #ddd",background:"#fff",cursor:"pointer"}}>
 <div style={{fontSize:48}}>{p.emoji}</div><b>{p.name}</b><br/>{p.cat}<br/>¥{p.cny} · {p.kg}kg<br/><b>৳{Math.round((p.cny*rate+p.kg*ship)*(1+profit/100))}</b></button>)}
 </div>
 <h2>💰 BDT Price Calculator</h2>
 <label>CNY→BDT rate <input type="number" value={rate} onChange={e=>setRate(+e.target.value)}/></label>{" "}
 <label>Shipping ৳/kg <input type="number" value={ship} onChange={e=>setShip(+e.target.value)}/></label>{" "}
 <label>Profit % <input type="number" value={profit} onChange={e=>setProfit(+e.target.value)}/></label>
 <p>Selected: <b>{sel.name}</b> ¥{sel.cny} × ৳{rate} + {sel.kg}kg × ৳{ship} = cost ৳{unit} → sell <b>৳{sell}</b></p>
 <h2>🛒 Order Form</h2>
 <input placeholder="1688 product link (paste)" value={link} onChange={e=>setLink(e.target.value)} style={{width:"100%",padding:12,margin:4}}/>
 <input placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} style={{width:"100%",padding:12,margin:4}}/>
 <input placeholder="Mobile number" value={phone} onChange={e=>setPhone(e.target.value)} style={{width:"100%",padding:12,margin:4}}/>
 <label>Quantity <input type="number" value={qty} onChange={e=>setQty(+e.target.value)}/></label>
 <p>Estimated total: <b>৳{total.toLocaleString()}</b> (final price confirm হবে WhatsApp-এ)</p>
 <a href={`https://wa.me/8801859180732?text=${msg}`} target="_blank" style={{display:"inline-block",background:"#25D366",color:"#fff",padding:"14px 24px",borderRadius:10,fontWeight:"bold",textDecoration:"none"}}>WhatsApp-এ Order করুন</a>
 <p>কিনুন, ঘুরুন, উপভোগ করুন — BGD26 · shop.bgd26.com</p>
 </main>
}
