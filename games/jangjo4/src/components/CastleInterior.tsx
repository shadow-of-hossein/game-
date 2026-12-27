import React,{useState} from "react";
import styles from "./CastleInterior.module.css";
type Props={king:string;onClose:()=>void;onNavigate:(tab:string)=>void};
const floors=[
 {id:1,title:"طبقهٔ نخست · حیاط و نگهبانی",rooms:[{name:"دروازه",icon:"▣",desc:"ورودی اصلی دژ و محل کنترل رفت‌وآمد."},{name:"حیاط اسب‌ها",icon:"♞",desc:"حیاط حرکت شاه، اصطبل و آماده‌شدن همراهان."},{name:"تالار نگهبانان",icon:"⚔",desc:"محل استقرار نگهبانان و فرماندهی دروازه."},{name:"خزانه",icon:"◈",desc:"نگهداری سکه‌ها و دارایی‌های پادشاهی."},{name:"انبار",icon:"▥",desc:"ذخیرهٔ آذوقه و کالاهای قلمرو."}]},
 {id:2,title:"طبقهٔ دوم · تالار سلطنتی",rooms:[{name:"تالار شاه",icon:"♛",desc:"جایگاه پادشاه و دیدار با سفیران."},{name:"شورای کشور",icon:"⚖",desc:"بررسی مالیات، جمعیت و امور قلمرو."},{name:"تالار پذیرایی",icon:"❖",desc:"پذیرایی از مهمانان و برگزاری مراسم."},{name:"بالکن",icon:"⌑",desc:"چشم‌انداز شهر و دیوارهای قلعه."}]},
 {id:3,title:"طبقهٔ سوم · فرماندهی و دانش",rooms:[{name:"اتاق جنگ",icon:"⚔",desc:"برنامه‌ریزی دفاع و مدیریت سپاه."},{name:"کتابخانه",icon:"▤",desc:"سالنامه‌ها، نقشه‌ها و دانش سرزمین."},{name:"اتاق نقشه‌ها",icon:"⌖",desc:"نقشهٔ قلمروها و گزارش راه‌ها."},{name:"رصدخانه",icon:"☼",desc:"برج دیده‌بانی و مشاهدهٔ آسمان."}]}
];
export function CastleInterior({king,onClose,onNavigate}:Props){
 const [floor,setFloor]=useState(2),[selected,setSelected]=useState("تالار شاه"),[doorOpen,setDoorOpen]=useState(true),[kingRoom,setKingRoom]=useState("تالار شاه"),[mounted,setMounted]=useState(false),[escorted,setEscorted]=useState(true);
 const rooms=floors.find(f=>f.id===floor)!.rooms,room=rooms.find(r=>r.name===selected)||rooms[0];
 const navigate=()=>{if(selected==="اتاق جنگ"||selected==="تالار نگهبانان")onNavigate("army");else if(selected==="شورای کشور"||selected==="خزانه"||selected==="انبار")onNavigate("economy");else if(selected==="اتاق نقشه‌ها")onNavigate("diplomacy");else onClose();};
 return <section className={styles.castle}>
  <header className={styles.header}><div><small>کاخ سلطنتی</small><h2>دژ شاهانهٔ {king}</h2></div><button onClick={onClose}>×</button></header>
  <div className={styles.floorTabs}>{floors.map(f=><button key={f.id} className={floor===f.id?styles.active:""} onClick={()=>{setFloor(f.id);setSelected(f.rooms[0].name);setKingRoom(f.rooms[0].name);}}>{f.id} · طبقه</button>)}</div>
  <div className={styles.scene}>
   <div className={styles.castleSky}><span>✥</span><small>حیاط مرکزی و برج‌های دژ</small></div>
   <div className={styles.floorTitle}>{floors[floor-1].title}</div>
   <div className={styles.roomGrid}>{rooms.map((r,i)=><button key={r.name} className={selected===r.name?styles.selected:styles.room} onClick={()=>{setSelected(r.name);setKingRoom(r.name);}}><span>{r.icon}</span><b>{r.name}</b><small>{i%2===0?"اتاق شمالی":"اتاق جنوبی"}</small>{kingRoom===r.name&&<em>♛</em>}</button>)}</div>
   <div className={styles.stairs}><button onClick={()=>setFloor(f=>Math.max(1,f-1))} disabled={floor===1}>↓ طبقهٔ پایین</button><button onClick={()=>setFloor(f=>Math.min(3,f+1))} disabled={floor===3}>↑ طبقهٔ بالا</button></div>
  </div>
  <div className={styles.roomDetails}><div><small>اتاق انتخاب‌شده · محل حضور شاه</small><h3>{room.name}</h3><p>{room.desc}</p><small>{mounted?"♞ شاه سوار بر اسب است":"♛ شاه پیاده حرکت می‌کند"} · {escorted?"⚔ نگهبانان همراه‌اند":"شاه بدون همراه حرکت می‌کند"}</small></div><button className={doorOpen?styles.doorOpen:styles.doorClosed} onClick={()=>setDoorOpen(v=>!v)}>{doorOpen?"در باز است · بستن در":"در بسته است · بازکردن در"}</button></div>
  <div className={styles.actions}><button onClick={()=>setMounted(v=>!v)}>{mounted?"پیاده شدن از اسب":"سوار شدن به اسب"}</button><button onClick={()=>setEscorted(v=>!v)}>{escorted?"مرخص کردن نگهبانان":"همراهی نگهبانان"}</button><button onClick={()=>onNavigate("build")}>ساخت‌وساز</button><button onClick={()=>onNavigate("army")}>فرماندهی سپاه</button><button onClick={()=>onNavigate("economy")}>امور کشور</button><button onClick={()=>onNavigate("diplomacy")}>سفیران و نامه‌ها</button><button className={styles.exit} onClick={onClose}>بازگشت به میدان</button></div>
 </section>;
}