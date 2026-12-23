import {handleAuthProxyRequest} from "@neon/auth/server";
import {attachDatabasePool} from "@vercel/functions";
import pg from "pg";

const AUTH_ROUTES = new Map([
  ["email-otp/send-verification-otp","POST"],
  ["sign-in/email-otp","POST"],
  ["sign-out","POST"]
]);
const MAX_BODY = 2100000;
const empty = {course:{},labs:{}};
let pool;

const configured=()=>process.env.GROUNDWORK_DISABLE_SYNC!=="1"&&Boolean(
  process.env.DATABASE_URL&&process.env.NEON_AUTH_BASE_URL&&process.env.NEON_AUTH_COOKIE_SECRET?.length>=32
);
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});

function database(){
  if(!pool){
    pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:4,connectionTimeoutMillis:5000,idleTimeoutMillis:5000});
    if(process.env.VERCEL)attachDatabasePool(pool);
  }
  return pool;
}

export function neonProxy(request,path){
  return handleAuthProxyRequest({
    request,path,baseUrl:process.env.NEON_AUTH_BASE_URL,
    cookieSecret:process.env.NEON_AUTH_COOKIE_SECRET,sameSite:"lax",sessionDataTtl:60
  });
}

async function session(request){
  const url=new URL("/api/auth/get-session?disableCookieCache=true",request.url);
  const headers=new Headers();
  const cookie=request.headers.get("cookie");
  if(cookie)headers.set("cookie",cookie);
  const response=await neonProxy(new Request(url,{headers}),"get-session");
  const data=await response.json();
  return response.ok&&typeof data?.user?.id==="string"?data.user:null;
}

async function readJson(request){
  if(!request.headers.get("content-type")?.startsWith("application/json")||!request.body)throw new SyntaxError("JSON required");
  const reader=request.body.getReader(),chunks=[];
  let size=0;
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>MAX_BODY){
      await reader.cancel();
      throw new RangeError("Progress backup is too large");
    }
    chunks.push(Buffer.from(value));
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const record=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
function safeTree(value,depth=0){
  if(depth>16)return false;
  if(Array.isArray(value))return value.every(item=>safeTree(item,depth+1));
  return !record(value)||Object.entries(value).every(([key,item])=>
    !["__proto__","constructor","prototype"].includes(key)&&safeTree(item,depth+1));
}

async function ownedProgress(user,operation){
  const client=await database().connect();
  try{
    await client.query("BEGIN");
    await client.query("SELECT set_config('groundwork.user_id', $1, true)",[user.id]);
    const row=await operation(client);
    await client.query("COMMIT");
    return row;
  }catch(error){
    await client.query("ROLLBACK").catch(()=>{});
    throw error;
  }finally{client.release();}
}

async function sync(request,user){
  if(request.method==="GET"){
    const row=await ownedProgress(user,async client=>{
      const result=await client.query("SELECT revision, snapshot FROM public.study_progress WHERE user_id=$1",[user.id]);
      return result.rows[0];
    });
    return json({user:{id:user.id,email:user.email},revision:row?.revision??0,snapshot:row?.snapshot??empty});
  }
  if(request.method!=="PUT")return json({error:"Method not allowed"},405);
  let data;
  try{data=await readJson(request);}
  catch(error){return json({error:error instanceof RangeError?"Progress exceeds the sync size limit.":"Expected a JSON progress snapshot."},error instanceof RangeError?413:400);}
  if(typeof data?.owner!=="string"||data.owner!==user.id)return json({error:"The signed-in study account changed."},403);
  const revision=data.revision,snapshot=data.snapshot;
  if(!Number.isInteger(revision)||revision<0||revision>=2147483647||
     !record(snapshot?.course)||!record(snapshot?.labs)||!safeTree(snapshot)){
    return json({error:"Invalid progress snapshot."},400);
  }
  try{
    const row=await ownedProgress(user,async client=>{
      const result=revision===0
        ?await client.query("INSERT INTO public.study_progress(user_id,revision,snapshot) VALUES($1,1,$2::jsonb) ON CONFLICT DO NOTHING RETURNING revision,snapshot",[user.id,JSON.stringify(snapshot)])
        :await client.query("UPDATE public.study_progress SET revision=revision+1,snapshot=$3::jsonb,updated_at=now() WHERE user_id=$1 AND revision=$2 RETURNING revision,snapshot",[user.id,revision,JSON.stringify(snapshot)]);
      return result.rows[0];
    });
    return row?json(row):json({error:"A newer revision is available."},409);
  }catch(error){
    if(error.constraint==="study_progress_size")return json({error:"Progress exceeds the sync size limit."},413);
    throw error;
  }
}

export async function handleGroundworkApi(request){
  const url=new URL(request.url);
  const path=url.pathname==="/api/index"&&url.searchParams.has("route")?"/api/"+url.searchParams.get("route"):url.pathname;
  if(path==="/api/sync/config"&&request.method==="GET")return json({enabled:configured()});
  if(!configured())return json({error:"Progress sync is not configured."},503);
  if(request.method!=="GET"&&request.headers.get("origin")!==url.origin)return json({error:"Invalid request origin."},403);
  try{
    if(path.startsWith("/api/auth/")){
      const route=path.slice("/api/auth/".length);
      if(AUTH_ROUTES.get(route)!==request.method)return json({error:"Unknown sign-in route."},404);
      const response=await neonProxy(request,route);
      const headers=new Headers(response.headers);
      headers.set("Cache-Control","no-store");
      return new Response(response.body,{status:response.status,headers});
    }
    if(path!=="/api/sync")return json({error:"Not found"},404);
    const user=await session(request);
    return user?await sync(request,user):json({error:"Sign in to sync progress."},401);
  }catch{
    return json({error:"The sync service is temporarily unavailable."},503);
  }
}
