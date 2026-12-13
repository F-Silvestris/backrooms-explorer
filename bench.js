importScripts('kernel.js?v=82','stream.js','load.js?v=82');
onmessage=()=>{try{postMessage({result:measure(25,p=>postMessage(p))})}catch(e){postMessage({error:e.message})}}
