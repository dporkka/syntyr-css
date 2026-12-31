import React,{useLayoutEffect,useRef,useState,StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {enhanceCombobox} from "/controls.mjs";
const w=window as any;
w.calls=[];
function Choice({version}:{version:number}) {
  const ref=useRef<HTMLSelectElement>(null);
  useLayoutEffect(()=>{
    const api=enhanceCombobox(ref.current!,{debounceMs:0,search:(query:string,{signal}:{signal:AbortSignal})=>new Promise(resolve=>w.calls.push({query,signal,resolve}))});
    return ()=>api.destroy();
  },[]);
  return <div><label htmlFor="remote">City {version}</label><select id="remote" name="city" required ref={ref} defaultValue=""><option value="">Choose</option><option value="native">Native</option></select></div>;
}
function App(){const [version,setVersion]=useState(1);return <><button type="button" onClick={()=>setVersion(v=>v+1)}>Replace</button><form><Choice key={version} version={version}/></form></>;}
createRoot(document.getElementById("root")!).render(<StrictMode><App/></StrictMode>);
