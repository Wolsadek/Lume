'use client';

import { useState } from 'react';

export default function ItemSignals({itemType,itemId,initial}){
 const [state,setState]=useState(initial||'');const [busy,setBusy]=useState(false);
 async function choose(next){setBusy(true);try{const response=await fetch('/api/signals',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({itemType,itemId,state:next===state?'clear':next})});const data=await response.json();if(response.ok)setState(data.state==='clear'?'':data.state);}finally{setBusy(false)}}
 return <div className="item-signals" aria-label="Como esta descoberta parece para você"><button type="button" className={state==='interested'?'active':''} onClick={()=>choose('interested')} disabled={busy}>Me interessa</button><button type="button" className={state==='saved'?'active':''} onClick={()=>choose('saved')} disabled={busy}>Salvar</button><button type="button" className={state==='dismissed'?'active':''} onClick={()=>choose('dismissed')} disabled={busy}>Agora não</button></div>;
}
