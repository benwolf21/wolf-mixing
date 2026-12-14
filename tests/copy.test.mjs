import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
function setup(lang,writeText,legacy=false){
 const handlers={}
 const events={addEventListener(name,fn){handlers[name]=fn}}
 const field={value:'Demo',select(){this.selected=true},focus(){this.focused=true}}
 const status={}
 const nodes={'startform':events,'fb-copy':events,'fb-text':field,'copy-status':status}
 const document={documentElement:{lang},getElementById:id=>nodes[id],execCommand:()=>legacy}
 runInNewContext(read('copy-message.js'),{document,navigator:{clipboard:writeText?{writeText}:undefined}})
 return {handlers,field,status,button:events}
}
for(const lang of ['en','fr']){
 test(lang+' page loads the handler and announces success only after completion',async()=>{
   const html=read(lang==='fr'?'fr.html':'index.html')
   assert.ok(html.includes('role="status" id="copy-status"'))
   assert.ok(html.includes('<script src="copy-message.js"></script>'))
   const pending=Promise.withResolvers()
   let copied
   const {handlers,status,button}=setup(lang,value=>{copied=value;return pending.promise})
   const click=handlers.click()
   assert.equal(button.disabled,true)
   assert.match(status.textContent,/…$/)
   pending.resolve()
   await click
   assert.equal(copied,'Demo')
   assert.equal(status.textContent,lang==='fr'?'Message copié.':'Message copied.')
   assert.equal(button.disabled,false)
 })
 test(lang+' denial or failed legacy copy leaves the message selected',async()=>{
   for(const write of [async()=>{throw Error('denied')},undefined]){
     const {handlers,status,field,button}=setup(lang,write)
     await handlers.click()
     assert.match(status.textContent,lang==='fr'?/impossible/:/failed/)
     assert.ok(field.selected && field.focused)
     assert.equal(button.disabled,false)
   }
 })
}
test('a new draft invalidates any pending confirmation',async()=>{
 const pending=Promise.withResolvers()
 const {handlers,status,field}=setup('en',()=>pending.promise)
 const click=handlers.click()
 handlers.submit()
 field.value='New draft'
 pending.resolve()
 await click
 assert.equal(status.textContent,'')
})
test('a successful legacy copy still works',async()=>{
 const {handlers,status}=setup('fr',undefined,true)
 await handlers.click()
 assert.equal(status.textContent,'Message copié.')
})
