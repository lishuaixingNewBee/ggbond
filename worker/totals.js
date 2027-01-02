import {fold} from './history.js'

const whole=n=>Number.isSafeInteger(n)?n:null
const counts=db=>db.prepare(`SELECT (SELECT value FROM race_stats WHERE key='racers') AS racers,
  (SELECT value FROM race_stats WHERE key='players') AS players`).first()
  .then(row=>({racers:whole(row?.racers),players:whole(row?.players)}),()=>({racers:null,players:null}))
// The play records and their totals may be kept in a database of their own
// (`stats`, the Worker's STATS): the totals are kept up there, and the two
// counts copied here, for compatibility with existing telemetry databases.
export async function recount(db,now=Date.now(),stats=db){
  if(!db)return null
  // A database made before history.sql stops here and keeps the numbers it
  // has; one where it has not finished changes nothing.
  if(stats&&await fold(stats,now)){
    const at=Math.floor(now/1000)
    // Never below the numbers stored before.
    if(stats===db){
      await db.prepare(`INSERT INTO race_stats (key,value,at)
        SELECT t.key,MAX(t.value,COALESCE(r.value,0)),?1 FROM play_totals t LEFT JOIN race_stats r ON r.key=t.key
        WHERE t.key IN ('players','racers')
        ON CONFLICT(key) DO UPDATE SET value=excluded.value,at=excluded.at`).bind(at).run()
    }else{
      const {results}=await stats.prepare("SELECT key,value FROM play_totals WHERE key IN ('players','racers')").all()
      const store=db.prepare(`INSERT INTO race_stats (key,value,at) VALUES (?1,?2,?3)
        ON CONFLICT(key) DO UPDATE SET value=MAX(race_stats.value,excluded.value),at=excluded.at`)
      const rows=results.filter(r=>Number.isSafeInteger(r.value))
      if(rows.length)await db.batch(rows.map(r=>store.bind(r.key,r.value,at)))
    }
  }
  return counts(db)
}
