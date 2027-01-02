// Mock of established cron authentication branch. Not real secret or provider.
import {epsGuard} from "./guard.ts";
const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,content-type,x-rf-token"};
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:CORS});
 if(req.headers.get("x-rf-token")!=="TEST_FIXTURE_ONLY_NOT_A_REAL_TOKEN"){
  const result=await epsGuard(req,"accounting",CORS);
  if(result instanceof Response)return result;
 }
 return Response.json({mock:true});
});
