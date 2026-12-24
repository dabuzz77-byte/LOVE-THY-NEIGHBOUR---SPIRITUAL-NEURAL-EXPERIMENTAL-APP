export function installFaithDiscernmentNote(){
 const purposeMain=document.querySelector('main');
 if(purposeMain&&!document.querySelector('[data-friendship-purpose]')){
  const purpose=document.createElement('section');purpose.dataset.friendshipPurpose='';purpose.setAttribute('aria-label','The author’s purpose');purpose.style.cssText='margin:16px 0;padding:18px 22px;border:1px solid #aab9b7;border-left:4px solid #aa9560;border-radius:12px;background:#edf3ef;color:#243c42;line-height:1.7';
  const statement=document.createElement('p');statement.textContent='“I am not a prophet. I am a fellow learner sharing my experience as a friend—not above you. I cherish you and hope to help your wings unfold.”';purpose.append(statement);
  const more=document.createElement('a');more.href='#friendteacher';more.textContent='The spirit of this app · friendship, humility and love';purpose.append(more);
  purposeMain.insertBefore(purpose,purposeMain.querySelector('.study-start')||Array.from(purposeMain.children).find(el=>el.tagName==='HEADER')||purposeMain.firstChild);
 }

 if(document.querySelector('[data-faith-discernment-note]'))return;
 const main=document.querySelector('main');if(!main)return;
 const box=document.createElement('details');box.dataset.faithDiscernmentNote='';box.style.cssText='margin:24px 0;padding:18px;border:1px solid #9aafbc;border-left:4px solid #b09561;border-radius:12px;background:#e9eff2;color:#203b4c;line-height:1.7';
 const title=document.createElement('summary');title.textContent='Side note · faith, testimony, strength and judgment';box.append(title);
 for(const text of ['Hear a person’s testimony before assigning motives. Faith can sustain practice, courage and hope; ridicule can obstruct participation. Respectful questions can also support discernment.','Compassion includes protective strength and accountability. The lion and John Coffey illustrate difficult questions about suffering and justice; fictional supernatural acts are not instructions for real-world punishment.','In the author’s theology, ultimate punishment belongs to God. Do not infer another person’s guilt, spiritual rank or fate from a sensation, disagreement or religious identity. Address actual harmful conduct while preserving dignity.']){const p=document.createElement('p');p.textContent=text;box.append(p);}
 const link=document.createElement('a');link.href='#mustardtrial';link.textContent='Read: The growing mustard seed · when testimony meets disbelief';box.append(link);
 const footer=Array.from(main.children).find(el=>el.tagName==='FOOTER');main.insertBefore(box,footer||null);
}
