const {test}=require('node:test'),a=require('node:assert/strict'),{hydrate,delta}=require('./client.cjs');
const f={id:'f-uuid',num:'TEST',dir:'A',scheduled:'2027-01-02T10:00:00Z',state:{},request:null};
const feed={profile:{nom:'TEST'},day:'2027-01-02',team:1,flights:[f],shift:{state:{},revision:0}};
test('bootstrap no synthetic values when no verified inventory/PSM',()=>{const s=hydrate(feed);a.equal(s.chairs.total,'');a.equal(s.flights[0].req,null);a.equal(s.flights[0].actual,null);a.equal(s.chairs.cabinLoc,'Porte 1')});
test('draft partial values preserved, final sends only explicit counts; no canonical fields overwritten',()=>{const b=hydrate(feed),c=structuredClone(b);c.drafts[f.id]={counts:['',1,''],agentsActual:'',obs:'draft'};let d=delta(b,c);a.equal(d.length,1);a.equal(d[0].action,'draft');a.deepEqual(d[0].data.counts,['',1,'']);const n=structuredClone(c);n.flights[0].actual=[1,0,2];n.flights[0].agentsActual=2;delete n.drafts[f.id];d=delta(c,n);a.equal(d[0].action,'final');a.deepEqual(d[0].data.counts,[1,0,2]);a.equal(d[0].data.num,undefined)});
test('same snapshot no duplicate write',()=>{const b=hydrate(feed);a.deepEqual(delta(b,structuredClone(b)),[])});
