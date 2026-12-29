// Empty inventory for classic Canvas rendering.
(function(root, files){
  const unavailable=new Set();
  function exact(id,dir){
    const face=String(dir??'base');
    if(!Object.hasOwn(files.cards,id)||!files.cards[id].includes(face))return '';
    const path='art/'+id+'/'+face+'.png';
    return unavailable.has(path)?'':path;
  }
  function card(id,dir){return exact(id,dir)||exact(id)}
  function story(id){
    const path='art/story/'+id+'.png';
    return files.story.includes(id)&&!unavailable.has(path)?path:'';
  }
  const api=Object.freeze({card,exact,story,unavailable});
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.HarborArt=api;
})(globalThis,{"cards": {}, "story": []});
