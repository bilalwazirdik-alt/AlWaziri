(function(){
 const calls=[];window.__calls=calls;let cb=()=>{},user=null;
 const mk=(id,u,h,c)=>({id,uid:'u_'+h,u,h,c,s:'snd',a:'#f2b84b',b:'#ff5d73',l:5,m:1,url:null,ed:null});
 const clips=[mk('v1','Layla','layla','hello #tag'),mk('v2','Omar','omar','oud time')];
 window.AZ={ready:true,me:()=>user,onAuth(f){cb=f;setTimeout(()=>cb(null),30)},
  async signUp(o){calls.push(['signUp',o.handle]);if(o.handle==='taken')throw new Error('That handle is taken. Try another.');user={uid:'me',handle:o.handle,displayName:o.displayName,birthYear:o.birthYear};cb(user)},
  async signIn(e,p){calls.push(['signIn',e]);if(p!=='good'){const x=new Error('Firebase: Error (auth/invalid-credential).');x.code='auth/invalid-credential';throw x}user={uid:'me',handle:'tester',displayName:'Tester',birthYear:1990};cb(user)},
  resetPassword:async()=>calls.push(['reset']),
  signOut:async()=>{user=null;cb(null)},
  loadState:async()=>({following:['omar'],blocked:[]}),
  loadFeed:async()=>({clips:JSON.parse(JSON.stringify(clips)),liked:['v2']}),
  setLike:async(id,on)=>{calls.push(['like',id,on])},
  setFollow:async(h,on)=>{calls.push(['follow',h,on])},
  setBlock:async(h,on)=>{calls.push(['block',h,on])},
  loadComments:async()=>[['omar','nice one']],
  addComment:async(id,t)=>{calls.push(['comment',id,t])},
  report:async(a,b,c)=>{calls.push(['report',a,b,c])},
  search:async q=>({users:[{uid:'u_layla',handle:'layla',name:'Layla'}],clips:[],liked:[]}),
  uploadVideo(blob,cap,ed,onp){calls.push(['upload',blob.size,cap]);const done=(async()=>{onp(30,'up');await new Promise(r=>setTimeout(r,50));onp(100,'proc');onp(100,'scan');return {id:'new1',uid:'me',u:'You',h:'you',c:cap,s:'s',a:'#2ec4b6',b:'#f2b84b',l:0,m:0,url:null,ed:null}})();return{cancel(){},done}},
  deleteVideo:async id=>{calls.push(['delVideo',id])},
  deleteAccount:async()=>{calls.push(['delAccount']);user=null;cb(null)},
  handleToUid:h=>'u_'+h,
  watchNotifications(f){window.__notifCb=f;setTimeout(()=>f(window.__notes||[]),20);return()=>{calls.push(['unwatch'])}},
  markRead:async ids=>{calls.push(['markRead',ids.join(',')]);window.__notes=(window.__notes||[]).map(n=>ids.includes(n.id)?{...n,read:true}:n);window.__notifCb(window.__notes)},
  getClip:async id=>clips.find(c=>c.id===id)||null,
  setLang:async l=>{calls.push(['setLang',l])},
  pushSupported:()=>true,
  enablePush:async()=>{calls.push(['enablePush']);return 'granted'}};
 window.dispatchEvent(new Event('az-ready'));
})();
