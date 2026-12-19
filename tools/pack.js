// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 The SquallRock
'use strict';
const fs=require('fs');const assert=require('assert');
function lz4(src) {
  const out=[], table=new Map();
  function ext(n) { while(n>=255){out.push(255); n-=255;} out.push(n); }
  function emit(start,end,offset,match) {
    const lit=end-start;
    out.push((Math.min(lit,15)<<4)|Math.min(match ? match-4 : 0,15));
    if(lit>=15) ext(lit-15);
    for(let i=start;i<end;i++) out.push(src[i]);
    if(match) {
      out.push(offset&255, offset>>8);
      if(match-4>=15) ext(match-4-15);
    }
  }
  let pos=0, anchor=0;
  while(pos<=src.length-12) {
    const key=src.readUInt32LE(pos), prev=table.get(key);
    table.set(key,pos);
    if(prev===undefined || pos-prev>65535) { pos++; continue; }
    let len=4;
    while(pos+len<src.length-5 && src[prev+len]===src[pos+len]) len++;
    emit(anchor,pos,pos-prev,len);
    const next=pos+len;
    for(let i=pos+1;i<next && i<=src.length-12;i++) table.set(src.readUInt32LE(i),i);
    pos=anchor=next;
  }
  emit(anchor,src.length,0,0);
  return Buffer.from(out);
}
function decodeLz4(src,size) {
  const out=Buffer.alloc(size); let ip=0,op=0;
  function length(n){ if(n===15){let v;do{assert(ip<src.length);v=src[ip++];n+=v;}while(v===255);}return n; }
  while(ip<src.length){
    const token=src[ip++], lit=length(token>>4);
    assert(ip+lit<=src.length && op+lit<=size);
    src.copy(out,op,ip,ip+lit); ip+=lit; op+=lit;
    if(ip===src.length) break;
    assert(ip+2<=src.length);
    const off=src.readUInt16LE(ip);ip+=2;assert(off>0 && off<=op);
    const match=length(token&15)+4; assert(op+match<=size);
    for(let i=0;i<match;i++){out[op]=out[op-off];op++;}
  }
  assert.equal(op,size);return out;
}
function pack(entries,output,priority=30){
const header=Buffer.alloc(40), index=Buffer.alloc(272*entries.length), chunks=[header];
let offset=40;
for(let i=0;i<entries.length;i++){
  const {name,data}=entries[i], e=i*272;
  assert(Buffer.byteLength(name)<256);
  index.write(name,e,'utf8');
  index.writeUInt32LE(offset,e+256); // remaining offset bits, archive part and flags = 0
  index.writeUInt32LE(data.length,e+264); // uncompressed-size field = 0 (uncompressed payload)
  chunks.push(data); offset+=data.length;
  const pad=(64-(offset-40)%64)%64;
  chunks.push(Buffer.alloc(pad,0xad));offset+=pad;
}
const compressed=lz4(index), fileListHead=Buffer.alloc(8);
assert(decodeLz4(compressed,index.length).equals(index));
assert(compressed.length<index.length);
fileListHead.writeUInt32LE(entries.length,0);fileListHead.writeUInt32LE(compressed.length,4);
header.write('LSPK',0);header.writeUInt32LE(18,4);header.writeBigUInt64LE(BigInt(offset),8);
header.writeUInt32LE(8+compressed.length,16);header[21]=priority;header.writeUInt16LE(1,38);
chunks.push(fileListHead,compressed);
fs.writeFileSync(output,Buffer.concat(chunks));
// Read and verify the resulting package, not just the input buffers.
const pak=fs.readFileSync(output);assert.equal(pak.toString('ascii',0,4),'LSPK');
assert.equal(pak.readUInt32LE(4),18);
const tableOffset=Number(pak.readBigUInt64LE(8)), count=pak.readUInt32LE(tableOffset), len=pak.readUInt32LE(tableOffset+4);
assert.equal(count,entries.length);assert.equal(tableOffset+8+len,pak.length);
const unpackedIndex=decodeLz4(pak.subarray(tableOffset+8),count*272);
for(let i=0;i<count;i++){
  const entry=unpackedIndex.subarray(i*272,(i+1)*272);
  const name=entry.toString('utf8',0,entry.indexOf(0));
  const size=entry.readUInt32LE(264),start=entry.readUInt32LE(256);
  assert.equal(name,entries[i].name);assert.equal(entry[263],0);assert(start+size<=tableOffset);
  assert(pak.subarray(start,start+size).equals(entries[i].data));
}
console.log('Verified '+count+' package entries, '+pak.length+' bytes; directory LZ4 '+index.length+' -> '+compressed.length+' bytes.');


}
module.exports={pack};

