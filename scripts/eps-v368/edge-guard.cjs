'use strict';
// Offline candidate. Inject only server-side, cryptographically verified
// claims; NEVER pass decoded JWT payload, request headers or user_metadata.
// This function makes no network call itself. A deployed adapter must use
// supported Auth getClaims + getUser and service-side fresh profile lookup.
function createLegacyGuard({verifyClaims, getFreshUser, getFreshProfile, allowService=false}) {
 return async function guard(bearer) {
  try {
   const token=typeof bearer==='string'&&bearer.startsWith('Bearer ')?bearer.slice(7):'';
   if(!token)return {status:401};
   const claims=await verifyClaims(token);
   if(!claims||!claims.role)return {status:401};
   if(claims.role==='wch_referent'||String(claims.app_metadata?.eps_restricted_pending??"")==="true")return {status:403};
   // The public anon key is accessible to all clients, so anonymous
   // invocation of a gateway-only legacy endpoint cannot remain allowed.
   if(claims.role==='service_role')return {status:allowService?200:403};
   if(claims.role!=='authenticated'||typeof claims.sub!=='string'||!claims.sub)return {status:403};
   const user=await getFreshUser(token);
   if(!user||user.id!==claims.sub)return {status:401};
   if(String(user.app_metadata?.eps_restricted_pending??"")==="true")return {status:403};
   const profile=await getFreshProfile(user.id);
   // Missing or inactive profile fails closed; legitimate active roles retain
   // the legacy operation's own role/permission checks, without new grants.
   if(!profile||profile.actif!==true||profile.role==='referent_wheelchairs')return {status:403};
   return {status:200};
  } catch {return {status:401}}
 }
}
module.exports={createLegacyGuard};
