(function (root) {
  "use strict";

  // QRコードを作る共通部品（DUGOUTTOOLS.md §6・§7）。
  // 外へ何も送らない。外部ライブラリを読みこまない。
  // 中身は各アプリにあった qrMatrix()（バイトモード・誤り訂正L・バージョン1〜4）をそのまま移したもの。
  // 返す形は今と同じ（真偽の2次元配列）。作れないとき（長すぎるなど）は null。例外は投げない。
  function matrix(text) {
    try {
      const data=Array.from(new TextEncoder().encode(text));
      const CAP={1:[19,7],2:[34,10],3:[55,15],4:[80,20]};
      let ver=0;
      for(const v of [1,2,3,4]){if(data.length<=CAP[v][0]-2){ver=v;break}}
      if(!ver)return null;
      const dcw=CAP[ver][0],ecn=CAP[ver][1],bits=[];
      const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>i)&1)};
      put(4,4);put(data.length,8);data.forEach(b=>put(b,8));
      put(0,Math.min(4,dcw*8-bits.length));
      while(bits.length%8)bits.push(0);
      for(let p=0;bits.length<dcw*8;p++)put(p%2?0x11:0xEC,8);
      const cw=[];
      for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];cw.push(b)}
      const exp=new Array(512),log=new Array(256);
      let xv=1;
      for(let i=0;i<255;i++){exp[i]=xv;log[xv]=i;xv<<=1;if(xv&256)xv^=0x11D}
      for(let i=255;i<512;i++)exp[i]=exp[i-255];
      const mul=(a,b)=>a&&b?exp[log[a]+log[b]]:0;
      let g=[1];
      for(let i=0;i<ecn;i++){const ng=new Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){ng[j]^=g[j];ng[j+1]^=mul(g[j],exp[i])}g=ng}
      const ec=new Array(ecn).fill(0);
      for(const d of cw){const f=d^ec[0];ec.shift();ec.push(0);for(let j=0;j<ecn;j++)ec[j]^=mul(g[j+1],f)}
      const all=cw.concat(ec);
      const N=17+4*ver,M=[],F=[];
      for(let i=0;i<N;i++){M.push(new Array(N).fill(false));F.push(new Array(N).fill(false))}
      const set=(r,c,v)=>{M[r][c]=v;F[r][c]=true};
      const finder=(r,c)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++){
        const rr=r+i,cc=c+j;if(rr<0||cc<0||rr>=N||cc>=N)continue;
        set(rr,cc,(i>=0&&i<=6&&(j===0||j===6))||(j>=0&&j<=6&&(i===0||i===6))||(i>=2&&i<=4&&j>=2&&j<=4))}};
      finder(0,0);finder(0,N-7);finder(N-7,0);
      for(let i=8;i<N-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
      if(ver>=2){const p=4*ver+10;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)set(p+i,p+j,Math.max(Math.abs(i),Math.abs(j))!==1)}
      for(let i=0;i<9;i++){if(i!==6){F[8][i]=true;F[i][8]=true}}
      for(let i=0;i<8;i++){F[8][N-1-i]=true;F[N-1-i][8]=true}
      set(N-8,8,true);
      const maskFn=[(r,c)=>(r+c)%2===0,(r,c)=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,
        (r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,(r,c)=>(r*c)%2+(r*c)%3===0,
        (r,c)=>((r*c)%2+(r*c)%3)%2===0,(r,c)=>((r*c)%3+(r+c)%2)%2===0];
      const build=m=>{
        const Q=M.map(r=>r.slice());
        let inc=-1,row=N-1,bi=7,by=0;
        for(let col=N-1;col>0;col-=2){
          if(col===6)col--;
          for(;;){
            for(let c=0;c<2;c++){
              if(!F[row][col-c]){
                let d=by<all.length?((all[by]>>bi)&1)===1:false;
                if(maskFn[m](row,col-c))d=!d;
                Q[row][col-c]=d;bi--;if(bi<0){by++;bi=7}
              }
            }
            row+=inc;
            if(row<0||row>=N){row-=inc;inc=-inc;break}
          }
        }
        const d5=(1<<3)|m;let r=d5<<10;
        for(let i=14;i>=10;i--)if((r>>i)&1)r^=0x537<<(i-10);
        const fb=(((d5<<10)|r)^0x5412);
        for(let i=0;i<15;i++){
          const v=((fb>>i)&1)===1;
          if(i<6)Q[i][8]=v;else if(i<8)Q[i+1][8]=v;else Q[N-15+i][8]=v;
          if(i<8)Q[8][N-i-1]=v;else if(i<9)Q[8][15-i]=v;else Q[8][15-i-1]=v;
        }
        Q[N-8][8]=true;
        return Q;
      };
      const penalty=Q=>{
        let p=0;
        for(let t=0;t<2;t++){
          for(let a=0;a<N;a++){
            let run=1;
            for(let b=1;b<N;b++){
              const cur=t?Q[b][a]:Q[a][b],prev=t?Q[b-1][a]:Q[a][b-1];
              if(cur===prev){run++;if(run===5)p+=3;else if(run>5)p++}else run=1;
            }
          }
        }
        for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++){const v=Q[r][c];if(v===Q[r][c+1]&&v===Q[r+1][c]&&v===Q[r+1][c+1])p+=3}
        const pat=[true,false,true,true,true,false,true];
        for(let r=0;r<N;r++)for(let c=0;c<N-6;c++){
          for(let t=0;t<2;t++){
            let ok=true;
            for(let k=0;k<7&&ok;k++){const v=t?Q[c+k][r]:Q[r][c+k];if(v!==pat[k])ok=false}
            if(ok)p+=40;
          }
        }
        let dark=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(Q[r][c])dark++;
        p+=Math.floor(Math.abs(dark*100/(N*N)-50)/5)*10;
        return p;
      };
      let best=null,bp=1e9;
      for(let m=0;m<8;m++){const Q=build(m),p=penalty(Q);if(p<bp){bp=p;best=Q}}
      return best;
    } catch (e) {
      return null;
    }
  }

  root.DTQR = { matrix: matrix };
})(typeof window !== "undefined" ? window : globalThis);
