// Importing this module is offline-safe. Native attachment is supplied only by
// the explicit capture CLI; tests inject fake sessions, scripts and transports.
import fs from 'node:fs';
import path from 'node:path';
import {createManifest,writeJsonAtomic} from './recording.mjs';
import {openJournal,compareJournalBytes} from './journal.mjs';
import {startMeter} from './server.mjs';
import {identityAgent} from './target-guard.mjs';

const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export class CaptureLifecycle {
  constructor(options,adapters){
    this.options={startupMs:15000,cleanupMs:5000,drainMs:10000,maxPending:100000,batchSize:500,pumpMs:250,monitorMs:5000,...options};
    this.adapters=adapters;this.pending=[];this.sourceIds=new Map();this.nextSequence=0;
    this.storage=options.storage;
    this.outcome=null;this.errors=[];this.timers=[];this.cancellables=new Set();this.outstanding=new Set();
    this.stopSignal=new Promise(resolve=>{this.resolveStop=resolve;});
    this.cleanupConfirmed=true;this.observationStarted=false;this.stopCalled=false;
  }
  requestStop(status='stopped_by_user',reason='User requested stop'){
    if(this.result)return;
    this.firstStopRequest??={status,reason,at:new Date().toISOString()};
    const ranks={completed:0,stopped_by_user:1,incomplete:2,fatal:3};
    if(!this.outcome||ranks[status]>ranks[this.outcome.status])this.outcome={status,reason};
    if(['incomplete','fatal'].includes(status)&&!this.errors.includes(reason))this.errors.push(reason);
    for(const cancellation of this.cancellables)cancellation.cancel();
    this.resolveStop();
  }
  run(){return this.running??=this.execute();}
  async bounded(label,operation,ms=this.options.startupMs,{late}={}){
    if(!this.observationStarted&&!this.cleaning&&this.startDeadline)ms=Math.min(ms,this.startDeadline-Date.now());
    ms=this.adapters.timeoutMillis?.(label,ms)??ms;
    if(ms<=0)throw Error(label+': startup deadline elapsed');
    let timedOut=false,timer;
    const cancel=this.adapters.cancellable?.();if(cancel)this.cancellables.add(cancel);
    const work=Promise.resolve().then(()=>operation(cancel)).then(async value=>{if(timedOut&&late){try{await late(value);}catch(error){this.noteCleanup(label+' late cleanup',error);throw error;}}return value;});
    this.outstanding.add(work);
    work.finally(()=>this.outstanding.delete(work)).catch(()=>{});
    try{return await Promise.race([work,new Promise((_,reject)=>{timer=setTimeout(()=>{timedOut=true;cancel?.cancel();reject(Error(label+' timed out'));},ms);})]);}
    finally{clearTimeout(timer);if(cancel)this.cancellables.delete(cancel);}
  }
  checkpoint(){this.storage?.monitor();if(fs.existsSync(path.join(this.options.dataDir,'capture-stop-'+this.options.sessionId+'.request')))this.requestStop();if(this.outcome)throw Error(this.outcome.reason);}
  noteCleanup(label,error){this.cleanupConfirmed=false;this.requestStop('incomplete',label+': '+error.message);}
  async cleanupStep(label,operation){this.cleanupStages??=[];try{await this.bounded(label,operation,this.options.cleanupMs);this.cleanupStages.push({stage:label,ok:true});return true;}catch(error){this.cleanupStages.push({stage:label,ok:false,error:error.message});this.noteCleanup(label,error);return false;}}
  async pump(){
    if(this.deliveryTerminal)return;
    if(this.pumping)return this.pumping;
    this.pumping=(async()=>{
      while(this.pending.length){
        this.deliveryBatch??={events:this.pending.slice(0,this.options.batchSize),deliveryId:this.options.sessionId+':delivery:'+((this.deliverySequence??0)+1)};
        const {events:batch,deliveryId}=this.deliveryBatch;
        try{await this.bounded('Viewer delivery',()=>this.adapters.deliver(this.viewer,batch,{deliveryId}),this.options.cleanupMs);}
        catch(error){this.deliveryError=error.message;if(error.terminal){this.deliveryTerminal=true;this.requestStop('fatal','Viewer delivery: '+error.message);}return;}
        this.pending.splice(0,batch.length);this.deliveryError=null;this.deliveryBatch=null;this.deliverySequence=(this.deliverySequence??0)+1;
      }
    })();
    try{await this.pumping;}finally{this.pumping=null;}
  }
  message(message){
    if(message.type==='error'){this.requestStop('fatal','Agent error: '+(message.stack||message.description||'unknown'));return;}
    if(message.type!=='send'||message.payload?.type!=='events')return;
    if(this.rawClosed){this.requestStop('incomplete','Events arrived after journal closure');return;}
    try{
      if(!Array.isArray(message.payload.events))throw Error('Invalid agent batch');
      const batch=message.payload.events.map(event=>{
        if(typeof event.id!=='string'||!event.id)throw Error('Agent event has no identity');
        if(event.sessionId&&event.sessionId!==this.options.sessionId)throw Error('Agent supplied conflicting session');
        if(!this.sourceIds.has(event.id))this.sourceIds.set(event.id,++this.nextSequence);
        return {...event,sourceEventId:event.id,id:this.options.sessionId+':'+event.id,sessionId:this.options.sessionId,captureSequence:this.sourceIds.get(event.id)};
      });
      this.raw.append(batch);this.pending.push(...batch);
      if(batch.some(e=>e.kind==='loss'&&e.count>0))this.requestStop('incomplete','Agent reported lost events');
      if(this.pending.length>this.options.maxPending)this.requestStop('incomplete','Viewer backlog exceeded '+this.options.maxPending+' events; raw evidence retained');
    }catch(error){this.requestStop('fatal','Raw journal failure: '+error.message);}
  }
  async execute(){
    const o=this.options,a=this.adapters;
    this.startDeadline=Date.now()+o.startupMs;
    const rawFile=path.join(o.dataDir,'capture-'+o.sessionId+'.ndjson');
    const journalFile=path.join(o.dataDir,'journal-'+o.sessionId+'.ndjson');
    try{
      this.storage?.preflight();
      fs.mkdirSync(o.dataDir,{recursive:true});
      if(fs.existsSync(rawFile)||fs.existsSync(journalFile))throw Error('Capture files already exist; choose a fresh session');
      this.storage?.start();
      this.manifest=createManifest(rawFile,{sessionId:o.sessionId,buildHashes:o.hashes,agentFiles:o.agentFiles,journalFile});
      if(this.storage)this.manifest.update({storage:this.storage.snapshot()});
      this.raw=(a.openRaw??openJournal)(rawFile,{sessionId:o.sessionId,io:this.storage?.io??fs});
      this.timers.push(setInterval(()=>{if(fs.existsSync(path.join(o.dataDir,'capture-stop-'+o.sessionId+'.request')))this.requestStop();},100));
      this.checkpoint();
      if(a.initialize)await this.bounded('Native binding initialization',()=>a.initialize());this.checkpoint();
      this.lease=await this.bounded('Observer lease',()=>a.acquireLease(),o.startupMs,{late:lease=>lease.release()});this.checkpoint();
      const verified=await this.bounded('Game preflight',()=>a.preflight());this.checkpoint();
      this.verified=verified;this.manifest.update({target:verified.target,verifiedFiles:verified.files,cleanupConfirmed:false});
      this.viewer=(a.startViewer??startMeter)({port:o.port,journal:journalFile,sessionId:o.sessionId,io:this.storage?.io??fs,onFailure:error=>{this.deliveryTerminal=true;this.requestStop('fatal','Viewer journal failure: '+error.message);}});
      if(this.viewer.ready)await this.bounded('Viewer startup',()=>this.viewer.ready);
      else await this.bounded('Viewer startup',()=>new Promise((resolve,reject)=>{this.viewer.server.once('listening',resolve);this.viewer.server.once('error',reject);}));
      this.viewer.url??='http://127.0.0.1:'+this.viewer.server.address().port;
      writeJsonAtomic(path.join(o.dataDir,'capture-config.json'),{url:this.viewer.url,token:this.viewer.token,sessionId:o.sessionId});
      await this.bounded('Viewer authentication',()=>a.deliver(this.viewer,[]));this.checkpoint();
      this.session=await this.bounded('Frida attachment',cancel=>a.attach(verified.target.pid,cancel),o.startupMs,{late:session=>session.detach()});this.checkpoint();
      this.onDetached=reason=>{this.detached=true;if(!this.cleaning){if(reason!=='process-terminated')this.cleanupConfirmed=false;this.requestStop('incomplete','Game detached: '+reason);}};
      this.session.detached.connect(this.onDetached);
      this.probe=await this.bounded('Identity script creation',cancel=>this.session.createScript(identityAgent,{},cancel),o.startupMs,{late:script=>script.unload()});this.checkpoint();
      this.probe.message?.connect(message=>{if(message.type==='error')this.requestStop('fatal','Identity agent error: '+message.description);});
      await this.bounded('Identity script load',cancel=>this.probe.load(cancel));this.checkpoint();
      const attached=await this.bounded('Attached identity',()=>this.probe.exports.identity());
      const identity=await this.bounded('Attached build verification',()=>a.verifyAttached(verified,attached));this.checkpoint();
      this.manifest.update({attachedIdentity:attached,attachedBuild:identity});
      // Only now load preserved game observation code. The probe never installs hooks.
      this.script=await this.bounded('Capture script creation',cancel=>this.session.createScript(o.agentSource,{},cancel),o.startupMs,{late:script=>script.unload()});this.checkpoint();
      this.onMessage=message=>this.message(message);this.script.message.connect(this.onMessage);
      await this.bounded('Capture script load',cancel=>this.script.load(cancel));this.checkpoint();
      this.startAttempted=true;
      const hooks=await this.bounded('Agent startup',()=>this.script.exports.start());this.checkpoint();
      this.observationStarted=true;
      if(this.storage)this.timers.push(setInterval(()=>{try{this.storage.monitor();}catch(error){this.requestStop('fatal','Storage monitor: '+error.message);}},1000));
      this.manifest.update({status:'recording',hooks,complete:false});
      writeJsonAtomic(path.join(o.dataDir,'live-status.json'),{sessionId:o.sessionId,sessionFile:rawFile,status:'recording',hooks});
      a.log?.('Recording '+rawFile);
      this.timers.push(setInterval(()=>{void this.pump();},o.pumpMs));
      let monitoring=false;
      if(a.monitor)this.timers.push(setInterval(async()=>{
        if(monitoring||this.outcome)return;monitoring=true;
        try{await this.bounded('Target monitor',()=>a.monitor(verified,this.probe));}catch(error){this.requestStop('incomplete',error.message);}finally{monitoring=false;}
      },o.monitorMs));
      if(o.durationMs)this.timers.push(setTimeout(()=>this.requestStop('completed','Bounded duration elapsed'),o.durationMs));
      await this.stopSignal;
    }catch(error){if(!this.outcome)this.requestStop('fatal',error.message);}
    finally{
      this.cleaning=true;for(const timer of this.timers)clearInterval(timer);
      if(this.script&&this.startAttempted&&!this.detached&&!this.stopCalled){this.stopCalled=true;await this.cleanupStep('Agent stop',async()=>{if(await this.script.exports.stop()!==true)throw Error('Agent stop was not acknowledged');});}
      // Unload before final drain: stop or unload may flush one last event batch.
      let agentUnloaded=!this.script;
      if(this.script&&!this.detached)agentUnloaded=await this.cleanupStep('Agent unload',cancel=>this.script.unload(cancel));
      if(this.script&&a.verifyRestored){
        if(agentUnloaded&&this.probe&&!this.detached)await this.cleanupStep('Native restoration',async()=>{this.restoration=await a.verifyRestored(this.verified,this.probe);this.manifest?.update({restoration:this.restoration});if(this.restoration?.ok!==true)throw Error('Native restoration mismatch: '+JSON.stringify(this.restoration));});
        else this.noteCleanup('Native restoration',Error('Cannot verify after failed unload or process detach'));
      }
      if(this.probe&&!this.detached)await this.cleanupStep('Identity unload',cancel=>this.probe.unload(cancel));
      if(this.session&&!this.detached)await this.cleanupStep('Session detach',async cancel=>{await this.session.detach(cancel);if(this.session.isDetached&&!this.session.isDetached())throw Error('Detach was not confirmed');});
      this.rawClosed=true;
      const deadline=Date.now()+o.drainMs;
      do{if(this.deliveryTerminal)break;await this.pump();if(!this.pending.length)break;await delay(Math.min(25,Math.max(0,deadline-Date.now())));}while(Date.now()<deadline);
      if(this.pending.length)this.requestStop('incomplete','Undelivered events retained in raw journal: '+this.pending.length);
      if(this.outstanding.size){const outstanding=[...this.outstanding];await this.cleanupStep('Outstanding operations',()=>Promise.allSettled(outstanding));}
      if(this.viewer)await this.cleanupStep('Viewer close',()=>this.viewer.close());
      if(this.raw)await this.cleanupStep('Raw journal close',()=>this.raw.close());
      if(this.storage)await this.cleanupStep('Cleanup reserve release',()=>this.storage.releaseReserve());
      if(this.observationStarted&&this.errors.length===0&&this.pending.length===0){
        try{this.journalConsistency=compareJournalBytes(rawFile,journalFile);if(!this.journalConsistency.byteIdentical)this.requestStop('incomplete','Raw/viewer journal byte mismatch; original evidence retained');}
        catch(error){this.requestStop('incomplete','Final journal verification failed: '+error.message);}
      }
      if(this.lease&&this.cleanupConfirmed)await this.cleanupStep('Observer lease release',()=>this.lease.release());
      if(!this.outcome)this.requestStop('fatal','Collector ended without an outcome');
      const complete=this.observationStarted&&this.cleanupConfirmed&&this.errors.length===0&&this.pending.length===0&&['completed','stopped_by_user'].includes(this.outcome.status);
      if(!complete&&['completed','stopped_by_user'].includes(this.outcome.status))this.requestStop('incomplete','Capture did not finish with confirmed cleanup and delivery');
      const final={status:this.outcome.status,complete,error:this.errors.length?this.errors.join('; '):null,stopReason:this.outcome.reason,firstStopRequest:this.firstStopRequest,stoppedAt:new Date().toISOString(),capturedEvents:this.raw?.meter.identity.lastSequence??0,undeliveredEvents:this.pending.length,cleanupConfirmed:this.cleanupConfirmed,cleanupStages:this.cleanupStages??[],...(this.restoration?{restoration:this.restoration}:{}),...(this.storage?{storage:this.storage.snapshot()}:{} ),...(this.journalConsistency?{journalConsistency:this.journalConsistency}:{})};
      try{this.manifest?.update(final);writeJsonAtomic(path.join(o.dataDir,'live-status.json'),{sessionId:o.sessionId,sessionFile:rawFile,...final});}
      catch(error){this.noteCleanup('Final manifest write',error);final.status='incomplete';final.complete=false;final.error=error.message;try{this.manifest?.update(final);}catch{}}
      // Never relinquish the cooperative lease while native cleanup is uncertain.
      // CLI termination then releases only its own OS handles; manifest stays incomplete.
      this.result={...final,cleanupConfirmed:this.cleanupConfirmed,sessionId:o.sessionId,rawFile,journalFile};
    }
    return this.result;
  }
}
