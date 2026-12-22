import * as T from 'three';
import {build as centre} from './centre.js';
import {build as crescent} from './crescent.js';
import {build as tdtu} from './tdtu.js';
import {build as metro} from './metro.js';
import {build as thaodien} from './thaodien.js';
import {build as gavanthanh} from './gavanthanh.js';
import {build as gadhqg} from './gadhqg.js';
const ray=new T.Raycaster(), down=new T.Vector3(0,-1,0);
const tests=[];
function setup(id,build){
  const m=build({T});m.scene.updateMatrixWorld(true);
  return (label,x,y,z,limit=.11)=>{
    ray.set(new T.Vector3(x,y+limit,z),down);ray.far=2*limit+.002;
    const hit=ray.intersectObject(m.scene,true).find(hit=>Math.abs(hit.point.y-y)<limit+.002);
    tests.push({id,label,expected:y,got:hit?Number(hit.point.y.toFixed(4)):null,passed:!!hit});
  };
}
window.bearingCheck=()=>{
  for(const [id,build,operation] of [
    ['centre',centre,c=>{
      let f=i=>i===0?.012:i*4.55+.185;
      for(const [i,x,dir] of [[0,-4.55,1],[1,0,-1],[2,4.55,1],[3,8.45,-1]]){
        for(const k of [12.05,13.34,14.62])c('upper '+i+' '+k,x,f(i+1),-120+dir*k);
        for(const k of [12.11,13.34,14.62])c('lower '+i+' '+k,x,f(i),-120-dir*k);
      }
    }],
    ['crescent',crescent,c=>{
      for(let f=0;f<=4;f++){
        let side=f%2===0?-1:1;
        for(let a of [5.55,7.19,9.45,11.54,12.38])c('balcony '+f+' '+a,side*a,f*5.625,-158.867);
      }
    }],
    ['tdtu',tdtu,c=>{for(const z of [12.8,13.35,13.63,13.83])c('F1 '+z,3.76,5.2,z)}],
    ['metro',metro,c=>{
      for(const z of [-1.938,-2.109])c('B1 upper '+z,100,-.058,z,.17);
      for(const z of [-8.62,-8.74,-9.11,-9.91])c('B1 lower '+z,100,-3.635,z,.16);
    }],
    ['thaodien',thaodien,c=>{for(const x of [-42.48,-42.32,-42.21,-41.96])c('transfer '+x,x,6.22,0,.17)}],
    ['gavanthanh',gavanthanh,c=>{for(const x of [50.98,51.34,51.61])c('transfer '+x,x,5.734,-1.631,.17)}],
    ['gadhqg',gadhqg,c=>{for(const sign of [-1,1]){
      for(const z of [13.49,13.78,13.93])c('bridge '+sign+' '+z,84.35,6.571,sign*z,.17);
      for(const z of [25.61,25.81,26.12])c('pavement '+sign+' '+z,84.35,.307,sign*z,.17);
    }}],
  ])operation(setup(id,build));
  return tests;
};
