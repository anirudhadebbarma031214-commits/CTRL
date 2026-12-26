const $ = (id) => document.getElementById(id);
const messages = $('messages');
const savedKey = localStorage.getItem('ctrl_gemini_key') || '';
$('api-key').value = savedKey;
$('model').value = localStorage.getItem('ctrl_gemini_model') || 'gemini-2.5-flash';
$('voice-enabled').checked = localStorage.getItem('ctrl_voice') !== 'false';

document.querySelectorAll('.nav').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.nav').forEach(n => n.classList.toggle('active', n === btn));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + btn.dataset.view));
  $('page-title').textContent = ({chat:'Good to see you.',apps:'App launcher',settings:'Settings'})[btn.dataset.view];
}));
function addMessage(role, text) {
  const wrap=document.createElement('div'); wrap.className='message '+role;
  const icon=document.createElement('div'); icon.className='message-icon'; icon.textContent=role==='assistant'?'C':'YOU';
  const body=document.createElement('div'); const who=document.createElement('b'); who.textContent=role==='assistant'?'CTRL':'YOU';
  const p=document.createElement('p'); p.textContent=text; body.append(who,p); wrap.append(icon,body); messages.append(wrap); messages.scrollTop=messages.scrollHeight;
}
async function launchApp(name) {
  const result=await window.ctrl.openApp(name);
  $('app-status').textContent=result.message;
  addMessage('assistant',result.message);
}
document.querySelectorAll('[data-app]').forEach(btn=>btn.addEventListener('click',()=>launchApp(btn.dataset.app)));
function appCommand(text) {
  const match=text.match(/^\s*(?:ctrl[, ]+)?open\s+(?:the\s+)?(.+?)\s*[.!?]*\s*$/i);
  if(!match)return null;
  const name=match[1].toLowerCase().replace(/^(app|application)\s+/,'').trim();
  const aliases={'file manager':'explorer','file explorer':'explorer','windows calculator':'calculator','mozilla firefox':'firefox'};
  const allowed=['firefox','chrome','notepad','calculator','calc','explorer','paint','roblox'];
  const app=aliases[name]||name;
  return allowed.includes(app)?app:null;
}
async function askGemini(prompt) {
  const key=localStorage.getItem('ctrl_gemini_key');
  if(!key) throw new Error('Add your Gemini API key in Settings to enable AI chat.');
  const model=localStorage.getItem('ctrl_gemini_model')||'gemini-2.5-flash';
  const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(key),{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({system_instruction:{parts:[{text:'You are CTRL, a concise, friendly male-personality desktop assistant created by ANI STUDIO. Help with questions. You can launch approved Windows apps when the user says open Firefox, Chrome, Notepad, Calculator, File Explorer, Paint, or Roblox. Never claim to control other apps, run arbitrary commands, or change system settings.'}]},contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:0.7,maxOutputTokens:900}})
  });
  const data=await response.json();
  if(!response.ok) throw new Error(data.error?.message||'Gemini request failed ('+response.status+').');
  return data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'I did not receive a text response.';
}
function speak(text) {
  if(!$('voice-enabled').checked||!('speechSynthesis' in window))return;
  speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); u.rate=1;u.pitch=.88;
  const voices=speechSynthesis.getVoices(); const preferred=voices.find(v=>/male|david|mark|guy|alex/i.test(v.name)); if(preferred)u.voice=preferred;
  speechSynthesis.speak(u);
}
$('chat-form').addEventListener('submit',async e=>{
  e.preventDefault();const input=$('prompt');const prompt=input.value.trim();if(!prompt)return;input.value='';addMessage('user',prompt);
  const app=appCommand(prompt);
  if(app){const result=await window.ctrl.openApp(app);addMessage('assistant',result.message);return;}
  const wait=document.createElement('div');wait.className='message assistant';wait.innerHTML='<div class="message-icon">C</div><div><b>CTRL</b><p>Thinking…</p></div>';messages.append(wait);messages.scrollTop=messages.scrollHeight;
  try{const answer=await askGemini(prompt);wait.remove();addMessage('assistant',answer);speak(answer);}
  catch(err){wait.remove();addMessage('assistant',err.message);}
});
$('clear-chat').addEventListener('click',()=>{messages.replaceChildren();});
$('toggle-key').addEventListener('click',()=>{$('api-key').type=$('api-key').type==='password'?'text':'password';$('toggle-key').textContent=$('api-key').type==='password'?'Show':'Hide';});
$('save-settings').addEventListener('click',()=>{
  localStorage.setItem('ctrl_gemini_key',$('api-key').value.trim());
  localStorage.setItem('ctrl_gemini_model',$('model').value);
  localStorage.setItem('ctrl_voice',$('voice-enabled').checked?'true':'false');
  $('settings-status').textContent='Settings saved on this PC.';
});
$('test-api').addEventListener('click',async()=>{
  localStorage.setItem('ctrl_gemini_key',$('api-key').value.trim());localStorage.setItem('ctrl_gemini_model',$('model').value);
  $('settings-status').textContent='Testing Gemini connection…';
  try{const answer=await askGemini('Reply with exactly: CTRL connection successful.');$('settings-status').textContent='Connected! '+answer;}
  catch(e){$('settings-status').textContent='Connection failed: '+e.message;}
});
$('test-voice').addEventListener('click',()=>{speak('Hello. I am CTRL, your desktop assistant. Systems are ready.');});
window.speechSynthesis?.getVoices();