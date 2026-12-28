/* Handouts are assembled locally from this course's authorized source material.
   There is no public file store, new API or persisted copy in the application. */
(() => {
  'use strict';
  function createHandoutPDF(){
    const enc=new TextEncoder(), chunks=[], offsets=[], pages=[];
    let size=0;
    function write(value){
      const bytes=typeof value==='string'?enc.encode(value):value;
      chunks.push(bytes);size+=bytes.byteLength;
    }
    function object(id,body,stream){
      offsets[id]=size;write(id+' 0 obj\n'+body);
      if(stream){write('\nstream\n');write(stream);write('\nendstream');}
      write('\nendobj\n');
    }
    write('%PDF-1.4\n%');write(new Uint8Array([226,227,207,211,10]));
    object(1,'<< /Type /Catalog /Pages 2 0 R >>');
    return {
      async add(canvas){
        const {width,height}=canvas;
        const jpg=await new Promise((ok,fail)=>canvas.toBlob(blob=>blob?ok(blob):fail(Error('ساخت صفحهٔ PDF ممکن نشد.')),'image/jpeg',.93));
        const id=3+3*pages.length, pw=+(width*600/Math.max(width,height*0.71)).toFixed(3), ph=+(height*pw/width).toFixed(3);
        const paint=enc.encode('q '+pw+' 0 0 '+ph+' 0 0 cm /PageImage Do Q');
        pages.push(id+' 0 R');
        object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /PageImage '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>');
        object(id+1,'<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.size+' >>',new Uint8Array(await jpg.arrayBuffer()));
        object(id+2,'<< /Length '+paint.length+' >>',paint);
      },
      finish(){
        if(!pages.length)throw Error('محتوای قابل دانلود برای این جزوه پیدا نشد.');
        object(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.join(' ')+'] >>');
        const start=size;
        write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
        for(let i=1;i<offsets.length;i++)write(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
        write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
        return new Blob(chunks,{type:'application/pdf'});
      }
    };
  }

  async function renderHandout(course,notify){
    const pdf=createHandoutPDF(),canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw Error('مرورگر امکان ساخت PDF را ندارد.');
    const W=1240,H=1754,M=82,B=H-105,inner=W-2*M;
    const fa=n=>n.toLocaleString('fa-IR');
    const book=String(course.title||'جزوه');
    let y=0,num=0;
    function clear(w,h){
      canvas.width=w;canvas.height=h;
      ctx.fillStyle='white';ctx.fillRect(0,0,w,h);
      ctx.direction='rtl';ctx.textAlign='right';ctx.textBaseline='alphabetic';
    }
    function type(size,bold=false){
      ctx.font=(bold?'700 ':'400 ')+size+'px "Pinar VF",Tahoma,sans-serif';
    }
    function start(){
      clear(W,H);type(30,true);ctx.fillStyle='#096f60';
      ctx.fillText(book,W-M,87,inner);
      ctx.fillStyle='#c5e1d8';ctx.fillRect(M,117,inner,2);y=163;
    }
    async function flush(){
      if(!y)return;
      type(23);ctx.fillStyle='#467467';ctx.fillText('آکادمی مفید',W-M,H-47);
      ctx.textAlign='left';ctx.fillText(fa(++num),M,H-47);
      await pdf.add(canvas);y=0;
    }
    async function room(h){
      if(y&&y+h>B)await flush();
      if(!y)start();
    }
    async function paragraph(text,heading=false){
      const size=heading?33:29,lh=heading?61:53;
      await room(heading?lh+55:lh);type(size,heading);
      async function line(t){
        await room(lh);type(size,heading);
        ctx.fillStyle=heading?'#087467':'#183830';
        ctx.fillText(t,W-M,y+size);y+=lh;
      }
      for(const row of String(text).replace(/\r\n?/g,'\n').split('\n')){
        if(!row.trim()){y+=17;continue}
        let pending='';
        for(const word of row.trim().split(/\s+/)){
          const joined=pending?pending+' '+word:word;
          if(ctx.measureText(joined).width<=inner){pending=joined;continue}
          if(pending)await line(pending);
          pending='';
          for(const ch of word){
            if(ctx.measureText(pending+ch).width>inner){await line(pending);pending=''}
            pending+=ch;
          }
        }
        if(pending)await line(pending);
      }
      y+=heading?6:15;
    }
    async function image(item,whole){
      if(!/^data:image\/(png|jpeg|webp|gif);base64,/i.test(item.data||''))throw Error('یکی از تصاویر جزوه دریافت نشد. دوباره تلاش کنید.');
      const img=new Image();
      await new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>fail(Error('یکی از صفحات جزوه خوانده نشد.'));img.src=item.data});
      const w=img.naturalWidth,h=img.naturalHeight;
      if(whole){
        await flush();
        const scale=Math.min(1,3200/Math.max(w,h),Math.sqrt(8000000/(w*h)));
        clear(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
        ctx.drawImage(img,0,0,canvas.width,canvas.height);await pdf.add(canvas);num++;
      }else{
        const scale=Math.min(inner/w,1210/h,2);
        await room(h*scale+64);
        ctx.drawImage(img,(W-w*scale)/2,y,w*scale,h*scale);
        y+=h*scale+18;
        if(item.caption)await paragraph(item.caption);
      }
      img.removeAttribute('src');
    }
    const items=(course.sources||[]).filter(s=>s.text?.trim()||s.images?.length);
    const sources=items.length?items:(course.modules||[]).flatMap(m=>[
      {label:m.title,text:[m.summary,...(m.objectives||[])].filter(Boolean).join('\n')},
      ...(m.sections||[]).map(section=>({label:section.title,text:section.body})),
      ...(m.keyPoints?.length?[{label:'نکات مهم',text:m.keyPoints.join('\n')}]:[])
    ]);
    await document.fonts?.ready;
    try{
      for(const [i,s] of sources.entries()){
        notify('آماده‌سازی '+fa(i+1)+' از '+fa(sources.length));
        const pictures=s.images||[];
        const full=pictures.length===1&&(/^app-p\d+$/.test(s.id||'')||/^نمای کامل صفحه/.test(pictures[0].caption||''));
        if(full){await image(pictures[0],true);continue}
        const isPage=/^صفحه/.test(s.label||'');
        if(isPage)await flush();
        if(s.label&&!/^بند\s+[۰-۹0-9]+ از جزوه/.test(s.label))await paragraph(s.label,true);
        if(s.text?.trim())await paragraph(s.text);
        for(const pic of pictures)await image(pic,false);
        if(i%8===7)await new Promise(r=>setTimeout(r,0));
      }
      await flush();return pdf.finish();
    }finally{canvas.width=canvas.height=1}
  }

  function HandoutButton({course}){
    const [status,setStatus]=T.useState(''),working=T.useRef(false),active=T.useRef(true);
    T.useEffect(()=>{active.current=true;return()=>{active.current=false}},[]);
    async function download(){
      if(working.current)return;
      working.current=true;
      const update=text=>{if(!active.current)throw Error('دوره بسته شد.');setStatus(text)};
      try{
        update('دریافت جزوه…');
        const complete=await mfHydrateCourse(course);
        const blob=await renderHandout(complete,update);
        if(!active.current)return;
        const link=document.createElement('a'),url=URL.createObjectURL(blob);
        link.href=url;
        link.download=String(complete.sourceName||complete.title||'جزوه').replace(/\.(pdf|docx?|pptx?|json|txt|html?)$/i,'').replace(/[\\/:*?"<>|]/g,'-')+'.pdf';
        document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),90000);
      }catch(error){if(active.current)ym.error(error.message||'دانلود جزوه انجام نشد. دوباره تلاش کنید.')}
      finally{working.current=false;if(active.current)setStatus('')}
    }
    return mfElement('button',{className:'btn small handout-download',type:'button',onClick:download,disabled:!!status,'aria-busy':!!status,'aria-live':'polite'},mfElement(V,{size:15}),status||'دانلود PDF جزوه');
  }

  function prepare(html){
    const exportButton='(0,H.jsxs)(`button`,{className:`btn small`,onClick:()=>d(!0),children:[(0,H.jsx)(V,{size:15}),`خروجی دوره`]})';
    const gallery='function VE(props){return (0,H.jsx)(MofidSourceGallery,props)}';
    const exit="user&&mfElement('button',{className:'btn small',onClick:";
    const label="'خروج: '+user.name";
    const style='<style>.course-hero .course-hero-actions{display:flex;flex-wrap:wrap;justify-content:flex-start;align-items:center;gap:8px}.course-hero-actions>.tag{margin-inline-end:auto}.course-hero-actions .handout-download{white-space:normal;max-width:100%}#root .mofid-portal-controls .btn.studio-exit{display:inline-grid;place-items:center;flex:none;width:34px;height:34px;min-width:34px;min-height:34px;padding:0;border-radius:10px;align-self:center}.studio-exit svg{width:17px;height:17px}.studio-exit:focus-visible{outline:2px solid #12947d;outline-offset:3px}@media(max-width:640px){.course-hero-actions>.tag{flex-basis:100%}#root .main .course-hero-actions .btn{flex:1 1 105px;font-size:12px;padding:6px;min-height:40px}}</style>';
    if(html.includes(exportButton)&&html.includes(gallery)){
      html=html.replace(gallery,()=>[createHandoutPDF,renderHandout,HandoutButton].map(f=>f.toString()).join('\n')+'\nfunction VE(){return null}')
        .replace(exportButton,()=>exportButton+',mfElement(HandoutButton,{course:e,key:e.id})');
    }
    if(html.includes(exit)&&html.includes(label)){
      html=html.replace(exit,"user&&mfElement('button',{className:'btn small studio-exit',type:'button',title:'خروج','aria-label':'خروج از حساب',onClick:")
        .replace(label,"mfElement('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.9,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},mfElement('path',{d:'M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M15 7l5 5-5 5M20 12H9'}))");
    }
    return html.replace('</head>',style+'</head>');
  }
  window.MofidCourseHandout={prepare};
})();
