(async()=>{
  const academyPortal=document.currentScript?.dataset.portal==='academy';
  const sharedAssets=academyPortal?'../':'./';
  const files=["chunks/v2-00.txt","chunks/v2-01.txt","chunks/v2-02.txt","chunks/v2-03.txt","chunks/v2-04.txt","chunks/v2-05.txt","chunks/v2-06.txt","chunks/v2-07.txt","chunks/v2-08.txt","chunks/v2-09.txt","chunks/v2-10.txt","chunks/v2-11.txt","chunks/v2-12.txt","chunks/v2-13.txt","chunks/v2-14.txt","chunks/v2-15.txt","chunks/v2-16.txt","chunks/v2-17.txt","chunks/v2-18.txt","chunks/v2-19.txt","chunks/v2-20.txt","chunks/v2-21.txt","chunks/v2-22.txt","chunks/v2-23.txt","chunks/v2-24.txt","chunks/v2-25.txt","chunks/v2-26.txt","chunks/v2-27.txt","chunks/v2-28.txt","chunks/v2-29.txt","chunks/v2-30.txt","chunks/v2-31.txt","chunks/v2-32.txt","chunks/v2-33.txt","chunks/v2-34.txt","chunks/v2-35.txt","chunks/v2-36.txt","chunks/v2-37.txt","chunks/v2-38.txt","chunks/v2-39.txt"];
  async function bounded(task,ms=15000){
    let timer;
    try{return await Promise.race([task,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('مهلت دریافت اطلاعات تمام شد.')),ms);
    })])}finally{clearTimeout(timer)}
  }
  try{
    if(academyPortal){
      const session=await bounded(import('/academy-assets/central-session.mjs'));
      const access=await bounded(session.accessFor('studio'));
      if(!access){session.signInForCurrentPage();return;}
      const admin=/\/admin\.html$/.test(location.pathname);
      if(!access.rights.includes('view')||(admin&&!access.owner&&!access.rights.some(right=>right!=='view'))){
        session.showAccessMessage(document.body);return;
      }
    }
    // Skip the embedded TTF and PDF import payload on initial display.
    async function readStudio() {
      const prefix=academyPortal?sharedAssets:'';
      const url=i=>prefix+files[i]+'?v=20261028-studio-clean-text-18';
      const read=async i=>{
        for(let attempt=0;attempt<2;attempt++){
          const controller=new AbortController();
          try{
            return await bounded((async()=>{
              const r=await fetch(url(i),{signal:controller.signal});
              if(!r.ok)throw new Error(files[i]+' '+r.status);
              return r.text();
            })(),12000);
          }catch(error){
            controller.abort();
            if(attempt)throw error;
          }
        }
      };
      const part=await Promise.all(files.map((_,i)=>!academyPortal||i===0||i===3||i>=25?read(i):null));
      if(!academyPortal)return part.join('');
      const font=part[0].indexOf('data:font/ttf;base64,');
      const fontEnd=part[3].indexOf(')format("truetype")');
      const pdf=part[3].indexOf('<script>globalThis.__MOFID_PDF_BINARIES=');
      const app=part[25].indexOf('<script>(function(){var e=Object.create');
      const original='o=globalThis.__MOFID_PDF_BINARIES;class l';
      const worker='./pdf/pdf.worker.min.mjs';
      if(font<0||fontEnd<0||pdf<=fontEnd||app<0||!part[30].includes(original)||!part[30].includes(worker)){
        return (await Promise.all(part.map((v,i)=>v??read(i)))).join('');
      }
      async function pdfResources(){
        if(globalThis.__MOFID_PDF_BINARIES)return globalThis.__MOFID_PDF_BINARIES;
        const parts=await Promise.all(Array.from({length:16},async(_,idx)=>{
          const file='../chunks/v2-'+String(idx+3).padStart(2,'0')+'.txt?v=20261028-studio-clean-text-18';
          const response=await fetch(file,{signal:AbortSignal.timeout(20000)});
          if(!response.ok)throw Error('دریافت منابع PDF انجام نشد.');
          return response.text();
        }));
        const text=parts.join(''),key='globalThis.__MOFID_PDF_BINARIES=';
        const start=text.indexOf(key)+key.length,end=text.indexOf(';<'+ '/script>',start);
        return globalThis.__MOFID_PDF_BINARIES=JSON.parse(text.slice(start,end));
      }
      part[30]=part[30].replace(worker,'../pdf/pdf.worker.min.mjs')
        .replace(original,()=>'o=await ('+pdfResources.toString()+')();class l');
      return part[0].slice(0,font)+'/Academy-Exam/assets/Pinar-VF.woff2)format("woff2")'+
        part[3].slice(fontEnd+')format("truetype")'.length,pdf)+
        part[25].slice(app)+part.slice(26).join('');
    }
    const html=await readStudio();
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
    const lightingHead='<link rel="stylesheet" href="/academy-assets/lighting.css?v=day3"><scr'+'ipt defer src="/academy-assets/lighting.js?v=20261107-lighting-1"></scr'+'ipt>';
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
    "(0,H.jsx)(Up,{className:`mobile-menu`,\"aria-label\":`نمایش منو`})",
    "(0,H.jsx)(StudioSwitch,{})"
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
    "</head>",
    "<style>\n\n.ma-side{--ink:#345d52;--hot:#006e5b;--mint:#d9f3ea;--wash:#1084650d;--line:#0b795824;display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;color:var(--ink);font-size:14px}\n[data-theme=dark] .ma-side{--ink:#d3e8df;--hot:#a3f6da;--mint:#215345;--wash:#83e5bb14;--line:#a9efcf25}\n.ma-head,.ma-user{display:flex;align-items:center;gap:10px;margin:0 12px;min-height:74px;border-bottom:1px solid var(--line)}\n.ma-side .ma-item{position:relative;display:flex;align-items:center;gap:12px;width:100%;height:44px;padding:0 12px;cursor:pointer;background:transparent;color:inherit;border:0;border-radius:12px;font:inherit;white-space:nowrap;transition:background .18s,transform .15s,color .18s;text-align:right}\n.ma-side .ma-item svg{flex:none}\n.ma-side .ma-item:hover{background:var(--wash);color:var(--hot)}\n.ma-side .ma-item:active{transform:scale(.965)}\n.ma-side .ma-item:focus-visible{outline:2px solid #129980;outline-offset:-2px}\n.ma-head .ma-item,.ma-head .ma-item:hover{width:44px;flex:none;background:linear-gradient(140deg,#17a38b,#085b4d);color:white;justify-content:center}\n.ma-head .ma-item span{display:none}\n.ma-head strong{color:var(--hot);font-size:15px}\n.ma-nav{padding:14px 12px;flex:1;overflow:auto;scrollbar-width:thin}\n.ma-group{position:relative;display:grid;gap:5px}\n.ma-active{position:absolute;inset:0 0 auto;height:44px;border-radius:12px;background:var(--mint);border:1px solid var(--line);transform:translateY(calc(var(--pos) * 49px));transition:transform .36s cubic-bezier(.2,.87,.27,1.08);pointer-events:none}\n.ma-item[aria-current=page]{font-weight:700;color:var(--hot)}\n.ma-text,.ma-count,.ma-arrow{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .2s .08s;min-width:0}\n.ma-count,.ma-arrow{margin-right:auto;flex:none;display:flex}\n.ma-count{background:var(--wash);padding:0 8px;border-radius:10px;font-size:12px}\n.ma-recent{border-block:1px solid var(--line);padding-block:10px;margin-block:12px}\n.ma-arrow{transition:transform .2s}\n.ma-item[aria-expanded=false] .ma-arrow{transform:rotate(90deg)}\n.ma-tree{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .22s,visibility .22s}\n.ma-tree[data-show=true]{grid-template-rows:1fr;visibility:visible}\n.ma-tree>div{overflow:hidden;margin-right:21px;border-right:1px solid var(--line)}\n.ma-tree .ma-item{font-size:13px;height:39px;opacity:0;transform:translateY(-5px);transition:opacity .18s,transform .18s}\n.ma-tree[data-show=true] .ma-item{opacity:1;transform:none;transition-delay:var(--delay)}\n.ma-user{border-top:1px solid var(--line);border-bottom:0}\n.ma-user b{flex:none;margin-inline:4px;width:36px;height:36px;display:grid;place-items:center;border-radius:50%;background:var(--mint);color:var(--hot)}\n.ma-user small,.ma-user strong{display:block;overflow:hidden;text-overflow:ellipsis;text-align:right}\n.ma-user small{opacity:.8;font-size:11px}\n@media(prefers-reduced-motion:reduce){.ma-side *{transition:none!important}}\n\n@property --beam-x{syntax:\"<length-percentage>\";inherits:true;initial-value:50%}\n@property --beam-y{syntax:\"<length-percentage>\";inherits:true;initial-value:40%}\n.library-grid .studio-light{isolation:isolate;position:relative;overflow:hidden;transition:--beam-x .24s cubic-bezier(.15,.83,.3,1.14),--beam-y .24s cubic-bezier(.15,.83,.3,1.14),border-color .25s,box-shadow .25s}\n.studio-light:before{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(230px circle at var(--beam-x) var(--beam-y),rgba(22,186,149,.20),rgba(45,180,158,.07) 54%,transparent 100%);opacity:0;transition:opacity .28s}\n.studio-light>*{position:relative}\n.library-grid .studio-light:is(:hover,:focus-within){border-color:#26a68c88;box-shadow:0 12px 32px #0e88671a}\n.studio-light:is(:hover,:focus-within):before{opacity:1}\n\nhtml[data-academy-app=studio] [data-slot=sidebar-wrapper]{direction:rtl;display:flex;align-items:flex-start}\n.ma-rail{--rail:256px;position:sticky;top:var(--academy-navigation-height,82px);height:calc(100dvh - var(--academy-navigation-height,82px));width:var(--rail);min-width:0;flex:0 0 auto;overflow:hidden;z-index:11;background:linear-gradient(155deg,#ffffffef,#e9f8f2e8);border-radius:24px 0 0 24px;box-shadow:inset 0 0 0 1px #13715519,-6px 6px 28px #145a4908;transition:width .42s cubic-bezier(.15,.83,.3,1)}\n.ma-rail[data-open=false]{--rail:68px}\n@supports (transition-timing-function:linear(0,1)){.ma-rail{transition-timing-function:linear(0,0.04067,0.13224,0.24357,0.357,0.46321,0.55787,0.63956,0.70852,0.76579,0.81278,0.85097,0.88177,0.90648,0.9262,0.94187,0.95429,0.96411,0.97185,0.97795,0.98274,0.98649,0.98944,0.99175,0.99356,0.99497,0.99607,0.99694,0.99761,0.99814,1)}}\n[data-theme=dark] .ma-rail{background:linear-gradient(145deg,#34483f,#263b33);box-shadow:inset 0 0 0 1px #acd9bc24}\n.ma-rail+.app-shell{flex:1 1 0;min-width:0}\n.ma-side .ma-item{overflow:hidden;justify-content:flex-start;padding-inline:12px;gap:12px}\n.ma-side .ma-item>svg{width:20px;flex-shrink:0}\n.ma-side .ma-item .ma-text,.ma-user .ma-text,.ma-head .ma-text,.ma-side .ma-count,.ma-side .ma-arrow{opacity:1;transform:translateX(0);transition:opacity .2s .08s ease-out,transform .2s .08s ease-out}\n.ma-side.ma-mini :is(.ma-text,.ma-count,.ma-arrow){opacity:0;transform:translateX(8px);transition:opacity .12s,transform .12s}\n.ma-side .ma-nav{overflow-x:hidden}\n.ma-side .ma-group{grid-template-columns:minmax(0,1fr)}\n.ma-portrait{display:block;flex:0 0 38px;margin-inline:3px;border-radius:50%;box-shadow:0 0 0 2px #77b09c38}\n.ma-side .ma-head .ma-item{justify-content:center;padding:0}\n.ma-side .ma-item:is(:hover,:focus-visible){background:var(--wash);color:var(--hot)}\n.ma-side .ma-item[aria-expanded=false] .ma-arrow{transform:rotate(90deg)}\n.ma-side .ma-item:active{transform:scale(.97)}\n.ma-side .ma-item:focus-visible{outline:2px solid #129980;outline-offset:-2px}\nhtml[data-academy-app=studio] .topbar .breadcrumb .ma-switch{display:inline-grid!important;place-items:center;flex:none;width:38px;height:38px;border-radius:12px;background:#15897110;color:var(--foreground);border:1px solid #21897435;cursor:pointer;transition:background .15s,transform .18s}\n.ma-switch:hover{background:#108c711f!important}\n.ma-switch:active{transform:scale(.93)}\n.ma-side .ma-tree .ma-item{padding-inline:10px}\n.ma-side .ma-tree:not([data-show=true]) .ma-item{filter:blur(3px);opacity:0}\n.ma-side .ma-tree[data-show=true] .ma-item{transition:filter .18s,opacity .18s,transform .18s;transition-delay:var(--delay)}\n@media(prefers-reduced-motion:reduce){.ma-rail,.ma-side *,.ma-switch{transition:none!important}}\n@media print{.ma-rail,.ma-switch{display:none!important}}\n/* Arrow Fill interaction, adapted from Hyperiux for RTL */\n.studio-light .ma-continue{--fill:#087d70;--caption:#075f54;display:inline-flex;position:relative;align-items:center;justify-content:center;isolation:isolate;overflow:hidden;gap:0;cursor:pointer;border:1.5px solid var(--fill);border-radius:999px;background:transparent;color:var(--caption);height:44px;padding:0 24px 0 42px;font:inherit;font-weight:700;font-size:14px;line-height:1.6;white-space:nowrap;transition:color .25s ease}\n[data-theme=dark] .studio-light .ma-continue{--fill:#087967;--caption:#a7f3d9;border-color:#56c8ae}\n.ma-continue:before{content:\"\";position:absolute;z-index:-1;top:50%;left:18px;width:10px;height:10px;background:var(--fill);border-radius:50%;transform:translate(-50%,-50%);transition:transform .5s cubic-bezier(.58,.04,.2,1)}\n.ma-continue>svg{position:absolute;left:15px;top:50%;color:#fff;opacity:0;transform:translate(18px,-50%);transition:transform .36s .04s ease,opacity .2s}\n.ma-continue>span{transition:transform .36s ease}\n.studio-light .ma-continue:is(:hover,:focus-visible,:active){color:#fff}\n.ma-continue:is(:hover,:focus-visible,:active):before{transform:translate(-50%,-50%) scale(46)}\n.ma-continue:is(:hover,:focus-visible,:active)>svg{opacity:1;transform:translate(0,-50%)}\n.ma-continue:is(:hover,:focus-visible,:active)>span{transform:translateX(4px)}\n.ma-continue:focus-visible{outline:2px solid #129980;outline-offset:3px}\n@media(prefers-reduced-motion:reduce){.studio-light .ma-continue,.ma-continue:before,.ma-continue>*{transition:none!important}}\n@media(max-width:600px){\n  .ma-side .ma-item{min-height:40px;padding-inline:10px;font-size:13px;gap:9px}\n  .ma-side .ma-item>svg{width:18px;height:18px}\n  .ma-side .ma-user,.ma-side .ma-head{min-height:56px;padding-block:8px}\n  .ma-side .ma-portrait{width:34px;height:34px}\n}\n</style></head>"
  ],
  [
    "function qE({screen:e,onScreen:t,courses:n,onOpen:r,onHelp:i}){let{setOpenMobile:a}=Bp(),o=e=>{e(),a(!1)};return(0,H.jsxs)(Hp,{side:`right`,className:`studio-sidebar`,children:[(0,H.jsx)(Wp,{style:{padding:0},children:(0,H.jsxs)(`div`,{className:`sidebar-brand`,children:[(0,H.jsx)(`img`,{src:EE,alt:`لوگوی مفید آکادمی`,className:`sidebar-logo`}),(0,H.jsxs)(`div`,{children:[(0,H.jsx)(`strong`,{children:`مفید آکادمی`}),(0,H.jsx)(`small`,{children:`LEARNING STUDIO`})]})]})}),(0,H.jsxs)(Kp,{children:[(0,H.jsxs)(`div`,{className:`side-nav`,children:[!mofidParticipant&&(0,H.jsxs)(`button`,{className:`nav-btn `+(e===`create`?`active`:``),onClick:()=>o(()=>t(`create`)),children:[(0,H.jsx)(pe,{size:19}),`ساخت دوره جدید`]}),(0,H.jsxs)(`button`,{className:`nav-btn `+(e===`library`?`active`:``),onClick:()=>o(()=>t(`library`)),children:[(0,H.jsx)(ie,{size:19}),`دوره‌های من`,(0,H.jsx)(`span`,{children:Og(n.length)})]})]}),n.length>0&&(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(`div`,{className:`side-label`,children:`دوره‌های اخیر`}),(0,H.jsx)(`div`,{className:`side-nav`,children:n.slice(0,3).map(e=>(0,H.jsxs)(`button`,{className:`nav-btn`,onClick:()=>o(()=>r(e)),children:[(0,H.jsx)(N,{size:17}),(0,H.jsx)(`span`,{style:{fontSize:13,margin:0,textAlign:`right`},children:e.title.length>35?e.title.slice(0,35)+`…`:e.title})]},e.id))})]}),!mofidParticipant&&(0,H.jsx)(`div`,{className:`side-nav`,children:(0,H.jsxs)(`button`,{className:`nav-btn`,onClick:()=>o(i),children:[(0,H.jsx)(_e,{size:18}),`راهنما و اتصال AI`]})})]}),(0,H.jsx)(Gp,{style:{padding:0},children:(0,H.jsxs)(`div`,{className:`side-footer`,children:[(0,H.jsx)(`div`,{className:`avatar`,children:(0,H.jsx)(ae,{size:19})}),(0,H.jsxs)(`div`,{children:[`فضای آموزش آکادمی`,(0,H.jsx)(`div`,{style:{fontSize:11,color:`#83B4A3`},children:mofidParticipant?`حساب شرکت‌کننده`:`ذخیره روی همین مرورگر`})]})]})})]})}",
    "function StudioPortrait({user}){\n const h=mfElement;\n let seed=0;\n for(const letter of String(user).toLowerCase())seed=(Math.imul(seed,31)+letter.codePointAt(0))>>>0;\n const [bg,shirt,head]=[['#d2eee6','#42998c','#63b5a3'],['#dcf2fa','#317e8e','#5caeb9'],['#e3f2d9','#529370','#75b17e'],['#d7f4ed','#258e82','#5bb5a5'],['#dfebf7','#467e9e','#72a8bd']][seed%5];\n const rect=(x,y,width,height,rx,fill)=>h('rect',{x,y,width,height,rx,fill});\n return h('svg',{className:'ma-portrait',viewBox:'0 0 48 48',width:38,height:38,'aria-hidden':true,stroke:'none'},\n h('circle',{cx:24,cy:24,r:24,fill:bg}),\n h('path',{fill:shirt,d:'M7 43Q9 35 19 34L19 30H29V34Q39 35 41 43Q25 55 7 43Z'}),\n rect(14,9,20,23,10,head));\n}\nfunction StudioRail({children}){\n  const {open,isMobile}=Bp();\n  if(isMobile)return mfElement(Hp,{side:'right',className:'studio-sidebar'},children);\n  return mfElement('aside',{className:'ma-rail',dir:'rtl','aria-label':'منوی استودیو','data-open':open},children);\n}\nfunction StudioSwitch(){\n const {isMobile,open,openMobile,toggleSidebar}=Bp();\n const expanded=isMobile?openMobile:open;\n const title=expanded?'جمع کردن منو':'باز کردن منو';\n return mfElement('button',{type:'button',className:'ma-switch',title,'aria-label':title,'aria-expanded':expanded,onClick:toggleSidebar},\n   mfElement('svg',{width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinejoin:'round',strokeLinecap:'round','aria-hidden':true},\n   mfElement('rect',{x:3,y:4,width:18,height:16,rx:3}),mfElement('path',{d:'M15 4v16'}),mfElement('path',{d:expanded?'M8 9l3 3-3 3':'M11 9l-3 3 3 3'})));\n}\n// RTL adaptation of Animated Sidebar by @starc007\nfunction qE({screen,onScreen,courses,onOpen,onHelp}){\n const h=mfElement,{open,isMobile,toggleSidebar,setOpenMobile}=Bp(),[recent,setRecent]=T.useState(true);\n const mini=!isMobile&&!open, admin=!mofidParticipant;\n const user=mofidPortalUser?.name||mofidPortalUser?.username||'آکادمی مفید';\n const act=fn=>()=>{fn();if(isMobile)setOpenMobile(false)};\n const icon=(path)=>h('svg',{width:19,height:19,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:path}));\n const item=(name,symbol,click,extra={},end=null)=>h('button',{type:'button',className:'ma-item',title:name,'aria-label':name,onClick:click,...extra},symbol,h('span',{className:'ma-text'},name),end);\n const label=isMobile?'بستن منو':mini?'باز کردن منو':'جمع کردن منو';\n return h(StudioRail,null,\n h('div',{dir:'rtl',className:'ma-side'+(mini?' ma-mini':'')},\n h('div',{className:'ma-head'},item(label,icon(isMobile?'M6 6l12 12M6 18L18 6':'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M15 4v16'),toggleSidebar,{'aria-expanded':!mini},null),h('strong',{className:'ma-text'},'فضای یادگیری')),\n h('nav',{className:'ma-nav','aria-label':'مفید استودیو'},\n h('div',{className:'ma-group',style:{'--pos':screen==='create'?1:admin?2:0}},\n h('i',{className:'ma-active','aria-hidden':true}),\n admin&&h(StudioPerformance,{}),\n admin&&item('ساخت دوره جدید',h(pe,{size:19}),act(()=>onScreen('create')),{'aria-current':screen==='create'?'page':undefined}),\n item('دوره‌های من',h(ie,{size:19}),act(()=>onScreen('library')),{'aria-current':screen!=='create'?'page':undefined},h('b',{className:'ma-count'},Og(courses.length)))),\n courses.length>0&&h('div',{className:'ma-recent'},\n item('دوره‌های اخیر',icon('M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2'),()=>{if(mini){toggleSidebar();setRecent(true)}else setRecent(!recent)},{'aria-expanded':recent&&!mini},h('span',{className:'ma-arrow'},icon('M6 9l6 6 6-6'))),\n h('div',{className:'ma-tree','data-show':recent&&!mini},h('div',null,courses.slice(0,3).map((c,i)=>item(c.title,h(N,{size:16}),act(()=>onOpen(c)),{key:c.id,tabIndex:recent&&!mini?0:-1,style:{'--delay':i*45+'ms'}}))))),\n admin&&item('راهنما و اتصال AI',h(_e,{size:18}),act(onHelp))),\n h('div',{className:'ma-user',title:user},h(StudioPortrait,{user:mofidPortalUser?.username||user}),h('div',{className:'ma-text'},h('strong',{dir:'auto'},user),h('small',null,admin?'مدیریت':'همکار')))));\n}"
  ],
  [
    ",(0,H.jsxs)(`span`,{className:`local-indicator`,children:[(0,H.jsx)(oe,{size:14}),m]}),!mofidParticipant&&(0,H.jsx)(`button`,{className:`icon-btn`,onClick:()=>s(!0),\"aria-label\":`راهنما`,children:(0,H.jsx)(se,{size:18})})",
    ""
  ],
  [
    "ai:`ساخته‌شده با هوش مصنوعی`",
    "ai:``"
  ],
  [
    "(0,H.jsx)(`span`,{className:`tag teal`,children:UE[e.mode]})",
    "e.mode!==`ai`&&(0,H.jsx)(`span`,{className:`tag teal`,children:UE[e.mode]})"
  ],
  [
    "(0,H.jsx)(`span`,{className:`tag`,children:UE[e.mode]})",
    "e.mode!==`ai`&&(0,H.jsx)(`span`,{className:`tag`,children:UE[e.mode]})"
  ],
  [
    "(0,H.jsxs)(`button`,{className:`btn primary small`,onClick:()=>w(e),children:[`ادامه یادگیری`,(0,H.jsx)(A,{size:15})]})",
    "(0,H.jsxs)(`button`,{type:`button`,className:`ma-continue`,onClick:()=>w(e),children:[(0,H.jsx)(`span`,{children:`ادامه یادگیری`}),(0,H.jsx)(`svg`,{viewBox:`0 0 24 24`,width:19,height:19,fill:`none`,stroke:`currentColor`,strokeWidth:2,strokeLinecap:`round`,strokeLinejoin:`round`,\"aria-hidden\":true,children:(0,H.jsx)(`path`,{d:`M20 12H4m7-7-7 7 7 7`})})]})"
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
    const box=document.createElement('div'),retry=document.createElement('button');
    box.className='box';box.setAttribute('role','alert');
    box.textContent='بارگذاری استودیو کامل نشد. ';
    retry.type='button';retry.textContent='تلاش دوباره';
    retry.style.cssText='background:#087969;color:white;border:0;border-radius:10px;padding:9px 16px;font:inherit;cursor:pointer';
    retry.onclick=()=>location.reload();
    box.append(retry);document.body.replaceChildren(box);
  }
})();
