// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 The SquallRock
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const zlib=require('node:zlib');
const MAX_INDEX=192*1024*1024, MAX_XML=8*1024*1024;
function readAt(fd,size,offset){
  assert(Number.isSafeInteger(size)&&size>=0&&Number.isSafeInteger(offset)&&offset>=0);
  const a=Buffer.alloc(size);let n=0;
  while(n<size){const k=fs.readSync(fd,a,n,size-n,offset+n);assert(k>0,'Unexpected end of package');n+=k}
  return a;
}
function lz4(src,expected) {
  assert(Number.isSafeInteger(expected)&&expected>=0&&expected<=MAX_INDEX);
  const dst=Buffer.alloc(expected);let ip=0,op=0;
  function length(n){if(n===15){let x;do{assert(ip<src.length);x=src[ip++];n+=x}while(x===255)}return n}
  while(ip<src.length){
    const t=src[ip++],lit=length(t>>4);assert(ip+lit<=src.length&&op+lit<=expected);
    src.copy(dst,op,ip,ip+lit);ip+=lit;op+=lit;if(ip===src.length)break;
    assert(ip+2<=src.length);const off=src.readUInt16LE(ip);ip+=2;assert(off>0&&off<=op);
    const n=length(t&15)+4;assert(op+n<=expected);
    for(let i=0;i<n;i++)dst[op+i]=dst[op-off+i];op+=n;
  }
  assert.equal(op,expected);return dst;
}
function extract(pak,targets) {
  const handles=new Map();const found=new Map();
  const fdFor=part=>{
    if(!handles.has(part)) {
      const ext=path.extname(pak);const f=part?pak.slice(0,-ext.length)+'_'+part+ext:pak;
      handles.set(part,fs.openSync(f,'r'));
    }
    return handles.get(part);
  };
  try {
    const fd=fdFor(0),h=readAt(fd,40,0);
    assert.equal(h.toString('ascii',0,4),'LSPK');
    assert.equal(h.readUInt32LE(4),18,'Unsupported package format');
    assert(!(h[20]&4),'Solid package unsupported');
    const off=Number(h.readBigUInt64LE(8)),head=readAt(fd,8,off);
    const count=head.readUInt32LE(0),packed=head.readUInt32LE(4);assert(count*272<=MAX_INDEX&&packed<=MAX_INDEX);
    const idx=lz4(readAt(fd,packed,off+8),count*272);
    for(let i=0;i<count;i++){
      const n=i*272,nb=idx.subarray(n,n+256),end=nb.indexOf(0);
      const name=nb.subarray(0,end<0?256:end).toString('utf8').replaceAll('\\','/');
      const wanted=targets.find(t=>t.toLowerCase()===name.toLowerCase());if(!wanted)continue;
      const offset=idx.readUInt32LE(n+256)+idx.readUInt16LE(n+260)*0x100000000;
      const part=idx[n+262],method=idx[n+263]&15,disk=idx.readUInt32LE(n+264),raw=idx.readUInt32LE(n+268);
      assert(disk<=MAX_XML&&(method===0||raw<=MAX_XML),'XAML size exceeds limit');
      const input=readAt(fdFor(part),disk,offset);let buf;
      if(method===0)buf=input;
      else if(method===1)buf=zlib.inflateSync(input,{maxOutputLength:MAX_XML});
      else if(method===2)buf=lz4(input,raw);
      else if(method===3&&typeof zlib.zstdDecompressSync==='function')buf=zlib.zstdDecompressSync(input,{maxOutputLength:MAX_XML});
      else throw Error('Unsupported compression '+method);
      assert.equal(buf.length,method===0?disk:raw);
      const xml=(buf[0]===255&&buf[1]===254?buf.toString('utf16le'):buf.toString('utf8')).replace(/^\uFEFF/,'');
      found.set(wanted,{xml,pak:path.basename(pak)});
    }
  }finally{for(const fd of handles.values())fs.closeSync(fd)}
  return found;
}
function attrs(tag) {
  const result={};
  for(const m of tag.matchAll(/([\w:.\-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) result[m[1]]=m[2]??m[3];
  return result;
}
function xmlTree(xml) {
  const doc={name:'#document',children:[],start:0,end:xml.length};
  const stack=[doc];
  const re=/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<(?:[^<>"']|"[^"]*"|'[^']*')+>/g;
  for(const m of xml.matchAll(re)){
    const tag=m[0],start=m.index,end=start+tag.length;if(/^<\?|^<!--|^<!\[CDATA/.test(tag))continue;
    assert(!tag.startsWith('<!'),'Unexpected XML declaration');
    if(tag.startsWith('</')){
      const name=tag.match(/^<\/\s*([^\s>]+)/)?.[1];const node=stack.pop();
      assert(node&&node.name===name,'Unbalanced XML near '+name);node.closeStart=start;node.end=end;
    }else{
      const name=tag.match(/^<\s*([^\s/>]+)/)?.[1];assert(name);
      const parent=stack.at(-1),node={name,a:attrs(tag),start,openEnd:end,end,children:[],parent};
      parent.children.push(node);
      if(!/\/\s*>$/.test(tag))stack.push(node);
    }
  }
  assert.equal(stack.length,1,'Incomplete XML');
  return doc;
}
module.exports = { extract, xmlTree };

