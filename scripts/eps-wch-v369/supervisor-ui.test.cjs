const {test}=require('node:test'),a=require('node:assert/strict'),{renderDaily,missing}=require('./supervisor-ui.cjs');
test('supervisor review keeps missing vs unknown distinct, never claims native Jotform receipt',()=>{
 const x={day:'2027-01-02',team:2,canReceipt:true,flights:[
  {id:'a',numero:'XX1',sens:'A',scheduled:'2027-01-02T10:00:00Z',internalStatus:'finalise_interne',position:false,boardingMissing:false,boardingCount:1,actual:[1,0,0],reportRef:'PMR1',historicArchive:{linkedCount:1,lastImported:'2027-01-02T10:10:00Z'},receiptCount:0,myReceipt:false,native:[{ref:'NATIVE1',status:'envoye'}]},
  {id:'b',numero:'XX2',sens:'D',internalStatus:'non_documente',position:null,zone:null,boardingMissing:null,actual:null}
 ]};const h=renderDaily(x);
 a.match(h,/1 mouvement\(s\) avec données internes, 1 avec justificatifs manquants confirmés/);
 a.match(h,/Transmission Jotform : non vérifiée/);a.match(h,/NATIVE1 · envoye/);a.match(h,/Archive Jotform historique : 1 liée\(s\), import EPS confirmé/);a.match(h,/Confirmer la prise de connaissance/);a.match(h,/Non renseigné/);
 a.deepEqual(missing(x.flights[1]),[]);
});
test('supervisor UI escapes source strings and confirms prior receipts without duplicate button',()=>{
 const h=renderDaily({day:'2027-01-02',team:'<img>',flights:[{id:'x',numero:'<script>',sens:'D',internalStatus:'finalise_interne',reportRef:'" unsafe',myReceipt:true,receiptCount:1}]});
 a.doesNotMatch(h,/<script>|<img>/);a.match(h,/Consultation confirmée/);a.doesNotMatch(h,/data-pmr-receipt/);
});

test('historical PMR reader does not see receipt action',()=>{const h=renderDaily({day:'2027-01-02',team:2,canReceipt:false,flights:[{id:'a',numero:'XX1',sens:'A',internalStatus:'finalise_interne',reportRef:'PMR1',receiptCount:0}]});a.match(h,/PMR1/);a.doesNotMatch(h,/data-pmr-receipt/) });
