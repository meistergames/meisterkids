/* ham kayıtları sıkıştırır: node pisir.mjs <ham klasör> <mdl klasörü> <kaynak özeti>; meshoptimizer kurulu bir klasörden çalıştır */
import fs from 'fs';import{MeshoptEncoder as E}from'meshoptimizer';await E.ready;const[,,d,o,oz]=process.argv;let top=0;
for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.json'))){const l=JSON.parse(fs.readFileSync(d+'/'+f)),b=fs.readFileSync(d+'/'+f.replace('.json','.ham')),B=[];let yer=0;const ek=x=>{const p=yer,z=Buffer.concat([Buffer.from(x),Buffer.alloc((4-x.length%4)%4)]);B.push(z);yer+=z.length;return[p,x.length]};
 for(const k in l){const q=l[k];if(q.t)continue;const V=new Uint8Array(b.subarray(q.V[0],q.V[0]+q.V[1])),I=new Uint32Array(new Uint8Array(b.subarray(q.I[0],q.I[0]+q.I[1])).buffer);
  /* köşeler kullanım sırasına dizilir */const J=I.slice();const mp=new Int32Array(q.v).fill(-1);let n=0;for(let i=0;i<J.length;i++){if(mp[J[i]]<0)mp[J[i]]=n++;J[i]=mp[J[i]]}const W=new Uint8Array(n*20);for(let i=0;i<q.v;i++)if(mp[i]>=0)W.set(V.subarray(i*20,i*20+20),mp[i]*20);
  l[k]={v:n,i:J.length,s:q.s,g:q.g,...(q.w?{w:1}:{}),a:ek(E.encodeVertexBufferLevel(W,n,20,2,0)),d:ek(E.encodeIndexBuffer(new Uint8Array(J.buffer),J.length,4))}}
 let h=JSON.stringify(l);h+=' '.repeat((4-Buffer.byteLength(h)%4)%4);const hb=Buffer.from(h),u=Buffer.alloc(4);u.writeUInt32LE(hb.length);fs.writeFileSync(`${o}/h_${f.replace('.json','.bin')}`,Buffer.concat([u,hb,...B]));top+=yer;console.log(f,Object.keys(l).length,(yer/1024|0)+' KB')}
fs.writeFileSync(o+'/pisir.txt',oz+'\n');console.log('toplam',(top/1024|0)+' KB')
