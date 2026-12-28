import type {Observation} from './observation';

const STORE='observations';
const WEEK=7*24*60*60_000;
const LIMIT=12_000;
const open=():Promise<IDBDatabase>=>new Promise((resolve,reject)=>{
  const request=indexedDB.open('memescope.history.v1',1);
  request.onupgradeneeded=()=>{
    const table=request.result.createObjectStore(STORE,{keyPath:['mint','pool','at']});
    table.createIndex('byTime','at');
  };
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error('History unavailable'));
});

// Each tab writes immutable observations by mint, pool and retrieval timestamp.
// Cleanup is limited to this store. Watchlists and paper journals are separate.
export async function historyFor(mint:string,pool:string,point:Observation|null,clear=false):Promise<Observation[]> {
  const db=await open();
  try {
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      const table=tx.objectStore(STORE);
      const range=IDBKeyRange.bound([mint,pool,0],[mint,pool,Number.MAX_SAFE_INTEGER]);
      const cutoff=Date.now()-WEEK;
      let result:Observation[]=[];
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error);
      if (clear) { table.delete(range);return; }
      const read=()=>{
        const req=table.getAll(range);
        req.onsuccess=()=>{result=req.result.filter(r=>r.at>=cutoff && r.price>0 && Number.isFinite(r.price));};
      };
      const trim=()=>{
        const counter=table.count();
        counter.onsuccess=()=>{
          let remove=counter.result-LIMIT;
          const cursor=table.index('byTime').openKeyCursor();
          cursor.onsuccess=()=>{
            const item=cursor.result;
            if (item && (Number(item.key)<cutoff || remove>0)) {
              table.delete(item.primaryKey); remove--; item.continue();
            } else read();
          };
        };
      };
      if (point && point.mint===mint && point.pool===pool && point.at>=cutoff) {
        const existing=table.getKey([mint,pool,point.at]);
        existing.onsuccess=()=>{
          if(!existing.result) table.add(point);
          trim();
        };
      } else trim();
    });
  } finally { db.close(); }
}
