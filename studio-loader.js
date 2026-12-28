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
    document.open();
    document.write(withLessonPictures(integrated));
    document.close();
  }catch(e){
    document.body.innerHTML='<div class="box"><strong>خطا در بارگذاری سایت</strong><small>'+String(e).replace(/[<>&]/g,"")+'</small></div>';
  }
})();
