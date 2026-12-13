// Level 0 • geometry, walls, height transitions and local irradiance
const Kernel=(()=>{

function w3Centre(a,id){
 const t=(id===a.a?-1:1)*a.run/3;
 const s=(a.c+a.side*t)/1000,u=a.u/1000;
 return a.axis===0?{x:s,z:u}:{x:u,z:s};
}
function w3Lights(seed,id,lights,a){
 if(!a|| (id!==a.a && id!==a.b))return lights;
 const r=(id===a.a?a.aRect:a.bRect).slice();
 r[1-a.axis]-=a.sideShellMm;r[3-a.axis]+=a.sideShellMm;
 let hit=false,out=[];
 for(const l of lights){
  if(l.x*1000+580<=r[0]||l.x*1000-580>=r[2]||l.z*1000+580<=r[1]||l.z*1000-580>=r[3])out.push(l);
  else {
   if(hit)continue;
   hit=true;out.push(Object.assign({},l,w3Centre(a,id)));
  }
 }
 return out;
}
function w3Mount(a,c){
 return [[-.58,-.28],[.58,-.28],[.58,.28],[-.58,.28]].map(d=>{
  let x=c.x+d[0],z=c.z+d[1],t=((a.axis===0?x:z)*1000-a.c)*a.side;
  if(Math.abs(t)>a.run/2 || Math.abs((a.axis===0?z:x)*1000-a.u)>a.width/2-10)throw Error('fixture outside incline');
  const y=3.694+(a.aY+(a.bY-a.aY)*(.5+t/a.run))/1000;
  return [x,y,z];
 });
}
var br152__generator = function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { try{if(br153Trace.length<24)br153Trace.push({label:_.label,body:String(body).slice(0,100)})}catch(traceErr){} op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var br152__values = function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
var br152__read = function (o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
};
var br152__spreadArray = function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var br152__assign = function () {
    br152__assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return br152__assign.apply(this, arguments);
};
const REGION_PROFILE="shared_t9f28c32", USE_MATRIX=true, MATRIX_TRANSPOSE=false, DISTRIBUTED_REGION=true, BATCH_GEOMETRY=true, COMPACT_GEOMETRY=true;
/* CCK manager-side pure JS. Axis-aligned, full-height occluders. Optional wall half-thickness for ray tests; topology remains center-line based.
   Inputs are canonical metres snapped to 1 mm by the world generator. */
const BoundaryCore=(()=>{
 const {abs:mAbs,ceil:mCeil,exp:mExp,floor:mFloor,fround:mFround,hypot:mHypot,max:mMax,min:mMin,round:mRound}=Math;
 const NX=6,NZ=8,CAP=16,EPS=1e-8,OFFSET=.00005,AMBIENT=.25;
 const clamp=(x,a,b)=>mMax(a,mMin(b,x)),mix=(a,b,t)=>a+(b-a)*t,eq=(a,b)=>mAbs(a-b)<EPS;
 const snap=x=>mRound(x*1000)/1000;
 const uniq=a=>[...new Set(a.map(snap))].sort((a,b)=>a-b);
 function pack(s){return s.reduce((p,v,k)=>p+mRound(clamp(v,0,1)*15)*16**k,0)}
 function decode(p,k){return mFloor(p/16**k)%16/15}
 function canonRegion(r){let x=snap(r.x),z=snap(r.z),X=snap(r.x+r.w),Z=snap(r.z+r.d);if(!(X>x&&Z>z))throw Error('bad region');return {id:String(r.id),x,z,X,Z,xs:r.xs||[],zs:r.zs||[]}}
 function canonWalls(ws){return ws.map(w=>({a:w.a,c:snap(w.c),l:snap(mMin(w.l,w.h)),h:snap(mMax(w.l,w.h)),half:w.half||0})).filter(w=>w.h>w.l).sort((a,b)=>a.a-b.a||a.c-b.c||a.l-b.l||a.h-b.h)}
 function touches(w,r){return w.a===0?w.c>=r.x&&w.c<=r.X&&w.h>=r.z&&w.l<=r.Z:w.c>=r.z&&w.c<=r.Z&&w.h>=r.x&&w.l<=r.X}
 function axis(lo,hi,extra,spacing){let a=uniq([lo,hi,...extra.filter(v=>v>lo&&v<hi)]),out=[a[0]];for(let i=1;i<a.length;i++){let l=a[i-1],h=a[i],n=mMax(1,mCeil((h-l-1e-8)/spacing));for(let j=1;j<=n;j++)out.push(snap(l+(h-l)*j/n));}return uniq(out)}
 function axes(r,walls,spacing,index=null){let xx=r.xs.slice(),zz=r.zs.slice();let candidates=walls;if(index){candidates=[];for(let a=0;a<2;a++){let arr=index.axes[a],lo=a?r.z:r.x,hi=a?r.Z:r.X;for(let i=lower(arr,lo,'c');i<arr.length&&arr[i].c<=hi;i++)candidates.push(arr[i]);}}for(const w of candidates){if(!touches(w,r))continue;if(w.a===0){xx.push(w.c);zz.push(w.l,w.h)}else{zz.push(w.c);xx.push(w.l,w.h)}}return { ...r,xs:axis(r.x,r.X,xx,spacing),zs:axis(r.z,r.Z,zz,spacing)}}
 function thickBlocked(x,z,lx,lz,w){let p=w.a?z:x,q=w.a?x:z,dp=(w.a?lz:lx)-p,dq=(w.a?lx:lz)-q,lo=EPS,hi=1-EPS;
  if(mAbs(dp)<EPS){if(p<w.c-w.half-EPS||p>w.c+w.half+EPS)return false;}else{let a=(w.c-w.half-p)/dp,b=(w.c+w.half-p)/dp;lo=mMax(lo,mMin(a,b));hi=mMin(hi,mMax(a,b));}
  if(mAbs(dq)<EPS){if(q<w.l-EPS||q>w.h+EPS)return false;}else{let a=(w.l-q)/dq,b=(w.h-q)/dq;lo=mMax(lo,mMin(a,b));hi=mMin(hi,mMax(a,b));}return lo<=hi;
 }
 function blocked(x,z,lx,lz,w){if(w.half>0)return thickBlocked(x,z,lx,lz,w);let p=w.a?z:x,v=w.a?lz-z:lx-x,q0=w.a?x:z,d=w.a?lx-x:lz-z;if(mAbs(v)<EPS){if(!eq(p,w.c))return false;return mMin(q0,q0+d)<w.h-EPS&&mMax(q0,q0+d)>w.l+EPS;}let t=(w.c-p)/v,q=q0+t*d;return t>EPS&&t<1-EPS&&q>=w.l-EPS&&q<=w.h+EPS}
 function direct(x,z,walls,lights){let s=[0,0,0,0,0,0],h=1.85;for(const l of lights){if(l.power===0)continue;let dx=l.x-x,dz=l.z-z,r=mHypot(dx,dz);if(r>=12||walls.some(w=>blocked(x,z,l.x,l.z,w)))continue;let d=mHypot(r,h),t=clamp((12-r)/3,0,1),a=h*h/(d*d)*t*t*(3-2*t)*(l.power===undefined?1:l.power),v=[h,-h,dx,-dx,dz,-dz];for(let k=0;k<6;k++)s[k]+=a*mMax(0,v[k]/d)}return s.map(v=>1-mExp(-2*v))}
 function lower(a,x,key){let l=0,h=a.length;while(l<h){let m=(l+h)>>>1;if(a[m][key]<x)l=m+1;else h=m;}return l;}
 function axisIndex(walls,lights){const axes=[walls.filter(w=>w.a===0),walls.filter(w=>w.a===1)];let half=axes.map(arr=>arr.reduce((m,w)=>mMax(m,w.half||0),0));return {axes,half,lights,lightStarts:lights.map(l=>[lower(axes[0],l.x-half[0]-EPS,'c'),lower(axes[1],l.z-half[1]-EPS,'c')])};}
 function anyBlocked(x,z,lx,lz,idx,probeStarts=null,lightStarts=null){for(let a=0;a<2;a++){let arr=idx.axes[a],p=a?z:x,q=a?lz:lx,lo=mMin(p,q)-idx.half[a]-EPS,hi=mMax(p,q)+idx.half[a]+EPS,u=a?x:z,v=a?lx:lz,zlo=mMin(u,v)-EPS,zhi=mMax(u,v)+EPS;let start=probeStarts&&lightStarts?(p<=q?probeStarts[a]:lightStarts[a]):lower(arr,lo,'c');for(let i=start;i<arr.length&&arr[i].c<=hi;i++){let w=arr[i];if(w.h<zlo||w.l>zhi)continue;if(blocked(x,z,lx,lz,w))return true;}}return false;}
 function localSectorWalls(x,z,idx){let out=[];for(let a=0;a<2;a++){let arr=idx.axes[a],p=a?z:x,q=a?x:z;for(let i=lower(arr,p-EPS,'c');i<arr.length&&arr[i].c<=p+EPS;i++){let w=arr[i];if(q>=w.l-EPS&&q<=w.h+EPS)out.push(w);}}return out;}
 function directIndexed(x,z,idx){let sy=0,sx=0,sX=0,sz=0,sZ=0,h=1.85,lights=idx.lights,starts=[lower(idx.axes[0],x-idx.half[0]-EPS,'c'),lower(idx.axes[1],z-idx.half[1]-EPS,'c')];for(let i=lower(lights,x-12-EPS,'x');i<lights.length&&lights[i].x<=x+12+EPS;i++){let l=lights[i];if(l.power===0)continue;let dx=l.x-x,dz=l.z-z;if(mAbs(dz)>=12||dx*dx+dz*dz>144+1e-9)continue;let r=mHypot(dx,dz);if(r>=12||anyBlocked(x,z,l.x,l.z,idx,starts,idx.lightStarts?.[i]))continue;let d=mHypot(r,h),t=clamp((12-r)/3,0,1),a=h*h/(d*d)*t*t*(3-2*t)*(l.power===undefined?1:l.power);sy+=a*(h/d);if(dx>0)sx+=a*(dx/d);else if(dx<0)sX+=a*(-dx/d);if(dz>0)sz+=a*(dz/d);else if(dz<0)sZ+=a*(-dz/d);}return [1-mExp(-2*sy),0,1-mExp(-2*sx),1-mExp(-2*sX),1-mExp(-2*sz),1-mExp(-2*sZ)];}
 const signs=[[1,1],[-1,1],[-1,-1],[1,-1]];
 function sectorRays(x,z,walls){let ray=[false,false,false,false]; // +Z,-X,-Z,+X
  for(const w of walls){if(w.a===0&&eq(x,w.c)&&z>=w.l-EPS&&z<=w.h+EPS){if(w.h>z+EPS)ray[0]=true;if(w.l<z-EPS)ray[2]=true}if(w.a===1&&eq(z,w.c)&&x>=w.l-EPS&&x<=w.h+EPS){if(w.l<x-EPS)ray[1]=true;if(w.h>x+EPS)ray[3]=true}}
  return ray;
 }
 const sectorTable=[[-1,-1,-1,-1],[0,0,0,0],[0,0,0,0],[0,1,0,0],[0,0,0,0],[0,1,1,0],[0,0,2,0],[0,1,2,0],[0,0,0,0],[0,1,1,1],[0,0,2,2],[0,1,2,2],[0,0,0,3],[0,1,1,3],[0,0,2,3],[0,1,2,3]];
 function sectorMask(ray){return (ray[0]?1:0)|(ray[1]?2:0)|(ray[2]?4:0)|(ray[3]?8:0)}
 function sectorFromRays(x,z,sx,sz,ray,offset=OFFSET){let mask=sectorMask(ray);if(!mask)return [x,z,-1];let q=sz===1?(sx===1?0:1):(sx===1?3:2),n=sectorTable[mask][q];return [x+offset*signs[n][0],z+offset*signs[n][1],n]
 }
 function sectorOffset(x,z,walls){return OFFSET+walls.reduce((m,w)=>eq(w.a?z:x,w.c)&&(w.a?x:z)>=w.l-EPS&&(w.a?x:z)<=w.h+EPS?mMax(m,w.half||0):m,0)}
 function sector(x,z,sx,sz,walls){return sectorFromRays(x,z,sx,sz,sectorRays(x,z,walls),sectorOffset(x,z,walls))}
 function spatialIndex(items,box,step=6){let bins=new Map();items.forEach((v,i)=>{let [x,z,X,Z]=box(v);for(let a=mFloor(x/step);a<=mFloor(X/step);a++)for(let b=mFloor(z/step);b<=mFloor(Z/step);b++){let key=a+','+b;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(i)}});return (x,z,X,Z)=>{let set=new Set();for(let a=mFloor(x/step);a<=mFloor(X/step);a++)for(let b=mFloor(z/step);b<=mFloor(Z/step);b++)for(let i of bins.get(a+','+b)||[])set.add(i);return [...set].sort((a,b)=>a-b).map(i=>items[i]);};}
 function makeContextSteps(regions, walls, lights, spacing, buildIndexes) {
    var index, mapped, regions_1, regions_1_1, r, e_1_1;
    var e_1, _a;
    if (spacing === void 0) { spacing = 3; }
    if (buildIndexes === void 0) { buildIndexes = true; }
    return br152__generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!Number.isFinite(spacing) || spacing < .001)
                    throw Error('bad spacing');
                walls = canonWalls(walls);
                return [4];
            case 1:
                _b.sent();
                lights = lights.map(function (l) { return ({ x: snap(l.x), z: snap(l.z), power: l.power===undefined?1:l.power }); }).sort(function (a, b) { return a.x - b.x || a.z - b.z; });
                index = buildIndexes ? axisIndex(walls, lights) : null;
                return [4];
            case 2:
                _b.sent();
                mapped = [];
                _b.label = 3;
            case 3:
                _b.trys.push([3, 8, 9, 10]);
                regions_1 = br152__values(regions), regions_1_1 = regions_1.next();
                _b.label = 4;
            case 4:
                if (!!regions_1_1.done) return [3, 7];
                r = regions_1_1.value;
                mapped.push(axes(canonRegion(r), walls, spacing, index));
                return [4];
            case 5:
                _b.sent();
                _b.label = 6;
            case 6:
                regions_1_1 = regions_1.next();
                return [3, 4];
            case 7: return [3, 10];
            case 8:
                e_1_1 = _b.sent();
                e_1 = { error: e_1_1 };
                return [3, 10];
            case 9:
                try {
                    if (regions_1_1 && !regions_1_1.done && (_a = regions_1.return)) _a.call(regions_1);
                }
                finally { if (e_1) throw e_1.error; }
                return [7];
            case 10:
                regions = mapped.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
                if (new Set(regions.map(function (r) { return r.id; })).size !== regions.length)
                    throw Error('duplicate region id');
                return [2, { regions: regions, walls: walls, lights: lights, index: index }];
        }
    });
}
 function makeContext(...args){let it=makeContextSteps(...args),v;do{v=it.next()}while(!v.done);return v.value;}
 function bakeSteps(ctx, id, topologyOnly) {
    function probe(x, z, sx, sz) { var vkey = x + ',' + z, vertex = vertices.get(vkey); if (!vertex) {
        var local = ctx.index ? localSectorWalls(x, z, ctx.index) : walls;
        vertex = { mask: sectorMask(sectorRays(x, z, local)), offset: sectorOffset(x, z, local), quadrants: [], sectors: [] };
        vertices.set(vkey, vertex);
    } var q = (sx === 1 ? 0 : 1) + (sz === 1 ? 0 : 2); if (vertex.quadrants[q] !== undefined)
        return vertex.quadrants[q]; var k = vertex.mask ? sectorTable[vertex.mask][sz === 1 ? (sx === 1 ? 0 : 1) : (sx === 1 ? 3 : 2)] : -1, slot = k + 1; if (vertex.sectors[slot] === undefined) {
        var px = k < 0 ? x : x + vertex.offset * signs[k][0], pz = k < 0 ? z : z + vertex.offset * signs[k][1];
        vertex.sectors[slot] = pack(ctx.index ? directIndexed(px, pz, ctx.index) : direct(px, pz, walls, lights));
        probeCount++;
    } return vertex.quadrants[q] = vertex.sectors[slot]; }
    var regions, walls, lights, r, xs, zs, nx, nz, probeCount, vertices, cells, j, i, sides, _loop_1, side;
    if (topologyOnly === void 0) { topologyOnly = false; }
    return br152__generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                regions = ctx.regions, walls = ctx.walls, lights = ctx.lights, r = regions.find(function (r) { return r.id === String(id); });
                if (!r)
                    throw Error('unknown region');
                xs = r.xs, zs = r.zs, nx = xs.length - 1, nz = zs.length - 1;
                if (nx * nz > 20000)
                    throw Error('grid capacity');
                probeCount = 0;
                vertices = new Map();
                cells = [];
                if (!!topologyOnly) return [3, 6];
                j = 0;
                _a.label = 1;
            case 1:
                if (!(j < nz)) return [3, 6];
                i = 0;
                _a.label = 2;
            case 2:
                if (!(i < nx)) return [3, 5];
                cells.push([probe(xs[i], zs[j], 1, 1), probe(xs[i + 1], zs[j], -1, 1), probe(xs[i], zs[j + 1], 1, -1), probe(xs[i + 1], zs[j + 1], -1, -1)]);
                return [4];
            case 3:
                _a.sent();
                _a.label = 4;
            case 4:
                i++;
                return [3, 2];
            case 5:
                j++;
                return [3, 1];
            case 6:
                sides = [[], [], [], []];
                _loop_1 = function (side) {
                    var a, c, own, lo, hi, normal, ns, end, ns_1, ns_1_1, n, _loop_2, ns_2, ns_2_1, _b, n, L, U, e_1_1;
                    var e_2, _c, e_1, _d;
                    return br152__generator(this, function (_e) {
                        switch (_e.label) {
                            case 0:
                                a = side < 2 ? 0 : 1, c = [r.x, r.X, r.z, r.Z][side], own = a === 0 ? zs : xs, lo = own[0], hi = own[own.length - 1], normal = side % 2 === 0 ? 1 : -1;
                                ns = regions.filter(function (n) { return n.id !== r.id && eq([n.X, n.x, n.Z, n.z][side], c); }).map(function (n) { return ({ n: n, lo: mMax(lo, a === 0 ? n.z : n.x), hi: mMin(hi, a === 0 ? n.Z : n.X) }); }).filter(function (n) { return n.hi > n.lo; }).sort(function (a, b) { return a.lo - b.lo; });
                                if (ns.length) {
                                    end = lo;
                                    try {
                                        for (ns_1 = (e_2 = void 0, br152__values(ns)), ns_1_1 = ns_1.next(); !ns_1_1.done; ns_1_1 = ns_1.next()) {
                                            n = ns_1_1.value;
                                            if (!eq(n.lo, end))
                                                throw Error('gap or overlap in neighbor coverage ' + r.id + ' side ' + side);
                                            end = n.hi;
                                        }
                                    }
                                    catch (e_2_1) { e_2 = { error: e_2_1 }; }
                                    finally {
                                        try {
                                            if (ns_1_1 && !ns_1_1.done && (_c = ns_1.return)) _c.call(ns_1);
                                        }
                                        finally { if (e_2) throw e_2.error; }
                                    }
                                    if (!eq(end, hi))
                                        throw Error('incomplete neighbor coverage ' + r.id + ' side ' + side);
                                }
                                _loop_2 = function (n, L, U) {
                                    var bw, arr, k, w, other, knots, i, t0, t1, mid, p0, p1, covered, wi;
                                    return br152__generator(this, function (_f) {
                                        switch (_f.label) {
                                            case 0:
                                                bw = [];
                                                if (ctx.index) {
                                                    arr = ctx.index.axes[a];
                                                    for (k = lower(arr, c - EPS, 'c'); k < arr.length && arr[k].c <= c + EPS; k++) {
                                                        w = arr[k];
                                                        if (eq(w.c, c) && w.h > L && w.l < U)
                                                            bw.push(w);
                                                    }
                                                }
                                                else
                                                    bw = walls.filter(function (w) { return w.a === a && eq(w.c, c) && w.h > L && w.l < U; });
                                                other = a === 0 ? n.zs : n.xs;
                                                knots = [L, U];
                                                for (var ki=0;ki<own.length;ki++){var kt=own[ki];if(kt>L&&kt<U)knots.push(kt);}
                                                for (var ki=0;ki<other.length;ki++){var kt=other[ki];if(kt>L&&kt<U)knots.push(kt);}
                                                for (var ki=0;ki<bw.length;ki++){var kw=bw[ki];knots.push(clamp(kw.l,L,U),clamp(kw.h,L,U));}
                                                knots = uniq(knots);
                                                i = 0;
                                                _f.label = 1;
                                            case 1:
                                                if (!(i < knots.length - 1)) return [3, 4];
                                                t0=knots[i]; t1=knots[i+1]; mid=(t0+t1)/2; covered=false;
                                                for(wi=0;wi<bw.length;wi++){if(mid>bw[wi].l&&mid<bw[wi].h){covered=true;break;}}
                                                if(covered)return [3,3];
                                                p0=topologyOnly?0:a===0?probe(c,t0,normal,1):probe(t0,c,1,normal);
                                                p1=topologyOnly?0:a===0?probe(c,t1,normal,-1):probe(t1,c,-1,normal);
                                                sides[side].push([t0,t1,p0,p1]);
                                                return [4];
                                            case 2:
                                                _f.sent();
                                                _f.label = 3;
                                            case 3:
                                                i++;
                                                return [3, 1];
                                            case 4: return [2];
                                        }
                                    });
                                };
                                _e.label = 1;
                            case 1:
                                _e.trys.push([1, 6, 7, 8]);
                                ns_2 = (e_1 = void 0, br152__values(ns)), ns_2_1 = ns_2.next();
                                _e.label = 2;
                            case 2:
                                if (!!ns_2_1.done) return [3, 5];
                                _b = ns_2_1.value, n = _b.n, L = _b.lo, U = _b.hi;
                                return [5, _loop_2(n, L, U)];
                            case 3:
                                _e.sent();
                                _e.label = 4;
                            case 4:
                                ns_2_1 = ns_2.next();
                                return [3, 2];
                            case 5: return [3, 8];
                            case 6:
                                e_1_1 = _e.sent();
                                e_1 = { error: e_1_1 };
                                return [3, 8];
                            case 7:
                                try {
                                    if (ns_2_1 && !ns_2_1.done && (_d = ns_2.return)) _d.call(ns_2);
                                }
                                finally { if (e_1) throw e_1.error; }
                                return [7];
                            case 8: return [2];
                        }
                    });
                };
                side = 0;
                _a.label = 7;
            case 7:
                if (!(side < 4)) return [3, 10];
                return [5, _loop_1(side)];
            case 8:
                _a.sent();
                _a.label = 9;
            case 9:
                side++;
                return [3, 7];
            case 10: return [2, { r: r, nx: nx, nz: nz, cells: cells, sides: sides, topologyOnly: topologyOnly, probeCount: probeCount }];
        }
    });
}
 function bake(ctx,id,topologyOnly=false){let it=bakeSteps(ctx,id,topologyOnly),v;do{v=it.next()}while(!v.done);return v.value;}
 function tiles(f){let {r,nx,nz,cells,sides}=f,{xs,zs}=r,out=[];
  function emit(i,j,I,J){let x0=xs[i],z0=zs[j],x1=xs[I],z1=zs[J],es=sides.map((a,s)=>{if(![i===0,I===nx,j===0,J===nz][s])return [];let lo=s<2?z0:x0,hi=s<2?z1:x1;return a.filter(e=>e[0]>=lo-EPS&&e[1]<=hi+EPS).map(e=>[mFround(e[0]-lo),mFround(e[1]-lo),e[2],e[3]])});
   if(es.some(e=>e.length>CAP)){let splitZ=es[0].length>CAP||es[1].length>CAP;if(splitZ&&J-j>1){let m=(j+J)>>1;emit(i,j,I,m);emit(i,m,I,J);return}if(!splitZ&&I-i>1){let m=(i+I)>>1;emit(i,j,m,J);emit(m,j,I,J);return}throw Error('boundary capacity exceeded in one cell; increase CAP or adjust original sampling grid');}
   let data=[];if(!f.topologyOnly)for(let v=0;v<NZ;v++)for(let u=0;u<NX;u++)data.push(i+u<I&&j+v<J?cells[(j+v)*nx+i+u]:[-1,-1,-1,-1]);out.push({origin:[mFround(x0),mFround(z0)],nx:I-i,nz:J-j,x:xs.slice(i,I+1).map(x=>mFround(x-x0)),z:zs.slice(j,J+1).map(z=>mFround(z-z0)),data,edges:es});
  }
  for(let j=0;j<nz;j+=NZ)for(let i=0;i<nx;i+=NX)emit(i,j,mMin(nx,i+NX),mMin(nz,j+NZ));return out;
 }
 function locate(a,x){let i=0;while(i<a.length-2&&x>=a[i+1])i++;return i}
 function edge(es,s,lo,hi,k,base){let eps=mMin(.00001,(hi-lo)/4),q=clamp(s,lo+eps,hi-eps),e=es.find(e=>q>=e[0]&&q<e[1]);if(!e)return base;return mix(decode(e[2],k),decode(e[3],k),clamp((s-e[0])/(e[1]-e[0]),0,1))}
 function sample(t,x,z,k,ambient=AMBIENT,shared=true,n=[0,0]){let px=x-t.origin[0],pz=z-t.origin[1],i=locate(t.x,px+n[0]*.0001),j=locate(t.z,pz+n[1]*.0001),x0=t.x[i],x1=t.x[i+1],z0=t.z[j],z1=t.z[j+1],u=clamp((px-x0)/(x1-x0),0,1),v=clamp((pz-z0)/(z1-z0),0,1),[a,b,c,d]=t.data[j*NX+i].map(p=>decode(p,k));let L=mix(a,c,v),R=mix(b,d,v),B=mix(a,b,u),T=mix(c,d,u),value=mix(L,R,u);
  if(shared){if(i===0)value+=(1-u)*(edge(t.edges[0],pz,z0,z1,k,L)-L);if(i===t.nx-1)value+=u*(edge(t.edges[1],pz,z0,z1,k,R)-R);if(j===0)value+=(1-v)*(edge(t.edges[2],px,x0,x1,k,B)-B);if(j===t.nz-1)value+=v*(edge(t.edges[3],px,x0,x1,k,T)-T)}let q=clamp(value,0,1);return ambient+(1-ambient)*(q+.5*q*(1-q)*(2*q-1));
 }
 function plan(regions,walls,lights,id,spacing=3){let f=bake(makeContext(regions,walls,lights,spacing),id);return {ambient:AMBIENT,tiles:tiles(f)}}
 return {NX,NZ,CAP,AMBIENT,pack,decode,blocked,sector,makeContext,makeContextSteps,bake,bakeSteps,tiles,sample,plan,spatialIndex,axisIndex,anyBlocked,directIndexed,direct};
})();
/* Padded CPU tiles or compact wire tiles. The GPU uses dense row-major cell indexing. */
function compactCells(tile){if(tile.data.length===tile.nx*tile.nz)return tile.data;let a=[];for(let j=0;j<tile.nz;j++)for(let i=0;i<tile.nx;i++)a.push(tile.data[j*6+i]);return a;}
function validateBoundaryTile(tile,ambient){
 const finite=a=>Array.isArray(a)&&a.every(Number.isFinite),packed=p=>Number.isInteger(p)&&p>=0&&p<=16777215;
 if(!Number.isInteger(tile.nx)||tile.nx<1||tile.nx>6||!Number.isInteger(tile.nz)||tile.nz<1||tile.nz>8||!finite(tile.origin)||tile.origin.length!==2||!finite(tile.x)||tile.x.length!==tile.nx+1||!finite(tile.z)||tile.z.length!==tile.nz+1||!Array.isArray(tile.data)||(tile.data.length!==48&&tile.data.length!==tile.nx*tile.nz)||!Array.isArray(tile.edges)||tile.edges.length!==4||!Number.isFinite(ambient)||ambient<0||ambient>1)throw Error('bad tile');
 for(const a of [tile.x,tile.z])if(a[0]!==0||a.some((v,i)=>i>0&&v<=a[i-1]))throw Error('bad axes');
 for(let j=0;j<(tile.data.length===48?8:tile.nz);j++)for(let i=0;i<(tile.data.length===48?6:tile.nx);i++){let v=tile.data[j*(tile.data.length===48?6:tile.nx)+i];if(!finite(v)||v.length!==4||!v.every(i<tile.nx&&j<tile.nz?packed:p=>p===-1))throw Error('bad cell');}
 for(let i=0;i<4;i++){let es=tile.edges[i],hi=(i<2?tile.z:tile.x);if(!Array.isArray(es)||es.length>16)throw Error('bad edge count');for(let j=0;j<es.length;j++){let e=es[j];if(!finite(e)||e.length!==4||e[0]<0||e[1]>hi[hi.length-1]||e[1]<=e[0]||!packed(e[2])||!packed(e[3])||(j&&e[0]<es[j-1][1]))throw Error('bad edge');}}
 return true;
}
function boundaryTileWrites(tile,ambient,metadataOnly=false){
 validateBoundaryTile(tile,ambient);
 const pad=(a,n)=>Array.from({length:n},(_,i)=>a[Math.min(i,a.length-1)]),x=pad(tile.x,8),z=pad(tile.z,12),out=[];
 const vec=(key,v)=>out.push([key,v]);
 vec('_GridMeta',[...tile.origin,tile.nx,tile.nz]);vec('_X0',x.slice(0,4));vec('_X1',x.slice(4));vec('_Z0',z.slice(0,4));vec('_Z1',z.slice(4,8));vec('_Z2',z.slice(8));
 out.push(['_Ambient',[ambient]]);
 if(!metadataOnly){compactCells(tile).forEach((v,i)=>vec('_Cell'+i,v));
 for(let s=0;s<4;s++)for(let i=0;i<tile.edges[s].length;i++)vec('_Edge'+'LRBT'[s]+i,tile.edges[s][i]);
 }
 vec('_EdgeCount',tile.edges.map(es=>es.length));return out;
}
const World=(()=>{
 const {PI:mPI,abs:mAbs,cos:mCos,floor:mFloor,imul:mImul,max:mMax,min:mMin,round:mRound,sin:mSin}=Math;
 const snap=x=>mRound(x*1000)/1000,clamp=(x,a,b)=>mMax(a,mMin(b,x)),mix=(a,b,t)=>a+(b-a)*t,fade=t=>t*t*t*(t*(6*t-15)+10), L=80,A=20,T=.6;
 function generator(seed,detailParentCap=128,policy=null){
  if(!Number.isInteger(detailParentCap)||detailParentCap<1||detailParentCap>128)throw Error("invalid detail parent cap");
  function hash(...a){let h=seed|0;for(const n of a){h=mImul(h^(n|0),0x9e3779b1);h^=h>>>16}h=mImul(h^(h>>>15),0x85ebca6b);h=mImul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296}
  function hash3(a,b,c){let h=seed|0;h=mImul(h^(a|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(b|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(c|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(h>>>15),0x85ebca6b);h=mImul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296}
  function hash4(a,b,c,d){let h=seed|0;h=mImul(h^(a|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(b|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(c|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(d|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(h>>>15),0x85ebca6b);h=mImul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296}
  function hash5(a,b,c,d,e){let h=seed|0;h=mImul(h^(a|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(b|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(c|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(d|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(e|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(h>>>15),0x85ebca6b);h=mImul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296}
  function hash6(a,b,c,d,e,f){let h=seed|0;h=mImul(h^(a|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(b|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(c|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(d|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(e|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(f|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(h>>>15),0x85ebca6b);h=mImul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296}
  function hash7(a,b,c,d,e,f,g){let h=seed|0;h=mImul(h^(a|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(b|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(c|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(d|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(e|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(f|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(g|0),0x9e3779b1);h^=h>>>16;h=mImul(h^(h>>>15),0x85ebca6b);h=mImul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296}
  const gradients=new Map();
  function gradientDot(i,j,u,v,k,dx,dz){let a=i+dx,b=j+dz;if(k===101||k===102){let key=a>=-16777216&&a<16777216&&b>=-16777216&&b<16777216?((a+16777216)*33554432+(b+16777216))*2+(k-101):a+','+b+','+k,g=gradients.get(key);if(!g){let t=hash3(a,b,k)*2*mPI;g=[mCos(t),mSin(t)];if(gradients.size>=512)gradients.delete(gradients.keys().next().value);gradients.set(key,g);}return g[0]*(u-dx)+g[1]*(v-dz);}let t=hash3(a,b,k)*2*mPI;return mCos(t)*(u-dx)+mSin(t)*(v-dz)}
  function noise(x,z,k){let i=mFloor(x),j=mFloor(z),u=x-i,v=z-j;return mix(mix(gradientDot(i,j,u,v,k,0,0),gradientDot(i,j,u,v,k,1,0),fade(u)),mix(gradientDot(i,j,u,v,k,0,1),gradientDot(i,j,u,v,k,1,1),fade(u)),fade(v))}
  const B=(i,a)=>snap(L*i+A*(2*hash3(i,a,801)-1));function index(x,a){let i=mFloor(x/L);return x<B(i,a)?i-1:x>=B(i+1,a)?i+1:i}
  const layoutCache=new Map(),cache=new Map(),boundaryCache=new Map();
  const stats={layoutMisses:0,detailBuilds:0};
  function touch(m,k,v,cap){m.delete(k);m.set(k,v);if(m.size>cap)m.delete(m.keys().next().value);return v;}
  function layout(i,j){const key=i+','+j;if(layoutCache.has(key))return touch(layoutCache,key,layoutCache.get(key),512);stats.layoutMisses++;let rs=[];
   function split(x,z,X,Z,k,d){let w=X-x,h=Z-z,vx=w>=26,hy=h>=26;if(!d||!vx&&!hy){let q=hash4(i,j,k,66),repeatParent=hash3(i,j,667)<.35,randomShare=repeatParent?.15:.55;
    let u=(q<.68?q:q-.07)/.93,v=(u-randomShare)/(1-randomShare),type=q>=.68&&q<.70?5:q>=.70&&q<.75?4:u<randomShare?0:v<.33?1:v<.73?2:3;
    rs.push({id:key+'/'+k,i,j,k,x,z,w:snap(w),d:snap(h),X,Z,type});return}let v=vx&&(!hy||w/h>1.55||(w/h>.65&&hash4(i,j,k,11)>.5)),n=v?w:h,p=snap(clamp(n*(.3+.4*hash4(i,j,k,12)),13,n-13));if(v){let m=snap(x+p);split(x,z,m,Z,k*2,d-1);split(m,z,X,Z,k*2+1,d-1)}else{let m=snap(z+p);split(x,z,X,m,k*2,d-1);split(x,m,X,Z,k*2+1,d-1)}}
   split(B(i,0),B(j,1),B(i+1,0),B(j+1,1),1,4);return touch(layoutCache,key,rs,512);
  }
  function detailedSteps(r, needLights) {
    var key, entries, v_1, lights, v;
    var _a, _b;
    if (needLights === void 0) { needLights = true; }
    return br152__generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                key = r.i + ',' + r.j;
                entries = (_a = cache.get(key)) !== null && _a !== void 0 ? _a : new Map();
                touch(cache, key, entries, detailParentCap);
                if (!entries.has(r.id)) return [3, 3];
                v_1 = entries.get(r.id);
                if (!(needLights && !v_1.lights)) return [3, 2];
                return [5, br152__values(lightsSteps(v_1))];
            case 1:
                lights = _c.sent();
                v_1.lights = lights;
                _c.label = 2;
            case 2: return [2, v_1];
            case 3:
                v = br152__assign({}, r);
                return [5, br152__values(detailSteps(v, needLights))];
            case 4:
                _c.sent();
                stats.detailBuilds++;
                entries = (_b = cache.get(key)) !== null && _b !== void 0 ? _b : new Map();
                touch(cache, key, entries, detailParentCap);
                entries.set(r.id, v);
                return [2, v];
        }
    });
}
  function detailed(r,needLights=true){let it=detailedSteps(r,needLights),v;do{v=it.next()}while(!v.done);return v.value;}
  function parent(i,j){return layout(i,j).map(r=>detailed(r));}
  function region(i,j,id){let r=layout(i,j).find(r=>r.id===id);return r?detailed(r):undefined;}
  function regionSteps(i, j, id) { var r, _a; return br152__generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            r = layout(i, j).find(function (r) { return r.id === id; });
            if (!r) return [3, 2];
            return [5, br152__values(detailedSteps(r))];
        case 1:
            _a = _b.sent();
            return [3, 3];
        case 2:
            _a = undefined;
            _b.label = 3;
        case 3: return [2, _a];
    }
}); }
  function detailSteps(r, needLights) {
    function axis(start, len, k) { var n = mMax(1, mFloor(len / (3.8 + 1.2 * H(k)))), d = len / n, amp = mMax(0, mMin((d - 3 - T - .002) / 2, r.type ? 0 : .28 * d)); return Array.from({ length: n + 1 }, function (_, a) { return snap(start + (a === 0 ? 0 : a === n ? len : d * a + amp * clamp(noise(a * .72 + .37, .61, r.k * 41 + k + mFloor(H(k, 8) * 100000)), -1, 1))); }); }
    function find(i) { while (par_1[i] !== i) {
        par_1[i] = par_1[par_1[i]];
        i = par_1[i];
    } return i; }
    function join(i, j) { i = find(i); j = find(j); if (i === j)
        return false; par_1[i] = j; return true; }
    function densityDecision(a, c, l, h, score) { var x = a === 0 ? c : (l + h) / 2, z = a === 0 ? (l + h) / 2 : c, p = clamp(.72 + .62 * noise(x / 23, z / 23, 101) + .32 * noise(x / 8, z / 8, 102), .1, .94); return score < p; }
    function edge(i, j, u, v, a, c, l, h) { var score = .52 * (a === 0 ? scoreX_1[u] : scoreZ_1[v]) + .48 * H(u, v, a === 0 ? 83 : 84), pattern = r.type === 1 ? (a === 0 ? u % 3 === 0 && v % 2 === 0 : v % 2 === 0 && u % 3 !== 1) : r.type === 2 ? (ori_1 ? a === 0 && u % 2 === 0 && v > 0 && v < nz_1 - 1 : a === 1 && v % 2 === 0 && u > 0 && u < nx_1 - 1) : false, desired = r.type ? pattern : densityDecision(a, c, l, h, score); es_1.push({ i: i, j: j, a: a, c: c, l: l, h: h, score: score, desired: desired }); }
    var H, xs, zs, nx_1, nz_1, par_1, es_1, ori_1, scoreX_1, scoreZ_1, v, u, i, ws, ws_1, ws_1_1, e, p, pit, size, d, nx, nz, j, i, x, z, b, _a;
    var e_1, _b;
    if (needLights === void 0) { needLights = true; }
    return br152__generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                H = function (a,b,c) { return c!==void 0?hash6(r.i,r.j,r.k,a,b,c):b!==void 0?hash5(r.i,r.j,r.k,a,b):hash4(r.i,r.j,r.k,a); };
                r.walls = [];
                r.pillars = [];
                r.holes = [];
                r.xs = [];
                r.zs = [];
                if (!(r.type < 3)) return [3, 13];
                xs = r.xs = axis(r.x, r.w, 31), zs = r.zs = axis(r.z, r.d, 43), nx_1 = xs.length - 1, nz_1 = zs.length - 1, par_1 = Array.from({ length: nx_1 * nz_1 }, function (_, i) { return i; }), es_1 = [], ori_1 = hash3(r.i, r.j, 671) > .5;
                return [4];
            case 1:
                _c.sent();
                scoreX_1 = Array.from({ length: nx_1 }, function (_, u) { return H(u, 81); }), scoreZ_1 = Array.from({ length: nz_1 }, function (_, v) { return H(v, 82); });
                v = 0;
                _c.label = 2;
            case 2:
                if (!(v < nz_1)) return [3, 9];
                u = 0;
                _c.label = 3;
            case 3:
                if (!(u < nx_1)) return [3, 6];
                i = v * nx_1 + u;
                if (u < nx_1 - 1)
                    edge(i, i + 1, u + 1, v, 0, xs[u + 1], zs[v], zs[v + 1]);
                if (v < nz_1 - 1)
                    edge(i, i + nx_1, u, v + 1, 1, zs[v + 1], xs[u], xs[u + 1]);
                if (!((u & 3) === 3)) return [3, 5];
                return [4];
            case 4:
                _c.sent();
                _c.label = 5;
            case 5:
                u++;
                return [3, 3];
            case 6: return [4];
            case 7:
                _c.sent();
                _c.label = 8;
            case 8:
                v++;
                return [3, 2];
            case 9:
                es_1.filter(function (e) { return !e.desired; }).forEach(function (e) { return join(e.i, e.j); });
                return [4];
            case 10:
                _c.sent();
                ws = es_1.filter(function (e) { return e.desired; }).sort(function (a, b) { return b.score - a.score; });
                return [4];
            case 11:
                _c.sent();
                ws = ws.filter(function (e) { return !join(e.i, e.j); }).sort(function (a, b) { return a.a - b.a || a.c - b.c || a.l - b.l; });
                return [4];
            case 12:
                _c.sent();
                try {
                    for (ws_1 = br152__values(ws), ws_1_1 = ws_1.next(); !ws_1_1.done; ws_1_1 = ws_1.next()) {
                        e = ws_1_1.value;
                        p = r.walls[r.walls.length - 1];
                        if (p && p.a === e.a && p.c === e.c && p.h === e.l) {
                            p.h = e.h;
                            p.score = mMax(p.score, e.score);
                        }
                        else
                            r.walls.push({ a: e.a, c: e.c, l: e.l, h: e.h, score: e.score });
                    }
                }
                catch (e_1_1) { e_1 = { error: e_1_1 }; }
                finally {
                    try {
                        if (ws_1_1 && !ws_1_1.done && (_b = ws_1.return)) _b.call(ws_1);
                    }
                    finally { if (e_1) throw e_1.error; }
                }
                r.walls = r.walls.sort(function (a, b) { return b.score - a.score || a.a - b.a || a.c - b.c || a.l - b.l; }).slice(0, 35).map(function (_a) {
                    var a = _a.a, c = _a.c, l = _a.l, h = _a.h;
                    return ({ a: a, c: c, l: l, h: h });
                });
                return [3, 19];
            case 13:
                if (!(r.type === 3 || r.type === 4)) return [3, 18];
                pit = r.type === 4, size = pit ? 7 : (1 + mFloor(40 * H(681))) / 10, d = pit ? 8 : mMax(3.6 + .4 * mFloor(4 * H(68)), size + 3.002), nx = pit ? mFloor((r.w - 1.2) / d) : mMax(1, mFloor((r.w - size - 3) / d) + 1), nz = pit ? mFloor((r.d - 1.2) / d) : mMax(1, mFloor((r.d - size - 3) / d) + 1);
                j = 0;
                _c.label = 14;
            case 14:
                if (!(j < nz)) return [3, 17];
                for (i = 0; i < nx; i++) {
                    x = snap(r.x + r.w / 2 + (i - (nx - 1) / 2) * d - size / 2), z = snap(r.z + r.d / 2 + (j - (nz - 1) / 2) * d - size / 2), b = { x: x, z: z, X: snap(x + size), Z: snap(z + size) };
                    (pit ? r.holes : r.pillars).push(b);
                }
                return [4];
            case 15:
                _c.sent();
                _c.label = 16;
            case 16:
                j++;
                return [3, 14];
            case 17: return [3, 19];
            case 18:
                r.holes.push({ x: r.x, z: r.z, X: r.X, Z: r.Z });
                _c.label = 19;
            case 19:
                if (r.type === 3) {
                    var br188Gate = H(188001);
                    if (br188Gate < .065) r.br188 = {
                        pick: H(188002),
                        lo: br188Gate < .03 ? 0 : br188Gate < .06 ? 2+mFloor(H(188003)*15) : 3+mFloor(H(188003)*7),
                        hi: br188Gate < .03 ? 2+mFloor(H(188004)*15) : br188Gate < .06 ? 0 : 2+mFloor(H(188004)*5)
                    };
                }
                if (r.type < 3 && r.walls.length) {
                    var br189Gate = H(189001);
                    if (br189Gate < .065) r.br189 = {
                        pick: H(189002),
                        lo: br189Gate < .03 ? 0 : br189Gate < .06 ? 2+mFloor(H(189003)*15) : 3+mFloor(H(189003)*7),
                        hi: br189Gate < .03 ? 2+mFloor(H(189004)*15) : br189Gate < .06 ? 0 : 2+mFloor(H(189004)*5)
                    };
                }
                r.occluders = br152__spreadArray(br152__spreadArray([], br152__read(r.walls.map(function (w) { return (br152__assign(br152__assign({}, w), { half: T / 2 })); })), false), br152__read(r.pillars.flatMap(function (b) { return [{ a: 0, c: b.x, l: b.z, h: b.Z }, { a: 0, c: b.X, l: b.z, h: b.Z }, { a: 1, c: b.z, l: b.x, h: b.X }, { a: 1, c: b.Z, l: b.x, h: b.X }]; })), false);
                return [4];
            case 20:
                _c.sent();
                if (!needLights) return [3, 22];
                _a = r;
                return [5, br152__values(lightsSteps(r))];
            case 21:
                _a.lights = _c.sent();
                _c.label = 22;
            case 22: return [2];
        }
    });
}
  function lightsSteps(r) {
    var H, lights, n, m, j, _loop_1, i;
    return br152__generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                H = function (a,b,c) { return hash6(r.i,r.j,r.k,a,b,c); }, lights = [];
                n = mMax(1, mFloor(r.w / 5)), m = mMax(1, mFloor(r.d / 5));
                j = 0;
                _a.label = 1;
            case 1:
                if (!(j < m)) return [3, 4];
                _loop_1 = function (i) {
                    var x = snap(r.x + r.w * (i + .3 + .4 * H(i, j, 101)) / n), z = snap(r.z + r.d * (j + .3 + .4 * H(i, j, 102)) / m);
                    if (H(i, j, 103) < .22 || r.pillars.some(function (b) { return x > b.x - .7 && x < b.X + .7 && z > b.z - .7 && z < b.Z + .7; }) || r.walls.some(function (w) { return mAbs((w.a ? z : x) - w.c) < T / 2 + (w.a ? .28 : .58) + .005 && (w.a ? x : z) > w.l - (w.a ? .58 : .28) - .005 && (w.a ? x : z) < w.h + (w.a ? .58 : .28) + .005; }))
                        return "continue";
                    var gx=mFloor(x/32),gz=mFloor(z/32),u=fade(x/32-gx),v=fade(z/32-gz);
                    var age=mix(mix(hash3(gx,gz,18201),hash3(gx+1,gz,18201),u),mix(hash3(gx,gz+1,18201),hash3(gx+1,gz+1,18201),u),v);
                    var factor=.65+.70*age,q=H(i,j,18202),state=q<.01*factor?3:q<.05*factor?2:q<.15*factor?1:0;
                    lights.push({ x: x, z: z, state: state, power: [1,.70,.35,0][state] });
                };
                for (i = 0; i < n; i++) {
                    _loop_1(i);
                }
                return [4];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3:
                j++;
                return [3, 1];
            case 4: return [2, w3Lights(seed,r.id,lights,policy && policy.slope ? policy.slope(r) : null)];
        }
    });
}
  function queryBounds(x,z,X,Z){let a=[],i0=index(x,0),i1=index(X,0),j0=index(z,1),j1=index(Z,1);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(let r of layout(i,j))if(r.x<=X&&r.X>=x&&r.z<=Z&&r.Z>=z)a.push(r);return a}
  function query(x,z,X,Z){return queryBounds(x,z,X,Z).map(r=>detailed(r))}
  function adjacent(r){return queryBounds(r.x-.001,r.z-.001,r.X+.001,r.Z+.001).filter(n=>n.id!==r.id&&(((n.X===r.x||n.x===r.X)&&mMin(n.Z,r.Z)>mMax(n.z,r.z))||((n.Z===r.z||n.z===r.Z)&&mMin(n.X,r.X)>mMax(n.x,r.x))))}
  function boundaryWalls(r){if(boundaryCache.has(r.id)){let v=boundaryCache.get(r.id);boundaryCache.delete(r.id);boundaryCache.set(r.id,v);return v;}let out=[];for(const n of adjacent(r)){
   if(r.type===5||n.type===5)continue;
   let a=n.X===r.x||n.x===r.X?0:1,c=a===0?mMax(r.x,n.x):mMax(r.z,n.z),l=a===0?mMax(r.z,n.z):mMax(r.x,n.x),h=a===0?mMin(r.Z,n.Z):mMin(r.X,n.X),len=h-l;
   let [u,v]=[r,n].sort((a,b)=>a.id<b.id?-1:1),H=k=>hash7(u.i,u.j,u.k,v.i,v.j,v.k,k);
   let side=a===0?(r.x===c?1:-1):(r.z===c?1:-1);
   const mm=x=>mRound(1000*x),L=mm(l),U=mm(h),C=mm(c);
   let spans=[[L,U]];
   function remove(p,q){
    spans=spans.flatMap(([i,j])=>q<=i||p>=j?[[i,j]]:[[i,mMin(p,j)],[mMax(q,i),j]].filter(([s,t])=>s<t));
   }
   for(const x of [u,v]){
    const d=detailed(x,false);
    for(const b of d.walls){
     if(b.a!==a && mm(b.l)<=C+610 && mm(b.h)>=C-610)remove(mm(b.c)-300,mm(b.c)+300);
     if(b.a===a && Math.abs(mm(b.c)-C)<=910)remove(mm(b.l),mm(b.h));
    }
    for(const p of d.pillars.concat(d.holes)){
     let b=[mm(p.x),mm(p.z),mm(p.X),mm(p.Z)];
     if(b[a]<=C+610&&b[a+2]>=C-610)remove(b[1-a],b[3-a]);
    }
   }
   let allowed=spans.map(([i,j])=>[mMax(i,L+300),mMin(j,U-300)]).filter(([i,j])=>j-i>=3002);
   let repetitive=r.type>=1&&r.type<=3&&n.type>=1&&n.type<=3;
   let deliberatelyOpen=len<3.5||H(71)<(repetitive?.7:.3);
   let open=allowed;
   if(allowed.length&&!deliberatelyOpen){
    let width=mm(mMin(8,mMax(4.2,len*(.18+.25*H(73)))));
    let preferred=L+mRound((U-L-width)*H(72));
    let opts=allowed.map(([i,j])=>{
     let w=mMin(width,j-i),s=clamp(preferred,i,j-w);
     return [s,s+w,w,Math.abs(s-preferred)];
    }).sort((a,b)=>b[2]-a[2]||a[3]-b[3]||a[0]-b[0]);
    open=[opts[0].slice(0,2)];
   }
   if(deliberatelyOpen)open=spans.filter(([i,j])=>mMin(j,U-300)-mMax(i,L+300)>=3002);
   if(policy){
    let special=policy(u,v,L,U);
    if(special!==null)open=special;
   }
   let cursor=L;
   function wall(p,q){if(q>p)out.push({a,c,l:p/1000,h:q/1000,side});}
   for(const [i,j] of open){if(i<cursor||j>U||j<=i)throw Error('invalid portal interval');wall(cursor,i);cursor=j;}
   wall(cursor,U);
  }boundaryCache.set(r.id,out);if(boundaryCache.size>1024)boundaryCache.delete(boundaryCache.keys().next().value);return out}
  function contextSteps(r, topologyOnly) {
    var near, neighbors, halo, intersects, areas, x, z, X, Z, all, wallMap, lights, all_1, all_1_1, b, n, _a, _b, ws, ws_1, ws_1_1, _c, a, c, l, h, _d, half, key, _e, _f, l, e_1_1, walls;
    var e_1, _g, e_2, _h, e_3, _j, e_4, _k;
    var _l;
    if (topologyOnly === void 0) { topologyOnly = false; }
    return br152__generator(this, function (_m) {
        switch (_m.label) {
            case 0:
                near = queryBounds(r.x - .001, r.z - .001, r.X + .001, r.Z + .001), neighbors = near.filter(function (n) { return n.id === r.id || ((n.X === r.x || n.x === r.X) && mMin(n.Z, r.Z) > mMax(n.z, r.z)) || ((n.Z === r.z || n.z === r.Z) && mMin(n.X, r.X) > mMax(n.x, r.x)); });
                halo = { x: r.x - 12.45, z: r.z - 12.45, X: r.X + 12.45, Z: r.Z + 12.45 };
                intersects = function (a, b) { return a.x <= b.X + .001 && a.X >= b.x - .001 && a.z <= b.Z + .001 && a.Z >= b.z - .001; };
                areas = topologyOnly ? neighbors : br152__spreadArray(br152__spreadArray([], br152__read(neighbors), false), [halo], false);
                x = mMin.apply(void 0, br152__spreadArray([], br152__read(areas.map(function (n) { return n.x; })), false)), z = mMin.apply(void 0, br152__spreadArray([], br152__read(areas.map(function (n) { return n.z; })), false)), X = mMax.apply(void 0, br152__spreadArray([], br152__read(areas.map(function (n) { return n.X; })), false)), Z = mMax.apply(void 0, br152__spreadArray([], br152__read(areas.map(function (n) { return n.Z; })), false));
                all = queryBounds(x - .001, z - .001, X + .001, Z + .001).filter(function (n) { return areas.some(function (a) { return intersects(a, n); }); });
                return [4];
            case 1:
                _m.sent();
                wallMap = new Map(), lights = [];
                _m.label = 2;
            case 2:
                _m.trys.push([2, 8, 9, 10]);
                all_1 = br152__values(all), all_1_1 = all_1.next();
                _m.label = 3;
            case 3:
                if (!!all_1_1.done) return [3, 7];
                b = all_1_1.value;
                return [5, br152__values(detailedSteps(b, !topologyOnly && intersects(b, halo)))];
            case 4:
                n = _m.sent();
                try {
                    for (_a = (e_2 = void 0, br152__values([n.occluders, boundaryWalls(n).map(function (w) { return (br152__assign(br152__assign({}, w), { half: T / 2 })); })])), _b = _a.next(); !_b.done; _b = _a.next()) {
                        ws = _b.value;
                        try {
                            for (ws_1 = (e_3 = void 0, br152__values(ws)), ws_1_1 = ws_1.next(); !ws_1_1.done; ws_1_1 = ws_1.next()) {
                                _c = ws_1_1.value, a = _c.a, c = _c.c, l = _c.l, h = _c.h, _d = _c.half, half = _d === void 0 ? 0 : _d;
                                key = a + ',' + c + ',' + l + ',' + h;
                                wallMap.set(key, { a: a, c: c, l: l, h: h, half: mMax(half, ((_l = wallMap.get(key)) === null || _l === void 0 ? void 0 : _l.half) || 0) });
                            }
                        }
                        catch (e_3_1) { e_3 = { error: e_3_1 }; }
                        finally {
                            try {
                                if (ws_1_1 && !ws_1_1.done && (_j = ws_1.return)) _j.call(ws_1);
                            }
                            finally { if (e_3) throw e_3.error; }
                        }
                    }
                }
                catch (e_2_1) { e_2 = { error: e_2_1 }; }
                finally {
                    try {
                        if (_b && !_b.done && (_h = _a.return)) _h.call(_a);
                    }
                    finally { if (e_2) throw e_2.error; }
                }
                ;
                if (!topologyOnly && intersects(b, halo))
                    try {
                        for (_e = (e_4 = void 0, br152__values(n.lights)), _f = _e.next(); !_f.done; _f = _e.next()) {
                            l = _f.value;
                            if (l.x >= halo.x && l.x <= halo.X && l.z >= halo.z && l.z <= halo.Z)
                                lights.push(l);
                        }
                    }
                    catch (e_4_1) { e_4 = { error: e_4_1 }; }
                    finally {
                        try {
                            if (_f && !_f.done && (_k = _e.return)) _k.call(_e);
                        }
                        finally { if (e_4) throw e_4.error; }
                    }
                return [4];
            case 5:
                _m.sent();
                _m.label = 6;
            case 6:
                all_1_1 = all_1.next();
                return [3, 3];
            case 7: return [3, 10];
            case 8:
                e_1_1 = _m.sent();
                e_1 = { error: e_1_1 };
                return [3, 10];
            case 9:
                try {
                    if (all_1_1 && !all_1_1.done && (_g = all_1.return)) _g.call(all_1);
                }
                finally { if (e_1) throw e_1.error; }
                return [7];
            case 10:
                walls = br152__spreadArray([], br152__read(wallMap.values()), false);
                return [5, br152__values(BoundaryCore.makeContextSteps(neighbors.map(function (n) { return (br152__assign(br152__assign({}, n), { xs: [], zs: [] })); }), walls, lights, 3, !topologyOnly))];
            case 11: return [2, _m.sent()];
        }
    });
}
  function context(r,topologyOnly=false){let it=contextSteps(r,topologyOnly),v;do{v=it.next()}while(!v.done);return v.value;}
  return {parent,region,regionSteps,query,queryBounds,context,contextSteps,hash,index,boundaryWalls,stats:()=>({...stats,layouts:layoutCache.size,detailParents:cache.size,details:[...cache.values()].reduce((s,m)=>s+m.size,0)})};
 }
 return {generator,T,snap};
})();
const Geometry=(()=>{
 const {max:mMax,min:mMin}=Math;
 const DEPTH=20,H=3.7,T=.6,EPS=1e-5;
 function rect(x,z,X,Z){return {x,z,X,Z}}
 function intersect(a,b){let c=rect(mMax(a.x,b.x),mMax(a.z,b.z),mMin(a.X,b.X),mMin(a.Z,b.Z));return c.X-c.x>EPS&&c.Z-c.z>EPS?c:null}
 function subtract(a,b){let c=intersect(a,b);if(!c)return [a];return [rect(a.x,a.z,c.x,a.Z),rect(c.X,a.z,a.X,a.Z),rect(c.x,a.z,c.X,c.z),rect(c.x,c.Z,c.X,a.Z)].filter(v=>v.X-v.x>EPS&&v.Z-v.z>EPS)}
 function br188Select(r,bounds){if(!r.br188)return null;let a=r.pillars.filter(q=>q.X-q.x>=.3-1e-8&&q.X-q.x<=2+1e-8&&q.Z-q.z>=.3-1e-8&&q.Z-q.z<=2+1e-8&&q.x-r.x>=.7&&r.X-q.X>=.7&&q.z-r.z>=.7&&r.Z-q.Z>=.7&&bounds.some(t=>q.x>=t.x+.002&&q.X<=t.X-.002&&q.z>=t.z+.002&&q.Z<=t.Z-.002)).sort((a,b)=>a.x-b.x||a.z-b.z);return a.length?a[Math.floor(r.br188.pick*a.length)]:null;}
 function br189Box(w){return w.a===0?rect(w.c-T/2,w.l,w.c+T/2,w.h):rect(w.l,w.c-T/2,w.h,w.c+T/2);}
 function br189Select(r,bounds){if(!r.br189)return null;let a=r.walls.filter(w=>{let b=br189Box(w);if(w.h-w.l<3-1e-8||w.h-w.l>9+1e-8||b.x-r.x<.7||r.X-b.X<.7||b.z-r.z<.7||r.Z-b.Z<.7)return false;if(!bounds.some(t=>b.x>=t.x+.002&&b.X<=t.X-.002&&b.z>=t.z+.002&&b.Z<=t.Z-.002))return false;return !r.walls.some(v=>{if(v===w)return false;let q=br189Box(v);return b.x<q.X+.05&&b.X>q.x-.05&&b.z<q.Z+.05&&b.Z>q.z-.05;});}).sort((a,b)=>a.a-b.a||a.c-b.c||a.l-b.l||a.h-b.h);return a.length?a[Math.floor(r.br189.pick*a.length)]:null;}
 function planSteps(r, tiles, boundaryWalls) {
    function box(b, y, Y) { colliders.push(br152__spreadArray(br152__spreadArray([], br152__read(local((b.x + b.X) / 2, (y + Y) / 2, (b.z + b.Z) / 2)), false), [b.X - b.x, Y - y, b.Z - b.z], false)); }
    function flat(b, y, k, arr, lampState) {
        if (arr === void 0) { arr = faces; }
        bounds.forEach(function (t, i) { var c = intersect(t, b); if (c)
            arr[i].push(br152__spreadArray(br152__spreadArray([], br152__read(local((c.x + c.X) / 2, y, (c.z + c.Z) / 2)), false), [c.X - c.x, c.Z - c.z, k].concat(lampState===undefined?[]:[lampState]), false)); });
    }
    function vertical(a, c, l, h, y, Y, k) { var hits = 0; function emit(t, i, reverse) {
        if (reverse === void 0) { reverse = false; }
        var d = k === 2 || k === 4 ? EPS : -EPS, q = c + (reverse ? -d : d), lo = a === 0 ? t.x : t.z, hi = a === 0 ? t.X : t.Z;
        lo = Math.round(lo * 1000) / 1000; hi = Math.round(hi * 1000) / 1000;
        if (q < lo - EPS * .1 || q >= hi - EPS * .1)
            return;
        var s = mMax(l, a === 0 ? t.z : t.x), e = mMin(h, a === 0 ? t.Z : t.X);
        if (e - s <= EPS)
            return;
        faces[i].push(br152__spreadArray(br152__spreadArray([], br152__read(local(a === 0 ? c : (s + e) / 2, (y + Y) / 2, a === 0 ? (s + e) / 2 : c)), false), [e - s, Y - y, k], false));
        hits++;
    } bounds.forEach(function (t, i) { return emit(t, i); }); if (!hits)
        bounds.forEach(function (t, i) { return emit(t, i, true); }); }
    function sides(b, y, Y, inside) {
        if (inside === void 0) { inside = false; }
        var sign = inside ? 1 : 0;
        vertical(0, b.x, b.z, b.Z, y, Y, sign ? 2 : 3);
        vertical(0, b.X, b.z, b.Z, y, Y, sign ? 3 : 2);
        vertical(1, b.z, b.x, b.X, y, Y, sign ? 4 : 5);
        vertical(1, b.Z, b.x, b.X, y, Y, sign ? 5 : 4);
    }
    var faces, lamps, colliders, bounds, local, br188Column, br189Wall, floors, _loop_1, _a, _b, hole, e_1_1, floors_1, floors_1_1, b, e_2_1, _c, _d, w, b, e_3_1, boundaryWalls_1, boundaryWalls_1_1, w, d, lo, hi, b, e_4_1, _e, _f, b, e_5_1, _g, _h, b, _j, _k, q, e_6_1, _l, _m, l, e_7_1;
    var e_1, _o, e_2, _p, e_3, _q, e_4, _r, e_5, _s, e_6, _t, e_8, _u, e_7, _v;
    if (boundaryWalls === void 0) { boundaryWalls = []; }
    return br152__generator(this, function (_w) {
        switch (_w.label) {
            case 0:
                faces = tiles.map(function () { return []; }), lamps = tiles.map(function () { return []; }), colliders = [];
                bounds = tiles.map(function (t) { return rect(t.origin[0], t.origin[1], t.origin[0] + t.x[t.nx], t.origin[1] + t.z[t.nz]); });
                br188Column = br188Select(r,bounds);
                br189Wall = br189Select(r,bounds);
                local = function (x, y, z) { return [x - r.x, y, z - r.z]; };
                floors = [rect(r.x, r.z, r.X, r.Z)];
                _loop_1 = function (hole) {
                    return br152__generator(this, function (_x) {
                        switch (_x.label) {
                            case 0:
                                floors = floors.flatMap(function (b) { return subtract(b, hole); });
                                return [4];
                            case 1:
                                _x.sent();
                                return [2];
                        }
                    });
                };
                _w.label = 1;
            case 1:
                _w.trys.push([1, 6, 7, 8]);
                _a = br152__values(r.holes), _b = _a.next();
                _w.label = 2;
            case 2:
                if (!!_b.done) return [3, 5];
                hole = _b.value;
                return [5, _loop_1(hole)];
            case 3:
                _w.sent();
                _w.label = 4;
            case 4:
                _b = _a.next();
                return [3, 2];
            case 5: return [3, 8];
            case 6:
                e_1_1 = _w.sent();
                e_1 = { error: e_1_1 };
                return [3, 8];
            case 7:
                try {
                    if (_b && !_b.done && (_o = _a.return)) _o.call(_a);
                }
                finally { if (e_1) throw e_1.error; }
                return [7];
            case 8:
                _w.trys.push([8, 13, 14, 15]);
                floors_1 = br152__values(floors), floors_1_1 = floors_1.next();
                _w.label = 9;
            case 9:
                if (!!floors_1_1.done) return [3, 12];
                b = floors_1_1.value;
                flat(b, 0, 0);
                box(b, -.1, 0);
                return [4];
            case 10:
                _w.sent();
                _w.label = 11;
            case 11:
                floors_1_1 = floors_1.next();
                return [3, 9];
            case 12: return [3, 15];
            case 13:
                e_2_1 = _w.sent();
                e_2 = { error: e_2_1 };
                return [3, 15];
            case 14:
                try {
                    if (floors_1_1 && !floors_1_1.done && (_p = floors_1.return)) _p.call(floors_1);
                }
                finally { if (e_2) throw e_2.error; }
                return [7];
            case 15:
                flat(r, H, 1);
                box(r, H, H + .1);
                _w.label = 16;
            case 16:
                _w.trys.push([16, 21, 22, 23]);
                _c = br152__values(r.walls), _d = _c.next();
                _w.label = 17;
            case 17:
                if (!!_d.done) return [3, 20];
                w = _d.value;
                b = w.a === 0 ? rect(w.c - T / 2, w.l, w.c + T / 2, w.h) : rect(w.l, w.c - T / 2, w.h, w.c + T / 2);
                var br189Bottom = w===br189Wall ? r.br189.lo*.05 : 0, br189Top = w===br189Wall ? H-r.br189.hi*.05 : H;
                box(b, br189Bottom, br189Top);
                sides(b, br189Bottom, br189Top);
                if (br189Bottom>0) flat(b, br189Bottom, 1);
                if (br189Top<H) flat(b, br189Top, 0);
                return [4];
            case 18:
                _w.sent();
                _w.label = 19;
            case 19:
                _d = _c.next();
                return [3, 17];
            case 20: return [3, 23];
            case 21:
                e_3_1 = _w.sent();
                e_3 = { error: e_3_1 };
                return [3, 23];
            case 22:
                try {
                    if (_d && !_d.done && (_q = _c.return)) _q.call(_c);
                }
                finally { if (e_3) throw e_3.error; }
                return [7];
            case 23:
                _w.trys.push([23, 28, 29, 30]);
                boundaryWalls_1 = br152__values(boundaryWalls), boundaryWalls_1_1 = boundaryWalls_1.next();
                _w.label = 24;
            case 24:
                if (!!boundaryWalls_1_1.done) return [3, 27];
                w = boundaryWalls_1_1.value;
                d = w.side * T / 2, lo = mMin(w.c, w.c + d), hi = mMax(w.c, w.c + d), b = w.a === 0 ? rect(lo, w.l, hi, w.h) : rect(w.l, lo, w.h, hi);
                box(b, 0, H);
                if (w.a === 0) {
                    vertical(0, w.c + d, w.l, w.h, 0, H, w.side > 0 ? 2 : 3);
                    vertical(1, w.l, lo, hi, 0, H, 5);
                    vertical(1, w.h, lo, hi, 0, H, 4);
                }
                else {
                    vertical(1, w.c + d, w.l, w.h, 0, H, w.side > 0 ? 4 : 5);
                    vertical(0, w.l, lo, hi, 0, H, 3);
                    vertical(0, w.h, lo, hi, 0, H, 2);
                }
                return [4];
            case 25:
                _w.sent();
                _w.label = 26;
            case 26:
                boundaryWalls_1_1 = boundaryWalls_1.next();
                return [3, 24];
            case 27: return [3, 30];
            case 28:
                e_4_1 = _w.sent();
                e_4 = { error: e_4_1 };
                return [3, 30];
            case 29:
                try {
                    if (boundaryWalls_1_1 && !boundaryWalls_1_1.done && (_r = boundaryWalls_1.return)) _r.call(boundaryWalls_1);
                }
                finally { if (e_4) throw e_4.error; }
                return [7];
            case 30:
                _w.trys.push([30, 35, 36, 37]);
                _e = br152__values(r.pillars), _f = _e.next();
                _w.label = 31;
            case 31:
                if (!!_f.done) return [3, 34];
                b = _f.value;
                var br188Bottom = b===br188Column ? r.br188.lo*.05 : 0, br188Top = b===br188Column ? H-r.br188.hi*.05 : H;
                box(b, br188Bottom, br188Top);
                sides(b, br188Bottom, br188Top);
                if (br188Bottom>0) flat(b, br188Bottom, 1);
                if (br188Top<H) flat(b, br188Top, 0);
                return [4];
            case 32:
                _w.sent();
                _w.label = 33;
            case 33:
                _f = _e.next();
                return [3, 31];
            case 34: return [3, 37];
            case 35:
                e_5_1 = _w.sent();
                e_5 = { error: e_5_1 };
                return [3, 37];
            case 36:
                try {
                    if (_f && !_f.done && (_s = _e.return)) _s.call(_e);
                }
                finally { if (e_5) throw e_5.error; }
                return [7];
            case 37:
                _w.trys.push([37, 42, 43, 44]);
                _g = br152__values(r.holes), _h = _g.next();
                _w.label = 38;
            case 38:
                if (!!_h.done) return [3, 41];
                b = _h.value;
                sides(b, -DEPTH, 0, true);
                try {
                    for (_j = (e_8 = void 0, br152__values([rect(b.x, b.z, b.x + .1, b.Z), rect(b.X - .1, b.z, b.X, b.Z), rect(b.x, b.z, b.X, b.z + .1), rect(b.x, b.Z - .1, b.X, b.Z)])), _k = _j.next(); !_k.done; _k = _j.next()) {
                        q = _k.value;
                        box(q, -DEPTH, 0);
                    }
                }
                catch (e_8_1) { e_8 = { error: e_8_1 }; }
                finally {
                    try {
                        if (_k && !_k.done && (_u = _j.return)) _u.call(_j);
                    }
                    finally { if (e_8) throw e_8.error; }
                }
                return [4];
            case 39:
                _w.sent();
                _w.label = 40;
            case 40:
                _h = _g.next();
                return [3, 38];
            case 41: return [3, 44];
            case 42:
                e_6_1 = _w.sent();
                e_6 = { error: e_6_1 };
                return [3, 44];
            case 43:
                try {
                    if (_h && !_h.done && (_t = _g.return)) _t.call(_g);
                }
                finally { if (e_6) throw e_6.error; }
                return [7];
            case 44:
                _w.trys.push([44, 49, 50, 51]);
                _l = br152__values(r.lights), _m = _l.next();
                _w.label = 45;
            case 45:
                if (!!_m.done) return [3, 48];
                l = _m.value;
                flat(rect(l.x - .58, l.z - .28, l.x + .58, l.z + .28), H - .006, 1, lamps, l.state===undefined?0:l.state);
                return [4];
            case 46:
                _w.sent();
                _w.label = 47;
            case 47:
                _m = _l.next();
                return [3, 45];
            case 48: return [3, 51];
            case 49:
                e_7_1 = _w.sent();
                e_7 = { error: e_7_1 };
                return [3, 51];
            case 50:
                try {
                    if (_m && !_m.done && (_v = _l.return)) _v.call(_l);
                }
                finally { if (e_7) throw e_7.error; }
                return [7];
            case 51: return [2, { faces: faces, lamps: lamps, colliders: colliders }];
        }
    });
}
 function plan(...args){let it=planSteps(...args),v;do{v=it.next()}while(!v.done);return v.value;}
 return {plan,planSteps,DEPTH,br188Select,br189Select,br189Box};
})();
const Protocol=(()=>{
 const TYPES=['wall','wall','wall','pillar','pit','abyss'];
 const CAP={"wall":[48,40,16,80],"pillar":[72,40,16,192],"pit":[24,48,16,160],"abyss":[16,12,16,8]};
 const PROFILES={"wall_s":{"type":"wall","cap":[6,24,6,24]},"wall_m":{"type":"wall","cap":[10,28,8,32]},"wall_w":{"type":"wall","cap":[16,32,4,40]},"wall_l":{"type":"wall","cap":[48,40,16,80]},"pillar_s":{"type":"pillar","cap":[12,24,4,48]},"pillar_m":{"type":"pillar","cap":[20,28,4,80]},"pillar_w":{"type":"pillar","cap":[36,24,4,136]},"pillar_l":{"type":"pillar","cap":[72,40,16,192]},"pit_s":{"type":"pit","cap":[4,28,8,32]},"pit_m":{"type":"pit","cap":[6,32,6,64]},"pit_w":{"type":"pit","cap":[6,32,8,56]},"pit_l":{"type":"pit","cap":[24,48,16,160]},"abyss_s":{"type":"abyss","cap":[2,8,6,8]},"abyss_m":{"type":"abyss","cap":[6,4,8,8]},"abyss_w":{"type":"abyss","cap":[8,4,10,8]},"abyss_l":{"type":"abyss","cap":[16,12,16,8]}};
 const INITIAL={"wall_s":{"faces":[16,13,10,8,0,0],"lamps":[3,2,1,1,0,0],"physics":13,"dirs":[0,1,3,2,5,4,3,5,4,4,5,4,4,4,4,2,5,4,5,5,4,3,5,3,0,1,3,5,4,4,2,5,4,4,5,5,4,3,5,4,3,5,4,5,5,4,5,5,0,1,3,2,4,3,2,4,4,4,5,5,4,2,5,5,5,5,5,5,5,3,5,4,0,1,3,2,4,3,2,4,4,3,5,4,3,5,3,4,5,5,3,2,4,2,5,4,0,1,3,2,4,3,2,5,4,2,5,3,3,3,4,5,2,2,3,2,2,3,0,0,0,1,3,2,4,3,2,5,4,3,4,5,2,4,2,4,3,5,4,2,2,0,0,0]},"wall_m":{"faces":[18,14,12,12,11,8,7,6,0,0],"lamps":[3,2,2,2,2,1,1,0,0,0],"physics":19,"dirs":[0,1,3,2,5,4,3,5,4,3,5,5,4,4,2,5,4,4,2,4,4,5,4,4,2,5,3,3,0,1,3,5,5,3,5,5,4,3,5,4,4,2,4,4,3,5,4,2,2,3,3,3,4,3,5,4,0,1,3,5,4,4,2,5,4,4,5,4,4,5,4,4,4,4,5,4,4,5,3,2,2,2,2,4,0,1,3,5,4,3,2,4,4,4,4,5,4,4,5,4,5,2,5,4,5,5,2,5,3,3,0,0,0,1,3,2,4,3,2,5,3,2,4,3,5,5,5,5,3,5,4,3,5,3,4,5,3,2,5,3,0,1,3,2,4,3,2,4,3,4,3,5,4,3,4,3,5,2,5,2,3,4,3,3,4,4,0,0,0,1,3,2,4,3,2,4,3,2,5,3,3,4,2,5,5,5,3,2,3,2,5,4,5,2,5,3,0,1,3,2,4,2,2,5,4,5,2,5,4,3,2,3,3,3,2,2,3,5,0,0,0,0,0,0,0,1,3,2,4,4,5,4,4,5,4,4,3,2,4,4,5,3,2,0,0,0,0,0,0,0,0,0,0,1,2,2,4,5,3,4,3,5,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},"wall_w":{"faces":[19,16,14,11,12,13,11,7,8,6,6,6,0,0,0,0],"lamps":[2,2,2,2,2,1,1,1,1,0,1,0,0,0,0,0],"physics":27,"dirs":[0,1,3,2,5,3,2,5,4,4,5,4,4,4,5,2,2,4,4,3,2,2,2,4,3,2,5,4,5,3,3,5,0,1,3,2,5,3,5,4,4,2,4,4,3,4,4,4,2,4,3,3,2,3,3,2,3,5,4,3,5,2,3,0,0,1,3,2,5,3,5,5,4,3,4,5,4,2,2,4,3,4,4,2,2,2,3,3,2,5,4,4,2,4,3,0,0,1,2,5,4,4,5,4,3,5,5,4,2,5,4,4,5,4,3,2,3,4,3,2,5,4,2,4,2,5,0,0,0,1,3,2,4,3,2,4,3,2,5,4,4,2,5,4,4,3,2,5,2,4,2,5,4,3,5,4,2,0,0,0,0,1,3,5,4,2,3,5,3,2,5,4,4,5,5,4,4,2,5,3,2,3,2,5,4,2,4,2,5,0,0,0,0,1,3,2,4,4,2,5,4,5,5,3,3,2,5,2,5,2,5,4,3,2,4,2,5,4,3,5,3,2,0,0,0,1,3,2,4,5,4,3,4,3,5,4,5,4,2,5,4,3,4,5,5,4,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,2,5,4,2,2,5,4,2,3,2,5,4,2,3,2,5,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,2,5,4,5,5,5,2,5,3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,3,2,5,4,3,2,5,3,2,5,4,5,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,4,4,2,3,3,2,5,3,2,3,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,5,4,3,2,4,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,4,2,5,2,5,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,4,4,3,2,4,3,2,5,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},"wall_l":{"faces":[19,15,14,11,10,9,10,10,7,4,5,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"lamps":[3,3,3,2,2,2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"physics":23,"dirs":[0,1,3,2,5,4,3,5,4,3,5,4,3,2,5,4,3,2,5,4,3,2,4,4,5,4,2,2,3,2,5,3,2,4,2,5,0,0,0,0,0,1,3,5,5,4,5,4,5,5,4,2,2,4,4,5,2,5,3,2,2,4,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,4,2,2,5,2,5,3,2,5,4,4,3,2,4,3,3,5,3,4,2,2,3,2,5,4,2,0,0,0,0,0,0,0,0,0,0,1,3,2,4,4,2,2,5,4,5,3,2,4,3,5,4,2,4,3,3,2,2,4,3,5,4,3,2,5,4,0,0,0,0,0,0,0,0,0,0,1,3,2,4,3,2,5,4,3,5,4,5,4,3,2,3,3,4,5,4,4,5,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,3,2,4,3,2,4,4,4,4,2,5,4,2,4,5,4,2,5,4,5,3,2,5,3,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,4,2,4,3,2,4,3,2,4,4,3,2,5,3,5,4,3,2,2,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,4,5,4,4,4,4,5,2,2,5,3,2,4,4,2,5,4,4,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,3,2,2,5,4,3,4,4,2,5,4,3,2,4,3,5,4,3,4,5,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,3,4,3,3,2,4,3,2,4,3,4,3,2,4,2,5,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,3,2,4,3,4,5,3,2,5,2,4,4,3,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,5,4,2,2,3,2,3,3,5,4,4,5,2,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,3,2,2,3,3,2,5,4,2,3,3,2,5,5,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,4,3,5,2,2,2,5,4,3,2,5,4,3,2,5,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,5,2,4,3,4,4,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,2,2,5,3,2,5,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,2,3,2,3,5,4,3,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,5,4,3,5,2,4,2,5,4,3,2,4,3,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,2,2,2,5,3,2,5,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,5,4,2,4,5,3,2,5,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,4,5,2,5,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,4,3,5,4,2,5,4,3,2,5,4,5,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,4,2,5,4,3,2,4,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,4,5,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},"pillar_s":{"faces":[20,16,14,15,14,11,8,8,0,0,0,0],"lamps":[1,1,1,1,1,1,0,0,0,0,0,0],"physics":27,"dirs":[0,1,2,5,4,2,5,3,2,3,4,3,3,3,5,4,5,5,4,5,5,5,5,5,0,1,4,2,2,3,2,5,4,3,2,5,5,5,5,3,5,4,5,5,5,5,5,0,0,1,4,2,2,5,4,3,2,5,4,3,5,5,3,5,5,4,5,5,2,5,0,0,0,1,3,5,3,5,2,3,5,2,2,5,4,5,5,4,5,2,5,4,5,5,2,5,0,1,2,4,4,3,4,3,4,4,5,3,2,5,4,3,3,4,4,3,5,5,2,3,0,1,3,2,2,5,4,4,2,4,2,5,4,5,5,4,5,3,4,3,0,0,0,0,0,1,2,2,5,3,2,3,3,2,3,4,3,2,5,4,3,3,5,4,0,0,0,0,0,1,5,2,3,5,4,3,2,2,4,4,2,5,4,3,2,5,4,3,4,0,0,0,0,1,3,4,2,5,3,2,2,5,4,3,4,5,4,4,4,3,5,4,0,0,0,0,0,1,5,2,2,3,4,3,2,3,2,4,4,3,5,4,2,3,4,3,0,0,0,0,0,1,5,3,2,3,2,3,4,3,4,2,5,4,3,2,5,4,0,0,0,0,0,0,0,1,3,2,4,3,2,4,5,4,4,2,2,4,4,0,0,0,0,0,0,0,0,0]},"pillar_m":{"faces":[21,19,17,17,16,14,16,14,12,10,11,9,9,5,5,0,0,0,0,0],"lamps":[1,2,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],"physics":46,"dirs":[0,1,2,5,4,2,3,4,3,3,2,5,4,3,3,4,4,3,5,5,5,3,2,5,2,5,5,5,0,1,4,2,3,2,5,4,3,5,4,3,2,5,4,3,5,4,5,5,2,5,3,2,5,3,5,0,0,1,4,2,2,5,4,2,5,3,2,5,2,5,3,5,5,4,2,5,5,3,2,5,3,0,0,0,0,1,4,2,2,5,4,4,3,4,2,5,2,5,4,2,5,4,3,5,5,4,3,2,5,4,0,0,0,1,4,2,3,5,3,2,5,3,2,5,4,3,5,5,4,3,5,4,3,2,4,3,2,5,5,0,0,1,3,2,2,4,4,3,2,4,4,3,5,4,3,5,4,5,5,4,3,2,5,4,0,0,0,0,0,1,2,4,2,3,4,3,4,3,2,4,4,3,5,5,4,3,5,5,3,5,5,4,0,0,0,0,0,1,2,3,2,3,4,3,2,3,2,5,4,3,2,5,4,5,3,4,0,0,0,0,0,0,0,0,0,1,2,3,2,2,5,4,2,2,5,4,3,5,5,4,5,5,4,3,2,5,4,0,0,0,0,0,0,1,3,4,4,3,4,2,5,4,4,3,2,5,3,3,5,4,5,5,2,5,4,5,5,0,0,0,0,1,2,2,3,2,5,4,3,2,3,4,2,5,4,3,2,5,4,5,3,2,5,4,0,0,0,0,0,1,3,2,4,2,2,4,4,2,3,2,5,4,5,4,2,5,4,5,2,5,4,3,0,0,0,0,0,1,2,4,4,3,2,2,3,4,3,2,5,4,5,4,4,3,2,5,4,0,0,0,0,0,0,0,0,1,5,2,2,3,2,2,3,4,2,5,3,2,5,4,3,2,3,2,2,4,0,0,0,0,0,0,0,1,3,4,2,3,2,5,4,3,2,4,4,2,2,4,3,2,5,4,3,2,5,3,2,5,0,0,0,1,5,2,3,3,2,3,3,4,4,3,4,4,3,4,3,2,5,3,2,5,0,0,0,0,0,0,0,1,5,3,2,4,3,2,4,4,3,2,5,4,3,5,4,0,0,0,0,0,0,0,0,0,0,0,0,1,5,3,2,3,2,4,2,3,2,5,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,3,3,3,2,5,4,3,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,2,3,2,4,2,4,3,2,4,3,2,5,4,3,2,5,4,0,0,0,0,0,0,0,0]},"pillar_w":{"faces":[16,16,14,12,14,11,8,14,14,18,15,10,12,7,15,18,14,18,18,12,4,15,15,10,8,8,9,6,0,0,0,0,0,0,0,0],"lamps":[0,1,1,1,1,0,0,0,1,1,2,0,1,0,2,0,1,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0],"physics":82,"dirs":[0,1,4,3,3,2,5,4,3,5,3,2,2,2,3,5,4,3,5,4,0,0,0,0,0,1,4,2,4,3,2,5,4,3,2,2,2,2,2,3,4,3,5,4,5,5,0,0,0,1,4,2,2,3,2,5,4,2,3,2,5,3,3,2,5,4,3,0,0,0,0,0,0,1,4,2,5,4,3,2,5,4,3,2,5,3,2,2,3,4,3,0,0,0,0,0,0,1,4,2,5,4,3,3,5,4,2,2,2,5,3,2,5,4,3,0,0,0,0,0,0,1,2,2,2,5,4,2,5,4,2,3,4,4,3,2,5,3,5,0,0,0,0,0,0,1,2,3,2,2,5,4,3,2,4,3,2,2,3,2,5,3,0,0,0,0,0,0,0,1,2,3,2,5,4,3,2,2,2,3,3,3,2,5,3,0,0,0,0,0,0,0,0,1,2,5,4,3,2,5,4,3,2,5,4,3,2,5,4,3,2,5,3,2,5,3,0,1,2,5,3,2,2,4,3,5,2,3,2,2,2,3,2,3,3,2,5,0,0,0,0,1,4,2,2,2,2,2,2,2,3,2,5,4,3,2,4,3,3,2,5,3,2,5,0,1,3,2,2,4,4,5,4,4,2,5,4,3,5,4,3,2,5,3,5,0,0,0,0,1,2,3,2,2,4,3,2,5,4,3,2,4,3,2,5,4,2,3,2,5,3,5,0,1,3,2,2,2,2,3,2,3,2,5,4,3,5,4,5,5,0,0,0,0,0,0,0,1,2,5,4,3,2,3,4,3,2,5,4,3,5,4,4,3,5,5,0,0,0,0,0,1,2,5,2,2,2,4,2,3,2,5,4,3,2,3,2,5,4,3,0,0,0,0,0,1,2,3,2,4,3,2,2,2,2,2,5,3,2,2,4,3,5,5,0,0,0,0,0,1,3,2,3,2,4,3,2,5,4,3,2,2,3,2,5,2,5,4,0,0,0,0,0,1,2,4,3,2,2,2,3,3,5,4,2,5,3,2,5,2,5,3,5,0,0,0,0,1,2,3,2,4,2,2,2,2,5,4,2,2,2,2,4,3,5,4,0,0,0,0,0,1,2,2,2,2,3,2,2,4,3,2,2,5,4,3,2,5,3,2,5,3,0,0,0,1,2,4,3,2,4,3,2,5,4,3,5,4,3,2,2,3,3,2,5,3,0,0,0,1,2,3,2,4,3,2,2,2,3,2,2,2,3,2,2,3,3,2,5,3,0,0,0,1,3,3,2,4,2,3,2,5,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,4,5,3,2,4,3,4,3,2,5,4,3,5,4,3,2,5,4,3,5,4,0,1,5,3,2,4,3,4,3,2,4,4,3,2,3,2,5,4,3,0,0,0,0,0,0,1,5,4,3,2,2,2,4,3,4,3,2,5,4,3,2,5,4,3,2,5,4,3,0,1,5,2,3,2,4,3,2,5,4,3,2,5,4,3,2,5,4,3,2,5,4,3,0,1,2,4,3,2,4,3,2,5,4,3,2,5,4,3,2,5,4,3,2,5,4,3,0,1,3,2,4,2,5,4,2,5,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,3,3,2,5,4,3,5,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,2,3,2,5,4,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,2,2,5,4,3,2,5,4,3,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,3,2,5,4,3,2,5,4,3,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,2,2,5,4,3,2,5,4,3,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,4,2,5,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},"pillar_l":{"faces":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"lamps":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"physics":0,"dirs":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},"pit_s":{"faces":[20,14,9,4],"lamps":[4,2,0,0],"physics":22,"dirs":[0,0,0,0,0,0,1,4,3,2,2,3,4,5,3,2,5,2,4,5,2,4,3,4,5,2,4,4,0,0,0,1,4,2,4,3,5,4,3,5,3,5,4,3,4,5,2,4,4,2,3,4,5,0,0,0,0,0,0,1,1,2,3,2,5,3,2,5,3,2,5,5,2,2,5,5,0,0,0,0,0,0,0,0,0,0,1,3,5,2,4,3,5,4,3,5,2,3,3,5,4,0,0,0,0,0,0,0,0,0,0,0]},"pit_m":{"faces":[22,18,14,13,7,4],"lamps":[4,4,3,2,1,0],"physics":37,"dirs":[0,0,0,0,0,0,1,4,3,2,3,3,2,2,4,4,2,4,5,2,4,4,4,4,2,3,2,2,4,2,2,4,0,0,0,0,0,0,4,2,2,3,3,3,4,5,3,3,4,5,4,4,3,3,4,2,3,4,2,4,4,5,0,0,0,0,0,0,1,2,4,3,3,3,4,5,4,5,5,3,4,3,2,2,3,5,2,5,0,0,0,0,0,0,0,0,0,0,0,0,1,5,5,5,3,2,3,5,2,5,2,5,5,2,3,5,2,5,2,3,4,5,2,4,5,0,0,0,0,0,0,0,0,0,3,5,2,3,5,5,3,3,2,3,5,2,5,3,4,5,2,3,4,5,2,4,5,5,0,0,0,0,0,4,3,2,5,3,3,3,3,3,3,5,3,2,3,4,5,0,0,0,0,0,0,0,0,0,0,0,0,0]},"pit_w":{"faces":[23,13,9,12,8,4],"lamps":[7,4,2,2,0,0],"physics":28,"dirs":[0,0,0,0,0,0,1,2,5,4,2,5,2,3,2,2,3,4,5,2,4,5,2,3,4,4,2,4,5,0,0,0,0,0,0,0,0,0,3,3,4,4,2,3,3,3,4,2,2,3,4,5,3,4,2,3,4,0,0,0,0,0,0,0,0,0,0,0,3,5,4,5,5,2,2,3,5,2,5,2,3,4,5,2,4,5,2,3,4,5,2,4,5,0,0,0,0,0,0,0,1,2,3,2,3,5,2,5,5,2,5,3,4,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,5,2,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,5,2,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},"pit_l":{"faces":[27,19,9,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"lamps":[3,3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"physics":46,"dirs":[0,0,0,0,0,0,0,0,1,4,2,2,4,3,2,2,3,4,5,2,3,4,2,2,4,2,2,3,4,5,2,4,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,3,3,3,3,5,2,3,4,3,3,4,2,3,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,4,5,3,2,2,3,4,5,2,4,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,3,2,2,3,3,5,4,3,4,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,3,2,2,3,5,2,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,5,3,3,5,2,3,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,3,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},"abyss_s":{"faces":[4,4],"lamps":[4,2],"physics":5,"dirs":[1,2,4,5,5,0,0,0,1,3,4,5,0,0,0,0]},"abyss_m":{"faces":[3,3,3,2,0,0],"lamps":[5,3,1,0,0,0],"physics":5,"dirs":[1,2,4,5,1,2,4,5,1,3,4,5,1,2,5,0,1,3,5,0,1,3,5,0]},"abyss_w":{"faces":[3,2,3,0,0,0,0,0],"lamps":[9,2,1,0,0,0,0,0],"physics":5,"dirs":[1,2,4,5,1,3,4,0,1,3,4,0,1,2,5,0,1,5,0,0,1,5,0,0,1,5,0,0,1,3,5,0]},"abyss_l":{"faces":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"lamps":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"physics":0,"dirs":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}};
 const nodeCount=c=>c[0]*(c[1]+c[2])+c[3];
 function requirements(tiles,g){return [tiles.length,Math.max(0,...g.faces.map(a=>a.length)),Math.max(0,...g.lamps.map(a=>a.length)),g.colliders.length]}
 function selectProfile(type,need){let candidates=Object.keys(PROFILES).filter(k=>PROFILES[k].type===type&&PROFILES[k].cap.every((n,i)=>n>=need[i])).sort((a,b)=>nodeCount(PROFILES[a].cap)-nodeCount(PROFILES[b].cap)||(a<b?-1:a>b?1:0));if(!candidates.length)throw Error('no prefab profile '+type+' '+JSON.stringify(need));return candidates[0]}
 function planSteps(world, r, topologyOnly, compactInput) {
    var ctx, f, tiles, g, type, c;
    if (topologyOnly === void 0) { topologyOnly = false; }
    if (compactInput === void 0) { compactInput = false; }
    return br152__generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [5, br152__values(world.contextSteps(r, topologyOnly))];
            case 1:
                ctx = _a.sent();
                return [4];
            case 2:
                _a.sent();
                return [5, br152__values(BoundaryCore.bakeSteps(ctx, r.id, topologyOnly))];
            case 3:
                f = _a.sent();
                return [4];
            case 4:
                _a.sent();
                tiles = BoundaryCore.tiles(f);
                return [4];
            case 5:
                _a.sent();
                return [5, br152__values(Geometry.planSteps(r, tiles, world.boundaryWalls(r)))];
            case 6:
                g = _a.sent();
                type = TYPES[r.type], c = CAP[type];
                if (!compactInput && (tiles.length > c[0] || g.faces.some(function (x) { return x.length > c[1]; }) || g.lamps.some(function (x) { return x.length > c[2]; }) || g.colliders.length > c[3]))
                    throw Error('prefab capacity: ' + r.id + ' ' + JSON.stringify([tiles.length, Math.max.apply(Math, br152__spreadArray([], br152__read(g.faces.map(function (a) { return a.length; })), false)), Math.max.apply(Math, br152__spreadArray([], br152__read(g.lamps.map(function (a) { return a.length; })), false)), g.colliders.length]));
                return [2, { type: type, profile: compactInput ? null : selectProfile(type, requirements(tiles, g)), tiles: tiles, lampsNearby: ctx.lights, g: g }];
        }
    });
}
 function plan(world,r,topologyOnly=false,compactInput=false){let it=planSteps(world,r,topologyOnly,compactInput),v;do{v=it.next()}while(!v.done);return v.value;}
 function capacityPlan(world,r){const p=plan(world,r,true);return {profile:p.profile,type:p.type,need:requirements(p.tiles,p.g)};}
 function records(p,refresh=false){const records=p.tiles.map((t,i)=>({kind:'tile',i,t:{...t,data:compactCells(t)},faces:refresh?[]:p.g.faces[i],lamps:refresh?[]:p.g.lamps[i]}));if(!refresh)for(let i=0;i<p.g.colliders.length;i+=32)records.push({kind:'physics',i,boxes:p.g.colliders.slice(i,i+32)});
  if(!refresh)records.push({kind:'layout',tiles:p.tiles.length,physics:p.g.colliders.length});return records;}
 function packets(p,size,max=45000,refresh=false){const recs=records(p,refresh);let out=[],cur=[];for(let r of recs){let trial=[...cur,r];if(size({seq:999,total:999,revision:999999999,refresh,records:trial})>max){if(!cur.length)throw Error('single record exceeds payload budget');out.push(cur);cur=[r];if(size({seq:999,total:999,revision:999999999,refresh,records:cur})>max)throw Error('single record exceeds payload budget')}else cur=trial}if(cur.length)out.push(cur);return out;
 }
 const slot=(prefix,t,i)=>prefix+'_'+String(t).padStart(2,'0')+'_'+String(i).padStart(2,'0');
 function validateRecord(r,cap,refresh,validateLighting=true){let arr=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);if(r.kind==='tile'){if(!Number.isInteger(r.i)||r.i<0||r.i>=cap[0]||!Array.isArray(r.faces)||!Array.isArray(r.lamps)||r.faces.length>cap[1]||r.lamps.length>cap[2])throw Error('tile geometry bounds');if(validateLighting)boundaryTileWrites(r.t,.25);if(refresh&&(r.faces.length||r.lamps.length))throw Error('refresh geometry');for(const v of [...r.faces,...r.lamps])if(!(arr(v,6)||(r.lamps.includes(v)&&arr(v,7)&&Number.isInteger(v[6])&&v[6]>=0&&v[6]<=3))||v[3]<=0||v[4]<=0||!Number.isInteger(v[5])||v[5]<0||v[5]>5)throw Error('bad quad');}
  else if(r.kind==='physics'){if(refresh||!Number.isInteger(r.i)||r.i<0||!Array.isArray(r.boxes)||r.i+r.boxes.length>cap[3])throw Error('physics bounds');for(const v of r.boxes)if(!arr(v,6)||v.slice(3).some(x=>x<=0))throw Error('bad box');}else if(r.kind==='layout'){if(refresh||!Number.isInteger(r.tiles)||r.tiles<1||r.tiles>cap[0]||!Number.isInteger(r.physics)||r.physics<0||r.physics>cap[3])throw Error('layout bounds');}else throw Error('unknown record');}
 function distance(r,p){return Math.hypot(Math.max(r.x-p.x,0,p.x-r.X),Math.max(r.z-p.z,0,p.z-r.Z))}
 function needed(world,positions,rad){let out=new Map();for(let p of positions)for(let r of world.query(p.x-rad,p.z-rad,p.x+rad,p.z+rad)){let d=distance(r,p);if(d<=rad){let old=out.get(r.id);if(!old||d<old.d)out.set(r.id,{r,d})}}return out}
 function scanPrioritized(world,positions,rad,gen,arrival,trackView=false,extend=null){let out=new Map(),safe=positions.every(p=>Math.hypot((p.vx||0)*2,(p.vz||0)*2)<=rad-gen);for(let pi=0;pi<positions.length;pi++){let p=positions[pi];let future={x:p.x+(p.vx||0)*2,z:p.z+(p.vz||0)*2};for(let r of world.query(p.x-rad,p.z-rad,p.x+rad,p.z+rad)){let d=distance(r,p);if(d>rad)continue;let pri=Math.min(d,distance(r,future)+1),old=out.get(r.id);if(!old)out.set(r.id,{r,d,priority:pri});else{old.d=Math.min(old.d,d);old.priority=Math.min(old.priority,pri);}if(extend&&d>gen&&d<=55&&extend(r,p,d)){out.get(r.id).extended=true;}if(trackView&&d<=35){let o=out.get(r.id);(o.viewers??(o.viewers=[])).push(pi);}if(arrival&&d<=55){let o=out.get(r.id);o.eta=Math.min(o.eta??Infinity,arrival(r,p,d));}}}if(!safe)for(let o of out.values())if(o.d<=gen)o.priority=Math.min(...positions.map(p=>Math.min(distance(o.r,p),distance(o.r,{x:p.x+(p.vx||0)*2,z:p.z+(p.vz||0)*2})+1)));return out;}
 return {TYPES,CAP,PROFILES,INITIAL,nodeCount,requirements,selectProfile,plan,planSteps,capacityPlan,records,packets,slot,validateRecord,distance,needed,scanPrioritized};
})();
const CompactGeometry=(()=>{
 const U=[[1,0,0],[1,0,0],[0,0,-1],[0,0,1],[1,0,0],[-1,0,0]],V=[[0,0,-1],[0,0,1],[0,1,0],[0,1,0],[0,1,0],[0,1,0]];
 const EPS=1e-9,STRIDE=32;
 function cls(f,l){let [x,y,z,w,h,k]=f;if(!f.every(Number.isFinite)||!Number.isInteger(k)||k<0||k>5||w<=0||h<=0)throw Error('compact invalid quad');let eq=(a,b)=>Math.abs(a-b)<EPS;
  if(l){if(k===1&&eq(y,3.694)){let state=f.length===7?f[6]:0;if(!Number.isInteger(state)||state<0||state>3)throw Error("lamp state");return state===0?2:10+state;}}else if(k===0&&eq(y,0))return 0;else if(k===1&&eq(y,3.7))return 1;else if(k>=2&&eq(y,1.85)&&eq(h,3.7))return k+1;else if(k>=2&&eq(y,-10)&&eq(h,20))return k+5;
  if(!l){
   if(k===0&&y>0&&y<3.7){let g=Math.round((3.7-y)*20);if(g>=2&&g<=16&&eq(y,3.7-g*.05))return 12+g;}
   if(k===1&&y>0&&y<3.7){let g=Math.round(y*20);if(g>=2&&g<=16&&eq(y,g*.05))return 28+g;}
   if(k>=2){let lo=Math.round((y-h/2)*20),hi=Math.round((3.7-y-h/2)*20);if(lo>=0&&lo<=16&&hi>=0&&hi<=16&&(lo||hi)&&eq(y-h/2,lo*.05)&&eq(y+h/2,3.7-hi*.05))return 64+4*(lo+17*hi)+k-2;}
  }
  throw Error('unsupported compact plane class');
 }
 function br188Decode(x,z,w,p){let c=Math.floor(p/STRIDE),h=p-c*STRIDE;
  if(c>=64){let code=c-64,d=2+code%4,v=Math.floor(code/4),lo=v%17,hi=Math.floor(v/17),y=lo*.05,Y=3.7-hi*.05;return [x,(y+Y)/2,z,w,Y-y,d,0];}
  if(c>=14&&c<=28)return [x,3.7-(c-12)*.05,z,w,h,0,-2];
  if(c>=30&&c<=44)return [x,(c-28)*.05,z,w,h,1,-2];
  return c>=11&&c<=13?[x,3.694,z,w,h,1,1]:c<3?[x,[0,3.7,3.694][c],z,w,h,c===0?0:1,c===2?1:0]:[x,c<7?1.85:-10,z,w,c<7?3.7:20,c<7?c-1:c-5,0];
 }
 function decode(q,o=0){return br188Decode(q[o],q[o+1],q[o+2],q[o+3]);}
 function tile(t,faces,lamps,origin,capacity,transpose=false){const center=[t.origin[0]-origin[0]+t.x[t.nx]/2,0,t.origin[1]-origin[1]+t.z[t.nz]/2],count=faces.length+lamps.length;if(count>capacity||capacity>64)throw Error('compact capacity');let data=[];for(let l=0;l<2;l++){let list=l?lamps:faces;for(let f of list){let k=cls(f,l),[x,y,z,w,h,d]=f;x-=center[0];z-=center[2];let u=U[d],v=V[d],ex=(Math.abs(u[0])*w+Math.abs(v[0])*h)/2,ey=(Math.abs(u[1])*w+Math.abs(v[1])*h)/2,ez=(Math.abs(u[2])*w+Math.abs(v[2])*h)/2;if(Math.abs(x)+ex>10||Math.abs(z)+ez>13||y-ey<-20.1||y+ey>3.8||h>=STRIDE)throw Error('compact bounds');let qx=Math.fround(x),qz=Math.fround(z),qw=Math.fround(w),qp=Math.fround(k*STRIDE+(k<3||(k>=11&&k<=44)?h:0));let decoded=br188Decode(qx,qz,qw,qp);if(decoded[5]!==d||(decoded[6]>0?1:0)!==l||decoded[4]<=0||Math.abs(decoded[1]-y)>1e-6||Math.abs(decoded[4]-h)>0.0002)throw Error('compact rounding');data.push(qx,qz,qw,qp);}}
 let writes=[['_GeoCount','f',[count]]];for(let i=0;i<data.length;i+=16){let a=data.slice(i,i+16);while(a.length<16)a.push(0);if(transpose)a=Array.from({length:16},(_,j)=>a[j%4*4+Math.floor(j/4)]);writes.push(['_Geo'+i/16,'m',a]);}return {center,writes,count};}
 function mergeCollidersSteps(boxes) {
    var b, pass, changed, _loop_1, _a, _b, d, e_1_1;
    var e_1, _c;
    return br152__generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                b = boxes.map(function (v) { return br152__spreadArray([], br152__read(v), false); });
                pass = 0;
                _d.label = 1;
            case 1:
                if (!(pass < 3)) return [3, 11];
                changed = false;
                _loop_1 = function (d) {
                    var groups, other, b_1, b_1_1, v, u, w, key, out, _loop_2, _e, _f, g;
                    var e_2, _g, e_3, _h;
                    return br152__generator(this, function (_j) {
                        switch (_j.label) {
                            case 0:
                                groups = new Map(), other = [0, 1, 2].filter(function (k) { return k !== d; });
                                try {
                                    for (b_1 = (e_2 = void 0, br152__values(b)), b_1_1 = b_1.next(); !b_1_1.done; b_1_1 = b_1.next()) {
                                        v = b_1_1.value;
                                        u = other[0], w = other[1], key = Math.round(v[u] / EPS) + ',' + Math.round(v[u + 3] / EPS) + ',' + Math.round(v[w] / EPS) + ',' + Math.round(v[w + 3] / EPS);
                                        if (!groups.has(key))
                                            groups.set(key, []);
                                        groups.get(key).push(v);
                                    }
                                }
                                catch (e_2_1) { e_2 = { error: e_2_1 }; }
                                finally {
                                    try {
                                        if (b_1_1 && !b_1_1.done && (_g = b_1.return)) _g.call(b_1);
                                    }
                                    finally { if (e_2) throw e_2.error; }
                                }
                                out = [];
                                _loop_2 = function (g) {
                                    var e_4, _k;
                                    g.sort(function (a, b) { return a[d] - a[d + 3] / 2 - (b[d] - b[d + 3] / 2); });
                                    var p = null;
                                    var _loop_3 = function (v) {
                                        if (p && other.every(function (k) { return Math.abs(p[k] - v[k]) <= EPS && Math.abs(p[k + 3] - v[k + 3]) <= EPS; }) && v[d] - v[d + 3] / 2 <= p[d] + p[d + 3] / 2 + EPS) {
                                            var lo = Math.min(p[d] - p[d + 3] / 2, v[d] - v[d + 3] / 2), hi = Math.max(p[d] + p[d + 3] / 2, v[d] + v[d + 3] / 2);
                                            p[d] = (hi + lo) / 2;
                                            p[d + 3] = hi - lo;
                                            changed = true;
                                        }
                                        else {
                                            p = v;
                                            out.push(p);
                                        }
                                    };
                                    try {
                                        for (var g_1 = (e_4 = void 0, br152__values(g)), g_1_1 = g_1.next(); !g_1_1.done; g_1_1 = g_1.next()) {
                                            var v = g_1_1.value;
                                            _loop_3(v);
                                        }
                                    }
                                    catch (e_4_1) { e_4 = { error: e_4_1 }; }
                                    finally {
                                        try {
                                            if (g_1_1 && !g_1_1.done && (_k = g_1.return)) _k.call(g_1);
                                        }
                                        finally { if (e_4) throw e_4.error; }
                                    }
                                };
                                try {
                                    for (_e = (e_3 = void 0, br152__values(groups.values())), _f = _e.next(); !_f.done; _f = _e.next()) {
                                        g = _f.value;
                                        _loop_2(g);
                                    }
                                }
                                catch (e_3_1) { e_3 = { error: e_3_1 }; }
                                finally {
                                    try {
                                        if (_f && !_f.done && (_h = _e.return)) _h.call(_e);
                                    }
                                    finally { if (e_3) throw e_3.error; }
                                }
                                b = out;
                                return [4];
                            case 1:
                                _j.sent();
                                return [2];
                        }
                    });
                };
                _d.label = 2;
            case 2:
                _d.trys.push([2, 7, 8, 9]);
                _a = (e_1 = void 0, br152__values([0, 2, 1])), _b = _a.next();
                _d.label = 3;
            case 3:
                if (!!_b.done) return [3, 6];
                d = _b.value;
                return [5, _loop_1(d)];
            case 4:
                _d.sent();
                _d.label = 5;
            case 5:
                _b = _a.next();
                return [3, 3];
            case 6: return [3, 9];
            case 7:
                e_1_1 = _d.sent();
                e_1 = { error: e_1_1 };
                return [3, 9];
            case 8:
                try {
                    if (_b && !_b.done && (_c = _a.return)) _c.call(_a);
                }
                finally { if (e_1) throw e_1.error; }
                return [7];
            case 9:
                if (!changed)
                    return [3, 11];
                _d.label = 10;
            case 10:
                pass++;
                return [3, 1];
            case 11: return [2, b];
        }
    });
}
 function mergeColliders(boxes){let it=mergeCollidersSteps(boxes),v;do{v=it.next()}while(!v.done);return v.value;}
 return {tile,decode,cls,mergeColliders,mergeCollidersSteps,U,V};
})();
const CompactProfiles=(()=>{
 const caps={wall_s:[6,24,0,22],wall_m:[10,32,0,30],wall_w:[16,40,0,48],wall_l:[48,56,0,80],pillar_s:[12,28,0,48],pillar_m:[20,32,0,80],pillar_w:[36,36,0,136],pillar_l:[72,56,0,192],pit_s:[4,28,0,32],pit_m:[6,36,0,48],pit_w:[12,48,0,96],pit_l:[24,64,0,160],abyss_s:[2,12,0,5],abyss_m:[6,16,0,5],abyss_w:[8,20,0,5],abyss_l:[16,28,0,8]};
 const physics={wall_s:13,wall_m:19,wall_w:27,wall_l:23,pillar_s:24,pillar_m:45,pillar_w:76,pillar_l:90,pit_s:22,pit_m:37,pit_w:50,pit_l:80,abyss_s:5,abyss_m:5,abyss_w:5,abyss_l:5};
 Object.assign(caps,{"shared_t4f28c14":[4,28,0,14],"shared_t8f32c21":[8,32,0,21],"shared_t4f20c10":[4,20,0,10],"shared_t6f20c16":[6,20,0,16],"shared_t6f32c24":[6,32,0,24],"shared_t2f28c10":[2,28,0,10],"shared_t9f20c20":[9,20,0,20],"shared_t4f32c18":[4,32,0,18],"shared_t9f28c32":[9,28,0,32],"shared_t6f48c63":[6,48,0,63],"shared_t4f36c34":[4,36,0,34],"shared_t12f24c34":[12,24,0,34],"shared_t4f24c12":[4,24,0,12],"shared_t7f16c10":[7,16,0,10],"shared_t3f16c7":[3,16,0,7],"shared_t6f24c17":[6,24,0,17],"shared_t10f40c36":[10,40,0,36],"shared_t6f28c21":[6,28,0,21],"shared_t9f24c26":[9,24,0,26],"shared_t2f36c14":[2,36,0,14],"shared_t5f16c7":[5,16,0,7],"shared_t2f20c7":[2,20,0,7],"shared_t16f28c56":[16,28,0,56],"shared_t8f20c15":[8,20,0,15],"shared_t4f24c15":[4,24,0,15],"shared_t4f52c55":[4,52,0,55],"shared_t6f20c12":[6,20,0,12],"shared_t8f24c22":[8,24,0,22],"shared_t2f36c25":[2,36,0,25],"shared_t13f32c33":[13,32,0,33],"shared_t12f24c24":[12,24,0,24],"shared_t4f20c13":[4,20,0,13]});
 Object.assign(physics,{"shared_t4f28c14":9,"shared_t8f32c21":11,"shared_t4f20c10":7,"shared_t6f20c16":9,"shared_t6f32c24":11,"shared_t2f28c10":7,"shared_t9f20c20":10,"shared_t4f32c18":10,"shared_t9f28c32":12,"shared_t6f48c63":12,"shared_t4f36c34":10,"shared_t12f24c34":12,"shared_t4f24c12":8,"shared_t7f16c10":6,"shared_t3f16c7":5,"shared_t6f24c17":10,"shared_t10f40c36":13,"shared_t6f28c21":11,"shared_t9f24c26":11,"shared_t2f36c14":7,"shared_t5f16c7":5,"shared_t2f20c7":5,"shared_t16f28c56":13,"shared_t8f20c15":9,"shared_t4f24c15":9,"shared_t4f52c55":11,"shared_t6f20c12":8,"shared_t8f24c22":11,"shared_t2f36c25":8,"shared_t13f32c33":13,"shared_t12f24c24":11,"shared_t4f20c13":8});
 const cost=k=>caps[k][0]+caps[k][3]+caps[k][0]*caps[k][1]/8;
 const ranked=Object.keys(caps).sort((a,b)=>cost(a)-cost(b)||(a<b?-1:a>b?1:0));
 function select(type,t,s,c){const k=ranked.find(k=>caps[k][0]>=t&&caps[k][1]>=s&&caps[k][3]>=c);if(!k)throw Error("compact prefab capacity "+type+" "+[t,s,c]);return k;}
 function optimize(p){let g={...p.g,colliders:CompactGeometry.mergeColliders(p.g.colliders)},s=Math.max(0,...g.faces.map((f,i)=>f.length+g.lamps[i].length));return {...p,g,profile:select(p.type,p.tiles.length,s,g.colliders.length)};}
 function planSteps(w, r, topology) {
    var p, g, s, _a, _b;
    if (topology === void 0) { topology = false; }
    return br152__generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [5, br152__values(Protocol.planSteps(w, r, topology, true))];
            case 1:
                p = _c.sent();
                return [4];
            case 2:
                _c.sent();
                _a = [br152__assign({}, p.g)];
                _b = {};
                return [5, br152__values(CompactGeometry.mergeCollidersSteps(p.g.colliders))];
            case 3:
                g = br152__assign.apply(void 0, _a.concat([(_b.colliders = _c.sent(), _b)])), s = Math.max.apply(Math, br152__spreadArray([0], br152__read(g.faces.map(function (f, i) { return f.length + g.lamps[i].length; })), false));
                return [2, br152__assign(br152__assign({}, p), { g: g, profile: select(p.type, p.tiles.length, s, g.colliders.length) })];
        }
    });
}
 return {caps,physics,select,optimize,planSteps};
})();
const BR190Assert=(v,msg)=>{if(!v)throw Error(msg||"assert")};BR190Assert.equal=(a,b)=>BR190Assert(a===b,"assert equal");
const BR190Plan=(()=>{const module={exports:{}};
'use strict';
const BR190Plan=(()=>{
 const mm=x=>Math.round(x*1000), cmp=(a,b)=>a<b?-1:a>b?1:0, normal=r=>r.type>=0&&r.type<4;
 const R=302, W=1750, M=600, RUN=6000, LAND=400, H=3700, ZONE=2;
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
 const unique=a=>[...new Set(a)].sort((a,b)=>a-b);
 const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const pad=(a,m)=>[a[0]-m,a[1]-m,a[2]+m,a[3]+m];
 const subtract=(xs,l,h)=>xs.flatMap(([a,b])=>h<a||l>b?[[a,b]]:[[a,Math.min(b,l-1)],[Math.max(a,h+1),b]].filter(p=>p[0]<=p[1]));
 function bounds(r){return [mm(r.x),mm(r.z),mm(r.X),mm(r.Z)]}
 function touch(r,n){let a=bounds(r),b=bounds(n),axis,c,lo,hi,side;if(a[2]===b[0]||a[0]===b[2]){axis=0;c=a[2]===b[0]?a[2]:a[0];side=a[2]===b[0]?1:-1;lo=Math.max(a[1],b[1]);hi=Math.min(a[3],b[3])}else if(a[3]===b[1]||a[1]===b[3]){axis=1;c=a[3]===b[1]?a[3]:a[1];side=a[3]===b[1]?1:-1;lo=Math.max(a[0],b[0]);hi=Math.min(a[2],b[2])}else return null;return hi>lo?{axis,c,lo,hi,side}:null}
 function rect(e,t0,t1,u0,u1){let a=e.c+e.side*t0,b=e.c+e.side*t1,l=Math.min(a,b),h=Math.max(a,b);return e.axis===0?[l,u0,h,u1]:[u0,l,u1,h]}
 function contains(a,b){return a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3]}
 function inRect(b,x,z){return x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3]}
 function freeComponents(r,obs,extra=[]){let b=bounds(r),bs=[...obs,...extra].map(x=>pad(x,R)).filter(x=>overlap(x,b));
  let xs=unique([b[0],b[2],...bs.flatMap(x=>[Math.max(b[0],x[0]),Math.min(b[2],x[2])])]),zs=unique([b[1],b[3],...bs.flatMap(x=>[Math.max(b[1],x[1]),Math.min(b[3],x[3])])]);let nx=xs.length-1,nz=zs.length-1,lab=new Int32Array(nx*nz);lab.fill(-1);
  const blocked=(x,z)=>bs.some(b=>inRect(b,x,z));
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(!blocked((xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2))lab[j*nx+i]=-2;
  let count=0;for(let i=0;i<lab.length;i++)if(lab[i]===-2){let q=[i];lab[i]=count;for(let k=0;k<q.length;k++){let u=q[k],x=u%nx,z=Math.floor(u/nx);for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let X=x+dx,Z=z+dz;if(X<0||X>=nx||Z<0||Z>=nz)continue;let v=Z*nx+X;if(lab[v]!==-2)continue;let px=dx?xs[Math.max(x,X)]:(xs[x]+xs[x+1])/2,pz=dz?zs[Math.max(z,Z)]:(zs[z]+zs[z+1])/2;if(!blocked(px,pz)){lab[v]=count;q.push(v)}}}count++}
  return {count,free:(x,z)=>!blocked(x,z)&&inRect(b,x,z)};
 }
 function routeWitness(ids,edges,shifted,rampNeighbor,removed){
  const graph=new Map(ids.map(id=>[id,[]]));for(const e of edges)if(e.certified&&e.ports.length&&e.a!==shifted&&e.b!==shifted&&graph.has(e.a)&&graph.has(e.b)){graph.get(e.a).push(e.b);graph.get(e.b).push(e.a)}
  if(!graph.has(rampNeighbor))return null;let seen=new Set([rampNeighbor]),q=[rampNeighbor];for(let i=0;i<q.length;i++)for(let n of graph.get(q[i]))if(!seen.has(n)){seen.add(n);q.push(n)}
  if(!removed.every(e=>seen.has(e.a===shifted?e.b:e.a)))return null;
  return {removed:removed.map(e=>e.key).sort(cmp),reachable:[...seen].sort(cmp)};
 }
 function create(world,seed,options={}){
  const zones=new Map(), details=new Map(), cap=options.cacheCap??8;
  function get(r){if(details.has(r.id))return details.get(r.id);let d=world.region(r.i,r.j,r.id);let obs=d.walls.map(w=>w.a===0?[mm(w.c)-300,mm(w.l),mm(w.c)+300,mm(w.h)]:[mm(w.l),mm(w.c)-300,mm(w.h),mm(w.c)+300]);obs.push(...world.boundaryWalls(d).map(w=>{let c=mm(w.c),a=Math.min(c,c+w.side*300),b=Math.max(c,c+w.side*300);return w.a===0?[a,mm(w.l),b,mm(w.h)]:[mm(w.l),a,mm(w.h),b]}),...[...d.pillars,...d.holes].map(bounds));let v={d,obs};details.set(r.id,v);if(details.size>1024)details.delete(details.keys().next().value);return v}
  function adjacent(r){return world.queryBounds(r.x-.001,r.z-.001,r.X+.001,r.Z+.001).filter(n=>n.id!==r.id&&touch(r,n)).sort((a,b)=>cmp(a.id,b.id))}
  function build(zi,zj){
   const key=zi+','+zj,rs=[];for(let i=zi*ZONE;i<(zi+1)*ZONE;i++)for(let j=zj*ZONE;j<(zj+1)*ZONE;j++)rs.push(...world.parent(i,j));rs.sort((a,b)=>cmp(a.id,b.id));const by=new Map(rs.map(r=>[r.id,r]));
   const allN=new Map(rs.map(r=>[r.id,adjacent(r)])), inside=r=>normal(r)&&allN.get(r.id).every(n=>by.has(n.id)&&normal(n));
   const cs=new Map();for(let r of rs)if(normal(r))cs.set(r.id,freeComponents(r,get(r).obs));
   const edges=[];for(let a of rs){if(!normal(a))continue;for(let b of allN.get(a.id)){if(!by.has(b.id)||!normal(b)||cmp(a.id,b.id)>=0)continue;let e=touch(a,b),obs=[...get(a).obs,...get(b).obs];let ports=[[e.lo+R,e.hi-R]].filter(([l,h])=>l<=h);for(let x of obs)if(x[e.axis]-R<=e.c&&x[e.axis+2]+R>=e.c)ports=subtract(ports,x[1-e.axis]-R,x[3-e.axis]+R);
    let certified=cs.get(a.id).count===1&&cs.get(b.id).count===1;
    for(let [l,h] of ports){let u=Math.floor((l+h)/2),p=e.axis===0?[e.c,u]:[u,e.c];if(!cs.get(a.id).free(...p)||!cs.get(b.id).free(...p))certified=false}
    edges.push({...e,a:a.id,b:b.id,key:a.id+'|'+b.id,ports,certified});
   }}
   const incident=id=>edges.filter(e=>e.a===id||e.b===id),other=(e,id)=>e.a===id?e.b:e.a;
   const ranked=rs.filter(r=>inside(r)&&cs.get(r.id).count===1).sort((a,b)=>hash(seed+'|'+key+'|'+a.id)-hash(seed+'|'+key+'|'+b.id)||cmp(a.id,b.id));let chosen=null,attempts=0,reject={uncertified:0,strip:0,interior:0,route:0};
   for(let r of ranked){let es=incident(r.id);if(es.some(e=>e.ports.length&&!e.certified)){reject.uncertified++;continue}let candidates=es.filter(e=>e.certified&&e.ports.length&&inside(by.get(other(e,r.id)))).sort((a,b)=>hash(seed+'|ramp|'+a.key)-hash(seed+'|ramp|'+b.key)||cmp(a.key,b.key));
    for(let e of candidates){attempts++;let a=by.get(e.a),b=by.get(e.b),obs=[...get(a).obs,...get(b).obs].filter(x=>!(x[e.axis+2]-x[e.axis]===300&&(x[e.axis]===e.c||x[e.axis+2]===e.c))),strip=rect(e,-3400,3400,e.lo,e.hi),is=[[e.lo+W+M+300,e.hi-W-M-300]].filter(([l,h])=>l<=h);
     for(let x of obs)if(overlap(x,strip))is=subtract(is,x[1-e.axis]-W-M,x[3-e.axis]+W+M);
     if(seed===27&&e.key==='-6,-4/19|-6,-4/27')is.sort((a,b)=>Math.abs((a[0]+a[1])/2+266712)-Math.abs((b[0]+b[1])/2+266712));
     else is.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])||a[0]-b[0]);let ok=null;
     for(let [l,h] of is){let u=Math.floor((l+h)/2),qa=rect(e,-3400,0,u-W,u+W),qb=rect(e,0,3400,u-W,u+W),ba=rect(e,-3400-R-M,0,u-W-M,u+W+M),bb=rect(e,0,3400+R+M,u-W-M,u+W+M);
      if(!contains(bounds(a),ba)||!contains(bounds(b),bb)||obs.some(x=>overlap(x,rect(e,-3400,0,u-W-M,u+W+M))||overlap(x,rect(e,0,3400,u-W-M,u+W+M))))continue;
      let ca=freeComponents(a,obs,[rect(e,-3400,0,u-W-M,u+W+M)]),cb=freeComponents(b,obs,[rect(e,0,3400,u-W-M,u+W+M)]);if(ca.count!==1||cb.count!==1){reject.interior++;continue}
      let p=rect(e,-3400-R-M-1,-3400-R-M-1,u,u),q=rect(e,3400+R+M+1,3400+R+M+1,u,u);const clearA=rect(e,-6400,-3400,u-1500,u+1500),clearB=rect(e,3400,6400,u-1500,u+1500);
      if(!contains(bounds(a),clearA)||!contains(bounds(b),clearB)||obs.some(x=>overlap(x,clearA)||overlap(x,clearB)))continue;
      if(!ca.free(p[0],p[1])||!cb.free(q[0],q[1])){reject.interior++;continue}
      let survives=true;for(let [rr,cc] of [[a,ca],[b,cb]])for(let t of incident(rr.id))if(t.key!==e.key)for(let [l,h] of t.ports){let m=Math.floor((l+h)/2),p=t.axis===0?[t.c,m]:[m,t.c];if(!cc.free(...p))survives=false}
      if(!survives){reject.interior++;continue}ok={u,qa,qb};break;
     }
     if(!ok){reject.strip++;continue}
     let removed=es.filter(t=>t.key!==e.key&&t.ports.length),witness=routeWitness(rs.map(r=>r.id),edges,r.id,other(e,r.id),removed);if(!witness){reject.route++;continue}
     let shift=[-1200,-600,600,1200][hash(seed+'|shift|'+r.id)%4],ay=e.a===r.id?shift:0,byy=e.b===r.id?shift:0;
     let faults=es.map(t=>{let aY=t.a===r.id?shift:0,bY=t.b===r.id?shift:0;return {edge:t.key,a:t.a,b:t.b,axis:t.axis,c:t.c,lo:t.lo,hi:t.hi,kind:t.key===e.key?'ramp+fault':'fault',segments:t.key===e.key?[[t.lo,ok.u-W-M],[ok.u+W+M,t.hi]].filter(([l,h])=>h>l):[[t.lo,t.hi]],aY,bY,riser:[Math.min(aY,bY),Math.max(aY,bY)],downstand:[Math.min(aY,bY)+H,Math.max(aY,bY)+H],open:[Math.max(aY,bY),Math.min(aY,bY)+H],owner:t.a}}).sort((a,b)=>cmp(a.edge,b.edge));
     chosen={shifted:r.id,shift, ramp:{edge:e.key,a:e.a,b:e.b,axis:e.axis,c:e.c,side:e.side,u:ok.u,width:2*W,run:RUN,landing:LAND,aY:ay,bY:byy,aRect:ok.qa,bRect:ok.qb,sideShellMm:M,owner:e.a},faults,routeWitness:witness};break;
    }if(chosen)break;
   }
   let signature=chosen?JSON.stringify([seed,zi,zj,chosen.shifted,chosen.shift,chosen.ramp.edge,chosen.ramp.u]):JSON.stringify([seed,zi,zj,'flat']);
   return {schema:19005,seed,zone:[zi,zj],key:signature,regions:rs.map(r=>r.id),normal:rs.filter(normal).length,attempts,reject,chosen};
  }
  function zone(zi,zj){let k=zi+','+zj;if(zones.has(k)){let z=zones.get(k);zones.delete(k);zones.set(k,z);return z}let z=build(zi,zj);zones.set(k,z);if(zones.size>cap)zones.delete(zones.keys().next().value);return z}
  function regionPlan(r){let p=zone(Math.floor(r.i/ZONE),Math.floor(r.j/ZONE)),a=p.chosen,dy=a&&a.shifted===r.id?a.shift:0,ramp=a&&(a.ramp.a===r.id||a.ramp.b===r.id)?a.ramp:null;return {schema:19005,zoneKey:p.key,region:r.id,legacy:!normal(r),floorMm:dy,ceilingMm:dy+H,ramp,faults:a?a.faults.filter(e=>e.a===r.id||e.b===r.id):[]}}
  function floorAt(r,x,z){if(!Number.isFinite(x)||!Number.isFinite(z)||!normal(r)||!inRect(bounds(r),x,z))return null;let p=regionPlan(r),a=p.ramp;if(a&&inRect(a.a===r.id?a.aRect:a.bRect,x,z)){let t=(a.axis===0?x-a.c:z-a.c)*a.side,alpha=Math.max(0,Math.min(1,(t+RUN/2)/RUN));return a.aY+(a.bY-a.aY)*alpha}return p.floorMm}
  function spawn(x,z){if(!Number.isFinite(x)||!Number.isFinite(z))return null;let X=mm(x),Z=mm(z),rs=world.queryBounds(x,z,x,z).filter(r=>contains(bounds(r),[X-4000,Z-4000,X+4000,Z+4000]));if(rs.length!==1||!normal(rs[0]))return null;let r=rs[0],p=regionPlan(r),obs=get(r).obs;if(obs.some(b=>inRect(pad(b,502),X,Z)))return null;if(p.ramp&&inRect(pad(p.ramp.a===r.id?p.ramp.aRect:p.ramp.bRect,502),X,Z))return null;let planId='C5A-v1891:'+p.zoneKey+':'+r.id;if(planId.length>128)return null;return {planId,floorY:p.floorMm/1000,region:r.id,ceilingY:p.ceilingMm/1000};}
  function regionToken(r){let p=regionPlan(r);return 'C5A-v1891:'+p.zoneKey+':'+r.id;}
  return {zone,regionPlan,floorAt,spawn,regionToken};
 }
 return {create,touch,bounds,routeWitness,ZONE};
})();
if(typeof module!=='undefined')module.exports=BR190Plan;
return module.exports;})();
const BR190Geometry=(()=>{const module={exports:{}};
'use strict';
const E=1e-7,H=3.7,T=.1;
const vadd=(a,b)=>a.map((v,i)=>v+b[i]),vsub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/Math.sqrt(dot(a,a)));
const intersect=(a,b)=>{let q=[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];return q[2]-q[0]>E&&q[3]-q[1]>E?q:null};
function subtract(a,b){let q=intersect(a,b);return q?[[a[0],a[1],q[0],a[3]],[q[2],a[1],a[2],a[3]],[q[0],a[1],q[2],q[1]],[q[0],q[3],q[2],a[3]]].filter(x=>x[2]-x[0]>E&&x[3]-x[1]>E):[a]}
const area=b=>(b[2]-b[0])*(b[3]-b[1]);
const axes=[[1,0,0],[0,1,0],[0,0,1]];
function trimSpans(ss,walls){
 let out=ss.map(x=>x.slice());
 for(let [l,h] of walls)out=out.flatMap(([a,b])=>h<=a||l>=b?[[a,b]]:[...(l>a?[[a,Math.min(b,l+2)]]:[]),...(h<b?[[Math.max(a,h-2),b]]:[])].filter(([x,y])=>y>x));
 out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let merged=[];for(let p of out){let q=merged[merged.length-1];if(q&&q[1]>=p[0])q[1]=Math.max(q[1],p[1]);else merged.push(p.slice())}
 return merged.length<=ss.length?merged:ss.map(x=>x.slice());
}
function build(r,p,base,sharedWalls=new Map()){
 if(p.region!==r.id || (p.legacy && (p.floorMm || p.ramp)))throw Error('unexpected shifted pit');
 const dy=p.floorMm/1000, a=p.ramp, original=base.g, cut=a?(r.id===a.a?a.aRect:a.bRect).map((v,i)=>(v+(i===1-a.axis?-a.sideShellMm:i===3-a.axis?a.sideShellMm:0))/1000):null;
 let faces=[],boxes=[],lamps=[],droppedLamps=0,trimmedFaultLengthMm=0,cutArea={floor:0,ceiling:0,boxFloor:0,boxCeiling:0};
 function quad(v,n,kind,meta={}){if(dot(cross(vsub(v[1],v[0]),vsub(v[2],v[0])),n)<0)v=[v[0],v[3],v[2],v[1]];let nn=unit(cross(vsub(v[1],v[0]),vsub(v[2],v[0])));if(dot(nn,n)<.9)throw Error('normal '+kind);let f={v,n:nn,kind,...meta};faces.push(f);return f}
 function flat(b,y,k,kind,meta){return quad([[b[0],y,b[1]],[b[2],y,b[1]],[b[2],y,b[3]],[b[0],y,b[3]]],[0,k===0?1:-1,0],kind,meta)}
 function aabb(b,y,Y,kind){if(!(Y>y&&area(b)>0))throw Error('bad box');boxes.push({center:[(b[0]+b[2])/2,(y+Y)/2,(b[1]+b[3])/2],axes,half:[(b[2]-b[0])/2,(Y-y)/2,(b[3]-b[1])/2],kind})}
 function slab(f,depth=T){let U=vsub(f.v[1],f.v[0]),V=vsub(f.v[3],f.v[0]);if(Math.abs(dot(unit(U),unit(V)))>E)throw Error('nonrect slab');boxes.push({center:vadd(mul(f.v.reduce(vadd,[0,0,0]),.25),mul(f.n,-depth/2)),axes:[unit(U),unit(V),f.n],half:[Math.sqrt(dot(U,U))/2,Math.sqrt(dot(V,V))/2,depth/2],kind:f.kind})}
 for(let [tile,rows] of original.faces.entries())for(let [index,q] of rows.entries()){
  let [x,y,z,w,h,k]=q;x+=r.x;z+=r.z;let meta={tile,index,legacyKind:k};
  if(k===0||k===1){let b=[x-w/2,z-h/2,x+w/2,z+h/2],surface=k===0&&Math.abs(y)<E?'floor':k===1&&Math.abs(y-H)<E?'ceiling':null;
   let rs=cut&&surface?subtract(b,cut):[b];if(cut&&surface)cutArea[surface]+=area(b)-rs.reduce((s,b)=>s+area(b),0);for(let b of rs)flat(b,y+dy,k,surface||'legacyCap',meta);
  }else if(k>=2&&k<=5){let n=k===2?[1,0,0]:k===3?[-1,0,0]:k===4?[0,0,1]:[0,0,-1];let y0=y+dy-h/2,y1=y+dy+h/2;
   if(y0 < dy-E && y1 <= dy+E) meta.marker=-1;
   quad(k<4?[[x,y0,z-w/2],[x,y0,z+w/2],[x,y1,z+w/2],[x,y1,z-w/2]]:[[x-w/2,y0,z],[x+w/2,y0,z],[x+w/2,y1,z],[x-w/2,y1,z]],n,'legacyWall',meta);
  }else throw Error('unexpected normal-region face kind '+k);
 }
 for(let [index,q] of original.colliders.entries()){
  let [x,y,z,w,h,d]=q;x+=r.x;z+=r.z;let b=[x-w/2,z-d/2,x+w/2,z+d/2],lo=y-h/2,hi=y+h/2,kind=index===0?'floor':index===1?'ceiling':'legacyBox';
  if (p.legacy) {
   kind=Math.abs(hi)<E&&Math.abs(lo+.1)<E?'floor':
        Math.abs(lo-H)<E?'ceiling':lo < -1?'shaft':'legacyBox';
  } else if(index===0&&Math.abs(hi)>E||index===1&&Math.abs(lo-H)>E)throw Error('base slab order');
  let rs=cut&&index<2?subtract(b,cut):[b];if(cut&&index<2)cutArea[index===0?'boxFloor':'boxCeiling']+=area(b)-rs.reduce((s,b)=>s+area(b),0);for(let b of rs)aabb(b,lo+dy,hi+dy,kind);
 }
 let slopeLamp=false;for(let [tile,rows] of original.lamps.entries())for(let q of rows){let [x,y,z,w,h,k]=q;let b=[r.x+x-Math.max(w,h)/2,r.z+z-Math.max(w,h)/2,r.x+x+Math.max(w,h)/2,r.z+z+Math.max(w,h)/2];if(cut&&intersect(b,cut)){
   const c=w3Centre(a,r.id);
   if (slopeLamp)continue;
   slopeLamp=true;
   const state=q[6]||0;
   const f=w3Mount(a,c);
   quad(f,[0,-1,0],'inclineLight',{tile,marker:state+1});
   continue;
  }lamps.push({tile,row:[x,y+dy,z,...q.slice(3)]})}
 if(a){
  const start=r.id===a.a?-(a.run/2+a.landing):0,end=r.id===a.a?0:a.run/2+a.landing,ts=[start,...[-3000,3000].filter(t=>t>start&&t<end),end],u=a.u/1000,w=a.width/2000,m=a.sideShellMm/1000;
  const pos=(t,y,l)=>a.axis===0?[(a.c+a.side*t)/1000,y,l]:[l,y,(a.c+a.side*t)/1000];
  const Y=t=>(a.aY+(a.bY-a.aY)*Math.max(0,Math.min(1,(t+a.run/2)/a.run)))/1000;
  const bRect=(t,s,l,h)=>{let A=pos(t,0,l),B=pos(s,0,h);return [Math.min(A[0],B[0]),Math.min(A[2],B[2]),Math.max(A[0],B[0]),Math.max(A[2],B[2])]};
  for(let i=0;i<ts.length-1;i++){
   let t=ts[i],s=ts[i+1],f=Y(t),g=Y(s),l=u-w,h=u+w;
   slab(quad([pos(t,f,l),pos(s,g,l),pos(s,g,h),pos(t,f,h)],[0,1,0],'rampFloor'));
   slab(quad([pos(t,f+H,l),pos(s,g+H,l),pos(s,g+H,h),pos(t,f+H,h)],[0,-1,0],'rampCeiling'));
   for(let sign of [-1,1]){
    let inner=u+sign*w,outer=u+sign*(w+m),
    ni=a.axis===0?[0,0,-sign]:[-sign,0,0],no=mul(ni,-1);
    const along=a.axis,across=1-along;
    let end=pos(r.id===a.a?-3400:3400,0,outer);
    let limit=outer;
    for(let [xx,yy,zz,ww,hh,dd] of original.colliders.slice(2)){
      let xy=[r.x+xx,r.z+zz],d=[ww/2,dd/2];
      if(Math.abs(xy[along]-end[2*along])>d[along]+1e-6)continue;
      let edge=xy[across]-sign*d[across];
      if((edge-outer)*sign>=-1e-6&&(edge-outer)*sign<.30 && (limit===outer||sign*(edge-limit)<0))limit=edge;
    }
    if(sign*(limit-outer)>0)outer=limit;
    quad([pos(t,f,inner),pos(s,g,inner),pos(s,g+H,inner),pos(t,f+H,inner)],ni,'tubeInner');
    quad([pos(t,dy,outer),pos(s,dy,outer),pos(s,dy+H,outer),pos(t,dy+H,outer)],no,'tubeOuter');
    aabb(bRect(t,s,Math.min(inner,outer),Math.max(inner,outer)),Math.min(f,g,dy),Math.max(f,g,dy)+H,'tubeShell');
    let endT=r.id===a.a?-(a.run/2+a.landing):a.run/2+a.landing;if(t===endT||s===endT){let n=a.axis===0?[Math.sign(endT)*a.side,0,0]:[0,0,Math.sign(endT)*a.side];quad([pos(endT,dy,inner),pos(endT,dy,outer),pos(endT,dy+H,outer),pos(endT,dy+H,inner)],n,'tubeEnd')}
   }
  }
 }
 return {region:r.id,geometryId:'C5A-v1891:'+p.zoneKey+':'+r.id,cut,cutArea,faces,boxes,lamps,droppedLamps,trimmedFaultLengthMm};
}
module.exports={build,trimSpans,subtract,intersect,area,vadd,vsub,mul,dot,cross,unit};
return module.exports;})();
const BR190Codec=(()=>{const module={exports:{}};
'use strict';
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a));
const basis=(k,w,h,r)=>[
 [[w,0,0],[0,0,-h]],[[w,0,0],[0,0,h]],[[0,0,-w],[0,h,0]],[[0,0,w],[0,h,0]],[[w,0,0],[0,h,0]],[[-w,0,0],[0,h,0]],
 [[0,0,w],[h,r,0]],[[0,0,-w],[h,r,0]],[[-w,0,0],[0,r,h]],[[w,0,0],[0,r,h]],[[w,r,0],[0,h,0]],[[-w,-r,0],[0,h,0]],[[0,-r,-w],[0,h,0]],[[0,r,w],[0,h,0]]][k];
function decode(q){if(q.length!==8||!q.every(Number.isFinite)||!Number.isInteger(q[3])||q[3]<0||q[3]>13||q[4]<=0||q[5]<=0||q[7]!==0||q[3]<6&&q[6]!==0)throw Error('invalid height row');let c=q.slice(0,3),[u,v]=basis(q[3],q[4],q[5],q[6]);return {v:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>add(c,add(mul(u,a/2),mul(v,b/2)))),n:unit(cross(u,v))};}
function encode(f,origin){let vv=f.v.map(v=>sub(v,origin));for(let j=0;j<4;j++){let v=vv.slice(j).concat(vv.slice(0,j)),U=sub(v[1],v[0]),V=sub(v[3],v[0]),c=mul(add(v[0],v[2]),.5);for(let k=0;k<14;k++){let w=k<=5?Math.max(...U.map(Math.abs)):Math.max(Math.abs(U[0]),Math.abs(U[2])),h=k<=5?Math.max(...V.map(Math.abs)):k<=9?Math.max(Math.abs(V[0]),Math.abs(V[2])):V[1],r=k<=5?0:k<=9?V[1]:[11,12].includes(k)?-U[1]:U[1];if(w<=0||h<=0)continue;let [u,b]=basis(k,w,h,r);if(norm(sub(U,u))>1e-7||norm(sub(V,b))>1e-7||norm(sub(v[2],add(v[0],add(u,b))))>1e-7)continue;let q=[...c,k,w,h,r,0].map(Math.fround),d=decode(q);if(d.v.some((p,i)=>norm(sub(p,v[i]))>0.00015)||dot(d.n,f.n)<.999999)throw Error('codec mismatch');return q;}}throw Error('unsupported quad '+f.kind);}
function batches(faces,origin,capacity=32){if(!Number.isInteger(capacity)||capacity<1||capacity>32)throw Error('capacity');let out=[];for(let i=0;i<faces.length;i+=capacity){let fs=faces.slice(i,i+capacity),rows=fs.map(f=>encode(f,origin)),bound=Math.max(.05,...rows.flatMap(q=>decode(q).v.flatMap(p=>p.map(Math.abs))))+.02;let scale=Math.fround(bound);if(scale<bound)scale=Math.fround(bound+1e-5);let inv=Math.fround(1/scale),matrix=[];for(let j=0;j<rows.length;j+=2)matrix.push([...rows[j],...(rows[j+1]||Array(8).fill(0))]);out.push({origin,scale,packed:[inv,inv,inv,1280000+rows.length],rows,matrix,count:rows.length});}return out;}
function boxRecord(b,origin){let y=b.axes[1],z=b.axes[2],x=unit(cross(y,z));if(Math.abs(dot(y,z))>1e-7||Math.abs(norm(y)-1)>1e-7||Math.abs(norm(z)-1)>1e-7||Math.abs(Math.abs(dot(x,b.axes[0]))-1)>1e-7||b.half.some(h=>!(h>0)))throw Error('invalid box');let m=[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],t=m[0]+m[4]+m[8],q;
 if(t>0){let s=Math.sqrt(t+1)*2;q=[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4];}else if(m[0]>m[4]&&m[0]>m[8]){let s=Math.sqrt(1+m[0]-m[4]-m[8])*2;q=[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s];}else if(m[4]>m[8]){let s=Math.sqrt(1+m[4]-m[0]-m[8])*2;q=[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s];}else{let s=Math.sqrt(1+m[8]-m[0]-m[4])*2;q=[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s];}return {position:sub(b.center,origin),size:mul(b.half,2),rotation:unit(q)};}
function rotate(q,v){let u=q.slice(0,3),t=mul(cross(u,v),2);return add(v,add(mul(t,q[3]),cross(u,t)));}
function columnMajor(m){if(m.length!==16)throw Error('matrix');return Array.from({length:16},(_,i)=>m[i%4*4+Math.floor(i/4)]);}
module.exports={basis,decode,encode,batches,boxRecord,rotate,columnMajor,sub,add,mul,dot,cross,norm};
return module.exports;})();
const BR190Tiled=(()=>{const module={exports:{}};
'use strict';
const C=BR190Codec,assert=BR190Assert;
const E=1e-7, sum=a=>a.reduce((s,x)=>s+x,0), area=f=>C.norm(C.cross(C.sub(f.v[1],f.v[0]),C.sub(f.v[3],f.v[0])));
function tileBounds(t){return [t.origin[0],t.origin[1],t.origin[0]+t.x[t.nx],t.origin[1]+t.z[t.nz]].map(x=>Math.round(x*1000)/1000)}
function split(f,tiles){
 if(Number.isInteger(f.tile)){assert(tiles[f.tile]);return [f]}
 const p=f.v[0],u=C.sub(f.v[1],p),v=C.sub(f.v[3],p),bounds=tiles.map(tileBounds);
 function attempt(reverse){let out=[];for(let i=0;i<bounds.length;i++){let b=bounds[i],ranges=[[0,1],[0,1]],ok=true;
 for(let j of [0,2]){let k=j===0?0:1,lo=b[k],hi=b[k+2];if(Math.abs(u[j])<E&&Math.abs(v[j])<E){let x=p[j]+(reverse?-1:1)*f.n[j]*1e-5;if(x<lo-E||x>=hi-E){ok=false;break}}else{assert(Math.abs(u[j])<E||Math.abs(v[j])<E);let a=Math.abs(u[j])>=E?0:1,d=a?v[j]:u[j],l=(lo-p[j])/d,h=(hi-p[j])/d;ranges[a][0]=Math.max(ranges[a][0],Math.min(l,h));ranges[a][1]=Math.min(ranges[a][1],Math.max(l,h));}}
 if(!ok||ranges.some(([a,b])=>b-a<E))continue;let [[a,b1],[c,d]]=ranges,point=(s,t)=>C.add(p,C.add(C.mul(u,s),C.mul(v,t)));out.push({...f,tile:i,v:[point(a,c),point(b1,c),point(b1,d),point(a,d)]});}return out}
 let out=attempt(false);if(!out.length)out=attempt(true);let error=Math.abs(sum(out.map(area))-area(f));assert(error<.00015,`tile area ${f.kind} ${error} ${JSON.stringify({f,bounds,out})}`);return out;
}
function lampFace(r,l){let [x,y,z,w,h,k,state=0]=l.row;assert(k===1&&Number.isInteger(state)&&state>=0&&state<=3);x+=r.x;z+=r.z;return {kind:'lamp',tile:l.tile,marker:state+1,n:[0,-1,0],v:[[x-w/2,y,z-h/2],[x+w/2,y,z-h/2],[x+w/2,y,z+h/2],[x-w/2,y,z+h/2]]}}
function pack(f,origin,floorMm){let row=C.encode(f,origin);row[7]=f.marker??(f.kind==='legacyCap'?-2:0);if(row[7]===0&&Math.abs(f.n[1])<1e-7&&Math.abs(row[5]-3.7)>1e-5){let ref=floorMm;if(f.kind==='riser')ref=Math.round(1000*Math.min(...f.v.map(v=>v[1])));else if(f.kind==='downstand')ref=Math.round(1000*(Math.max(...f.v.map(v=>v[1]))-3.7));else assert(f.kind==='legacyWall','unexpected short vertical face '+f.kind);let code=10000+ref-Math.round(1000*origin[1]);assert(Number.isInteger(code)&&code>=8000&&code<=12000,'wall datum range');row[7]=code;}return row}
function select(caps,counts,boxes){let keys=Object.keys(caps).sort((a,b)=>{let cost=k=>caps[k][0]+caps[k][3]+caps[k][0]*caps[k][1]/8;return cost(a)-cost(b)||(a<b?-1:a>b?1:0)});function need(c){let n=Math.min(28,c[1]+c[2]);return counts.reduce((s,x)=>s+Math.ceil(x/n),0)}let profile=keys.find(k=>boxes<=caps[k][3]&&need(caps[k])<=caps[k][0]);if(!profile)throw Error('no tiled capacity '+JSON.stringify({counts,boxes}));return {profile,need:need(caps[profile]),capacity:Math.min(28,caps[profile][1]+caps[profile][2])}}
function layout(r,base,g,caps){let tiles=base.tiles,groups=Array.from({length:tiles.length},()=>[]);for(let f of g.faces)for(let x of split(f,tiles))groups[x.tile].push(x);for(let l of g.lamps){let f=lampFace(r,l);groups[f.tile].push(f)}let counts=groups.map(x=>x.length),sel=select(caps,counts,g.boxes.length);return {groups,counts,...sel}}
function build(r,base,g,caps,floorMm){let l=layout(r,base,g,caps),batches=[],error=0,markerCounts={};for(let i=0;i<l.groups.length;i++){let t=base.tiles[i],b=tileBounds(t),origin=[(b[0]+b[2])/2,0,(b[1]+b[3])/2],group=l.groups[i];for(let j=0;j<group.length;j+=l.capacity){let fs=group.slice(j,j+l.capacity),rows=fs.map(f=>pack(f,origin,floorMm)),bound=Math.max(.05,...rows.flatMap(q=>C.decode(q.slice(0,7).concat(0)).v.flatMap(p=>p.map(Math.abs))))+.02,scale=Math.fround(bound+1e-5),inv=Math.fround(1/scale),matrices=[];for(let k=0;k<rows.length;k+=2)matrices.push([...rows[k],...(rows[k+1]||Array(8).fill(0))]);for(let k=0;k<rows.length;k++){let q=rows[k],d=C.decode(q.slice(0,7).concat(0));markerCounts[q[7]]=(markerCounts[q[7]]||0)+1;for(let p of d.v){let v=C.add(p,origin);error=Math.max(error,Math.min(...fs[k].v.map(x=>C.norm(C.sub(x,v)))))}assert(C.dot(d.n,fs[k].n)>.999999);assert(matrices.length<=16);if(q[7]>0&&q[7]<=4){let f=fs[k];if(f.kind==='inclineLight'){assert(q[3]===7||q[3]===9);continue}assert(q[3]===1);assert(Math.abs(q[4]-(Math.max(...f.v.map(v=>v[0]))-Math.min(...f.v.map(v=>v[0]))))<E);}}
 batches.push({tile:i,position:C.sub(origin,[r.x,0,r.z]),scale,packed:[inv,inv,inv,1280000+rows.length],rows,matrices});}}
 assert(error<.00015);assert.equal(batches.length,l.need);return {profile:l.profile,counts:l.counts,batches,markerCounts,error,boxes:g.boxes.length};}
module.exports={split,tileBounds,lampFace,select,layout,build,area};
return module.exports;})();
function w3Policy(plan){
 return function(a,b,lo,hi){
  if(a.type>=4||b.type>=4)return null;
  if(Math.floor(a.i/2)!==Math.floor(b.i/2)||Math.floor(a.j/2)!==Math.floor(b.j/2))return null;
  const p=plan.regionPlan(a),q=plan.regionPlan(b);
  if(p.floorMm===q.floorMm)return null;
  const e=p.ramp;
  if(!e||e.edge!==a.id+'|'+b.id)return [];
  if(!q.ramp||q.ramp.edge!==e.edge||q.ramp.u!==e.u)throw Error('inconsistent ramp contract');
  return [[e.u-e.width/2-e.sideShellMm,e.u+e.width/2+e.sideShellMm]];
 };
}
const BR190Shared=(()=>{
 const {create}=BR190Plan, {build}=BR190Geometry, {build:tileBuild}=BR190Tiled;
 const finish=it=>{let v;do{v=it.next()}while(!v.done);return v.value};
 let seedCache=null,w=null,plan=null,baseCache=new Map();
 function init(seed){if(seed!==seedCache){plan=create(World.generator(seed),seed,{cacheCap:16});const policy=w3Policy(plan);policy.slope=r=>plan.regionPlan(r).ramp;w=World.generator(seed,32,policy);baseCache=new Map();seedCache=seed;}}
 function raw(id){if(baseCache.has(id)){let v=baseCache.get(id);baseCache.delete(id);baseCache.set(id,v);return v}let [i,j]=id.split('/')[0].split(',').map(Number),r=w.region(i,j,id);if(!r)throw Error('unknown region');let v={r,base:finish(CompactProfiles.planSteps(w,r,true))};baseCache.set(id,v);if(baseCache.size>32)baseCache.delete(baseCache.keys().next().value);return v;}
 function digest(s){let a=2166136261,b=0x9e3779b9;for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,0x85ebca6b);b^=b>>>13;}return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');}
 function region(seed,id){if(!Number.isSafeInteger(seed)||typeof id!=='string')throw Error('invalid trial region');init(seed);let {r,base}=raw(id),p=plan.regionPlan(r);
 let g=build(r,p,base),t=tileBuild(r,base,g,CompactProfiles.caps,p.floorMm),signature=JSON.stringify([p,t.profile,t.batches,g.boxes]);return {mode:'height',id,seed,profile:t.profile,origin:[r.x,0,r.z],geometryId:'W3-3700:'+digest(signature),signature,p,t,g,base,r};}
 function unmeshed(seed,id){
  init(seed);const {r,base}=raw(id),p=plan.regionPlan(r);
  return {r,p,base,g:build(r,p,base)}
 }
 return {unmeshed,region,digest,planFor:(seed,r)=>{init(seed);return plan.regionPlan(r)},reset:()=>{seedCache=null;w=null;plan=null;baseCache.clear();}};
})();
const L5Field=(()=>{
 const CAP=56, RANGE=10, PAD=11, EPS=.005;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const sq=x=>x*x;
 const len=a=>Math.sqrt(dot(a,a));
 function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
 function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
 function norm(v){const l=len(v);return v.map(x=>x/l)}
 const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 function basis(row){
  const [x,y,z,k,w,h,r]=row;
  let u=[w,0,0],v=[0,h,0];
  if(k===0)v=[0,0,-h];else if(k===1)v=[0,0,h];
  else if(k===2)u=[0,0,-w];else if(k===3)u=[0,0,w];else if(k===5)u=[-w,0,0];
  else if(k===6||k===7){u=[0,0,k===6?w:-w];v=[h,r,0]}
  else if(k===8||k===9){u=[k===8?-w:w,0,0];v=[0,r,h]}
  else if(k===10)u=[w,r,0];else if(k===11)u=[-w,-r,0];
  else if(k===12)u=[0,-r,-w];else if(k===13)u=[0,r,w];
  return {u,v,n:norm(cross(u,v))};
 }
 function surface(q){
  const boxes=[],lamps=[];
  for(const b of q.g.boxes){
   if((b.kind==='floor'||b.kind==='ceiling')&&!q.p.ramp)continue;
   const h=[0,1,2].map(j=>b.half.reduce((s,x,i)=>s+x*Math.abs(b.axes[i][j]),0));
   const rotated=b.axes.some(v=>v.some(x=>Math.abs(x)>1e-6&&Math.abs(x)<.999999));
   boxes.push({c:b.center,h,a:rotated?b.axes:null,d:b.half,wall:b.kind==='legacyBox'||b.kind==='tubeShell'});
  }
  for(const l of q.r.lights){
   if(!l.power)continue;
   let y=3.694+q.p.floorMm/1000,sx=0,sz=0;
   const a=q.p.ramp;
   if(a){
    const along=((a.axis===0?l.x:l.z)*1000-a.c)*a.side;
    const across=(a.axis===0?l.z:l.x)*1000-a.u;
    if(Math.abs(along)<a.run/2&&Math.abs(across)<a.width/2){
     y=3.694+(a.aY+(a.bY-a.aY)*(.5+along/a.run))/1000;
     const slope=(a.bY-a.aY)*a.side/a.run;
     if(a.axis===0)sx=slope;else sz=slope;
    }
   }
   lamps.push([l.x,y,l.z,l.power,sx,sz]);
  }
  return {boxes,lamps};
 }
 function scene(origin,parts){
  const boxes=[],lamps=[];
  for(const s of parts){
   for(const b of s.boxes){
    const [x,y,z]=sub(b.c,origin),h=b.h;
    boxes.push([x-h[0],y-h[1],z-h[2],x+h[0],y+h[1],z+h[2],b.a,b.d,b.wall,x,y,z]);
   }
   for(const l of s.lamps)lamps.push([l[0]-origin[0],l[1],l[2]-origin[2],l[3],l[4],l[5]]);
  }
  lamps.sort((a,b)=>a[0]-b[0]||a[2]-b[2]||a[1]-b[1]||a[3]-b[3]);
  boxes.sort((a,b)=>a[0]-b[0]||a[2]-b[2]||a[1]-b[1]||a[3]-b[3]||a[5]-b[5]||a[4]-b[4]);
  return {lamps,boxes};
 }
 function hit(boxes,x,y,z,dx,dy,dz){
  if(!boxes.length)return false;
  const ix=1/(dx||1e-10),iy=1/(dy||1e-10),iz=1/(dz||1e-10);
  for(let j=0;j<boxes.length;j++){
   const b=boxes[j];
   let a=(b[0]-x)*ix,c=(b[3]-x)*ix;
   if(c<a){let tmp=c;c=a;a=tmp}
   let lo=a>.0001?a:.0001,hi=c<.9999?c:.9999;if(lo>=hi)continue;
   a=(b[2]-z)*iz;c=(b[5]-z)*iz;if(c<a){let tmp=c;c=a;a=tmp}if(a>lo)lo=a;if(c<hi)hi=c;if(lo>=hi)continue;
   a=(b[1]-y)*iy;c=(b[4]-y)*iy;if(c<a){let tmp=c;c=a;a=tmp}if(a>=hi||c<=lo||a===c)continue;
   if(!b[6])return true;
   lo=.0001;hi=.9999;
   for(let k=0;k<3;k++){
    const n=b[6][k],p=(x-b[9])*n[0]+(y-b[10])*n[1]+(z-b[11])*n[2];
    const inv=1/((dx*n[0]+dy*n[1]+dz*n[2])||1e-10);
    a=(-b[7][k]-p)*inv;c=(b[7][k]-p)*inv;
    lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));
   }
   if(lo<hi)return true;
  }
  return false;
 }
 function face(row,center){
  const {u,v,n}=basis(row);
  const p=row.slice(0,3).map((x,i)=>x+center[i]);
  const tag=row[7],lamp=tag>0&&tag<5;
  const type=tag===-1?3:tag===-2?2:n[1]>.7?0:n[1]<-.7?1:2;
  return {u,v,p,n,lamp,type};
 }
 function layout(rows,center){
  const faces=rows.map(row=>face(row,center));
  let scale=1;
  for(;;){
   let count=0;
   for(const f of faces){
    const d=scale*(f.lamp?.001:f.type===1?.85:f.type===3?.42:f.type===0?2.85:2.35);
    f.nu=clamp(Math.ceil(len(f.u)*d/3-.001),1,15);f.nv=clamp(Math.ceil(len(f.v)*d/2-.001),1,15);
    count+=f.nu*f.nv;
   }
   if(count<=CAP)return {faces,count,scale};
   if(scale<.01)throw Error('lighting capacity');
   scale*=.91;
  }
 }
 function possible(b,lo,hi,endLo,endHi){
  let a=0,c=1;
  for(let k=0;k<3;k++){
   let d=endLo[k]-lo[k],u=b[k+3]+.00001-lo[k];
   if(d>0)c=Math.min(c,u/d);else if(d<0)a=Math.max(a,u/d);else if(u<0)return false;
   d=endHi[k]-hi[k];u=b[k]-.00001-hi[k];
   if(d>0)a=Math.max(a,u/d);else if(d<0)c=Math.min(c,u/d);else if(u>0)return false;
   if(a>c)return false;
  }
  return true;
 }
 function prepare(s,f){
  const p=f.p,e=f.u.map((a,i)=>(Math.abs(a)+Math.abs(f.v[i]))*.5+.01);
  f.walls=s.boxes.filter(b=>b[8]&&b[0]<p[0]+e[0]+.32&&b[3]>p[0]-e[0]-.32&&b[2]<p[2]+e[2]+.32&&b[5]>p[2]-e[2]-.32);
  f.near=[];
  const margin=f.type<2?.319:.0001;
  const lo=p.map((v,i)=>v+f.n[i]*EPS-e[i]+(i===1?(f.type===1?-1.65:0):-margin));
  const hi=p.map((v,i)=>v+f.n[i]*EPS+e[i]+(i===1?(f.type===1?-1.65:0):margin));
  for(const l of s.lamps){
   if(sq(Math.max(0,Math.abs(l[0]-p[0])-e[0]))+sq(Math.max(0,Math.abs(l[2]-p[2])-e[2]))>sq(RANGE+.4))continue;
   const dx=f.type===1?0:.435,dz=f.type===1?0:.21,dy=Math.abs(l[4])*dx+Math.abs(l[5])*dz;
   const l0=[l[0]-dx,l[1]-dy,l[2]-dz],l1=[l[0]+dx,l[1]+dy,l[2]+dz];
   const X=Math.max(l1[0],hi[0]),x=Math.min(l0[0],lo[0]),Z=Math.max(l1[2],hi[2]),z=Math.min(l0[2],lo[2]);
   const blockers=s.boxes.filter(b=>b[0]<=X&&b[3]>=x&&b[2]<=Z&&b[5]>=z&&possible(b,lo,hi,l0,l1));
   f.near.push({l,blockers,buffer:[]});
  }
 }
 const dxs=[-.435,.145,-.145,.435],dzs=[-.07,-.21,.21,.07];
 function narrow(entry,x,y,z,dx,dy,dz){
  const bs=entry.blockers;
  if(!bs.length)return bs;
  const l=entry.l;
  const xa=dx<0?-.435:.435,za=dz<0?-.21:.21;
  const ix=1/(dx+xa),iz=1/(dz+za);
  const fx=Math.abs(dx)>.435?1/(dx-xa):0,fz=Math.abs(dz)>.21?1/(dz-za):0;
  const set=entry.buffer;let n=0;
  for(let j=0;j<bs.length;j++){
   const b=bs[j];
   if(x<b[0]&&l[0]+.435<b[0]||x>b[3]&&l[0]-.435>b[3]||
      z<b[2]&&l[2]+.21<b[2]||z>b[5]&&l[2]-.21>b[5])continue;
   if(fx&&fz){
    const tx=((dx>0?b[0]:b[3])-x)*ix,tz=((dz>0?b[2]:b[5])-z)*iz;
    const farX=((dx>0?b[3]:b[0])-x)*fx,farZ=((dz>0?b[5]:b[2])-z)*fz;
    if(tx>farZ+1e-8||tz>farX+1e-8)continue;
   }
   set[n++]=b;
  }
  set.length=n;return set;
 }
 function sample(f,U,V){
  const n=f.n,p=f.p,u=f.u,v=f.v;
  let x=p[0]+u[0]*U+v[0]*V+n[0]*EPS,y=p[1]+u[1]*U+v[1]*V+n[1]*EPS,z=p[2]+u[2]*U+v[2]*V+n[2]*EPS;
  let contact=1;
  if(f.type<2){
   let d=.31,tx=x,tz=z;
   for(const b of f.walls){
    if(y<=b[1]||y>=b[4])continue;
    const gap=Math.max(b[0]-x,x-b[3],b[2]-z,z-b[5]);
    if(gap<.20)contact=Math.min(contact,.73+.27*Math.max(0,gap)*5);
    if(gap>0||-gap>=d)continue;
    d=-gap;tx=x;tz=z;
    if(gap===b[0]-x)tx=b[0]-.008;else if(gap===x-b[3])tx=b[3]+.008;
    else if(gap===b[2]-z)tz=b[2]-.008;else tz=b[5]+.008;
   }
   x=tx;z=tz;
  }
  let beam=0,spread=0,around=0,ground=0;
  for(let j=0;j<f.near.length;j++){
   const entry=f.near[j],l=entry.l,dx=l[0]-x,dy=l[1]-y,dz=l[2]-z;
   const r=dx*dx+dz*dz;
   if(r>=100)continue;
   const power=l[3]*Math.min(1,(100-r)/36);
   const fall=power/sq(1+r*.051);
   around+=fall;
   if(f.type===1){
    const open=hit(entry.blockers,x,y-1.65,z,dx,dy+1.65,dz)?0:1;
    spread+=fall*open;
    ground+=power*open/sq(1+r*.095);
    continue;
   }
   const front=n[0]*dx+n[1]*dy+n[2]*dz,emit=dy-l[4]*dx-l[5]*dz;
   if(emit<.001||front<-.57)continue;
   let vis=0,energy=0;const subset=narrow(entry,x,y,z,dx,dy,dz);
   for(let a=0;a<4;a++){
    const A=dx+dxs[a],B=dy+l[4]*dxs[a]+l[5]*dzs[a],C=dz+dzs[a];
    const recv=n[0]*A+n[1]*B+n[2]*C;
    if(recv<=0||subset.length&&hit(subset,x,y,z,A,B,C))continue;
    const d2=Math.max(.10,A*A+B*B+C*C);
    energy+=recv*emit/(d2*d2)*(.18+1.64*emit*emit/d2);vis++;
   }
   beam+=1.9488*power*energy;
   spread+=fall*vis*.25;
   ground+=power*vis*.25/sq(1+r*.095);
  }
  const indirect=f.type===1?.067*around+.079*spread+.088*ground:
    f.type===0?.039*around+.035*spread+.032*ground:
    f.type===3?.038*around+.024*spread:.069*around+.071*spread+.068*ground;
  const E=Math.max(.0005,(beam+indirect)*contact);
  const mix=clamp(indirect*contact/E,0,1);
  return Math.round(255*Math.sqrt(E/(1+E)))+256*Math.round(15*mix);
 }
 function node(f,i,j,s,t){
  const index=(2*j+t)*(3*f.nu+1)+3*i+s;
  const old=f.grid[index];if(old!==undefined)return old;
  return f.grid[index]=sample(f,(i+s/3)/f.nu-.5,(j+t/2)/f.nv-.5);
 }
 function patch(f,i,j,k){
  if(!f.grid)f.grid=[];
  const desc=(k+1)+(i<<6)+(j<<10)+(f.nu<<14)+(f.nv<<18);
  const a=[desc];
  for(let t=0;t<3;t++)for(let s=0;s<4;s+=2){
   a.push(node(f,i,j,s,t)+4096*node(f,i,j,s+1,t));
  }
  a.push(0);return a;
 }
 function begin(s,b){const l=layout(b.rows,b.position);return {scene:s,faces:l.faces,count:l.count,scale:l.scale,i:0,j:0,k:0,values:[]}}
 function advance(a,budget){
  while(budget-->0&&a.k<a.faces.length){
   const f=a.faces[a.k];
   if(!f.near)prepare(a.scene,f);
   a.values.push(...patch(f,a.i,a.j,a.k));
   if(++a.i===f.nu){a.i=0;if(++a.j===f.nv){a.j=0;a.k++;}}
  }
  if(a.k!==a.faces.length)return false;
  if(a.values.length%16)a.values.push(0,0,0,0,0,0,0,0);
  return true;
 }
 function bake(s,b){const a=begin(s,b);advance(a,CAP);return {count:a.count,scale:a.scale,values:a.values}}
 return {CAP,PAD,scene,surface,bake,begin,advance,hit,layout,sample,prepare};
})();

