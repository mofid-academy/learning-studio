(async()=>{
  const academyPortal=document.currentScript?.dataset.portal==='academy';
  const sharedAssets=academyPortal?'../':'./';
  const files=["chunks/v2-00.txt","chunks/v2-01.txt","chunks/v2-02.txt","chunks/v2-03.txt","chunks/v2-04.txt","chunks/v2-05.txt","chunks/v2-06.txt","chunks/v2-07.txt","chunks/v2-08.txt","chunks/v2-09.txt","chunks/v2-10.txt","chunks/v2-11.txt","chunks/v2-12.txt","chunks/v2-13.txt","chunks/v2-14.txt","chunks/v2-15.txt","chunks/v2-16.txt","chunks/v2-17.txt","chunks/v2-18.txt","chunks/v2-19.txt","chunks/v2-20.txt","chunks/v2-21.txt","chunks/v2-22.txt","chunks/v2-23.txt","chunks/v2-24.txt","chunks/v2-25.txt","chunks/v2-26.txt","chunks/v2-27.txt","chunks/v2-28.txt","chunks/v2-29.txt","chunks/v2-30.txt","chunks/v2-31.txt","chunks/v2-32.txt","chunks/v2-33.txt","chunks/v2-34.txt","chunks/v2-35.txt","chunks/v2-36.txt","chunks/v2-37.txt","chunks/v2-38.txt","chunks/v2-39.txt"];
  try{
    if(academyPortal){
      const session=await import('/academy-assets/central-session.mjs');
      const access=await session.accessFor('studio');
      if(!access){session.signInForCurrentPage();return;}
      const admin=/\/admin\.html$/.test(location.pathname);
      if(!access.rights.includes('view')||(admin&&!access.owner&&!access.rights.some(right=>right!=='view'))){
        session.showAccessMessage(document.body);return;
      }
    }
    const html=(await Promise.all(files.map(async p=>{const r=await fetch((academyPortal?sharedAssets:'')+p+"?v=20261028-studio-clean-text-18");if(!r.ok)throw new Error(p+" "+r.status);return r.text()}))).join("");
    const sharedHead='<link rel="stylesheet" href="/academy-assets/navigation.css?v=20261027-7"><link rel="stylesheet" href="./academy-skin.css?v=20261027-5"><scr'+'ipt defer src="/academy-assets/navigation.js?v=20261216-liquid-1" data-academy-section="studio"></scr'+'ipt>';
    const route=window.MofidStudioRouting.route(location.href);
    if(route.redirect){location.replace(route.redirect);return;}
    const participantView=route.participant;
    let routedHTML=window.MofidStudioRouting.prepare(html,participantView,academyPortal);
    if(academyPortal){
      function patch(before,after){
        if(routedHTML.split(before).length!==2)throw new Error('ساختار پنل استودیو تغییر کرده است.');
        routedHTML=routedHTML.replace(before,()=>after);
      }
      patch('const saved=mfSessionRead();','const saved={token:"central"};');
      patch(' let response;\n try{response=await fetch(url,{method:',` const central=await import('/academy-assets/central-session.mjs');
 const access=await central.accessToken();
 if(!access){central.signInForCurrentPage();throw Error('اعتبار ورود پایان یافته است.');}
 let response;
 try{response=await fetch(url,{method:`);
      patch('token:mofidPortalToken}),cache:',"token:'academy:'+access}),cache:");
      patch("mfElement(T.Fragment,null,mfMessage(error),mfElement(MofidLogin,{participant,onLogin:setUser}))",`mfElement('section',{className:'panel',style:{maxWidth:540,margin:'10vh auto',padding:28}},mfMessage(error||'دسترسی استودیو برای این حساب فعال نیست.'),mfElement('a',{className:'btn',href:'/home/'},'بازگشت به خانه'))`);
      patch("try{await mfApi('logout')}catch{}finally{mfSessionClear();location.reload()}","mfSessionClear();const central=await import('/academy-assets/central-session.mjs');await central.signOut();");
    }
    const supportHead='<scr'+'ipt defer src="/academy-assets/support.js?v=20261108-support-1"></scr'+'ipt>';
    // The surrounding login, lesson, quiz and administration application stays intact.
    const presentationHead='<scr'+'ipt src="'+sharedAssets+'teaching-presentation.js?v=20261028-6"></scr'+'ipt>';
    const presentationPatches=[["function mofidOrbitalHTML(course, remoteImages = []) {","function mofidPresentationCourse(course) {\n  try { return window.MofidTeachingPresentation?.compact(course) || course; } catch { return course; }\n}\nfunction mofidOrbitalHTML(course, remoteImages = []) {\n  const original=mofidOriginalPresentationHTML(mofidPresentationCourse(course),remoteImages);\n  try { return window.MofidTeachingPresentation?.upgrade(original) || original; } catch { return original; }\n}\nfunction mofidOriginalPresentationHTML(course, remoteImages = []) {"],["function eD({course:e,onChange:t,onPPT:n,pptBusy:r,onSources:i}){","function eD(props) {\n const course=T.useMemo(()=>mofidPresentationCourse(props.course),[props.course]);\n return (0,H.jsx)(mofidOriginalPresentationPanel,{...props,course});\n}\nfunction mofidOriginalPresentationPanel({course:e,onChange:t,onPPT:n,pptBusy:r,onSources:i}){"],["function MofidPresentationFrame({course,index,onIndex}) {\n const ref=T.useRef(null);","function MofidPresentationFrame({course,index,onIndex}) {\n const ref=T.useRef(null);\n T.useEffect(()=>window.MofidTeachingPresentation?.attachFrame(ref.current),[course.id]);"],["await CE(await mfHydrateCourse(e))","await CE(await mfHydrateCourse(mofidPresentationCourse(e)))"],["Og(e.slides.length),` اسلاید`","Og(mofidPresentationCourse(e).slides.length),` اسلاید`"],["(0,H.jsx)(`button`,{className:`btn`,onClick:()=>mofidOrbitalDownload(e),children:`دانلود ارائه HTML`})","(0,H.jsx)(`button`,{className:`btn`,onClick:()=>mofidOrbitalDownload(e),children:`دانلود ارائه HTML`}),(0,H.jsx)(`button`,{className:`btn`,onClick:()=>window.MofidTeachingPresentation?.enterPresentation(),children:`ارائه تمام‌صفحه`})"],["(0,H.jsx)(`p`,{className:`small-text muted`,children:`محتوای اسلایدها را بررسی و در صورت نیاز ویرایش کنید.`})","/*mofid-presentation-caption-removed*/null"]];
    const entryDesignHead='<link rel="stylesheet" href="/academy-assets/entry-ui.css?v=20261028-7"><link rel="stylesheet" href="/academy-assets/shiny-controls.css?v=20261028-1"><scr'+'ipt src="/academy-assets/entry-ui.js?v=20261028-7"></scr'+'ipt>';
    const loginBefore="function MofidLogin({onLogin,participant=true}){\n const [username,setUsername]=T.useState(''),[password,setPassword]=T.useState(''),[busy,setBusy]=T.useState(false),[error,setError]=T.useState('');\n return mfElement('section',{className:'panel',style:{maxWidth:460,margin:'8vh auto',padding:28}},\n  mfElement('h1',null,participant?'ورود شرکت‌کننده':'ورود سوپرادمین'),\n  mfElement('p',{className:'small-text muted',style:{margin:'12px 0'}},'مفید آکادمی · استودیوی یادگیری'),\n  mfElement('form',{onSubmit:async e=>{e.preventDefault();setBusy(true);setError('');try{const d=await mfApi('login',{username,password});if(!participant&&d.user.role!=='admin')throw Error('این حساب دسترسی سوپرادمین ندارد.');mfSessionSave(d);setPassword('');onLogin(d.user);}catch(e){setError(e.message)}finally{setBusy(false)}}},\n   mfField('نام کاربری','portal-username',{value:username,onChange:e=>setUsername(e.target.value),autoComplete:'username',required:true,maxLength:80,dir:'ltr'}),\n   mfField('رمز عبور','portal-password',{value:password,onChange:e=>setPassword(e.target.value),type:'password',autoComplete:'current-password',required:true,maxLength:200}),\n   mfMessage(error),mfElement('button',{className:'btn primary',type:'submit',disabled:busy||!username||!password,style:{marginTop:18}},busy?'در حال ورود…':'ورود')),\n  mfElement('p',{className:'small-text muted',style:{marginTop:16}},'حساب جدید را فقط مدیر آکادمی ایجاد می‌کند.'));\n}\n";
    const loginAfter="function MofidLogin({onLogin,participant=true}){\n const [username,setUsername]=T.useState(''),[password,setPassword]=T.useState(''),[busy,setBusy]=T.useState(false),[error,setError]=T.useState('');\n const [showPassword,setShowPassword]=T.useState(false),cardRef=T.useRef(null);\n T.useEffect(()=>window.MofidEntryUI?.mountLogin(cardRef.current),[]);\n return mfElement('section',{className:'panel mofid-entry-card',ref:cardRef,style:{maxWidth:460,margin:'8vh auto',padding:28}},\n  mfElement('div',{className:'mofid-entry-heading'},\n   mfElement('div',{className:'mofid-entry-logo'},mfElement('img',{src:'/Academy-Exam/assets/mofid-academy-logo.webp',alt:'مفید آکادمی',width:58,height:58})),\n   mfElement('small',{className:'mofid-entry-wordmark',lang:'en',dir:'ltr'},'ACADEMY MOFID'),\n   mfElement('h1',null,participant?'ورود شرکت‌کننده':'ورود سوپرادمین'),\n   mfElement('p',{className:'small-text muted',style:{margin:'12px 0'}},'مفید آکادمی · استودیوی یادگیری')),\n  mfElement('form',{onSubmit:async e=>{e.preventDefault();setBusy(true);setError('');try{const d=await mfApi('login',{username,password});if(!participant&&d.user.role!=='admin')throw Error('این حساب دسترسی سوپرادمین ندارد.');mfSessionSave(d);setPassword('');onLogin(d.user);}catch(e){setError(e.message)}finally{setBusy(false)}}},\n   mfField('نام کاربری','portal-username',{value:username,onChange:e=>setUsername(e.target.value),autoComplete:'username',required:true,maxLength:80,dir:'ltr'}),\n   mfElement('div',{className:'mofid-entry-password'},\n    mfField('رمز عبور','portal-password',{value:password,onChange:e=>setPassword(e.target.value),type:showPassword?'text':'password',autoComplete:'current-password',required:true,maxLength:200}),\n    mfElement('button',{className:'mofid-entry-reveal',type:'button','aria-label':showPassword?'پنهان کردن رمز عبور':'نمایش رمز عبور','aria-controls':'portal-password','aria-pressed':showPassword,onClick:()=>setShowPassword(value=>!value)},\n     mfElement('svg',{width:19,height:19,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,'aria-hidden':true},mfElement('path',{d:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z'}),mfElement('circle',{cx:12,cy:12,r:3}),showPassword?mfElement('path',{d:'m3 3 18 18'}):null))),\n   mfMessage(error),mfElement('button',{className:'btn primary mofid-entry-submit',type:'submit',disabled:busy||!username||!password,style:{marginTop:18}},\n    mfElement('span',{className:'mofid-entry-submit-label'},busy?'در حال ورود…':'ورود'))),\n  mfElement('p',{className:'small-text muted mofid-entry-help',style:{marginTop:16}},'حساب جدید را فقط مدیر آکادمی ایجاد می‌کند.'),mfElement('a',{className:'mofid-entry-help',href:participant?'./admin.html':'./',style:{display:'block',textAlign:'center',marginTop:12}},participant?'ورود مدیریت استودیو':'ورود شرکت‌کننده'));\n}\n\n";
    const lightingHead='<link rel="stylesheet" href="/academy-assets/lighting.css?v=20261107-lighting-3"><scr'+'ipt defer src="/academy-assets/lighting.js?v=20261107-lighting-1"></scr'+'ipt>';
    const loginReady=routedHTML.replace(loginBefore,loginAfter);
    const presentationReady=presentationPatches.reduce((text,[before,after])=>text.replace(before,after),loginReady).replace('</head>',lightingHead+entryDesignHead+presentationHead+'</head>');
    const themeHead=academyPortal?'<link rel="stylesheet" href="/academy-assets/theme.css?v=20261104-player-2"><scr'+'ipt src="/academy-assets/theme.js?v=20261104-theme-1"></scr'+'ipt>':'';
    const skinHead=academyPortal?sharedHead.replace('href="./academy-skin.css','href="../academy-skin.css'):sharedHead;
    const integrated=presentationReady.replace('<html lang="fa" dir="rtl">','<html lang="fa" dir="rtl" data-academy-app="studio">').replace('</head>',skinHead+themeHead+supportHead+'</head>');
  function StudioLessonPictures({course,ids=[],onOpen,title}){
    const bounds={"app-p3": [[43, 142, 234, 549]], "app-p4": [[66, 140, 250, 383], [64, 409, 253, 685]], "app-p5": [[52, 150, 218, 386], [52, 417, 218, 682]], "app-p6": [[31, 134, 211, 350], [32, 368, 213, 648]], "app-p7": [[43, 114, 249, 396], [43, 398, 249, 692], [251, 518, 414, 692]], "app-p8": [[43, 139, 319, 642], [324, 384, 507, 640]], "app-p9": [[43, 179, 239, 337], [43, 370, 239, 581]], "app-p10": [[52, 142, 246, 351], [53, 377, 247, 678]], "app-p11": [[157, 282, 453, 620]], "app-p12": [[178, 270, 431, 674]], "app-p13": [[145, 290, 465, 648]], "app-p14": [[100, 241, 510, 562]], "app-p15": [[90, 220, 483, 613]], "app-p16": [[90, 178, 520, 567]], "app-p17": [[43, 283, 305, 670], [312, 284, 570, 529]], "app-p18": [[91, 192, 519, 577]], "app-p19": [[92, 199, 517, 554]], "app-p20": [[82, 199, 527, 602]], "app-p21": [[71, 231, 538, 626]], "app-p22": [[82, 264, 527, 607]], "app-p23": [[72, 233, 537, 579]], "app-p24": [[57, 219, 552, 638]], "app-p25": [[43, 243, 567, 588]], "app-p26": [[58, 156, 552, 646]], "app-p27": [[65, 223, 544, 608]], "app-p28": [[42, 239, 566, 637]], "app-p29": [[43, 213, 567, 550]], "app-p30": [[43, 211, 567, 599]], "app-p31": [[57, 211, 552, 579]], "app-p32": [[42, 203, 566, 591]], "app-p33": [[59, 211, 550, 652]], "app-p34": [[71, 226, 538, 639]], "app-p35": [[66, 203, 544, 562]], "app-p36": [[114, 242, 496, 606]], "app-p37": [[208, 257, 402, 557]]};
    const remote=mfRemoteManifest(course.id);
    const app=course.title.includes('مفید اپ') && (course.sourceName==='مفید اپ- آبان 1405.pdf'||course.title.includes('آبان ۱۴۰۵'));
    const items=ids.flatMap(id=>{
      const source=course.sources.find(s=>s.id===id);
      if(!source)return [];
      const images=remote.length?remote.filter(i=>i.sourceId===id||(!i.sourceId&&i.caption===source.label)):source.images||[];
      return images.map((image,index)=>H.jsx(StudioLessonPhoto,{courseId:course.id,image,title,boxes:app&&images.length===1&&bounds[id]&&(!image.caption||image.caption===source.label)?bounds[id]:[null]},id+':'+index));
    });
    return items.length?H.jsx('div',{children:items}):app?null:H.jsx(KE,{ids,sources:course.sources,onOpen});
  }
  function StudioLessonPhoto({courseId,image,title,boxes}){
    const ref=T.useRef(null),[data,setData]=T.useState(image.data||''),[zoom,setZoom]=T.useState(null),dialog=T.useRef(null);
    T.useEffect(()=>{
      if(image.data)return;
      let active=true,observer;
      const load=()=>mfRemoteImage(courseId,image.imageId,true).then(value=>{if(active)setData(value)}).catch(()=>{if(active)setData('error')});
      if(typeof IntersectionObserver==='undefined')load();
      else{
        observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();load()}},{rootMargin:'250px'});
        observer.observe(ref.current);
      }
      return ()=>{active=false;observer?.disconnect()};
    },[courseId,image]);
    T.useEffect(()=>{if(zoom!==null)dialog.current?.showModal()},[zoom]);
    if(!data||!/^data:image\/(webp|png|jpe?g|gif);base64,/i.test(data))return H.jsx('div',{ref,children:data?'تصویر بارگذاری نشد':'در حال دریافت تصویر…'});
    function picture(index,large){
      const box=boxes[index],alt=title+' ('+(index+1)+')';
      if(!box)return H.jsx('img',{src:data,alt,style:{display:'block',width:'100%',height:'auto'}});
      const [x,y,right,bottom]=box,w=right-x,h=bottom-y;
      return H.jsx('span',{style:{display:'block',position:'relative',overflow:'hidden',width:'100%',aspectRatio:w+'/'+h},children:H.jsx('img',{src:data,alt,style:{position:'absolute',display:'block',maxWidth:'none',width:61200/w+'%',height:'auto',left:-100*x/w+'%',top:-100*y/h+'%'}})});
    }
    const size=(box,max)=>box?Math.min(max,(box[2]-box[0])/(box[3]-box[1])*max,2*(box[2]-box[0])):max;
    return H.jsxs('div',{ref,style:{display:'flex',flexWrap:'wrap',justifyContent:'center',alignItems:'center',gap:12,margin:'18px 0'},children:[
      boxes.map((box,i)=>H.jsx('button',{type:'button','aria-label':'بزرگ‌نمایی تصویر '+title+' '+(i+1),onClick:()=>setZoom(i),style:{background:'transparent',padding:0,border:'1px solid #408e7938',borderRadius:12,overflow:'hidden',cursor:'zoom-in',width:size(box,440),maxWidth:'100%'},children:picture(i,false)},i)),
      zoom!==null&&H.jsxs('dialog',{ref:dialog,onClose:()=>setZoom(null),onClick:e=>{if(e.target===dialog.current)dialog.current.close()},style:{margin:'auto',padding:10,border:0,borderRadius:14,width:size(boxes[zoom],1200)+20,maxWidth:'94vw',maxHeight:'90vh',overflow:'auto'},children:[H.jsx('button',{className:'btn soft',type:'button',onClick:()=>dialog.current.close(),children:'بستن'}),picture(zoom,true)]})
    ]});
  }
  function withLessonPictures(html){
    return html.replace('function MofidLazySourceImage(',()=>StudioLessonPictures.toString()+'\n'+StudioLessonPhoto.toString()+'\nfunction MofidLazySourceImage(')
      .replace('children:t.body}),(0,H.jsx)(KE,{ids:t.sourceIds,sources:e.sources,onOpen:n})','children:t.body}),(0,H.jsx)(StudioLessonPictures,{ids:t.sourceIds,course:e,onOpen:n,title:t.title},e.id+":"+r+":"+t.title)');
  }
    const enhancements=[
  [
    "function qE(",
    "function StudioPerformance(){\n const h=mfElement,ref=T.useRef(null),[rows,setRows]=T.useState(null),[error,setError]=T.useState(''),[query,search]=T.useState(''),[course,filter]=T.useState(''),[selected,pick]=T.useState(null);\n if(mofidParticipant||mofidPortalUser?.role!=='admin')return null;\n async function refresh(){\n   setRows(null);setError('');pick(null);\n   try{const data=await mfApi('reports');setRows(data.reports.sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt)))}\n   catch(e){setError(e.message)}\n }\n const num=n=>Number(n).toLocaleString('fa-IR'),fraction=(a,b)=>num(a)+' از '+num(b);\n const date=x=>new Date(x).toLocaleString('fa-IR',{dateStyle:'short',timeStyle:'short'});\n const score=p=>p.answered?num(Math.round(100*p.correct/p.answered))+'٪':'—';\n const table=(labels,items)=>h('div',{style:{overflowX:'auto'}},h('table',{className:'mofid-portal-table',style:{width:'100%',whiteSpace:'nowrap',textAlign:'right'}},h('thead',null,h('tr',null,...labels.map(l=>h('th',{key:l},l)))),h('tbody',null,...items.map((r,i)=>h('tr',{key:i},...r.map((v,j)=>h('td',{key:j},v)))))));\n const list=(rows||[]).filter(r=>(!course||course===r.courseId)&&r.username.toLowerCase().includes(query.trim().toLowerCase()));\n const sum=k=>list.reduce((a,r)=>a+r[k],0);\n const labels=['پاسخ‌ها','درصد درست','مرور کارت‌ها','مرور دوباره'];\n const cells=p=>[fraction(p.answered,p.questions),score(p),fraction(p.reviewed,p.cards),num(p.again)];\n return h(T.Fragment,null,h('button',{className:'ma-item',title:'عملکرد همکاران','aria-label':'عملکرد همکاران',onClick:()=>{ref.current.showModal();search('');filter('');refresh()}},h('svg',{width:19,height:19,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round'},h('path',{d:'M4 20h16M6 16v-4M12 16V4M18 16V8'})),h('span',{className:'ma-text'},'عملکرد همکاران')),\n h('dialog',{className:'studio-report panel',ref,onClose:()=>{pick(null);setRows(null)}},\n h('div',{className:'row spread'},h('h2',null,selected?selected.username+' · '+selected.title:'عملکرد همکاران'),h('button',{className:'btn small',onClick:()=>ref.current.close()},'بستن')),\n selected?h('div',null,h('button',{className:'btn small',onClick:()=>pick(null)},'بازگشت به فهرست'),h('h3',null,'وضعیت فعلی فصل‌ها'),table(['فصل',...labels],selected.parts.map(p=>[p.title,...cells(p)])),h('h3',null,'تاریخچهٔ آزمون‌های کامل'),selected.attempts.length?table(['فصل','پاسخ درست','نمره','زمان تکمیل'],selected.attempts.slice().reverse().map(a=>[a.title,fraction(a.correct,a.total),score({...a,answered:a.total}),date(a.at)])):'هنوز آزمونی تکمیل نشده است.'):\n h('div',null,h('div',{className:'row',style:{flexWrap:'wrap',marginBlock:16}},\n h('input',{className:'input',style:{width:190},placeholder:'جست‌وجوی نام سازمانی',value:query,onChange:e=>search(e.target.value)}),\n h('select',{className:'btn',value:course,onChange:e=>filter(e.target.value)},h('option',{value:''},'همهٔ دوره‌ها'),...[...new Map((rows||[]).map(r=>[r.courseId,r.title]))].map(([id,title])=>h('option',{value:id,key:id},title))),\n h('button',{className:'btn small',disabled:!rows&&!error,onClick:refresh},'به‌روزرسانی')),\n error||(!rows?h('div',{role:'status'},'در حال دریافت گزارش…'):!list.length?(rows.length?'نتیجه‌ای پیدا نشد.':'هنوز فعالیتی برای همکاران ثبت نشده است.'):h('div',null,\n h('p',null,num(new Set(list.map(r=>r.username)).size)+' همکار · '+num(sum('reviewed'))+' کارت مرورشده · '+num(sum('again'))+' کارت برای مرور دوباره'),\n table(['نام سازمانی','دوره','آزمون کامل',...labels,'آخرین فعالیت'],list.map(r=>[h('button',{className:'btn small',onClick:()=>pick(r)},r.username),r.title,num(r.attempts.length),...cells(r),date(r.updatedAt)])),\n h('p',{className:'small-text'},'برای دیدن جزئیات روی نام همکار بزنید. درصد درست بر اساس پاسخ‌های فعلی است. کارت‌های جعبهٔ صفر به مرور دوباره نیاز دارند.'))))));\n}\nfunction qE("
  ],
  [
    "className:`mobile-menu`",
    "className:`mobile-menu studio-slide`"
  ],
  [
    "function JE(){let",
    "function JE(){const [catalogState,setCatalogState]=T.useState(\"pending\");let"
  ],
  [
    "ew().then(courses=>{r(courses);",
    "ew().then(courses=>{r(courses);setCatalogState(\"ready\");"
  ],
  [
    "}).catch(e=>ym.error(mofidParticipant||",
    "}).catch(e=>{setCatalogState(\"error\");return ym.error(mofidParticipant||"
  ],
  [
    "فایل دوره را دانلود کنید.`)),location.protocol",
    "فایل دوره را دانلود کنید.`)}),location.protocol"
  ],
  [
    "n.length===0?mofidParticipant?",
    "n.length===0&&catalogState!==\"ready\"?mfElement(\"div\",{className:\"empty-state\",role:\"status\"},catalogState===\"pending\"?mfElement(\"div\",null,mfElement(\"span\",{className:\"studio-spin\"}),mfElement(\"p\",null,\"در حال دریافت دوره‌ها…\")):mfElement(\"button\",{className:\"btn\",onClick:()=>location.reload()},\"دریافت دوره‌ها انجام نشد، تلاش دوباره\")):n.length===0?mofidParticipant?"
  ],
  [
    "const local=await mofidLocalLoad().catch(()=>[]);mfAdminLastSyncError=false;",
    "const localTask=mofidLocalLoad().catch(()=>[]);let local;mfAdminLastSyncError=false;"
  ],
  [
    "let result=await mfApi('adminCatalog');remote=",
    "let result=await mfApi('adminCatalog');local=await localTask;remote="
  ],
  [
    "}else remote=await mfPublishedCourses();",
    "}else {remote=await mfPublishedCourses();local=await localTask;}"
  ],
  [
    "mfApi('users'),mfApi('reports')",
    "(location.pathname.includes('/academy/')?Promise.resolve({users:[]}):mfApi('users')),mfApi('reports').catch(()=>({reports:[]}))"
  ],
  [
    "</head>",
    "<style>\nhtml[data-academy-app=\"studio\"] .sidebar-brand{display:none!important}\nhtml[data-academy-app=\"studio\"] .breadcrumb .studio-slide{display:inline-flex!important;cursor:pointer}\nhtml[data-academy-app=\"studio\"] .reading-section p{font-size:16px;line-height:2.2;font-weight:500}\nhtml[data-academy-app=\"studio\"] .reading-section h3,html[data-academy-app=\"studio\"] .objectives :is(h3,li){font-weight:700;line-height:2}\nhtml[data-academy-app=\"studio\"] dialog.studio-report{position:fixed;inset:0;margin:auto;padding:24px;width:min(1140px,94vw);max-height:86dvh;overflow:auto;color:inherit;background:#f8fcfa;border:1px solid #64958655;border-radius:20px}\nhtml[data-academy-app=\"studio\"][data-theme=\"dark\"] dialog.studio-report{background:#132f27;color:#e3f7ef}\ndialog.studio-report::backdrop{background:#062a2366}\ndialog.studio-report :is(th,td){padding:12px 9px;border-bottom:1px solid #64958644}\n.studio-spin{display:inline-block;width:28px;height:28px;border:3px solid #58ad982f;border-top-color:#159782;border-radius:50%;animation:studio-wait 1s linear infinite}\n@keyframes studio-wait{to{transform:rotate(360deg)}}\n</style></head>"
  ],
  [
    "mofidParticipant?`library`:`create`",
    "`library`"
  ],
  [
    "function qE(",
    "function studioLight(event){\n const card=event.currentTarget,box=card.getBoundingClientRect();\n card.style.setProperty('--beam-x',(event.clientX-box.left)+'px');\n card.style.setProperty('--beam-y',(event.clientY-box.top)+'px');\n}\nfunction qE("
  ],
  [
    "className:`panel course-card`,children:",
    "className:`panel course-card studio-light`,onPointerMove:studioLight,children:"
  ],
  [
    "function studioLight(",
    "function StudioBtn09({onClick}){\n const h=mfElement;\n const wave=(side,d)=>h('span',{className:side,'aria-hidden':true},h('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 487 487'},h('path',{fillOpacity:'.1',fillRule:'nonzero',fill:'#FFF',d})));\n return h('button',{type:'button',className:'studio-btn09',onClick},\n h('span',{className:'learn-disc','aria-hidden':true}),\n wave('learn-left','M0 .3c67 2.1 134.1 4.3 186.3 37 52.2 32.7 89.6 95.8 112.8 150.6 23.2 54.8 32.3 101.4 61.2 149.9 28.9 48.4 77.7 98.8 126.4 149.2H0V.3z'),\n wave('learn-right','M487 486.7c-66.1-3.6-132.3-7.3-186.3-37s-95.9-85.3-126.2-137.2c-30.4-51.8-49.3-99.9-76.5-151.4C70.9 109.6 35.6 54.8.3 0H487v486.7z'),\n h('span',{className:'learn-gloss','aria-hidden':true}),\n h('span',{className:'learn-label'},'ادامه یادگیری'));\n}\nfunction studioLight("
  ],
  [
    "(0,H.jsxs)(`button`,{className:`btn primary small`,onClick:()=>w(e),children:[`ادامه یادگیری`,(0,H.jsx)(A,{size:15})]})",
    "(0,H.jsx)(StudioBtn09,{onClick:()=>w(e)})"
  ],
  [
    "</head>",
    "<style>\n\n[data-slot=sidebar-wrapper]{--sidebar-width-icon:68px!important}\n[data-slot=sidebar][data-side=right]>.studio-sidebar,[data-slot=sidebar][data-side=right]>[data-slot=sidebar-gap]{transition:width .36s cubic-bezier(.22,1,.36,1)!important}\n[data-slot=sidebar][data-side=right][data-state=collapsed]>.studio-sidebar,[data-slot=sidebar][data-side=right][data-state=collapsed]>[data-slot=sidebar-gap]{width:68px!important;right:0!important}\n.ma-side{--ink:#345d52;--hot:#006e5b;--mint:#d9f3ea;--wash:#1084650d;--line:#0b795824;display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;color:var(--ink);font-size:14px}\n[data-theme=dark] .ma-side{--ink:#d3e8df;--hot:#a3f6da;--mint:#215345;--wash:#83e5bb14;--line:#a9efcf25}\n.ma-head,.ma-user{display:flex;align-items:center;gap:10px;margin:0 12px;min-height:74px;border-bottom:1px solid var(--line)}\n.ma-side .ma-item{position:relative;display:flex;align-items:center;gap:12px;width:100%;height:44px;padding:0 12px;cursor:pointer;background:transparent;color:inherit;border:0;border-radius:12px;font:inherit;white-space:nowrap;transition:background .18s,transform .15s,color .18s;text-align:right}\n.ma-side .ma-item svg{flex:none}\n.ma-side .ma-item:hover{background:var(--wash);color:var(--hot)}\n.ma-side .ma-item:active{transform:scale(.965)}\n.ma-side .ma-item:focus-visible{outline:2px solid #129980;outline-offset:-2px}\n.ma-head .ma-item,.ma-head .ma-item:hover{width:44px;flex:none;background:linear-gradient(140deg,#17a38b,#085b4d);color:white;justify-content:center}\n.ma-head .ma-item span{display:none}\n.ma-head strong{color:var(--hot);font-size:15px}\n.ma-nav{padding:14px 12px;flex:1;overflow:auto;scrollbar-width:thin}\n.ma-group{position:relative;display:grid;gap:5px}\n.ma-active{position:absolute;inset:0 0 auto;height:44px;border-radius:12px;background:var(--mint);border:1px solid var(--line);transform:translateY(calc(var(--pos) * 49px));transition:transform .36s cubic-bezier(.2,.87,.27,1.08);pointer-events:none}\n.ma-item[aria-current=page]{font-weight:700;color:var(--hot)}\n.ma-text,.ma-count,.ma-arrow{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .2s .08s;min-width:0}\n.ma-count,.ma-arrow{margin-right:auto;flex:none;display:flex}\n.ma-count{background:var(--wash);padding:0 8px;border-radius:10px;font-size:12px}\n.ma-recent{border-block:1px solid var(--line);padding-block:10px;margin-block:12px}\n.ma-arrow{transition:transform .2s}\n.ma-item[aria-expanded=false] .ma-arrow{transform:rotate(90deg)}\n.ma-tree{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .22s,visibility .22s}\n.ma-tree[data-show=true]{grid-template-rows:1fr;visibility:visible}\n.ma-tree>div{overflow:hidden;margin-right:21px;border-right:1px solid var(--line)}\n.ma-tree .ma-item{font-size:13px;height:39px;opacity:0;transform:translateY(-5px);transition:opacity .18s,transform .18s}\n.ma-tree[data-show=true] .ma-item{opacity:1;transform:none;transition-delay:var(--delay)}\n.ma-user{border-top:1px solid var(--line);border-bottom:0}\n.ma-user b{flex:none;margin-inline:4px;width:36px;height:36px;display:grid;place-items:center;border-radius:50%;background:var(--mint);color:var(--hot)}\n.ma-user small,.ma-user strong{display:block;overflow:hidden;text-overflow:ellipsis;text-align:right}\n.ma-user small{opacity:.8;font-size:11px}\n.ma-mini .ma-text,.ma-mini .ma-count,.ma-mini .ma-arrow{opacity:0;position:absolute;pointer-events:none;transition:opacity .12s}\n.ma-mini .ma-item{justify-content:center;padding:0}\n@media(prefers-reduced-motion:reduce){.ma-side *{transition:none!important}}\n\n@property --beam-x{syntax:\"<length-percentage>\";inherits:true;initial-value:50%}\n@property --beam-y{syntax:\"<length-percentage>\";inherits:true;initial-value:40%}\n.library-grid .studio-light{isolation:isolate;position:relative;overflow:hidden;transition:--beam-x .24s cubic-bezier(.15,.83,.3,1.14),--beam-y .24s cubic-bezier(.15,.83,.3,1.14),border-color .25s,box-shadow .25s}\n.studio-light:before{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(230px circle at var(--beam-x) var(--beam-y),rgba(22,186,149,.20),rgba(45,180,158,.07) 54%,transparent 100%);opacity:0;transition:opacity .28s}\n.studio-light>*{position:relative}\n.library-grid .studio-light:is(:hover,:focus-within){border-color:#26a68c88;box-shadow:0 12px 32px #0e88671a}\n.studio-light:is(:hover,:focus-within):before{opacity:1}\n.studio-light button.studio-btn09{position:relative;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;border-radius:6px;border:0;background:#095e50;color:white;padding:10px clamp(16px,5vw,32px);font:inherit;cursor:pointer;isolation:isolate;white-space:nowrap}\n.studio-btn09>span{position:absolute;pointer-events:none}\n.studio-btn09>.learn-disc{width:0;height:0;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:50%;background:#098b7d;transition:width .5s ease-out,height .5s ease-out}\n.studio-btn09:is(:hover,:focus-visible,:active)>.learn-disc{height:14rem;width:14rem}\n.studio-btn09>.learn-left{bottom:0;left:-8px;height:100%}\n.studio-btn09>.learn-right{top:0;right:-12px;height:100%;width:48px}\n.studio-btn09 .learn-left svg,.studio-btn09 .learn-right svg{display:block;width:auto;height:100%;max-width:none;opacity:1}\n.studio-btn09 .learn-right svg{width:100%;object-fit:cover}\n.studio-btn09>.learn-gloss{inset:0;margin-top:-4px;height:100%;width:100%;border-radius:8px;background:linear-gradient(to bottom,transparent,transparent,#e5e7eb);opacity:.3}\n.studio-btn09>.learn-label{position:relative;font-size:1rem;font-weight:600;line-height:1.5}\n.studio-btn09:focus-visible{outline:2px solid #129d87;outline-offset:3px}\n@media(prefers-reduced-motion:reduce){.studio-light,.studio-light:before,.studio-btn09>.learn-disc,.studio-edge{transition:none!important}}\n</style></head>"
  ],
  [
    "function qE({screen:e,onScreen:t,courses:n,onOpen:r,onHelp:i}){let{setOpenMobile:a}=Bp(),o=e=>{e(),a(!1)};return(0,H.jsxs)(Hp,{side:`right`,className:`studio-sidebar`,children:[(0,H.jsx)(Wp,{style:{padding:0},children:(0,H.jsxs)(`div`,{className:`sidebar-brand`,children:[(0,H.jsx)(`img`,{src:EE,alt:`لوگوی مفید آکادمی`,className:`sidebar-logo`}),(0,H.jsxs)(`div`,{children:[(0,H.jsx)(`strong`,{children:`مفید آکادمی`}),(0,H.jsx)(`small`,{children:`LEARNING STUDIO`})]})]})}),(0,H.jsxs)(Kp,{children:[(0,H.jsxs)(`div`,{className:`side-nav`,children:[!mofidParticipant&&(0,H.jsxs)(`button`,{className:`nav-btn `+(e===`create`?`active`:``),onClick:()=>o(()=>t(`create`)),children:[(0,H.jsx)(pe,{size:19}),`ساخت دوره جدید`]}),(0,H.jsxs)(`button`,{className:`nav-btn `+(e===`library`?`active`:``),onClick:()=>o(()=>t(`library`)),children:[(0,H.jsx)(ie,{size:19}),`دوره‌های من`,(0,H.jsx)(`span`,{children:Og(n.length)})]})]}),n.length>0&&(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(`div`,{className:`side-label`,children:`دوره‌های اخیر`}),(0,H.jsx)(`div`,{className:`side-nav`,children:n.slice(0,3).map(e=>(0,H.jsxs)(`button`,{className:`nav-btn`,onClick:()=>o(()=>r(e)),children:[(0,H.jsx)(N,{size:17}),(0,H.jsx)(`span`,{style:{fontSize:13,margin:0,textAlign:`right`},children:e.title.length>35?e.title.slice(0,35)+`…`:e.title})]},e.id))})]}),!mofidParticipant&&(0,H.jsx)(`div`,{className:`side-nav`,children:(0,H.jsxs)(`button`,{className:`nav-btn`,onClick:()=>o(i),children:[(0,H.jsx)(_e,{size:18}),`راهنما و اتصال AI`]})})]}),(0,H.jsx)(Gp,{style:{padding:0},children:(0,H.jsxs)(`div`,{className:`side-footer`,children:[(0,H.jsx)(`div`,{className:`avatar`,children:(0,H.jsx)(ae,{size:19})}),(0,H.jsxs)(`div`,{children:[`فضای آموزش آکادمی`,(0,H.jsx)(`div`,{style:{fontSize:11,color:`#83B4A3`},children:mofidParticipant?`حساب شرکت‌کننده`:`ذخیره روی همین مرورگر`})]})]})})]})}",
    "// RTL adaptation of Animated Sidebar by @starc007\nfunction qE({screen,onScreen,courses,onOpen,onHelp}){\n const h=mfElement,{open,isMobile,toggleSidebar,setOpenMobile}=Bp(),[recent,setRecent]=T.useState(true);\n const mini=!isMobile&&!open, admin=!mofidParticipant;\n const user=mofidPortalUser?.name||mofidPortalUser?.username||'آکادمی مفید';\n const act=fn=>()=>{fn();if(isMobile)setOpenMobile(false)};\n const icon=(path)=>h('svg',{width:19,height:19,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:path}));\n const item=(name,symbol,click,extra={},end=null)=>h('button',{type:'button',className:'ma-item',title:name,'aria-label':name,onClick:click,...extra},symbol,h('span',{className:'ma-text'},name),end);\n const label=isMobile?'بستن منو':mini?'باز کردن منو':'جمع کردن منو';\n return h(Hp,{side:'right',collapsible:'icon',className:'studio-sidebar'},\n h('div',{dir:'rtl',className:'ma-side'+(mini?' ma-mini':'')},\n h('div',{className:'ma-head'},item(label,icon(isMobile?'M6 6l12 12M6 18L18 6':'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M15 4v16'),toggleSidebar,{'aria-expanded':!mini},null),h('strong',{className:'ma-text'},'فضای یادگیری')),\n h('nav',{className:'ma-nav','aria-label':'مفید استودیو'},\n h('div',{className:'ma-group',style:{'--pos':screen==='create'?1:admin?2:0}},\n h('i',{className:'ma-active','aria-hidden':true}),\n admin&&h(StudioPerformance,{}),\n admin&&item('ساخت دوره جدید',h(pe,{size:19}),act(()=>onScreen('create')),{'aria-current':screen==='create'?'page':undefined}),\n item('دوره‌های من',h(ie,{size:19}),act(()=>onScreen('library')),{'aria-current':screen!=='create'?'page':undefined},h('b',{className:'ma-count'},Og(courses.length)))),\n courses.length>0&&h('div',{className:'ma-recent'},\n item('دوره‌های اخیر',icon('M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2'),()=>{if(mini){toggleSidebar();setRecent(true)}else setRecent(!recent)},{'aria-expanded':recent&&!mini},h('span',{className:'ma-arrow'},icon('M6 9l6 6 6-6'))),\n h('div',{className:'ma-tree','data-show':recent&&!mini},h('div',null,courses.slice(0,3).map((c,i)=>item(c.title,h(N,{size:16}),act(()=>onOpen(c)),{key:c.id,tabIndex:recent&&!mini?0:-1,style:{'--delay':i*45+'ms'}}))))),\n admin&&item('راهنما و اتصال AI',h(_e,{size:18}),act(onHelp))),\n h('div',{className:'ma-user',title:user},h('b',null,user.slice(0,1).toUpperCase()),h('div',{className:'ma-text'},h('strong',{dir:'auto'},user),h('small',null,admin?'مدیریت':'همکار')))));\n}"
  ]
];
    const adminPage=academyPortal && /\/admin\.html$/.test(location.pathname);
    const safeMode=adminPage && new URLSearchParams(location.search).get('studioRecovery')==='1';
    const enhanced=(safeMode ? [] : enhancements).reduce((out,[before,after])=>out.replace(before,()=>after),integrated);
    function studioRecoveryGuard(recovered){
      const root=document.getElementById('root');
      let rendered=false;
      function recover(){
        if(root.childElementCount)return;
        if(!recovered){
          const url=new URL(location.href);
          url.searchParams.set('studioRecovery','1');
          location.replace(url.href);
          return;
        }
        const panel=document.createElement('section');
        panel.className='panel';panel.style.margin='40px';
        panel.textContent='نمایش پنل مدیریت انجام نشد. ';
        const again=document.createElement('button');
        again.className='btn';again.textContent='تلاش دوباره';
        again.onclick=()=>location.reload();
        panel.append(again);root.append(panel);
      }
      new MutationObserver(()=>{
        if(root.childElementCount)rendered=true;
        else if(rendered)setTimeout(recover,350);
      }).observe(root,{childList:true});
      setTimeout(recover,5000);
    }
    const page=safeMode?integrated:withLessonPictures(enhanced);
    const guarded=adminPage?page.replace('<div id="root"></div>',()=>'<div id="root"></div><script>('+studioRecoveryGuard.toString()+')('+safeMode+')</scr'+'ipt>'):page;
    document.open();
    document.write(guarded);
    document.close();
  }catch(e){
    document.body.innerHTML='<div class="box"><strong>خطا در بارگذاری سایت</strong><small>'+String(e).replace(/[<>&]/g,"")+'</small></div>';
  }
})();
