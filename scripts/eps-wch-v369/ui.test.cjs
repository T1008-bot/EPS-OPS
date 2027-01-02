const {test}=require('node:test'),a=require('node:assert/strict'),{build}=require('./build-ui.cjs');
test('candidate is syntactically valid, no seed, no mock persistence/proof',()=>{const h=build();const js=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];new Function(js);a.doesNotMatch(h,/const seed=|sessionStorage|DEMO-PMR-|Photo fictive|MAQUETTE INTERACTIVE|KP 014 et L6 114|returnS\./);a.match(h,/pmr369_bootstrap/);a.match(h,/pmr369_flight_save/);a.match(h,/pmr369_unlock/);a.match(h,/pmr369_message_send/);a.match(h,/Notification.requestPermission/);a.match(h,/pmr369_photo_add/);a.doesNotMatch(h,/Notification simulée|Maquette : photo locale|aucune transmission réelle/)});

test('boarding photos are camera/gallery, private RPC retrieval, no upload after final; departure desk mandatory',()=>{const h=build();a.match(h,/photos\("boarding:"\+f\.id/);a.match(h,/pmr369_photo_get/);a.match(h,/createImageBitmap/);a.match(h,/Comptoir d’enregistrement \(obligatoire\)/);a.match(h,/getF\(id\)\?\.actual/)});

test('long destination can truncate while position/gate remain nonshrinking and conversation label derives from membership',()=>{const h=build();a.match(h,/route-city\{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis/);a.match(h,/route-position,\.route-gate\{flex:0 0 auto;white-space:nowrap/);a.match(h,/pmrPanel\(String\(conv\.nom/);a.match(h,/const convs=await pRpc\('pmr369_conversations'\)/)});

test('exact notification must open before read and warm acknowledgment',()=>{const h=build();a.match(h,/if\(!opened\).*notification reste non lue/);a.match(h,/await pRpc\('pmr369_notification_read'.*n.read=true;refreshBell/)});

test('historic archive status is refreshed and never treated as transmission',()=>{const h=build();a.match(h,/pmr369_archive_status/);a.match(h,/Actualiser le statut/);a.match(h,/Archive liée ≠ transmission PS Ops/);a.match(h,/data-jotform-open=/);a.match(h,/visibilitychange/)});
