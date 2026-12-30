const vm=require('node:vm')
const {readPage}=require('./page.cjs')

// Keep the RNG under the caller's control so fixtures can replay a specific seed.
function createSimulation(random){
 const noop=()=>{},hud={getContext:()=>({scale:noop})}
 const env={document:{querySelector:()=>hud},window:{},matchMedia:()=>({matches:false}),requestAnimationFrame:noop}
 env.Math=Object.create(Math)
 env.Math.random=random
 const {scripts}=readPage()
 for(const [filename,source] of scripts){
   if(filename!=='game.js')vm.runInNewContext(source,env,{filename})
 }
 const src=scripts.get('game.js')
 if(!/\}\)\(\)\s*$/.test(src))throw Error('Missing game closure for simulation hooks')
 return {env,hud,noop,src}
}

module.exports={createSimulation}
