if(!window.readOnly50){
(()=>{
const CONFIG_KEY='shukatsu-sync-config-v1',SESSION_KEY='shukatsu-sync-session-v1',SETTINGS_SHADOW_KEY='shukatsu-sync-settings-shadow-v1',SETTINGS_TOUCHED_KEY='shukatsu-sync-settings-touched-v1';
const DEFAULT_CONFIG={url:'https://vumprsicjayrgpbjufpg.supabase.co',key:'sb_publishable_83jZvZkVflQdZ_-9mj5WWA_khCL3-Nr'};
let cfg=read(CONFIG_KEY,DEFAULT_CONFIG),session=read(SESSION_KEY,null),busy=false,again=false,applyingSettings=false;
if(!cfg.url||!cfg.key)cfg=DEFAULT_CONFIG;
const button=document.createElement('button');button.className='btn';button.id='syncBtn';button.innerHTML='☁ <span class="label">同期設定</span>';document.querySelector('.actions').insertBefore(button,document.getElementById('addBtn'));
const modal=document.createElement('div');modal.className='modal';modal.id='syncModal';modal.innerHTML=`<section class="dialog"><header class="dlghead"><h2>クラウド同期</h2><button class="close" id="syncClose" aria-label="閉じる">×</button></header><p class="minor">Safari版とホーム画面版の両方で、同じSupabase接続先・同じアカウントを使ってください。企業情報、選考履歴、手動集計値、配色設定を同期します。新しい端末では起動時と画面に戻った時にも同期します。</p><form id="syncForm"><div class="form"><div class="field full"><label>Supabase Project URL</label><input id="syncUrl" type="url" placeholder="https://xxxx.supabase.co" required></div><div class="field full"><label>Publishable / anon key</label><input id="syncKey" autocomplete="off" placeholder="sb_publishable_… または anon key" required></div><div class="field"><label>メールアドレス</label><input id="syncEmail" type="email" autocomplete="username" required></div><div class="field"><label>パスワード</label><input id="syncPassword" type="password" autocomplete="current-password" required></div></div><div class="dlgfoot"><button type="button" class="btn" id="syncSaveConfig">接続先を保存</button><button type="button" class="btn" id="syncSignup">アカウント作成</button><button type="submit" class="btn primary" id="syncLogin">ログイン・同期</button></div></form><div class="syncbar" id="syncMessage"></div><div class="dlgfoot"><button type="button" class="btn" id="syncCheck">読み取りで接続確認</button><button type="button" class="btn" id="syncNow">今すぐ同期</button><button type="button" class="btn" id="syncLogout">ログアウト</button></div><p class="minor">個人用プロジェクトのURLと公開キーのみ入力してください。service_role / secret keyは入力しないでください。同期にはSupabaseの最新schema SQLが必要です。</p></section>`;document.body.appendChild(modal);
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}}
function msg(s){document.getElementById('syncMessage').textContent=window.explain100?.(s)||s}
const serialKey='shukatsu-serials-v1';function tracked(k){return k===serialKey|| k===window.stageSettingsKey||k==='shukatsu-theme-v1'||k==='shukatsu-design-template-v1'||k==='shukatsu-custom-colors-v1'||k==='shukatsu-home-icon-color-v1'||k==='shukatsu-stage-overrides-v1'||k==='shukatsu-overall-adjustment-v1'||/^shukatsu-app48-\d{4}$/.test(k)||k.startsWith('shukatsu-stage-overrides-year-')||k.startsWith('shukatsu-overall-adjustment-year-')}
function touchSettings(){if(!applyingSettings){Storage.prototype.__shukatsuOriginalSet.call(localStorage,SETTINGS_TOUCHED_KEY,String(Date.now()));window.dispatchEvent(new Event('shukatsu-settings-changed'))}}
const storageSet=Storage.prototype.setItem,storageRemove=Storage.prototype.removeItem;
Storage.prototype.__shukatsuOriginalSet=storageSet;
Storage.prototype.setItem=function(k,v){const before=this.getItem(k);storageSet.call(this,k,v);if(this===localStorage&&k!==serialKey&&tracked(String(k))&&before!==String(v))touchSettings()};
Storage.prototype.removeItem=function(k){const before=this.getItem(k);storageRemove.call(this,k);if(this===localStorage&&tracked(String(k))&&before!==null)touchSettings()};
function collectSettings(){const out={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&tracked(k))out[k]=localStorage.getItem(k)}return out}
function snapshotString(v){return JSON.stringify(v,Object.keys(v||{}).sort())}
function changed(a,b){return snapshotString(a)!==snapshotString(b)}
function setHint(text){const node=document.getElementById('syncStateHint');if(node)node.textContent=text}
function setCfg(){const next100={url:document.getElementById('syncUrl').value.trim().replace(/\/$/,''),key:document.getElementById('syncKey').value.trim()};if(session&&next100.url!==cfg.url){msg('接続先の変更前にログアウトしてください');return false}if(!/^https:\/\/[^/?#@]+$/i.test(next100.url)){msg('HTTPSのプロジェクトURLを確認してください');return false}cfg=next100;if(!/^https:\/\//.test(cfg.url)){msg('HTTPSのProject URLを確認してください。');return false}localStorage.setItem(CONFIG_KEY,JSON.stringify(cfg));msg('接続先をこの端末に保存しました。');return true}
function ready(){if(!/^https:\/\/[^/?#@]+$/i.test(cfg.url))throw Error('同期先はHTTPSのプロジェクトURLを指定してください');if(!cfg.url||!cfg.key)throw Error('まずProject URLと公開キーを保存してください。')}
async function req(path,options={}){ready();const headers={'apikey':cfg.key,'Content-Type':'application/json'};if(options.token)headers.Authorization='Bearer '+options.token;if(options.prefer)headers.Prefer=options.prefer;const response=await fetch(cfg.url+path,{method:options.method||'GET',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',headers,body:options.body?JSON.stringify(options.body):undefined});const text=await response.text();let body=null;try{body=text?JSON.parse(text):null}catch(e){body=text}if(!response.ok)throw Object.assign(Error(body?.msg||body?.message||body?.error_description||body?.error||('HTTP '+response.status)),{transient:[408,429,500,502,503,504].includes(response.status)});return body}
async function access(){const refresh=async()=>{const stored=read(SESSION_KEY,null);if(stored?.access_token)session=stored;if(!session?.access_token)throw Error('先にログインしてください。');if(session.expires_at>Date.now()+45000)return session;try{const r=await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}});session={...r,expires_at:Date.now()+(r.expires_in||3600)*1000};localStorage.setItem(SESSION_KEY,JSON.stringify(session));return session}catch(e){const latest=read(SESSION_KEY,null);if(latest?.refresh_token&&latest.refresh_token!==session.refresh_token&&latest.expires_at>Date.now()+45000){session=latest;return session}if(/refresh token|already used|invalid grant/i.test(e.message))throw Error('ログインの有効期限が切れました。同期設定からログイン・同期をやり直してください。端末内の応募情報は保持されています。');throw e}};return navigator.locks?await navigator.locks.request('shukatsu-auth-refresh',refresh):await refresh()}
function applySettings(snapshot){applyingSettings=true;try{const existing=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&tracked(k))existing.push(k)}existing.forEach(k=>{if(!Object.prototype.hasOwnProperty.call(snapshot||{},k))storageRemove.call(localStorage,k)});Object.entries(snapshot||{}).forEach(([k,v])=>{if(tracked(k))storageSet.call(localStorage,k,String(v))});if(window.applySyncedAppSettings)window.applySyncedAppSettings();}finally{applyingSettings=false}}
async function syncSettings(s){const local=collectSettings(),shadow=read(SETTINGS_SHADOW_KEY,null),touched=Number(localStorage.getItem(SETTINGS_TOUCHED_KEY)||0),rows=await req('/rest/v1/app_settings?select=user_id,payload,updated_at&user_id=eq.'+encodeURIComponent(s.user.id),{token:s.access_token});const remoteRow=rows?.[0];if(!remoteRow){const stamp=new Date().toISOString();await req('/rest/v1/app_settings?on_conflict=user_id',{method:'POST',token:s.access_token,body:{user_id:s.user.id,payload:local,updated_at:stamp},prefer:'resolution=merge-duplicates,return=minimal'});storageSet.call(localStorage,SETTINGS_SHADOW_KEY,JSON.stringify(local));storageSet.call(localStorage,SETTINGS_TOUCHED_KEY,String(Date.parse(stamp)));return}
const remote=remoteRow.payload||{};let chosen=remote;let shouldUpload=false;
const settingsChanged=(a,b)=>changed({...a,[serialKey]:null},{...b,[serialKey]:null});if(shadow&&settingsChanged(local,shadow)){const localChanged=true,remoteChanged=settingsChanged(remote,shadow);if(!remoteChanged||touched>Date.parse(remoteRow.updated_at||0)){chosen=local;shouldUpload=changed(local,remote)}}else if(!shadow){chosen={...local,...remote};shouldUpload=changed(chosen,remote)}
if(local[serialKey]||remote[serialKey]){
 const map=mergeSerials(JSON.parse(remote[serialKey]||'{}'),JSON.parse(local[serialKey]||'{}'),data)
 chosen={...chosen,[serialKey]:JSON.stringify(map)}
 shouldUpload=changed(chosen,remote)
}
const mergedStages=window.mergeStageSettings(local,remote,CURRENT_YEAR);if(mergedStages){chosen={...chosen,[window.stageSettingsKey]:mergedStages};shouldUpload=changed(chosen,remote)}
if(shouldUpload){const stamp=new Date().toISOString();await req('/rest/v1/app_settings?on_conflict=user_id',{method:'POST',token:s.access_token,body:{user_id:s.user.id,payload:chosen,updated_at:stamp},prefer:'resolution=merge-duplicates,return=minimal'});storageSet.call(localStorage,SETTINGS_TOUCHED_KEY,String(Date.parse(stamp)))}
if(changed(local,collectSettings())){again=true;return}if(changed(local,chosen))applySettings(chosen);storageSet.call(localStorage,SETTINGS_SHADOW_KEY,JSON.stringify(chosen));if(!shouldUpload)storageSet.call(localStorage,SETTINGS_TOUCHED_KEY,String(Date.parse(remoteRow.updated_at||0)));
}

const archiveState=t=>{const el=document.getElementById('state44');if(el)el.textContent=t}
async function archive44(s){
 const slot=await req('/rest/v1/rpc/snapshot_applications',{method:'POST',token:s.access_token,body:{}})
 archiveState(slot?'保存済み ・ 最終確認 '+new Date().toLocaleString('ja-JP'):'保存対象の応募なし')
}
window.loadCloud44=async()=>{
 const list=document.getElementById('cloudList')
 list.replaceChildren()
 if(!session?.access_token){archiveState('クラウド同期にログインしてください');return}
 try{
 const s=await access()
 const rows=await req('/rest/v1/application_backups?select=slot,created_at&order=created_at.desc',{token:s.access_token})
 if(session?.user?.id!==s.user.id)return
 archiveState('保存履歴 '+rows.length+'世代')
 for(const row of rows){
 const p=document.createElement('p'),b=document.createElement('button')
 p.textContent=new Date(row.created_at).toLocaleString('ja-JP')+' '
 b.className='btn';b.textContent='復元を確認'
 b.onclick=async()=>{
 b.disabled=true
 try{
 const auth=await access()
 if(auth.user.id!==s.user.id)throw Error('再ログイン後に開き直してください')
 const [copy]=await req('/rest/v1/application_backups?select=payload,created_at&slot=eq.'+Number(row.slot),{token:auth.access_token})
 if(!copy||copy.created_at!==row.created_at)throw Error('保存履歴を再取得してください')
 const {applications,prefs}=copy.payload
 const prefix=k=>Object.fromEntries(Object.entries(prefs).filter(([name])=>name.startsWith('shukatsu-'+k+'-year-')))
 const markers=await req('/rest/v1/application_deletions?select=id',{token:auth.access_token})
 if(session?.user?.id!==s.user.id)return
 const known=read('career-known-deleted',[])
 localStorage.setItem('career-known-deleted',JSON.stringify([...new Set([...known,...markers.map(v=>v.id)])]))
 restore({exportedAt:row.created_at,format:'shukatsu-manager-backup-v2',applications,settings:{apps48:Object.fromEntries(Object.entries(prefs).filter(([k])=>k.startsWith('shukatsu-app48-'))),serials:JSON.parse(prefs[serialKey]||'{}'),stageManual:prefs[window.stageSettingsKey],stage:prefs['shukatsu-stage-overrides-v1'],overall:prefs['shukatsu-overall-adjustment-v1'],stageByYear:prefix('stage-overrides'),overallByYear:prefix('overall-adjustment')}})
 }catch(e){archiveState('復元エラー '+e.message)}finally{b.disabled=false}
 }
 p.append(b);list.append(p)
 }
 }catch(e){archiveState('取得できませんでした '+e.message)}
}



const ownerKey='career-sync-owner46'
const account100={owner:()=>localStorage.getItem(ownerKey),assert(id){const owner=this.owner();if(!id||owner&&owner!==id)throw Error('端末の保存先とログイン先が異なります。元のアカウントでログインしてください。別の方は別ブラウザプロファイルを使用してください')}}
const stable46=x=>JSON.stringify(windowsShape({...x,updatedAt:''}))
async function fetch46(table,fields,token){
 const rows=[]
 for(let offset=0;;offset+=250){
 const part=await req('/rest/v1/'+table+'?select='+fields+'&order=id.asc&limit=250&offset='+offset,{token})
 rows.push(...part)
 if(part.length<250)return rows
 }
}
window.pending48=()=>{
 const base=read('career-base46-'+session?.user?.id,{})
 return {rows:data.filter(x=>!base[x.id]||base[x.id].local!==x.updatedAt),deleted:read('shukatsu-deleted-ids-v1',[])}
}
window.cloud48=async(mode,arg)=>{
 if(!session?.access_token)throw Error('先に同期にログインしてください')
 const s=await access(),token=s.access_token
 if(localStorage.getItem(ownerKey)!==s.user.id)throw Error('先に同期を完了してください')
 const call=(path,opts={})=>req('/rest/v1/'+path,{token,...opts})
 if(mode==='devices101')return call('sync_device101?select=device,kind,synced_at&order=synced_at.desc')
 if(mode==='check50')return call('restore50?select=day,n,valid&order=day.desc&limit=1')
 if(mode==='keep50')return call('keep50?on_conflict=user_id',{method:'POST',body:{user_id:s.user.id,days:arg},prefer:'resolution=merge-duplicates'})
 if(mode==='days50')return (await call('keep50?select=days'))[0]?.days||30
 if(mode==='vault50')return call('vault50',{method:'POST',body:{user_id:s.user.id,payload:arg}})
 if(mode==='list50')return call('vault50?select=id,created_at&order=created_at.desc')
 if(mode==='read50')return (await call('vault50?select=payload&id=eq.'+encodeURIComponent(arg)))[0].payload

 if(mode==='audit49')return call('audit49?select=day,checked_at,records,history,serials,files,valid&order=day.desc&limit=1')
 if(mode==='log49')return call('delivery49?select=created_at,result&order=created_at.desc&limit=30')
 if(['test49','hour49','device49'].includes(mode)){
 const path='devices48?user_id=eq.'+s.user.id+'&subscription->>endpoint=eq.'+encodeURIComponent(arg.endpoint)
 const [d]=await call(path+'&select=id,hour49')
 if(!d)throw Error('先にこの端末の通知を許可してください')
 if(mode==='test49')return call('rpc/test49',{method:'POST',body:{device_id:d.id}})
 if(mode==='hour49')return call(path,{method:'PATCH',body:{hour49:arg.hour}})
 return d.hour49
 }

 if(mode==='daily')return call('daily48?select=day&order=day.desc')
 if(mode==='read')return (await call('daily48?select=snapshot&day=eq.'+encodeURIComponent(arg)))[0].snapshot
 if(mode==='key')return call('rpc/pushkey48',{method:'POST',body:{}})
 const path='devices48?subscription->>endpoint=eq.'+encodeURIComponent(arg.endpoint)
 if(mode==='stop')return call(path,{method:'DELETE'})
 if(mode==='start'&&!(await call(path+'&select=id')).length)return call('devices48',{method:'POST',body:{subscription:arg}})
}

window.files46=async(mode,id,record)=>{
 if(!session?.access_token)throw Error('管理画面でクラウド同期にログインしてください')
 const s=await access(),token=s.access_token
 if(localStorage.getItem(ownerKey)!==s.user.id)throw Error('先に同期を完了してください')
 const path='/rest/v1/career_files'
 if(mode==='put')return req(path,{method:'POST',token,body:record,prefer:'return=minimal'})
 if(mode==='list')return req(path+'?select=id,application_id,filename,created_at&order=created_at.desc',{token})
 if(!/^[a-f0-9-]{36}$/i.test(id))throw Error('ファイルIDが不正です')
 if(mode==='remove')return req(path+'?id=eq.'+id,{method:'DELETE',token})
 return (await req(path+'?select=filename,mime,content&id=eq.'+id,{token}))[0]
}

window.compare47=async()=>{
 if(!session?.access_token)throw Error('ログインしてください')
 const auth=await access(),uid=auth.user.id,token=auth.access_token
 if(localStorage.getItem(ownerKey)&&localStorage.getItem(ownerKey)!==uid)throw Error('異なるアカウントです')
 const [remote,prefs,markers]=await Promise.all([fetch46('applications','id,payload,updated_at',token),req('/rest/v1/app_settings?select=payload',{token}),fetch46('application_deletions','id',token)])
 if(session?.user.id!==uid)throw Error('ログイン状態が変更されました')
 const cloud=new Map(remote.map(r=>[r.id,r])),local=new Map(data.map(x=>[x.id,x]))
 const diffs=[]
 for(const id of new Set([...local.keys(),...cloud.keys()])){
 const a=local.get(id),b=cloud.get(id)
 if(!a||!b){diffs.push('<p>'+esc(a?a.company:b.payload.Company)+' ・ '+(a?'端末のみ':'クラウドのみ')+'</p>');continue}
 const c=normalize({...b.payload,id:b.id})
 const difference=diff47({...a,updatedAt:Date.parse(a.updatedAt)||a.updatedAt},{...c,updatedAt:Date.parse(b.updated_at)||b.updated_at})
 if(difference)diffs.push('<details><summary>'+esc(serial(a)+' '+a.company)+'</summary>'+difference+'</details>')
 }
 const unpack=p=>Object.fromEntries(Object.entries(p).map(([k,v])=>{try{return [k,JSON.parse(v)]}catch{return [k,v]}}))
 const settingsDiff=diff47(unpack(collectSettings()),unpack(prefs[0]?.payload||{}))
 const pending=read('shukatsu-deleted-ids-v1',[]),removed=diff47({削除記録:read('career-known-deleted',[]).sort()},{削除記録:markers.map(x=>x.id).sort()})
 return '<p>端末 '+local.size+'件 ／ クラウド '+cloud.size+'件 ／ 応募の差分 '+diffs.length+'件 ／ 削除待ち '+pending.length+'件</p>'+diffs.join('')+'<p>同期設定の差分 '+(settingsDiff?'あり':'なし')+'</p>'+settingsDiff+removed+'<small>対象は応募、予定、履歴、同期対象の設定、削除記録です。添付・下書きは含みません。</small>'
}


let timer101,tries101=0
function retry101(e){
 if(!(e.transient||/Failed to fetch|NetworkError|Load failed|timed out/i.test(e.message))||tries101>=3)return ''
 const delay=[5,20,60][tries101++],id=session?.user?.id
 clearTimeout(timer101);timer101=setTimeout(()=>{if(id&&id===session?.user?.id&&navigator.onLine)sync()},delay*1000)
 return ' ・ '+delay+'秒後に再試行'
}
async function stamp101(user,token){
 try{
 const k='device101-'+user,device=localStorage.getItem(k)||crypto.randomUUID()
 localStorage.setItem(k,device)
 const kind=/iPad|Tablet/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'タブレット':/iPhone|Android.*Mobile/.test(navigator.userAgent)?'スマホ':'PC'
 await req('/rest/v1/sync_device101?on_conflict=user_id,device',{method:'POST',token,prefer:'resolution=merge-duplicates,return=minimal',body:{user_id:user,device,kind,synced_at:new Date().toISOString()}})
 window.dispatchEvent(new Event('device101'))
 }catch{}
}

async function sync(){
 if(busy){again=true;return}
 if(!session?.access_token)return
 busy=true
 try{
 const s=await access(),token=s.access_token,user=s.user.id
 account100.assert(user);const previousOwner=localStorage.getItem(ownerKey)
 if(previousOwner&&previousOwner!==user&&data.length)throw Error('別アカウントの端末データがあるため停止しました')
 const baseKey='career-base46-'+user,base=read(baseKey,{}),prior=Object.keys(base).length
 msg('同期しています…')
 let cloudWarning=''
 const deletedAtStart=localStorage.getItem('shukatsu-deleted-ids-v1'),deleted=JSON.parse(deletedAtStart||'[]')
 const localAtStart=JSON.stringify(data)
 const dirty=()=>JSON.stringify(data)!==localAtStart||localStorage.getItem('shukatsu-deleted-ids-v1')!==deletedAtStart||session?.user?.id!==user
 const remote=await fetch46('applications','id,payload,updated_at',token)
 const markers=await fetch46('application_deletions','id',token)
 if(dirty()){again=true;return}
 const tomb=new Set(markers.map(r=>r.id)),byId=new Map(remote.map(r=>[r.id,r]))
 const upload=[],removals=[],conflicts=[]
 const accepted=read('allow46',null)
 const signature=JSON.stringify([user,remote.map(x=>x.id).sort(),Object.keys(base).sort(),deleted.slice().sort(),markers.map(x=>x.id).sort(),data.map(x=>x.id).sort()])
 const approved=accepted===signature
 const stop=(why)=>{
 window.pause46?.(why,signature)
 throw Error(why+'。管理画面で確認してください')
 }
 const large=(n,total)=>n>=Math.max(3,Math.ceil(total*.1))||total>0&&n===total
 if(!approved&&(large(Object.keys(base).filter(id=>!byId.has(id)).length,prior)||large(prior-remote.length,prior)||large(prior-data.length,prior)||large(deleted.length,remote.length)||large(data.filter(x=>tomb.has(x.id)).length,data.length)))stop('件数の急減を検出　前回 '+prior+'件／クラウド '+remote.length+'件／端末 '+data.length+'件／削除待ち '+deleted.length+'件')
 for(const item of data){
 const r=byId.get(item.id),old=base[item.id]
 const localChanged=!old||old.local!==item.updatedAt
 if(tomb.has(item.id)){
 if(localChanged)conflicts.push({item,remote:null})
 continue
 }
 if(!r&&old&&!approved)stop('クラウドから応募が消えています')
 if(r){
 const cloud=normalize({...r.payload,id:r.id})
 if(stable46(item)===stable46(cloud))continue
 if(!localChanged)continue
 if(!old||old.remote!==r.updated_at){
 const choice=read('resolve46-'+item.id,null)
 if(!choice||choice.version!==r.updated_at||choice.local!==item.updatedAt){conflicts.push({item,remote:cloud,version:r.updated_at});continue}
 if(choice.use==='remote')continue
 }
 }
 const stamp=new Date(Math.max(Date.now(),Date.parse(r?.updated_at||'')+1||0)).toISOString()
 upload.push({id:item.id,expected:r?.updated_at||null,payload:windowsShape({...item,updatedAt:stamp}),updated_at:stamp})
 }
 for(const id of deleted){
 const r=byId.get(id)
 if(!r)continue
 if(!base[id]||base[id].remote!==r.updated_at){
 const choice=read('resolve46-'+id,null)
 if(choice?.version!==r.updated_at||choice.use!=='delete'){conflicts.push({item:null,remote:normalize(r.payload),version:r.updated_at});continue}
 }
 removals.push({id,expected:r.updated_at})
 }
 if(conflicts.length){window.conflict46?.(conflicts);throw Error('競合 '+conflicts.length+'件。管理画面で選択してください')}
 if(dirty()){again=true;return}
 if(upload.length||removals.length)await req('/rest/v1/rpc/career_commit_v46',{method:'POST',token,body:{changes:upload,removals,approved}})
 const latest=await fetch46('applications','id,payload,updated_at',token)
 if(dirty()){again=true;return}
 const deletedSet=new Set([...tomb,...deleted])
 if(latest.some(r=>deletedSet.has(r.id)))throw Error('削除記録と応募が不一致のため保留しました')
 if(data.some(x=>!deletedSet.has(x.id)&&!latest.some(r=>r.id===x.id)))throw Error('同期中に件数が変わりました。再同期してください')
 const next=latest.map(r=>({...normalize({...r.payload,id:r.id}),updatedAt:r.updated_at}))
 if(!approved&&large(data.length-next.length,data.length))stop('同期後の件数が急減します');if(JSON.stringify(next)!==localAtStart&&data.length){await window.snapshot42?.('同期前');if(dirty()){again=true;return}}
 localStorage.setItem('shukatsu-manager-v2',JSON.stringify(next))
 data=next
 localStorage.setItem(ownerKey,user)
 localStorage.setItem(baseKey,JSON.stringify(Object.fromEntries(latest.map(r=>[r.id,{local:r.updated_at,remote:r.updated_at}]))))
 localStorage.setItem('career-known-deleted',JSON.stringify([...deletedSet]))
 if(deleted.length)localStorage.removeItem('shukatsu-deleted-ids-v1')
 localStorage.removeItem('allow46')
 for(const key of Object.keys(localStorage))if(key.startsWith('resolve46-'))localStorage.removeItem(key)
 localStorage.setItem('last49-'+user,new Date().toISOString());window.clear46?.()
 render()
 let settingsWarning=''

try{await syncSettings(s)}catch(e){settingsWarning=' 応募データは同期しましたが、設定同期に失敗: '+e.message+'（最新schema SQLの実行を確認）'}window.snapshot42?.('同期後');try{await archive44(s);cloudWarning=''}catch(e){cloudWarning=' バックアップ失敗: '+e.message;archiveState(cloudWarning)}settingsWarning+=cloudWarning;if(settingsWarning&&/Failed to fetch|NetworkError|Load failed|HTTP 50[0234]/i.test(settingsWarning))settingsWarning+=retry101({transient:true});if(!settingsWarning){clearTimeout(timer101);tries101=0;void stamp101(user,token)};localStorage.setItem('v42-sync-info',JSON.stringify({at:Date.now(),count:latest.length,sent:upload.length,note:settingsWarning||'設定・バックアップ正常'}));window.diagnose45?.();msg('同期しました · '+data.length+'件'+settingsWarning+' · '+new Date().toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}));setHint(settingsWarning?'応募データ同期済み · 設定同期エラー。Supabaseのschema SQLを確認してください':'クラウド同期済み · 企業情報・選考履歴・手動集計・配色設定を共有しています');}catch(e){const retry=retry101(e);msg('同期できませんでした ・ '+e.message+retry);setHint('同期エラー · '+e.message+' · 端末内のデータは保持されています')}finally{busy=false;let pending=[];try{pending=JSON.parse(localStorage.getItem('shukatsu-deleted-ids-v1')||'[]')}catch(e){}if(again){again=false;setTimeout(sync,700)}}}
button.onclick=()=>{document.getElementById('syncUrl').value=cfg.url||'';document.getElementById('syncKey').value=cfg.key||'';modal.classList.add('show');msg(session?'ログイン済み':'未ログイン')};document.getElementById('syncClose').onclick=()=>modal.classList.remove('show');modal.onclick=e=>{if(e.target===modal)modal.classList.remove('show')};document.getElementById('syncSaveConfig').onclick=()=>setCfg();document.getElementById('syncForm').onsubmit=async e=>{e.preventDefault();if(!setCfg())return;try{msg('ログインしています…');const r=await req('/auth/v1/token?grant_type=password',{method:'POST',body:{email:document.getElementById('syncEmail').value.trim(),password:document.getElementById('syncPassword').value}});session={...r,expires_at:Date.now()+(r.expires_in||3600)*1000};localStorage.setItem(SESSION_KEY,JSON.stringify(session));await sync()}catch(err){msg('ログインできませんでした: '+err.message)}};document.getElementById('syncSignup').onclick=async()=>{if(!setCfg())return;try{msg('アカウントを作成しています…');const r=await req('/auth/v1/signup',{method:'POST',body:{email:document.getElementById('syncEmail').value.trim(),password:document.getElementById('syncPassword').value}});if(r?.access_token){session={...r,expires_at:Date.now()+(r.expires_in||3600)*1000};localStorage.setItem(SESSION_KEY,JSON.stringify(session));await sync()}else msg('確認メールを確認後、「ログイン・同期」を押してください。')}catch(err){msg('作成できませんでした: '+err.message)}};document.getElementById('syncCheck').onclick=async()=>{try{msg('読み取り専用で接続を確認しています…');const s=await access();const checks=[['応募情報','applications','id,payload,updated_at'],['削除記録','application_deletions','id'],['設定','app_settings','user_id,payload,updated_at']];const results=[];for(const [label,table,fields] of checks){try{await req('/rest/v1/'+table+'?select='+fields+'&limit=1',{token:s.access_token});results.push(label+' OK')}catch(e){results.push(label+' 失敗: '+e.message)}}msg(results.join(' / '));}catch(e){msg('接続確認に失敗: '+e.message)}};document.getElementById('syncNow').onclick=sync;document.getElementById('syncLogout').onclick=()=>{session=null;document.getElementById('files46')?.replaceChildren();document.getElementById('cloudList')?.replaceChildren();archiveState('未ログイン');localStorage.removeItem(SESSION_KEY);msg('ログアウトしました。端末内データは残っています。')};
let queued100;function queue100(){clearTimeout(queued100);if(session)queued100=setTimeout(sync,350)}window.addEventListener('shukatsu-data-changed',queue100);window.addEventListener('shukatsu-settings-changed',queue100);window.addEventListener('storage',e=>{if(session&&(tracked(e.key||'')||e.key==='shukatsu-manager-v2'))sync()});window.addEventListener('online',()=>{if(session)sync()});window.addEventListener('focus',()=>{if(session)sync()});window.addEventListener('pageshow',()=>{if(session)sync()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&session)sync()});if(session&&cfg.url&&cfg.key)window.addEventListener('load',()=>sync());setInterval(()=>{if(document.visibilityState==='visible'&&session)sync()},90000);
})();
}