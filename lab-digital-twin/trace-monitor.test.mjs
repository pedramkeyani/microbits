import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectTrace } from './trace-monitor.mjs';
const cmd={type:'command',at:0,id:'move-1'};
const ack={type:'ack',at:5,id:'move-1'};
const obs={type:'observation',at:30,measuredAt:29,id:'move-1',offset:1,healthy:true};
const tick={type:'tick',at:1000};
const cases=[
  ['normal feedback',[cmd,ack,obs],'confirmed',null,1],
  ['empty trace',[],'unconfirmed',null,0],
  ['ack is not confirmation',[cmd,ack],'unconfirmed',null,0],
  ['missing acknowledgment',[cmd,tick],'halt-recommended','ack-timeout',0],
  ['missing feedback',[cmd,ack,tick],'halt-recommended','feedback-timeout',0],
  ['late observation cannot clear timeout',[cmd,ack,{...obs,at:1000,measuredAt:999}],'halt-recommended','feedback-timeout',0],
  ['slide shift in either direction',[cmd,ack,{...obs,offset:-3}],'halt-recommended','position-out-of-tolerance',0],
  ['stale observation',[cmd,ack,{...obs,measuredAt:4}],'halt-recommended','stale-or-unordered-observation',0],
  ['failed sensor',[cmd,ack,{...obs,healthy:false}],'halt-recommended','invalid-feedback',0],
  ['out of order',[cmd,ack,{...obs,at:4}],'halt-recommended','invalid-record',0],
  ['wrong operation',[cmd,ack,{...obs,id:'move-2'}],'halt-recommended','unmatched-feedback',0],
  ['latches the first fault',[cmd,ack,{...obs,offset:3},obs],'halt-recommended','position-out-of-tolerance',0],
  ['second unverified command',[cmd,ack,obs,{...cmd,at:31,id:'move-2'}],'unconfirmed',null,1],
];
for(const [name,trace,outcome,code,n] of cases) test(name,()=>{
  const result=inspectTrace(trace);
  assert.equal(result.outcome,outcome);
  assert.equal(result.alerts[0]?.code??null,code);
  assert.equal(result.confirmed,n);
});
