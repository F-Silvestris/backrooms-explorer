importScripts('kernel.js','stream.js','load.js');
onmessage=()=>{try{postMessage({result:measure(25,p=>postMessage(p))})}catch(e){postMessage({error:e.message})}}
