import hashlib,json,os,resource,statistics,sys,time
from pathlib import Path
sys.path.insert(0,os.getcwd())
from agent_mcp.catalog import SyntyrCatalog,PUBLISHED,CANDIDATE
from scripts.build_cloudflare_site import source_files
samples=[
('<main class="syn-root"><button class="syn-button">Save</button></main>',None),
('<button class="syn-buttn">Save</button>',["syntyr.core.css"]),
('<main data-syn-theme="industrial" class="syn-root syn-field"></main>',[]),
('<html><body><div class="syn-card">A</div></body></html>',None),
('<div class="{{ dynamic }}"><input class="syn-input"/></div>',None),
]
def measure(n):
 c=SyntyrCatalog(); out=[]; lat=[]; start=time.perf_counter(); cpu=time.process_time()
 for i in range(n):
  h,s=samples[i%len(samples)]; t=time.perf_counter()
  result=c.validate_markup(h,(PUBLISHED,CANDIDATE)[(i//len(samples))%2],s)
  lat.append((time.perf_counter()-t)*1000); out.append(result)
 wall=time.perf_counter()-start; cpu=time.process_time()-cpu
 lat.sort()
 return dict(n=n,wall_s=wall,cpu_s=cpu,throughput=n/wall,p50_ms=statistics.median(lat),p95_ms=lat[int(.95*(n-1))],p99_ms=lat[int(.99*(n-1))],digest=hashlib.sha256(json.dumps(out,sort_keys=True).encode()).hexdigest(),peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
if sys.argv[1]=='site':
 t=time.perf_counter(); cpu=time.process_time(); f=source_files(); wall=time.perf_counter()-t
 print(json.dumps(dict(files=len(f),bytes=sum(map(len,f.values())),wall_s=wall,cpu_s=time.process_time()-cpu,peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,digest=hashlib.sha256(json.dumps({k:hashlib.sha256(v).hexdigest() for k,v in sorted(f.items())},sort_keys=True).encode()).hexdigest())))
else:
 print(json.dumps(measure(int(sys.argv[1]))))