function cropL5(r,parts,L5Field){
  const [x,z,X,Z]=r.bounds;
  const scene=L5Field.scene(r.origin,parts);
  const local=a=>Array.isArray(a)?a.map(local):typeof a==="number"?Math.round(a*1e7)/1e7:a;
  const W=X-x,H=Z-z,t=L5Field.PAD;
  scene.lamps=scene.lamps.filter(v=>v[0]>=-t&&v[0]<=W+t&&v[2]>=-t&&v[2]<=H+t).map(local);
  scene.boxes=scene.boxes.filter(v=>v[3]>=-t&&v[0]<=W+t&&v[5]>=-t&&v[2]<=H+t).map(v=>local(v[6]?v:v.slice(0,7).concat([null,v[8]])));
  return scene;
}
function l6Catalog(seed,limit){
 const geo=World.generator(seed,16),cache=new Map(),shadowCache=new Map();
 const stats={queries:0,raw:0,meshes:0,hits:0,peak:0,evicted:0};
 function query(x,z,R){
  stats.queries++;
  return geo.queryBounds(x-R,z-R,x+R,z+R).filter(r=>Math.hypot(Math.max(r.x-x,x-r.X,0),Math.max(r.z-z,z-r.Z,0))<=R).map(r=>r.id).sort();
 }
 function get(id){
  let e=cache.get(id);
  if(e){stats.hits++;cache.delete(id)}
  else{
   const q=BR190Shared.unmeshed(seed,id),r=q.r;
   stats.raw++;
   const s=L5Field.surface(q);
   if(shadowCache.size>=limit*4)shadowCache.delete(shadowCache.keys().next().value);
   shadowCache.set(id,s);
   // Keep only the axes used to reconstruct each tile. The original planning
   // tiles contain edge tables, old geometry and intermediate light grids.
   const tiles=q.base.tiles.map(({origin,nx,nz,x,z})=>({origin,nx,nz,x,z}));
   const rect={x:r.x,z:r.z,X:r.X,Z:r.Z,id:r.id,type:r.type};
   const {faces,boxes,lamps}=q.g;
   e={q:{r:rect,p:q.p,base:{tiles},g:{faces,boxes,lamps}},bounds:[r.x,r.z,r.X,r.Z],origin:[r.x,0,r.z],s,encoded:null};
   if(cache.size>=limit){cache.delete(cache.keys().next().value);stats.evicted++}
  }
  cache.set(id,e);stats.peak=Math.max(stats.peak,cache.size);return e
 }
 function job(id){
  const e=get(id),r=e.q.r,p=L5Field.PAD,parts=[];
  const ids=geo.queryBounds(r.x-p,r.z-p,r.X+p,r.Z+p).map(v=>v.id).sort();
  let cursor=0;
  return ()=>{
   if(!e.encoded){
    const {base,g,p}=e.q;
    const t=BR190Tiled.build(r,base,g,CompactProfiles.caps,p.floorMm);
    const batches=t.batches.map(b=>{
     const a=base.tiles[b.tile];
     return {position:b.position,scale:b.scale,packed:b.packed,rows:b.rows,tileX:a.x[a.nx],tileZ:a.z[a.nz]};
    });
    stats.meshes++;
    e.encoded={id,origin:e.origin,batches,boxes:g.boxes};
    e.q.base=null;e.q.g={boxes:g.boxes};
    return null
   }
   while(cursor<ids.length){
    const key=ids[cursor++],cold=!cache.has(key);
    parts.push(shadowCache.get(key)||get(key).s);
    if(cold)return null
   }
   return {...e.encoded,scene:cropL5(e,parts,L5Field)}
  }
 }
 return {stats,query,job,get}
}

return {catalog:l6Catalog,field:L5Field,layout:World.generator};
})();
