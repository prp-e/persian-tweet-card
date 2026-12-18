const fs=require('node:fs')
const path=require('node:path')
const {homedir}=require('node:os')
const {execFileSync}=require('node:child_process')
const {createHash}=require('node:crypto')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')

function fontData(){
  const local=process.env.DROID_NASKH
  const file=local || path.join(homedir(),'.cache','persian-tweet-card','DroidNaskh-Regular.ttf')
  const download=!local && !fs.existsSync(file)
  const bytes=download ? execFileSync('curl',['-fsSL','--max-time','45',
    'https://raw.githubusercontent.com/aosp-mirror/platform_frameworks_base/android-4.4_r1/data/fonts/DroidNaskh-Regular.ttf']) : fs.readFileSync(file)
  const digest=createHash('sha256').update(bytes).digest('hex')
  if(digest!=='98d6735c3d52fd970241aff50785a674b934c672cbfa83185269e89f2983408a')
    throw Error('Droid Arabic Naskh checksum mismatch')
  if(download){
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file,bytes,{flag:'wx'})
  }
  return 'data:font/ttf;base64,'+bytes.toString('base64')
}
