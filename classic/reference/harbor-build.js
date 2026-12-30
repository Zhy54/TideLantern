// All products use the same logic. Only the build inputs are changed on export.
(function(root){
  const build = {"version":"1.5","candidate":null,"machineVersion":"1.5","release":true,"edition":"quote","tools":false,"embeddedFonts":false};
  const {version,candidate,release,edition}=build;
  if(!['quote','full'].includes(edition)||!release||candidate!==null||version!==build.machineVersion)throw Error('Invalid build');
  const quote=edition==='quote';
  const mode=quote||(root.location?.search&&new URLSearchParams(root.location.search).get('mode')==='standard')?'standard':'harbor';
  const info=Object.freeze({...build,label:version,
    mode,music:!quote,art:quote?'canvas':'full',
    language:quote?'zh':null,season:null,difficulty:null,campaign:null});
  root.HarborBuild=info;
  if(typeof module==='object'&&module.exports)module.exports=info;
})(globalThis);
