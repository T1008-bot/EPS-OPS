'use strict';
const fs=require('node:fs'),{spawnSync}=require('node:child_process');
function localPgEnv(dbUrl,base=process.env){
 const u=new URL(dbUrl);
 if(!['postgresql:','postgres:'].includes(u.protocol)||!['127.0.0.1','localhost'].includes(u.hostname)||!u.port||!u.username||!u.pathname||u.pathname==='/')throw Error('Not a verified local fixture DB');
 const env={...base};
 for(const k of ['PGSERVICE','PGSERVICEFILE','PGHOSTADDR','PGOPTIONS','PGPASSFILE','PGSYSCONFDIR','PGSSLCERT','PGSSLKEY','PGSSLROOTCERT'])delete env[k];
 Object.assign(env,{PGHOST:u.hostname,PGPORT:u.port,PGUSER:decodeURIComponent(u.username),PGDATABASE:decodeURIComponent(u.pathname.slice(1)),PGPASSWORD:decodeURIComponent(u.password),PGSSLMODE:'disable',PGCONNECT_TIMEOUT:'10'});
 return env;
}
function runLocalPsql(dbUrl,args,base=process.env){
 const env=localPgEnv(dbUrl,base);
 return spawnSync('psql',['-X','-w','-v','ON_ERROR_STOP=1','--host',env.PGHOST,'--port',env.PGPORT,'--username',env.PGUSER,'--dbname',env.PGDATABASE,...args],{encoding:'utf8',env});
}
function cleanPsqlError(stderr,dbUrl){const password=localPgEnv(dbUrl,{}).PGPASSWORD;let s=String(stderr||'');if(password)s=s.replaceAll(password,'[redacted]');return s.split('\n').filter(l=>/error|failed|denied|SQLSTATE|missing/i.test(l)).map(l=>l.replace(/postgres(?:ql)?:\/\/\S+/gi,'[redacted-url]').replace(/(?:sb_secret_|sb_publishable_)[A-Za-z0-9_-]+/g,'[redacted]').replace(/eyJ[A-Za-z0-9_.-]+/g,'[redacted-jwt]')).slice(-8).join('\n');}
module.exports={localPgEnv,runLocalPsql,cleanPsqlError};
if(require.main===module){
 const c=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),r=runLocalPsql(c.DB_URL,process.argv.slice(3));
 if(r.status!==0){console.error(cleanPsqlError(r.stderr,c.DB_URL)||'Local psql failed');process.exit(r.status||1)}
}
