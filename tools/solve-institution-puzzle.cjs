// Explicit player solutions for engine integration tests, independent of the puzzle implementation.
module.exports=panel=>{const host=panel.querySelector('[data-institution-puzzle]');if(!host)return false;const key=host.getAttribute('data-institution-puzzle');const click=text=>{const b=[...host.querySelectorAll('button')].find(b=>b.textContent===text);if(!b)throw Error('Missing puzzle control '+key+' '+text);b.click();};
 const solutions={'school:bell':['REGISTER','LESSON','ASSEMBLY'],'school:place':['BLUE SPARE'],'police:custody':['An address was supplied','A guardian signed','Preserve original report'],'firehouse:pump':['Isolate MAIN','Open PIER','Prime pump'],'park:turnstile':['Retain dry original','Void damp duplicate'],'park:carousel':['Cut power','Apply brake']};
 if(key==='police:radio'){host.querySelector('input').value='17';click('Listen on selected channel');}
 else if(key==='firehouse:dispatch'){const i=host.querySelectorAll('input');i[0].value='6';i[1].value='17';click('Set dispatch watch');}
 else for(const action of solutions[key]??[])click(action);if(host.hasAttribute('data-institution-puzzle'))throw Error('Puzzle did not resolve '+key);return true;};
