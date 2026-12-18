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

function readCard(file){
  const {name,handle,paragraphs,cyan,amber,avatar}=JSON.parse(fs.readFileSync(file,'utf8'))
  if(typeof name!=='string'||!name.trim()||typeof handle!=='string'||!/^\w{1,15}$/.test(handle))
    throw Error('Invalid attribution')
  if(!Array.isArray(paragraphs)||!paragraphs.length||!paragraphs.every(s=>typeof s==='string'&&s.trim()))
    throw Error('Expected nonempty paragraphs')
  for(const word of [cyan,amber]){
    if(word!==undefined && (typeof word!=='string'||!word.trim()||!paragraphs.some(p=>p.includes(word))))
      throw Error('Unmatched highlight')
  }
  const data={name,handle,paragraphs,cyan,amber}
  if(avatar){
    const bytes=fs.readFileSync(path.resolve(path.dirname(file),avatar))
    const type=bytes.readUInt16BE()===0xffd8?'jpeg':bytes.readUInt32BE()===0x89504e47?'png':null
    if(!type)throw Error('Expected JPEG or PNG')
    data.avatar='data:image/'+type+';base64,'+bytes.toString('base64')
  }
  return data
}

async function main(input,output){
  if(!input||!output?.endsWith('.png'))throw Error('Usage: node render.cjs input.json post.png')
  const data=readCard(input)
  data.font=fontData()
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try{
    const page=await browser.newPage({viewport:{width:1080,height:1350}})
    await page.goto(pathToFileURL(path.join(__dirname,'card.html')).href)
    await page.evaluate(async data=>{await render(data);fit()},data)
    fs.writeFileSync(output,await page.screenshot({type:'png'}),{flag:'wx'})
  }finally{
    await browser.close()
  }
}
main(...process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1})
