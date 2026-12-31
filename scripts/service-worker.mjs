import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'

export function writeServiceWorker(out,files){
  const code=readFileSync(new URL('./service-worker.js',import.meta.url),'utf8')
  const revision=createHash('sha256').update(code)
  for(const file of files.sort()){
    revision.update(file).update(readFileSync(out+file))
  }
  writeFileSync(out+'/sw.js',`const revision=${JSON.stringify(revision.digest('hex'))}\n`+code)
}
