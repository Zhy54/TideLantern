// All products use the same logic. Only the build inputs are changed on export.
(function(root){
  const build = {"version":"1.4","candidate":"5","machineVersion":"1.4-beta.5","release":false,"edition":"quote","tools":false,"embeddedFonts":false};
  const {version,candidate,release,edition}=build;
  if(!['demo','quote','full'].includes(edition)||release!==(candidate===null))throw Error('Invalid build');
  const demo=edition==='demo',quote=edition==='quote';
  const mode=demo||quote||(root.location?.search&&new URLSearchParams(root.location.search).get('mode')==='standard')?'standard':'harbor';
  const info=Object.freeze({...build,label:release?version:version+' Beta '+candidate,
    demo,mode,music:!quote,art:quote?'canvas':'full',
    language:quote?'zh':null,season:demo?0:null,difficulty:demo?'medium':null,
    campaign:demo?false:null});
  root.HarborBuild=info;
  if(typeof module==='object'&&module.exports)module.exports=info;
})(globalThis);
