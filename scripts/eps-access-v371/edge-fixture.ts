// Non-deploying fixture, no provider or production access.
import {epsGuard} from "./guard.ts";
const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,content-type"};
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:CORS});
 const {scope,sid}=await req.json();
 const result=await epsGuard(req,scope,CORS,sid);
 if(result instanceof Response)return result;
 return Response.json({providerMock:true,formId:result.formId});
});
