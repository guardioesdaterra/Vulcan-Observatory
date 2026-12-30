(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const it={accent:"#ff7a1a",font:"Helvetica, Arial, sans-serif",top:0};/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Nd="169",rg=0,Hu=1,ag=2,ip=1,og=2,pi=3,Ei=0,pn=1,jn=2,zi=0,Zs=1,Vu=2,Gu=3,Wu=4,lg=5,as=100,cg=101,dg=102,ug=103,hg=104,fg=200,pg=201,mg=202,gg=203,dc=204,uc=205,vg=206,_g=207,xg=208,yg=209,Sg=210,Mg=211,bg=212,wg=213,Eg=214,hc=0,fc=1,pc=2,rr=3,mc=4,gc=5,vc=6,_c=7,sp=0,Tg=1,Ag=2,Hi=0,Cg=1,Rg=2,Pg=3,Lg=4,Ig=5,Dg=6,Ng=7,Xu="attached",Ug="detached",rp=300,ar=301,or=302,xc=303,yc=304,nl=306,ps=1e3,zn=1001,Uo=1002,cn=1003,ap=1004,Zr=1005,Kt=1006,xo=1007,Hn=1008,Ti=1009,op=1010,lp=1011,_a=1012,Ud=1013,ms=1014,Vn=1015,La=1016,Od=1017,Fd=1018,lr=1020,cp=35902,dp=1021,up=1022,Pn=1023,hp=1024,fp=1025,Qs=1026,cr=1027,kd=1028,Bd=1029,pp=1030,zd=1031,Hd=1033,yo=33776,So=33777,Mo=33778,bo=33779,Sc=35840,Mc=35841,bc=35842,wc=35843,Ec=36196,Tc=37492,Ac=37496,Cc=37808,Rc=37809,Pc=37810,Lc=37811,Ic=37812,Dc=37813,Nc=37814,Uc=37815,Oc=37816,Fc=37817,kc=37818,Bc=37819,zc=37820,Hc=37821,wo=36492,Vc=36494,Gc=36495,mp=36283,Wc=36284,Xc=36285,$c=36286,xa=2300,ya=2301,vl=2302,$u=2400,qu=2401,ju=2402,Og=2500,Fg=0,gp=1,qc=2,kg=3200,Bg=3201,vp=0,zg=1,Cn="",Ot="srgb",Xt="srgb-linear",Vd="display-p3",il="display-p3-linear",Oo="linear",_t="srgb",Fo="rec709",ko="p3",Ms=7680,Yu=519,Hg=512,Vg=513,Gg=514,_p=515,Wg=516,Xg=517,$g=518,qg=519,jc=35044,Ku="300 es",xi=2e3,Bo=2001;class Sr{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Jt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ju=1234567;const ia=Math.PI/180,dr=180/Math.PI;function In(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Jt[i&255]+Jt[i>>8&255]+Jt[i>>16&255]+Jt[i>>24&255]+"-"+Jt[e&255]+Jt[e>>8&255]+"-"+Jt[e>>16&15|64]+Jt[e>>24&255]+"-"+Jt[t&63|128]+Jt[t>>8&255]+"-"+Jt[t>>16&255]+Jt[t>>24&255]+Jt[n&255]+Jt[n>>8&255]+Jt[n>>16&255]+Jt[n>>24&255]).toLowerCase()}function Vt(i,e,t){return Math.max(e,Math.min(t,i))}function Gd(i,e){return(i%e+e)%e}function jg(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Yg(i,e,t){return i!==e?(t-i)/(e-i):0}function sa(i,e,t){return(1-t)*i+t*e}function Kg(i,e,t,n){return sa(i,e,1-Math.exp(-t*n))}function Jg(i,e=1){return e-Math.abs(Gd(i,e*2)-e)}function Zg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Qg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function e0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function t0(i,e){return i+Math.random()*(e-i)}function n0(i){return i*(.5-Math.random())}function i0(i){i!==void 0&&(Ju=i);let e=Ju+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function s0(i){return i*ia}function r0(i){return i*dr}function a0(i){return(i&i-1)===0&&i!==0}function o0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function l0(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function c0(i,e,t,n,s){const r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),d=a((e+n)/2),u=r((e-n)/2),h=a((e-n)/2),f=r((n-e)/2),g=a((n-e)/2);switch(s){case"XYX":i.set(o*d,l*u,l*h,o*c);break;case"YZY":i.set(l*h,o*d,l*u,o*c);break;case"ZXZ":i.set(l*u,l*h,o*d,o*c);break;case"XZX":i.set(o*d,l*g,l*f,o*c);break;case"YXY":i.set(l*f,o*d,l*g,o*c);break;case"ZYZ":i.set(l*g,l*f,o*d,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Bn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ft(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const d0={DEG2RAD:ia,RAD2DEG:dr,generateUUID:In,clamp:Vt,euclideanModulo:Gd,mapLinear:jg,inverseLerp:Yg,lerp:sa,damp:Kg,pingpong:Jg,smoothstep:Zg,smootherstep:Qg,randInt:e0,randFloat:t0,randFloatSpread:n0,seededRandom:i0,degToRad:s0,radToDeg:r0,isPowerOfTwo:a0,ceilPowerOfTwo:o0,floorPowerOfTwo:l0,setQuaternionFromProperEuler:c0,normalize:ft,denormalize:Bn};class le{constructor(e=0,t=0){le.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Vt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ze{constructor(e,t,n,s,r,a,o,l,c){Ze.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=n,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],d=n[4],u=n[7],h=n[2],f=n[5],g=n[8],v=s[0],p=s[3],m=s[6],y=s[1],_=s[4],S=s[7],R=s[2],A=s[5],E=s[8];return r[0]=a*v+o*y+l*R,r[3]=a*p+o*_+l*A,r[6]=a*m+o*S+l*E,r[1]=c*v+d*y+u*R,r[4]=c*p+d*_+u*A,r[7]=c*m+d*S+u*E,r[2]=h*v+f*y+g*R,r[5]=h*p+f*_+g*A,r[8]=h*m+f*S+g*E,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-n*r*d+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],u=d*a-o*c,h=o*l-d*r,f=c*r-a*l,g=t*u+n*h+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=u*v,e[1]=(s*c-d*n)*v,e[2]=(o*n-s*a)*v,e[3]=h*v,e[4]=(d*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=f*v,e[7]=(n*l-c*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(_l.makeScale(e,t)),this}rotate(e){return this.premultiply(_l.makeRotation(-e)),this}translate(e,t){return this.premultiply(_l.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const _l=new Ze;function xp(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Sa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function u0(){const i=Sa("canvas");return i.style.display="block",i}const Zu={};function Eo(i){i in Zu||(Zu[i]=!0,console.warn(i))}function h0(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function f0(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function p0(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Qu=new Ze().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),eh=new Ze().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Ir={[Xt]:{transfer:Oo,primaries:Fo,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i,fromReference:i=>i},[Ot]:{transfer:_t,primaries:Fo,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[il]:{transfer:Oo,primaries:ko,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.applyMatrix3(eh),fromReference:i=>i.applyMatrix3(Qu)},[Vd]:{transfer:_t,primaries:ko,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.convertSRGBToLinear().applyMatrix3(eh),fromReference:i=>i.applyMatrix3(Qu).convertLinearToSRGB()}},m0=new Set([Xt,il]),at={enabled:!0,_workingColorSpace:Xt,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!m0.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,e,t){if(this.enabled===!1||e===t||!e||!t)return i;const n=Ir[e].toReference,s=Ir[t].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,e){return this.convert(i,this._workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this._workingColorSpace)},getPrimaries:function(i){return Ir[i].primaries},getTransfer:function(i){return i===Cn?Oo:Ir[i].transfer},getLuminanceCoefficients:function(i,e=this._workingColorSpace){return i.fromArray(Ir[e].luminanceCoefficients)}};function er(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function xl(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let bs;class g0{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{bs===void 0&&(bs=Sa("canvas")),bs.width=e.width,bs.height=e.height;const n=bs.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=bs}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Sa("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=er(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(er(t[n]/255)*255):t[n]=er(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let v0=0;class yp{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:v0++}),this.uuid=In(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(yl(s[a].image)):r.push(yl(s[a]))}else r=yl(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function yl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?g0.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let _0=0;class Tt extends Sr{constructor(e=Tt.DEFAULT_IMAGE,t=Tt.DEFAULT_MAPPING,n=zn,s=zn,r=Kt,a=Hn,o=Pn,l=Ti,c=Tt.DEFAULT_ANISOTROPY,d=Cn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_0++}),this.uuid=In(),this.name="",this.source=new yp(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new le(0,0),this.repeat=new le(1,1),this.center=new le(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ze,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==rp)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ps:e.x=e.x-Math.floor(e.x);break;case zn:e.x=e.x<0?0:1;break;case Uo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ps:e.y=e.y-Math.floor(e.y);break;case zn:e.y=e.y<0?0:1;break;case Uo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Tt.DEFAULT_IMAGE=null;Tt.DEFAULT_MAPPING=rp;Tt.DEFAULT_ANISOTROPY=1;class ct{constructor(e=0,t=0,n=0,s=1){ct.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],d=l[4],u=l[8],h=l[1],f=l[5],g=l[9],v=l[2],p=l[6],m=l[10];if(Math.abs(d-h)<.01&&Math.abs(u-v)<.01&&Math.abs(g-p)<.01){if(Math.abs(d+h)<.1&&Math.abs(u+v)<.1&&Math.abs(g+p)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const _=(c+1)/2,S=(f+1)/2,R=(m+1)/2,A=(d+h)/4,E=(u+v)/4,D=(g+p)/4;return _>S&&_>R?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=A/n,r=E/n):S>R?S<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),n=A/s,r=D/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=E/r,s=D/r),this.set(n,s,r,t),this}let y=Math.sqrt((p-g)*(p-g)+(u-v)*(u-v)+(h-d)*(h-d));return Math.abs(y)<.001&&(y=1),this.x=(p-g)/y,this.y=(u-v)/y,this.z=(h-d)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class x0 extends Sr{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new ct(0,0,e,t),this.scissorTest=!1,this.viewport=new ct(0,0,e,t);const s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Kt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Tt(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new yp(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class gs extends x0{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Sp extends Tt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class y0 extends Tt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Xi{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],d=n[s+2],u=n[s+3];const h=r[a+0],f=r[a+1],g=r[a+2],v=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=u;return}if(o===1){e[t+0]=h,e[t+1]=f,e[t+2]=g,e[t+3]=v;return}if(u!==v||l!==h||c!==f||d!==g){let p=1-o;const m=l*h+c*f+d*g+u*v,y=m>=0?1:-1,_=1-m*m;if(_>Number.EPSILON){const R=Math.sqrt(_),A=Math.atan2(R,m*y);p=Math.sin(p*A)/R,o=Math.sin(o*A)/R}const S=o*y;if(l=l*p+h*S,c=c*p+f*S,d=d*p+g*S,u=u*p+v*S,p===1-o){const R=1/Math.sqrt(l*l+c*c+d*d+u*u);l*=R,c*=R,d*=R,u*=R}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],d=n[s+3],u=r[a],h=r[a+1],f=r[a+2],g=r[a+3];return e[t]=o*g+d*u+l*f-c*h,e[t+1]=l*g+d*h+c*u-o*f,e[t+2]=c*g+d*f+o*h-l*u,e[t+3]=d*g-o*u-l*h-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),d=o(s/2),u=o(r/2),h=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=h*d*u+c*f*g,this._y=c*f*u-h*d*g,this._z=c*d*g+h*f*u,this._w=c*d*u-h*f*g;break;case"YXZ":this._x=h*d*u+c*f*g,this._y=c*f*u-h*d*g,this._z=c*d*g-h*f*u,this._w=c*d*u+h*f*g;break;case"ZXY":this._x=h*d*u-c*f*g,this._y=c*f*u+h*d*g,this._z=c*d*g+h*f*u,this._w=c*d*u-h*f*g;break;case"ZYX":this._x=h*d*u-c*f*g,this._y=c*f*u+h*d*g,this._z=c*d*g-h*f*u,this._w=c*d*u+h*f*g;break;case"YZX":this._x=h*d*u+c*f*g,this._y=c*f*u+h*d*g,this._z=c*d*g-h*f*u,this._w=c*d*u-h*f*g;break;case"XZY":this._x=h*d*u-c*f*g,this._y=c*f*u-h*d*g,this._z=c*d*g+h*f*u,this._w=c*d*u+h*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],u=t[10],h=n+o+u;if(h>0){const f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(d-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(d-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+d)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Vt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=n*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-n*c,this._z=r*d+a*c+n*l-s*o,this._w=a*d-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),d=Math.atan2(c,o),u=Math.sin((1-t)*d)/c,h=Math.sin(t*d)/c;return this._w=a*u+this._w*h,this._x=n*u+this._x*h,this._y=s*u+this._y*h,this._z=r*u+this._z*h,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class P{constructor(e=0,t=0,n=0){P.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(th.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(th.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),d=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*d,this.y=n+l*d+o*c-r*u,this.z=s+l*u+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Sl.copy(this).projectOnVector(e),this.sub(Sl)}reflect(e){return this.sub(Sl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Vt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Sl=new P,th=new Xi;class ti{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Un.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Un.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Un.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Un):Un.fromBufferAttribute(r,a),Un.applyMatrix4(e.matrixWorld),this.expandByPoint(Un);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ka.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ka.copy(n.boundingBox)),ka.applyMatrix4(e.matrixWorld),this.union(ka)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Un),Un.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Dr),Ba.subVectors(this.max,Dr),ws.subVectors(e.a,Dr),Es.subVectors(e.b,Dr),Ts.subVectors(e.c,Dr),Ri.subVectors(Es,ws),Pi.subVectors(Ts,Es),qi.subVectors(ws,Ts);let t=[0,-Ri.z,Ri.y,0,-Pi.z,Pi.y,0,-qi.z,qi.y,Ri.z,0,-Ri.x,Pi.z,0,-Pi.x,qi.z,0,-qi.x,-Ri.y,Ri.x,0,-Pi.y,Pi.x,0,-qi.y,qi.x,0];return!Ml(t,ws,Es,Ts,Ba)||(t=[1,0,0,0,1,0,0,0,1],!Ml(t,ws,Es,Ts,Ba))?!1:(za.crossVectors(Ri,Pi),t=[za.x,za.y,za.z],Ml(t,ws,Es,Ts,Ba))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Un).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Un).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(oi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),oi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),oi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),oi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),oi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),oi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),oi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),oi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(oi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const oi=[new P,new P,new P,new P,new P,new P,new P,new P],Un=new P,ka=new ti,ws=new P,Es=new P,Ts=new P,Ri=new P,Pi=new P,qi=new P,Dr=new P,Ba=new P,za=new P,ji=new P;function Ml(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ji.fromArray(i,r);const o=s.x*Math.abs(ji.x)+s.y*Math.abs(ji.y)+s.z*Math.abs(ji.z),l=e.dot(ji),c=t.dot(ji),d=n.dot(ji);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}const S0=new ti,Nr=new P,bl=new P;class ni{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):S0.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Nr.subVectors(e,this.center);const t=Nr.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Nr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(bl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Nr.copy(e.center).add(bl)),this.expandByPoint(Nr.copy(e.center).sub(bl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const li=new P,wl=new P,Ha=new P,Li=new P,El=new P,Va=new P,Tl=new P;class sl{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,li)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=li.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(li.copy(this.origin).addScaledVector(this.direction,t),li.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){wl.copy(e).add(t).multiplyScalar(.5),Ha.copy(t).sub(e).normalize(),Li.copy(this.origin).sub(wl);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Ha),o=Li.dot(this.direction),l=-Li.dot(Ha),c=Li.lengthSq(),d=Math.abs(1-a*a);let u,h,f,g;if(d>0)if(u=a*l-o,h=a*o-l,g=r*d,u>=0)if(h>=-g)if(h<=g){const v=1/d;u*=v,h*=v,f=u*(u+a*h+2*o)+h*(a*u+h+2*l)+c}else h=r,u=Math.max(0,-(a*h+o)),f=-u*u+h*(h+2*l)+c;else h=-r,u=Math.max(0,-(a*h+o)),f=-u*u+h*(h+2*l)+c;else h<=-g?(u=Math.max(0,-(-a*r+o)),h=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+h*(h+2*l)+c):h<=g?(u=0,h=Math.min(Math.max(-r,-l),r),f=h*(h+2*l)+c):(u=Math.max(0,-(a*r+o)),h=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+h*(h+2*l)+c);else h=a>0?-r:r,u=Math.max(0,-(a*h+o)),f=-u*u+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(wl).addScaledVector(Ha,h),f}intersectSphere(e,t){li.subVectors(e.center,this.origin);const n=li.dot(this.direction),s=li.dot(li)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,d=1/this.direction.y,u=1/this.direction.z,h=this.origin;return c>=0?(n=(e.min.x-h.x)*c,s=(e.max.x-h.x)*c):(n=(e.max.x-h.x)*c,s=(e.min.x-h.x)*c),d>=0?(r=(e.min.y-h.y)*d,a=(e.max.y-h.y)*d):(r=(e.max.y-h.y)*d,a=(e.min.y-h.y)*d),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-h.z)*u,l=(e.max.z-h.z)*u):(o=(e.max.z-h.z)*u,l=(e.min.z-h.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,li)!==null}intersectTriangle(e,t,n,s,r){El.subVectors(t,e),Va.subVectors(n,e),Tl.crossVectors(El,Va);let a=this.direction.dot(Tl),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Li.subVectors(this.origin,e);const l=o*this.direction.dot(Va.crossVectors(Li,Va));if(l<0)return null;const c=o*this.direction.dot(El.cross(Li));if(c<0||l+c>a)return null;const d=-o*Li.dot(Tl);return d<0?null:this.at(d/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class qe{constructor(e,t,n,s,r,a,o,l,c,d,u,h,f,g,v,p){qe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,d,u,h,f,g,v,p)}set(e,t,n,s,r,a,o,l,c,d,u,h,f,g,v,p){const m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=d,m[10]=u,m[14]=h,m[3]=f,m[7]=g,m[11]=v,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new qe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/As.setFromMatrixColumn(e,0).length(),r=1/As.setFromMatrixColumn(e,1).length(),a=1/As.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){const h=a*d,f=a*u,g=o*d,v=o*u;t[0]=l*d,t[4]=-l*u,t[8]=c,t[1]=f+g*c,t[5]=h-v*c,t[9]=-o*l,t[2]=v-h*c,t[6]=g+f*c,t[10]=a*l}else if(e.order==="YXZ"){const h=l*d,f=l*u,g=c*d,v=c*u;t[0]=h+v*o,t[4]=g*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*d,t[9]=-o,t[2]=f*o-g,t[6]=v+h*o,t[10]=a*l}else if(e.order==="ZXY"){const h=l*d,f=l*u,g=c*d,v=c*u;t[0]=h-v*o,t[4]=-a*u,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*d,t[9]=v-h*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const h=a*d,f=a*u,g=o*d,v=o*u;t[0]=l*d,t[4]=g*c-f,t[8]=h*c+v,t[1]=l*u,t[5]=v*c+h,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const h=a*l,f=a*c,g=o*l,v=o*c;t[0]=l*d,t[4]=v-h*u,t[8]=g*u+f,t[1]=u,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=f*u+g,t[10]=h-v*u}else if(e.order==="XZY"){const h=a*l,f=a*c,g=o*l,v=o*c;t[0]=l*d,t[4]=-u,t[8]=c*d,t[1]=h*u+v,t[5]=a*d,t[9]=f*u-g,t[2]=g*u-f,t[6]=o*d,t[10]=v*u+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(M0,e,b0)}lookAt(e,t,n){const s=this.elements;return vn.subVectors(e,t),vn.lengthSq()===0&&(vn.z=1),vn.normalize(),Ii.crossVectors(n,vn),Ii.lengthSq()===0&&(Math.abs(n.z)===1?vn.x+=1e-4:vn.z+=1e-4,vn.normalize(),Ii.crossVectors(n,vn)),Ii.normalize(),Ga.crossVectors(vn,Ii),s[0]=Ii.x,s[4]=Ga.x,s[8]=vn.x,s[1]=Ii.y,s[5]=Ga.y,s[9]=vn.y,s[2]=Ii.z,s[6]=Ga.z,s[10]=vn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],d=n[1],u=n[5],h=n[9],f=n[13],g=n[2],v=n[6],p=n[10],m=n[14],y=n[3],_=n[7],S=n[11],R=n[15],A=s[0],E=s[4],D=s[8],Y=s[12],x=s[1],b=s[5],B=s[9],z=s[13],N=s[2],G=s[6],L=s[10],H=s[14],U=s[3],W=s[7],K=s[11],q=s[15];return r[0]=a*A+o*x+l*N+c*U,r[4]=a*E+o*b+l*G+c*W,r[8]=a*D+o*B+l*L+c*K,r[12]=a*Y+o*z+l*H+c*q,r[1]=d*A+u*x+h*N+f*U,r[5]=d*E+u*b+h*G+f*W,r[9]=d*D+u*B+h*L+f*K,r[13]=d*Y+u*z+h*H+f*q,r[2]=g*A+v*x+p*N+m*U,r[6]=g*E+v*b+p*G+m*W,r[10]=g*D+v*B+p*L+m*K,r[14]=g*Y+v*z+p*H+m*q,r[3]=y*A+_*x+S*N+R*U,r[7]=y*E+_*b+S*G+R*W,r[11]=y*D+_*B+S*L+R*K,r[15]=y*Y+_*z+S*H+R*q,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],u=e[6],h=e[10],f=e[14],g=e[3],v=e[7],p=e[11],m=e[15];return g*(+r*l*u-s*c*u-r*o*h+n*c*h+s*o*f-n*l*f)+v*(+t*l*f-t*c*h+r*a*h-s*a*f+s*c*d-r*l*d)+p*(+t*c*u-t*o*f-r*a*u+n*a*f+r*o*d-n*c*d)+m*(-s*o*d-t*l*u+t*o*h+s*a*u-n*a*h+n*l*d)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],u=e[9],h=e[10],f=e[11],g=e[12],v=e[13],p=e[14],m=e[15],y=u*p*c-v*h*c+v*l*f-o*p*f-u*l*m+o*h*m,_=g*h*c-d*p*c-g*l*f+a*p*f+d*l*m-a*h*m,S=d*v*c-g*u*c+g*o*f-a*v*f-d*o*m+a*u*m,R=g*u*l-d*v*l-g*o*h+a*v*h+d*o*p-a*u*p,A=t*y+n*_+s*S+r*R;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/A;return e[0]=y*E,e[1]=(v*h*r-u*p*r-v*s*f+n*p*f+u*s*m-n*h*m)*E,e[2]=(o*p*r-v*l*r+v*s*c-n*p*c-o*s*m+n*l*m)*E,e[3]=(u*l*r-o*h*r-u*s*c+n*h*c+o*s*f-n*l*f)*E,e[4]=_*E,e[5]=(d*p*r-g*h*r+g*s*f-t*p*f-d*s*m+t*h*m)*E,e[6]=(g*l*r-a*p*r-g*s*c+t*p*c+a*s*m-t*l*m)*E,e[7]=(a*h*r-d*l*r+d*s*c-t*h*c-a*s*f+t*l*f)*E,e[8]=S*E,e[9]=(g*u*r-d*v*r-g*n*f+t*v*f+d*n*m-t*u*m)*E,e[10]=(a*v*r-g*o*r+g*n*c-t*v*c-a*n*m+t*o*m)*E,e[11]=(d*o*r-a*u*r-d*n*c+t*u*c+a*n*f-t*o*f)*E,e[12]=R*E,e[13]=(d*v*s-g*u*s+g*n*h-t*v*h-d*n*p+t*u*p)*E,e[14]=(g*o*s-a*v*s-g*n*l+t*v*l+a*n*p-t*o*p)*E,e[15]=(a*u*s-d*o*s+d*n*l-t*u*l-a*n*h+t*o*h)*E,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+n,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,u=o+o,h=r*c,f=r*d,g=r*u,v=a*d,p=a*u,m=o*u,y=l*c,_=l*d,S=l*u,R=n.x,A=n.y,E=n.z;return s[0]=(1-(v+m))*R,s[1]=(f+S)*R,s[2]=(g-_)*R,s[3]=0,s[4]=(f-S)*A,s[5]=(1-(h+m))*A,s[6]=(p+y)*A,s[7]=0,s[8]=(g+_)*E,s[9]=(p-y)*E,s[10]=(1-(h+v))*E,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=As.set(s[0],s[1],s[2]).length();const a=As.set(s[4],s[5],s[6]).length(),o=As.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],On.copy(this);const c=1/r,d=1/a,u=1/o;return On.elements[0]*=c,On.elements[1]*=c,On.elements[2]*=c,On.elements[4]*=d,On.elements[5]*=d,On.elements[6]*=d,On.elements[8]*=u,On.elements[9]*=u,On.elements[10]*=u,t.setFromRotationMatrix(On),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=xi){const l=this.elements,c=2*r/(t-e),d=2*r/(n-s),u=(t+e)/(t-e),h=(n+s)/(n-s);let f,g;if(o===xi)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Bo)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=d,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=xi){const l=this.elements,c=1/(t-e),d=1/(n-s),u=1/(a-r),h=(t+e)*c,f=(n+s)*d;let g,v;if(o===xi)g=(a+r)*u,v=-2*u;else if(o===Bo)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-h,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const As=new P,On=new qe,M0=new P(0,0,0),b0=new P(1,1,1),Ii=new P,Ga=new P,vn=new P,nh=new qe,ih=new Xi;class Zn{constructor(e=0,t=0,n=0,s=Zn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],u=s[2],h=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Vt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Vt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Vt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return nh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(nh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ih.setFromEuler(this),this.setFromQuaternion(ih,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Zn.DEFAULT_ORDER="XYZ";class Mp{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let w0=0;const sh=new P,Cs=new Xi,ci=new qe,Wa=new P,Ur=new P,E0=new P,T0=new Xi,rh=new P(1,0,0),ah=new P(0,1,0),oh=new P(0,0,1),lh={type:"added"},A0={type:"removed"},Rs={type:"childadded",child:null},Al={type:"childremoved",child:null};class St extends Sr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=In(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=St.DEFAULT_UP.clone();const e=new P,t=new Zn,n=new Xi,s=new P(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new qe},normalMatrix:{value:new Ze}}),this.matrix=new qe,this.matrixWorld=new qe,this.matrixAutoUpdate=St.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=St.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Mp,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Cs.setFromAxisAngle(e,t),this.quaternion.multiply(Cs),this}rotateOnWorldAxis(e,t){return Cs.setFromAxisAngle(e,t),this.quaternion.premultiply(Cs),this}rotateX(e){return this.rotateOnAxis(rh,e)}rotateY(e){return this.rotateOnAxis(ah,e)}rotateZ(e){return this.rotateOnAxis(oh,e)}translateOnAxis(e,t){return sh.copy(e).applyQuaternion(this.quaternion),this.position.add(sh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(rh,e)}translateY(e){return this.translateOnAxis(ah,e)}translateZ(e){return this.translateOnAxis(oh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ci.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Wa.copy(e):Wa.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Ur.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ci.lookAt(Ur,Wa,this.up):ci.lookAt(Wa,Ur,this.up),this.quaternion.setFromRotationMatrix(ci),s&&(ci.extractRotation(s.matrixWorld),Cs.setFromRotationMatrix(ci),this.quaternion.premultiply(Cs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(lh),Rs.child=e,this.dispatchEvent(Rs),Rs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(A0),Al.child=e,this.dispatchEvent(Al),Al.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ci.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ci.multiply(e.parent.matrixWorld)),e.applyMatrix4(ci),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(lh),Rs.child=e,this.dispatchEvent(Rs),Rs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,e,E0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,T0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),u=a(e.shapes),h=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),u.length>0&&(n.shapes=u),h.length>0&&(n.skeletons=h),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const l=[];for(const c in o){const d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}St.DEFAULT_UP=new P(0,1,0);St.DEFAULT_MATRIX_AUTO_UPDATE=!0;St.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Fn=new P,di=new P,Cl=new P,ui=new P,Ps=new P,Ls=new P,ch=new P,Rl=new P,Pl=new P,Ll=new P,Il=new ct,Dl=new ct,Nl=new ct;class Rn{constructor(e=new P,t=new P,n=new P){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Fn.subVectors(e,t),s.cross(Fn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Fn.subVectors(s,t),di.subVectors(n,t),Cl.subVectors(e,t);const a=Fn.dot(Fn),o=Fn.dot(di),l=Fn.dot(Cl),c=di.dot(di),d=di.dot(Cl),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const h=1/u,f=(c*l-o*d)*h,g=(a*d-o*l)*h;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,ui)===null?!1:ui.x>=0&&ui.y>=0&&ui.x+ui.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,ui)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ui.x),l.addScaledVector(a,ui.y),l.addScaledVector(o,ui.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Il.setScalar(0),Dl.setScalar(0),Nl.setScalar(0),Il.fromBufferAttribute(e,t),Dl.fromBufferAttribute(e,n),Nl.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Il,r.x),a.addScaledVector(Dl,r.y),a.addScaledVector(Nl,r.z),a}static isFrontFacing(e,t,n,s){return Fn.subVectors(n,t),di.subVectors(e,t),Fn.cross(di).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Fn.subVectors(this.c,this.b),di.subVectors(this.a,this.b),Fn.cross(di).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Rn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Rn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return Rn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return Rn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Rn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Ps.subVectors(s,n),Ls.subVectors(r,n),Rl.subVectors(e,n);const l=Ps.dot(Rl),c=Ls.dot(Rl);if(l<=0&&c<=0)return t.copy(n);Pl.subVectors(e,s);const d=Ps.dot(Pl),u=Ls.dot(Pl);if(d>=0&&u<=d)return t.copy(s);const h=l*u-d*c;if(h<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(n).addScaledVector(Ps,a);Ll.subVectors(e,r);const f=Ps.dot(Ll),g=Ls.dot(Ll);if(g>=0&&f<=g)return t.copy(r);const v=f*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Ls,o);const p=d*g-f*u;if(p<=0&&u-d>=0&&f-g>=0)return ch.subVectors(r,s),o=(u-d)/(u-d+(f-g)),t.copy(s).addScaledVector(ch,o);const m=1/(p+v+h);return a=v*m,o=h*m,t.copy(n).addScaledVector(Ps,a).addScaledVector(Ls,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const bp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Di={h:0,s:0,l:0},Xa={h:0,s:0,l:0};function Ul(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class $e{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ot){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,at.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=at.workingColorSpace){return this.r=e,this.g=t,this.b=n,at.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=at.workingColorSpace){if(e=Gd(e,1),t=Vt(t,0,1),n=Vt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Ul(a,r,e+1/3),this.g=Ul(a,r,e),this.b=Ul(a,r,e-1/3)}return at.toWorkingColorSpace(this,s),this}setStyle(e,t=Ot){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ot){const n=bp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=er(e.r),this.g=er(e.g),this.b=er(e.b),this}copyLinearToSRGB(e){return this.r=xl(e.r),this.g=xl(e.g),this.b=xl(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ot){return at.fromWorkingColorSpace(Zt.copy(this),e),Math.round(Vt(Zt.r*255,0,255))*65536+Math.round(Vt(Zt.g*255,0,255))*256+Math.round(Vt(Zt.b*255,0,255))}getHexString(e=Ot){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=at.workingColorSpace){at.fromWorkingColorSpace(Zt.copy(this),t);const n=Zt.r,s=Zt.g,r=Zt.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const d=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=d<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=at.workingColorSpace){return at.fromWorkingColorSpace(Zt.copy(this),t),e.r=Zt.r,e.g=Zt.g,e.b=Zt.b,e}getStyle(e=Ot){at.fromWorkingColorSpace(Zt.copy(this),e);const t=Zt.r,n=Zt.g,s=Zt.b;return e!==Ot?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Di),this.setHSL(Di.h+e,Di.s+t,Di.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Di),e.getHSL(Xa);const n=sa(Di.h,Xa.h,t),s=sa(Di.s,Xa.s,t),r=sa(Di.l,Xa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Zt=new $e;$e.NAMES=bp;let C0=0;class Wn extends Sr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:C0++}),this.uuid=In(),this.name="",this.type="Material",this.blending=Zs,this.side=Ei,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=dc,this.blendDst=uc,this.blendEquation=as,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Yu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ms,this.stencilZFail=Ms,this.stencilZPass=Ms,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Zs&&(n.blending=this.blending),this.side!==Ei&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==dc&&(n.blendSrc=this.blendSrc),this.blendDst!==uc&&(n.blendDst=this.blendDst),this.blendEquation!==as&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==rr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Yu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ms&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ms&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ms&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class yi extends Wn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zn,this.combine=sp,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Pt=new P,$a=new le;class dn{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=jc,this.updateRanges=[],this.gpuType=Vn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)$a.fromBufferAttribute(this,t),$a.applyMatrix3(e),this.setXY(t,$a.x,$a.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyMatrix3(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyMatrix4(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyNormalMatrix(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.transformDirection(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ft(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Bn(t,this.array)),t}setX(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Bn(t,this.array)),t}setY(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Bn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Bn(t,this.array)),t}setW(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),s=ft(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),s=ft(s,this.array),r=ft(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==jc&&(e.usage=this.usage),e}}class wp extends dn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Ep extends dn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Wt extends dn{constructor(e,t,n){super(new Float32Array(e),t,n)}}let R0=0;const En=new qe,Ol=new St,Is=new P,_n=new ti,Or=new ti,zt=new P;class nn extends Sr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:R0++}),this.uuid=In(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(xp(e)?Ep:wp)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return En.makeRotationFromQuaternion(e),this.applyMatrix4(En),this}rotateX(e){return En.makeRotationX(e),this.applyMatrix4(En),this}rotateY(e){return En.makeRotationY(e),this.applyMatrix4(En),this}rotateZ(e){return En.makeRotationZ(e),this.applyMatrix4(En),this}translate(e,t,n){return En.makeTranslation(e,t,n),this.applyMatrix4(En),this}scale(e,t,n){return En.makeScale(e,t,n),this.applyMatrix4(En),this}lookAt(e){return Ol.lookAt(e),Ol.updateMatrix(),this.applyMatrix4(Ol.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Is).negate(),this.translate(Is.x,Is.y,Is.z),this}setFromPoints(e){const t=[];for(let n=0,s=e.length;n<s;n++){const r=e[n];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Wt(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ti);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];_n.setFromBufferAttribute(r),this.morphTargetsRelative?(zt.addVectors(this.boundingBox.min,_n.min),this.boundingBox.expandByPoint(zt),zt.addVectors(this.boundingBox.max,_n.max),this.boundingBox.expandByPoint(zt)):(this.boundingBox.expandByPoint(_n.min),this.boundingBox.expandByPoint(_n.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ni);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){const n=this.boundingSphere.center;if(_n.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];Or.setFromBufferAttribute(o),this.morphTargetsRelative?(zt.addVectors(_n.min,Or.min),_n.expandByPoint(zt),zt.addVectors(_n.max,Or.max),_n.expandByPoint(zt)):(_n.expandByPoint(Or.min),_n.expandByPoint(Or.max))}_n.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)zt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(zt));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)zt.fromBufferAttribute(o,c),l&&(Is.fromBufferAttribute(e,c),zt.add(Is)),s=Math.max(s,n.distanceToSquared(zt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new dn(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let D=0;D<n.count;D++)o[D]=new P,l[D]=new P;const c=new P,d=new P,u=new P,h=new le,f=new le,g=new le,v=new P,p=new P;function m(D,Y,x){c.fromBufferAttribute(n,D),d.fromBufferAttribute(n,Y),u.fromBufferAttribute(n,x),h.fromBufferAttribute(r,D),f.fromBufferAttribute(r,Y),g.fromBufferAttribute(r,x),d.sub(c),u.sub(c),f.sub(h),g.sub(h);const b=1/(f.x*g.y-g.x*f.y);isFinite(b)&&(v.copy(d).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(b),p.copy(u).multiplyScalar(f.x).addScaledVector(d,-g.x).multiplyScalar(b),o[D].add(v),o[Y].add(v),o[x].add(v),l[D].add(p),l[Y].add(p),l[x].add(p))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let D=0,Y=y.length;D<Y;++D){const x=y[D],b=x.start,B=x.count;for(let z=b,N=b+B;z<N;z+=3)m(e.getX(z+0),e.getX(z+1),e.getX(z+2))}const _=new P,S=new P,R=new P,A=new P;function E(D){R.fromBufferAttribute(s,D),A.copy(R);const Y=o[D];_.copy(Y),_.sub(R.multiplyScalar(R.dot(Y))).normalize(),S.crossVectors(A,Y);const b=S.dot(l[D])<0?-1:1;a.setXYZW(D,_.x,_.y,_.z,b)}for(let D=0,Y=y.length;D<Y;++D){const x=y[D],b=x.start,B=x.count;for(let z=b,N=b+B;z<N;z+=3)E(e.getX(z+0)),E(e.getX(z+1)),E(e.getX(z+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new dn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,f=n.count;h<f;h++)n.setXYZ(h,0,0,0);const s=new P,r=new P,a=new P,o=new P,l=new P,c=new P,d=new P,u=new P;if(e)for(let h=0,f=e.count;h<f;h+=3){const g=e.getX(h+0),v=e.getX(h+1),p=e.getX(h+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,p),d.subVectors(a,r),u.subVectors(s,r),d.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,p),o.add(d),l.add(d),c.add(d),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let h=0,f=t.count;h<f;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),a.fromBufferAttribute(t,h+2),d.subVectors(a,r),u.subVectors(s,r),d.cross(u),n.setXYZ(h+0,d.x,d.y,d.z),n.setXYZ(h+1,d.x,d.y,d.z),n.setXYZ(h+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)zt.fromBufferAttribute(e,t),zt.normalize(),e.setXYZ(t,zt.x,zt.y,zt.z)}toNonIndexed(){function e(o,l){const c=o.array,d=o.itemSize,u=o.normalized,h=new c.constructor(l.length*d);let f=0,g=0;for(let v=0,p=l.length;v<p;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*d;for(let m=0;m<d;m++)h[g++]=c[f++]}return new dn(h,d,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new nn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let d=0,u=c.length;d<u;d++){const h=c[d],f=e(h,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let u=0,h=c.length;u<h;u++){const f=c[u];d.push(f.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const c in s){const d=s[c];this.setAttribute(c,d.clone(t))}const r=e.morphAttributes;for(const c in r){const d=[],u=r[c];for(let h=0,f=u.length;h<f;h++)d.push(u[h].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,d=a.length;c<d;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const dh=new qe,Yi=new sl,qa=new ni,uh=new P,ja=new P,Ya=new P,Ka=new P,Fl=new P,Ja=new P,hh=new P,Za=new P;class Mt extends St{constructor(e=new nn,t=new yi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){Ja.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const d=o[l],u=r[l];d!==0&&(Fl.fromBufferAttribute(u,e),a?Ja.addScaledVector(Fl,d):Ja.addScaledVector(Fl.sub(t),d))}t.add(Ja)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),qa.copy(n.boundingSphere),qa.applyMatrix4(r),Yi.copy(e.ray).recast(e.near),!(qa.containsPoint(Yi.origin)===!1&&(Yi.intersectSphere(qa,uh)===null||Yi.origin.distanceToSquared(uh)>(e.far-e.near)**2))&&(dh.copy(r).invert(),Yi.copy(e.ray).applyMatrix4(dh),!(n.boundingBox!==null&&Yi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Yi)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,u=r.attributes.normal,h=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=h.length;g<v;g++){const p=h[g],m=a[p.materialIndex],y=Math.max(p.start,f.start),_=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let S=y,R=_;S<R;S+=3){const A=o.getX(S),E=o.getX(S+1),D=o.getX(S+2);s=Qa(this,m,e,n,c,d,u,A,E,D),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const y=o.getX(p),_=o.getX(p+1),S=o.getX(p+2);s=Qa(this,a,e,n,c,d,u,y,_,S),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=h.length;g<v;g++){const p=h[g],m=a[p.materialIndex],y=Math.max(p.start,f.start),_=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let S=y,R=_;S<R;S+=3){const A=S,E=S+1,D=S+2;s=Qa(this,m,e,n,c,d,u,A,E,D),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const y=p,_=p+1,S=p+2;s=Qa(this,a,e,n,c,d,u,y,_,S),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function P0(i,e,t,n,s,r,a,o){let l;if(e.side===pn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Ei,o),l===null)return null;Za.copy(o),Za.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Za);return c<t.near||c>t.far?null:{distance:c,point:Za.clone(),object:i}}function Qa(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,ja),i.getVertexPosition(l,Ya),i.getVertexPosition(c,Ka);const d=P0(i,e,t,n,ja,Ya,Ka,hh);if(d){const u=new P;Rn.getBarycoord(hh,ja,Ya,Ka,u),s&&(d.uv=Rn.getInterpolatedAttribute(s,o,l,c,u,new le)),r&&(d.uv1=Rn.getInterpolatedAttribute(r,o,l,c,u,new le)),a&&(d.normal=Rn.getInterpolatedAttribute(a,o,l,c,u,new P),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new P,materialIndex:0};Rn.getNormal(ja,Ya,Ka,h.normal),d.face=h,d.barycoord=u}return d}class Wi extends nn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],d=[],u=[];let h=0,f=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Wt(c,3)),this.setAttribute("normal",new Wt(d,3)),this.setAttribute("uv",new Wt(u,2));function g(v,p,m,y,_,S,R,A,E,D,Y){const x=S/E,b=R/D,B=S/2,z=R/2,N=A/2,G=E+1,L=D+1;let H=0,U=0;const W=new P;for(let K=0;K<L;K++){const q=K*b-z;for(let te=0;te<G;te++){const he=te*x-B;W[v]=he*y,W[p]=q*_,W[m]=N,c.push(W.x,W.y,W.z),W[v]=0,W[p]=0,W[m]=A>0?1:-1,d.push(W.x,W.y,W.z),u.push(te/E),u.push(1-K/D),H+=1}}for(let K=0;K<D;K++)for(let q=0;q<E;q++){const te=h+q+G*K,he=h+q+G*(K+1),X=h+(q+1)+G*(K+1),Z=h+(q+1)+G*K;l.push(te,he,Z),l.push(he,X,Z),U+=6}o.addGroup(f,U,Y),f+=U,h+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Wi(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function ur(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function rn(i){const e={};for(let t=0;t<i.length;t++){const n=ur(i[t]);for(const s in n)e[s]=n[s]}return e}function L0(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Tp(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:at.workingColorSpace}const I0={clone:ur,merge:rn};var D0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,N0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Qn extends Wn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=D0,this.fragmentShader=N0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ur(e.uniforms),this.uniformsGroups=L0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Ap extends St{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qe,this.projectionMatrix=new qe,this.projectionMatrixInverse=new qe,this.coordinateSystem=xi}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Ni=new P,fh=new le,ph=new le;class on extends Ap{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=dr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ia*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return dr*2*Math.atan(Math.tan(ia*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ni.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ni.x,Ni.y).multiplyScalar(-e/Ni.z),Ni.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ni.x,Ni.y).multiplyScalar(-e/Ni.z)}getViewSize(e,t){return this.getViewBounds(e,fh,ph),t.subVectors(ph,fh)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ia*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Ds=-90,Ns=1;class U0 extends St{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new on(Ds,Ns,e,t);s.layers=this.layers,this.add(s);const r=new on(Ds,Ns,e,t);r.layers=this.layers,this.add(r);const a=new on(Ds,Ns,e,t);a.layers=this.layers,this.add(a);const o=new on(Ds,Ns,e,t);o.layers=this.layers,this.add(o);const l=new on(Ds,Ns,e,t);l.layers=this.layers,this.add(l);const c=new on(Ds,Ns,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===xi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Bo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,d]=this.children,u=e.getRenderTarget(),h=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,s),e.render(t,d),e.setRenderTarget(u,h,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Cp extends Tt{constructor(e,t,n,s,r,a,o,l,c,d){e=e!==void 0?e:[],t=t!==void 0?t:ar,super(e,t,n,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class O0 extends gs{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Cp(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Kt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Wi(5,5,5),r=new Qn({name:"CubemapFromEquirect",uniforms:ur(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:pn,blending:zi});r.uniforms.tEquirect.value=t;const a=new Mt(s,r),o=t.minFilter;return t.minFilter===Hn&&(t.minFilter=Kt),new U0(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}const kl=new P,F0=new P,k0=new Ze;class es{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=kl.subVectors(n,t).cross(F0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(kl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||k0.getNormalMatrix(e),s=this.coplanarPoint(kl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Ki=new ni,eo=new P;class Wd{constructor(e=new es,t=new es,n=new es,s=new es,r=new es,a=new es){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=xi){const n=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],d=s[5],u=s[6],h=s[7],f=s[8],g=s[9],v=s[10],p=s[11],m=s[12],y=s[13],_=s[14],S=s[15];if(n[0].setComponents(l-r,h-c,p-f,S-m).normalize(),n[1].setComponents(l+r,h+c,p+f,S+m).normalize(),n[2].setComponents(l+a,h+d,p+g,S+y).normalize(),n[3].setComponents(l-a,h-d,p-g,S-y).normalize(),n[4].setComponents(l-o,h-u,p-v,S-_).normalize(),t===xi)n[5].setComponents(l+o,h+u,p+v,S+_).normalize();else if(t===Bo)n[5].setComponents(o,u,v,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ki.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ki.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ki)}intersectsSprite(e){return Ki.center.set(0,0,0),Ki.radius=.7071067811865476,Ki.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ki)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(eo.x=s.normal.x>0?e.max.x:e.min.x,eo.y=s.normal.y>0?e.max.y:e.min.y,eo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(eo)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Rp(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function B0(i){const e=new WeakMap;function t(o,l){const c=o.array,d=o.usage,u=c.byteLength,h=i.createBuffer();i.bindBuffer(l,h),i.bufferData(l,c,d),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const d=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,d);else{u.sort((f,g)=>f.start-g.start);let h=0;for(let f=1;f<u.length;f++){const g=u[h],v=u[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++h,u[h]=v)}u.length=h+1;for(let f=0,g=u.length;f<g;f++){const v=u[f];i.bufferSubData(c,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}class xs extends nn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,d=l+1,u=e/o,h=t/l,f=[],g=[],v=[],p=[];for(let m=0;m<d;m++){const y=m*h-a;for(let _=0;_<c;_++){const S=_*u-r;g.push(S,-y,0),v.push(0,0,1),p.push(_/o),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){const _=y+c*m,S=y+c*(m+1),R=y+1+c*(m+1),A=y+1+c*m;f.push(_,S,A),f.push(S,R,A)}this.setIndex(f),this.setAttribute("position",new Wt(g,3)),this.setAttribute("normal",new Wt(v,3)),this.setAttribute("uv",new Wt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new xs(e.width,e.height,e.widthSegments,e.heightSegments)}}var z0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,H0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,V0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,G0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,W0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,X0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,q0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,j0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Y0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,K0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,J0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Z0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Q0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ev=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,tv=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,nv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,iv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,sv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,av=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,ov=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,lv=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,cv=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,dv=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,uv=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,hv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,fv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,pv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,mv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,gv="gl_FragColor = linearToOutputTexel( gl_FragColor );",vv=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,_v=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,xv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,yv=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Sv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Mv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,bv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,wv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ev=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Tv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Av=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Cv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Rv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Pv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Lv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Iv=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Dv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Nv=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Uv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ov=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fv=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,kv=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Bv=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,zv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Hv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Vv=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Gv=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wv=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xv=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$v=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,qv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,jv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Yv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Jv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Zv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Qv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,e_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,t_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,n_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,i_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,s_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,r_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,a_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,o_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,l_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,c_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,d_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,u_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,h_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,f_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,p_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,m_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,g_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,v_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,__=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,x_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,y_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,S_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,M_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,b_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,w_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,E_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,T_=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,A_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,C_=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,R_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,P_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,L_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,I_=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,D_=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,N_=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,U_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,O_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,F_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,k_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const B_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,z_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,H_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,V_=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,G_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,W_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,X_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,$_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,q_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,j_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Y_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,K_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,J_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Z_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Q_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ex=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,nx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ix=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,sx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ax=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ox=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,dx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ux=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,px=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,mx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,vx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,_x=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ke={alphahash_fragment:z0,alphahash_pars_fragment:H0,alphamap_fragment:V0,alphamap_pars_fragment:G0,alphatest_fragment:W0,alphatest_pars_fragment:X0,aomap_fragment:$0,aomap_pars_fragment:q0,batching_pars_vertex:j0,batching_vertex:Y0,begin_vertex:K0,beginnormal_vertex:J0,bsdfs:Z0,iridescence_fragment:Q0,bumpmap_pars_fragment:ev,clipping_planes_fragment:tv,clipping_planes_pars_fragment:nv,clipping_planes_pars_vertex:iv,clipping_planes_vertex:sv,color_fragment:rv,color_pars_fragment:av,color_pars_vertex:ov,color_vertex:lv,common:cv,cube_uv_reflection_fragment:dv,defaultnormal_vertex:uv,displacementmap_pars_vertex:hv,displacementmap_vertex:fv,emissivemap_fragment:pv,emissivemap_pars_fragment:mv,colorspace_fragment:gv,colorspace_pars_fragment:vv,envmap_fragment:_v,envmap_common_pars_fragment:xv,envmap_pars_fragment:yv,envmap_pars_vertex:Sv,envmap_physical_pars_fragment:Iv,envmap_vertex:Mv,fog_vertex:bv,fog_pars_vertex:wv,fog_fragment:Ev,fog_pars_fragment:Tv,gradientmap_pars_fragment:Av,lightmap_pars_fragment:Cv,lights_lambert_fragment:Rv,lights_lambert_pars_fragment:Pv,lights_pars_begin:Lv,lights_toon_fragment:Dv,lights_toon_pars_fragment:Nv,lights_phong_fragment:Uv,lights_phong_pars_fragment:Ov,lights_physical_fragment:Fv,lights_physical_pars_fragment:kv,lights_fragment_begin:Bv,lights_fragment_maps:zv,lights_fragment_end:Hv,logdepthbuf_fragment:Vv,logdepthbuf_pars_fragment:Gv,logdepthbuf_pars_vertex:Wv,logdepthbuf_vertex:Xv,map_fragment:$v,map_pars_fragment:qv,map_particle_fragment:jv,map_particle_pars_fragment:Yv,metalnessmap_fragment:Kv,metalnessmap_pars_fragment:Jv,morphinstance_vertex:Zv,morphcolor_vertex:Qv,morphnormal_vertex:e_,morphtarget_pars_vertex:t_,morphtarget_vertex:n_,normal_fragment_begin:i_,normal_fragment_maps:s_,normal_pars_fragment:r_,normal_pars_vertex:a_,normal_vertex:o_,normalmap_pars_fragment:l_,clearcoat_normal_fragment_begin:c_,clearcoat_normal_fragment_maps:d_,clearcoat_pars_fragment:u_,iridescence_pars_fragment:h_,opaque_fragment:f_,packing:p_,premultiplied_alpha_fragment:m_,project_vertex:g_,dithering_fragment:v_,dithering_pars_fragment:__,roughnessmap_fragment:x_,roughnessmap_pars_fragment:y_,shadowmap_pars_fragment:S_,shadowmap_pars_vertex:M_,shadowmap_vertex:b_,shadowmask_pars_fragment:w_,skinbase_vertex:E_,skinning_pars_vertex:T_,skinning_vertex:A_,skinnormal_vertex:C_,specularmap_fragment:R_,specularmap_pars_fragment:P_,tonemapping_fragment:L_,tonemapping_pars_fragment:I_,transmission_fragment:D_,transmission_pars_fragment:N_,uv_pars_fragment:U_,uv_pars_vertex:O_,uv_vertex:F_,worldpos_vertex:k_,background_vert:B_,background_frag:z_,backgroundCube_vert:H_,backgroundCube_frag:V_,cube_vert:G_,cube_frag:W_,depth_vert:X_,depth_frag:$_,distanceRGBA_vert:q_,distanceRGBA_frag:j_,equirect_vert:Y_,equirect_frag:K_,linedashed_vert:J_,linedashed_frag:Z_,meshbasic_vert:Q_,meshbasic_frag:ex,meshlambert_vert:tx,meshlambert_frag:nx,meshmatcap_vert:ix,meshmatcap_frag:sx,meshnormal_vert:rx,meshnormal_frag:ax,meshphong_vert:ox,meshphong_frag:lx,meshphysical_vert:cx,meshphysical_frag:dx,meshtoon_vert:ux,meshtoon_frag:hx,points_vert:fx,points_frag:px,shadow_vert:mx,shadow_frag:gx,sprite_vert:vx,sprite_frag:_x},ve={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ze}},envmap:{envMap:{value:null},envMapRotation:{value:new Ze},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ze},normalScale:{value:new le(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0},uvTransform:{value:new Ze}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new le(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}}},$n={basic:{uniforms:rn([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.fog]),vertexShader:Ke.meshbasic_vert,fragmentShader:Ke.meshbasic_frag},lambert:{uniforms:rn([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new $e(0)}}]),vertexShader:Ke.meshlambert_vert,fragmentShader:Ke.meshlambert_frag},phong:{uniforms:rn([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30}}]),vertexShader:Ke.meshphong_vert,fragmentShader:Ke.meshphong_frag},standard:{uniforms:rn([ve.common,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.roughnessmap,ve.metalnessmap,ve.fog,ve.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag},toon:{uniforms:rn([ve.common,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.gradientmap,ve.fog,ve.lights,{emissive:{value:new $e(0)}}]),vertexShader:Ke.meshtoon_vert,fragmentShader:Ke.meshtoon_frag},matcap:{uniforms:rn([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,{matcap:{value:null}}]),vertexShader:Ke.meshmatcap_vert,fragmentShader:Ke.meshmatcap_frag},points:{uniforms:rn([ve.points,ve.fog]),vertexShader:Ke.points_vert,fragmentShader:Ke.points_frag},dashed:{uniforms:rn([ve.common,ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ke.linedashed_vert,fragmentShader:Ke.linedashed_frag},depth:{uniforms:rn([ve.common,ve.displacementmap]),vertexShader:Ke.depth_vert,fragmentShader:Ke.depth_frag},normal:{uniforms:rn([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,{opacity:{value:1}}]),vertexShader:Ke.meshnormal_vert,fragmentShader:Ke.meshnormal_frag},sprite:{uniforms:rn([ve.sprite,ve.fog]),vertexShader:Ke.sprite_vert,fragmentShader:Ke.sprite_frag},background:{uniforms:{uvTransform:{value:new Ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ke.background_vert,fragmentShader:Ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ze}},vertexShader:Ke.backgroundCube_vert,fragmentShader:Ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ke.cube_vert,fragmentShader:Ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ke.equirect_vert,fragmentShader:Ke.equirect_frag},distanceRGBA:{uniforms:rn([ve.common,ve.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ke.distanceRGBA_vert,fragmentShader:Ke.distanceRGBA_frag},shadow:{uniforms:rn([ve.lights,ve.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:Ke.shadow_vert,fragmentShader:Ke.shadow_frag}};$n.physical={uniforms:rn([$n.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ze},clearcoatNormalScale:{value:new le(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ze},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ze},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ze},transmissionSamplerSize:{value:new le},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ze},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ze},anisotropyVector:{value:new le},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ze}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag};const to={r:0,b:0,g:0},Ji=new Zn,xx=new qe;function yx(i,e,t,n,s,r,a){const o=new $e(0);let l=r===!0?0:1,c,d,u=null,h=0,f=null;function g(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?t:e).get(_)),_}function v(y){let _=!1;const S=g(y);S===null?m(o,l):S&&S.isColor&&(m(S,1),_=!0);const R=i.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,a):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function p(y,_){const S=g(_);S&&(S.isCubeTexture||S.mapping===nl)?(d===void 0&&(d=new Mt(new Wi(1,1,1),new Qn({name:"BackgroundCubeMaterial",uniforms:ur($n.backgroundCube.uniforms),vertexShader:$n.backgroundCube.vertexShader,fragmentShader:$n.backgroundCube.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(R,A,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Ji.copy(_.backgroundRotation),Ji.x*=-1,Ji.y*=-1,Ji.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Ji.y*=-1,Ji.z*=-1),d.material.uniforms.envMap.value=S,d.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(xx.makeRotationFromEuler(Ji)),d.material.toneMapped=at.getTransfer(S.colorSpace)!==_t,(u!==S||h!==S.version||f!==i.toneMapping)&&(d.material.needsUpdate=!0,u=S,h=S.version,f=i.toneMapping),d.layers.enableAll(),y.unshift(d,d.geometry,d.material,0,0,null)):S&&S.isTexture&&(c===void 0&&(c=new Mt(new xs(2,2),new Qn({name:"BackgroundMaterial",uniforms:ur($n.background.uniforms),vertexShader:$n.background.vertexShader,fragmentShader:$n.background.fragmentShader,side:Ei,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=S,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=at.getTransfer(S.colorSpace)!==_t,S.matrixAutoUpdate===!0&&S.updateMatrix(),c.material.uniforms.uvTransform.value.copy(S.matrix),(u!==S||h!==S.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=S,h=S.version,f=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,_){y.getRGB(to,Tp(i)),n.buffers.color.setClear(to.r,to.g,to.b,_,a)}return{getClearColor:function(){return o},setClearColor:function(y,_=1){o.set(y),l=_,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,m(o,l)},render:v,addToRenderList:p}}function Sx(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null);let r=s,a=!1;function o(x,b,B,z,N){let G=!1;const L=u(z,B,b);r!==L&&(r=L,c(r.object)),G=f(x,z,B,N),G&&g(x,z,B,N),N!==null&&e.update(N,i.ELEMENT_ARRAY_BUFFER),(G||a)&&(a=!1,S(x,b,B,z),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(N).buffer))}function l(){return i.createVertexArray()}function c(x){return i.bindVertexArray(x)}function d(x){return i.deleteVertexArray(x)}function u(x,b,B){const z=B.wireframe===!0;let N=n[x.id];N===void 0&&(N={},n[x.id]=N);let G=N[b.id];G===void 0&&(G={},N[b.id]=G);let L=G[z];return L===void 0&&(L=h(l()),G[z]=L),L}function h(x){const b=[],B=[],z=[];for(let N=0;N<t;N++)b[N]=0,B[N]=0,z[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:B,attributeDivisors:z,object:x,attributes:{},index:null}}function f(x,b,B,z){const N=r.attributes,G=b.attributes;let L=0;const H=B.getAttributes();for(const U in H)if(H[U].location>=0){const K=N[U];let q=G[U];if(q===void 0&&(U==="instanceMatrix"&&x.instanceMatrix&&(q=x.instanceMatrix),U==="instanceColor"&&x.instanceColor&&(q=x.instanceColor)),K===void 0||K.attribute!==q||q&&K.data!==q.data)return!0;L++}return r.attributesNum!==L||r.index!==z}function g(x,b,B,z){const N={},G=b.attributes;let L=0;const H=B.getAttributes();for(const U in H)if(H[U].location>=0){let K=G[U];K===void 0&&(U==="instanceMatrix"&&x.instanceMatrix&&(K=x.instanceMatrix),U==="instanceColor"&&x.instanceColor&&(K=x.instanceColor));const q={};q.attribute=K,K&&K.data&&(q.data=K.data),N[U]=q,L++}r.attributes=N,r.attributesNum=L,r.index=z}function v(){const x=r.newAttributes;for(let b=0,B=x.length;b<B;b++)x[b]=0}function p(x){m(x,0)}function m(x,b){const B=r.newAttributes,z=r.enabledAttributes,N=r.attributeDivisors;B[x]=1,z[x]===0&&(i.enableVertexAttribArray(x),z[x]=1),N[x]!==b&&(i.vertexAttribDivisor(x,b),N[x]=b)}function y(){const x=r.newAttributes,b=r.enabledAttributes;for(let B=0,z=b.length;B<z;B++)b[B]!==x[B]&&(i.disableVertexAttribArray(B),b[B]=0)}function _(x,b,B,z,N,G,L){L===!0?i.vertexAttribIPointer(x,b,B,N,G):i.vertexAttribPointer(x,b,B,z,N,G)}function S(x,b,B,z){v();const N=z.attributes,G=B.getAttributes(),L=b.defaultAttributeValues;for(const H in G){const U=G[H];if(U.location>=0){let W=N[H];if(W===void 0&&(H==="instanceMatrix"&&x.instanceMatrix&&(W=x.instanceMatrix),H==="instanceColor"&&x.instanceColor&&(W=x.instanceColor)),W!==void 0){const K=W.normalized,q=W.itemSize,te=e.get(W);if(te===void 0)continue;const he=te.buffer,X=te.type,Z=te.bytesPerElement,pe=X===i.INT||X===i.UNSIGNED_INT||W.gpuType===Ud;if(W.isInterleavedBufferAttribute){const ce=W.data,Re=ce.stride,De=W.offset;if(ce.isInstancedInterleavedBuffer){for(let Be=0;Be<U.locationSize;Be++)m(U.location+Be,ce.meshPerAttribute);x.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let Be=0;Be<U.locationSize;Be++)p(U.location+Be);i.bindBuffer(i.ARRAY_BUFFER,he);for(let Be=0;Be<U.locationSize;Be++)_(U.location+Be,q/U.locationSize,X,K,Re*Z,(De+q/U.locationSize*Be)*Z,pe)}else{if(W.isInstancedBufferAttribute){for(let ce=0;ce<U.locationSize;ce++)m(U.location+ce,W.meshPerAttribute);x.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let ce=0;ce<U.locationSize;ce++)p(U.location+ce);i.bindBuffer(i.ARRAY_BUFFER,he);for(let ce=0;ce<U.locationSize;ce++)_(U.location+ce,q/U.locationSize,X,K,q*Z,q/U.locationSize*ce*Z,pe)}}else if(L!==void 0){const K=L[H];if(K!==void 0)switch(K.length){case 2:i.vertexAttrib2fv(U.location,K);break;case 3:i.vertexAttrib3fv(U.location,K);break;case 4:i.vertexAttrib4fv(U.location,K);break;default:i.vertexAttrib1fv(U.location,K)}}}}y()}function R(){D();for(const x in n){const b=n[x];for(const B in b){const z=b[B];for(const N in z)d(z[N].object),delete z[N];delete b[B]}delete n[x]}}function A(x){if(n[x.id]===void 0)return;const b=n[x.id];for(const B in b){const z=b[B];for(const N in z)d(z[N].object),delete z[N];delete b[B]}delete n[x.id]}function E(x){for(const b in n){const B=n[b];if(B[x.id]===void 0)continue;const z=B[x.id];for(const N in z)d(z[N].object),delete z[N];delete B[x.id]}}function D(){Y(),a=!0,r!==s&&(r=s,c(r.object))}function Y(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:D,resetDefaultState:Y,dispose:R,releaseStatesOfGeometry:A,releaseStatesOfProgram:E,initAttributes:v,enableAttribute:p,disableUnusedAttributes:y}}function Mx(i,e,t){let n;function s(c){n=c}function r(c,d){i.drawArrays(n,c,d),t.update(d,n,1)}function a(c,d,u){u!==0&&(i.drawArraysInstanced(n,c,d,u),t.update(d,n,u))}function o(c,d,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,u);let f=0;for(let g=0;g<u;g++)f+=d[g];t.update(f,n,1)}function l(c,d,u,h){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)a(c[g],d[g],h[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,d,0,h,0,u);let g=0;for(let v=0;v<u;v++)g+=d[v];for(let v=0;v<h.length;v++)t.update(g,n,h[v])}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function bx(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const E=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(E){return!(E!==Pn&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(E){const D=E===La&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==Ti&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==Vn&&!D)}function l(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const u=t.logarithmicDepthBuffer===!0,h=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control");if(h===!0){const E=e.get("EXT_clip_control");E.clipControlEXT(E.LOWER_LEFT_EXT,E.ZERO_TO_ONE_EXT)}const f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),S=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:h,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:y,maxVaryings:_,maxFragmentUniforms:S,vertexTextures:R,maxSamples:A}}function wx(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new es,o=new Ze,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,h){const f=u.length!==0||h||n!==0||s;return s=h,n=u.length,f},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,h){t=d(u,h,0)},this.setState=function(u,h,f){const g=u.clippingPlanes,v=u.clipIntersection,p=u.clipShadows,m=i.get(u);if(!s||g===null||g.length===0||r&&!p)r?d(null):c();else{const y=r?0:n,_=y*4;let S=m.clippingState||null;l.value=S,S=d(g,h,_,f);for(let R=0;R!==_;++R)S[R]=t[R];m.clippingState=S,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(u,h,f,g){const v=u!==null?u.length:0;let p=null;if(v!==0){if(p=l.value,g!==!0||p===null){const m=f+v*4,y=h.matrixWorldInverse;o.getNormalMatrix(y),(p===null||p.length<m)&&(p=new Float32Array(m));for(let _=0,S=f;_!==v;++_,S+=4)a.copy(u[_]).applyMatrix4(y,o),a.normal.toArray(p,S),p[S+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,p}}function Ex(i){let e=new WeakMap;function t(a,o){return o===xc?a.mapping=ar:o===yc&&(a.mapping=or),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===xc||o===yc)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new O0(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}class Xd extends Ap{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const qs=4,mh=[.125,.215,.35,.446,.526,.582],os=20,Bl=new Xd,gh=new $e;let zl=null,Hl=0,Vl=0,Gl=!1;const ts=(1+Math.sqrt(5))/2,Us=1/ts,vh=[new P(-ts,Us,0),new P(ts,Us,0),new P(-Us,0,ts),new P(Us,0,ts),new P(0,ts,-Us),new P(0,ts,Us),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)];class _h{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){zl=this._renderer.getRenderTarget(),Hl=this._renderer.getActiveCubeFace(),Vl=this._renderer.getActiveMipmapLevel(),Gl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=yh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(zl,Hl,Vl),this._renderer.xr.enabled=Gl,e.scissorTest=!1,no(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ar||e.mapping===or?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),zl=this._renderer.getRenderTarget(),Hl=this._renderer.getActiveCubeFace(),Vl=this._renderer.getActiveMipmapLevel(),Gl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Kt,minFilter:Kt,generateMipmaps:!1,type:La,format:Pn,colorSpace:Xt,depthBuffer:!1},s=xh(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=xh(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Tx(r)),this._blurMaterial=Ax(r,e,t)}return s}_compileMaterial(e){const t=new Mt(this._lodPlanes[0],e);this._renderer.compile(t,Bl)}_sceneToCubeUV(e,t,n,s){const o=new on(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],d=this._renderer,u=d.autoClear,h=d.toneMapping;d.getClearColor(gh),d.toneMapping=Hi,d.autoClear=!1;const f=new yi({name:"PMREM.Background",side:pn,depthWrite:!1,depthTest:!1}),g=new Mt(new Wi,f);let v=!1;const p=e.background;p?p.isColor&&(f.color.copy(p),e.background=null,v=!0):(f.color.copy(gh),v=!0);for(let m=0;m<6;m++){const y=m%3;y===0?(o.up.set(0,l[m],0),o.lookAt(c[m],0,0)):y===1?(o.up.set(0,0,l[m]),o.lookAt(0,c[m],0)):(o.up.set(0,l[m],0),o.lookAt(0,0,c[m]));const _=this._cubeSize;no(s,y*_,m>2?_:0,_,_),d.setRenderTarget(s),v&&d.render(g,o),d.render(e,o)}g.geometry.dispose(),g.material.dispose(),d.toneMapping=h,d.autoClear=u,e.background=p}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===ar||e.mapping===or;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Sh()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=yh());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new Mt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;no(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,Bl)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=vh[(s-r-1)%vh.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,u=new Mt(this._lodPlanes[s],c),h=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*os-1),v=r/g,p=isFinite(r)?1+Math.floor(d*v):os;p>os&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${os}`);const m=[];let y=0;for(let E=0;E<os;++E){const D=E/v,Y=Math.exp(-D*D/2);m.push(Y),E===0?y+=Y:E<p&&(y+=2*Y)}for(let E=0;E<m.length;E++)m[E]=m[E]/y;h.envMap.value=e.texture,h.samples.value=p,h.weights.value=m,h.latitudinal.value=a==="latitudinal",o&&(h.poleAxis.value=o);const{_lodMax:_}=this;h.dTheta.value=g,h.mipInt.value=_-n;const S=this._sizeLods[s],R=3*S*(s>_-qs?s-_+qs:0),A=4*(this._cubeSize-S);no(t,R,A,3*S,2*S),l.setRenderTarget(t),l.render(u,Bl)}}function Tx(i){const e=[],t=[],n=[];let s=i;const r=i-qs+1+mh.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>i-qs?l=mh[a-i+qs-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),d=-c,u=1+c,h=[d,d,u,d,u,u,d,d,u,u,d,u],f=6,g=6,v=3,p=2,m=1,y=new Float32Array(v*g*f),_=new Float32Array(p*g*f),S=new Float32Array(m*g*f);for(let A=0;A<f;A++){const E=A%3*2/3-1,D=A>2?0:-1,Y=[E,D,0,E+2/3,D,0,E+2/3,D+1,0,E,D,0,E+2/3,D+1,0,E,D+1,0];y.set(Y,v*g*A),_.set(h,p*g*A);const x=[A,A,A,A,A,A];S.set(x,m*g*A)}const R=new nn;R.setAttribute("position",new dn(y,v)),R.setAttribute("uv",new dn(_,p)),R.setAttribute("faceIndex",new dn(S,m)),e.push(R),s>qs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function xh(i,e,t){const n=new gs(i,e,t);return n.texture.mapping=nl,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function no(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Ax(i,e,t){const n=new Float32Array(os),s=new P(0,1,0);return new Qn({name:"SphericalGaussianBlur",defines:{n:os,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:$d(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:zi,depthTest:!1,depthWrite:!1})}function yh(){return new Qn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:$d(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:zi,depthTest:!1,depthWrite:!1})}function Sh(){return new Qn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:$d(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:zi,depthTest:!1,depthWrite:!1})}function $d(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Cx(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===xc||l===yc,d=l===ar||l===or;if(c||d){let u=e.get(o);const h=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==h)return t===null&&(t=new _h(i)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||d&&f&&s(f)?(t===null&&(t=new _h(i)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0;const c=6;for(let d=0;d<c;d++)o[d]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Rx(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Eo("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Px(i,e,t,n){const s={},r=new WeakMap;function a(u){const h=u.target;h.index!==null&&e.remove(h.index);for(const g in h.attributes)e.remove(h.attributes[g]);for(const g in h.morphAttributes){const v=h.morphAttributes[g];for(let p=0,m=v.length;p<m;p++)e.remove(v[p])}h.removeEventListener("dispose",a),delete s[h.id];const f=r.get(h);f&&(e.remove(f),r.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function o(u,h){return s[h.id]===!0||(h.addEventListener("dispose",a),s[h.id]=!0,t.memory.geometries++),h}function l(u){const h=u.attributes;for(const g in h)e.update(h[g],i.ARRAY_BUFFER);const f=u.morphAttributes;for(const g in f){const v=f[g];for(let p=0,m=v.length;p<m;p++)e.update(v[p],i.ARRAY_BUFFER)}}function c(u){const h=[],f=u.index,g=u.attributes.position;let v=0;if(f!==null){const y=f.array;v=f.version;for(let _=0,S=y.length;_<S;_+=3){const R=y[_+0],A=y[_+1],E=y[_+2];h.push(R,A,A,E,E,R)}}else if(g!==void 0){const y=g.array;v=g.version;for(let _=0,S=y.length/3-1;_<S;_+=3){const R=_+0,A=_+1,E=_+2;h.push(R,A,A,E,E,R)}}else return;const p=new(xp(h)?Ep:wp)(h,1);p.version=v;const m=r.get(u);m&&e.remove(m),r.set(u,p)}function d(u){const h=r.get(u);if(h){const f=u.index;f!==null&&h.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:d}}function Lx(i,e,t){let n;function s(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function l(h,f){i.drawElements(n,f,r,h*a),t.update(f,n,1)}function c(h,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,h*a,g),t.update(f,n,g))}function d(h,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,h,0,g);let p=0;for(let m=0;m<g;m++)p+=f[m];t.update(p,n,1)}function u(h,f,g,v){if(g===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<h.length;m++)c(h[m]/a,f[m],v[m]);else{p.multiDrawElementsInstancedWEBGL(n,f,0,r,h,0,v,0,g);let m=0;for(let y=0;y<g;y++)m+=f[y];for(let y=0;y<v.length;y++)t.update(m,n,v[y])}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=u}function Ix(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Dx(i,e,t){const n=new WeakMap,s=new ct;function r(a,o,l){const c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=d!==void 0?d.length:0;let h=n.get(o);if(h===void 0||h.count!==u){let x=function(){D.dispose(),n.delete(o),o.removeEventListener("dispose",x)};var f=x;h!==void 0&&h.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],y=o.morphAttributes.normal||[],_=o.morphAttributes.color||[];let S=0;g===!0&&(S=1),v===!0&&(S=2),p===!0&&(S=3);let R=o.attributes.position.count*S,A=1;R>e.maxTextureSize&&(A=Math.ceil(R/e.maxTextureSize),R=e.maxTextureSize);const E=new Float32Array(R*A*4*u),D=new Sp(E,R,A,u);D.type=Vn,D.needsUpdate=!0;const Y=S*4;for(let b=0;b<u;b++){const B=m[b],z=y[b],N=_[b],G=R*A*4*b;for(let L=0;L<B.count;L++){const H=L*Y;g===!0&&(s.fromBufferAttribute(B,L),E[G+H+0]=s.x,E[G+H+1]=s.y,E[G+H+2]=s.z,E[G+H+3]=0),v===!0&&(s.fromBufferAttribute(z,L),E[G+H+4]=s.x,E[G+H+5]=s.y,E[G+H+6]=s.z,E[G+H+7]=0),p===!0&&(s.fromBufferAttribute(N,L),E[G+H+8]=s.x,E[G+H+9]=s.y,E[G+H+10]=s.z,E[G+H+11]=N.itemSize===4?s.w:1)}}h={count:u,texture:D,size:new le(R,A)},n.set(o,h),o.addEventListener("dispose",x)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let g=0;for(let p=0;p<c.length;p++)g+=c[p];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function Nx(i,e,t,n){let s=new WeakMap;function r(l){const c=n.render.frame,d=l.geometry,u=e.get(l,d);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const h=l.skeleton;s.get(h)!==c&&(h.update(),s.set(h,c))}return u}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}class Pp extends Tt{constructor(e,t,n,s,r,a,o,l,c,d=Qs){if(d!==Qs&&d!==cr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===Qs&&(n=ms),n===void 0&&d===cr&&(n=lr),super(null,s,r,a,o,l,d,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:cn,this.minFilter=l!==void 0?l:cn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Lp=new Tt,Mh=new Pp(1,1),Ip=new Sp,Dp=new y0,Np=new Cp,bh=[],wh=[],Eh=new Float32Array(16),Th=new Float32Array(9),Ah=new Float32Array(4);function Mr(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=bh[s];if(r===void 0&&(r=new Float32Array(s),bh[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Ft(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function kt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function rl(i,e){let t=wh[e];t===void 0&&(t=new Int32Array(e),wh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Ux(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Ox(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ft(t,e))return;i.uniform2fv(this.addr,e),kt(t,e)}}function Fx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ft(t,e))return;i.uniform3fv(this.addr,e),kt(t,e)}}function kx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ft(t,e))return;i.uniform4fv(this.addr,e),kt(t,e)}}function Bx(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ft(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),kt(t,e)}else{if(Ft(t,n))return;Ah.set(n),i.uniformMatrix2fv(this.addr,!1,Ah),kt(t,n)}}function zx(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ft(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),kt(t,e)}else{if(Ft(t,n))return;Th.set(n),i.uniformMatrix3fv(this.addr,!1,Th),kt(t,n)}}function Hx(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ft(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),kt(t,e)}else{if(Ft(t,n))return;Eh.set(n),i.uniformMatrix4fv(this.addr,!1,Eh),kt(t,n)}}function Vx(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Gx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ft(t,e))return;i.uniform2iv(this.addr,e),kt(t,e)}}function Wx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ft(t,e))return;i.uniform3iv(this.addr,e),kt(t,e)}}function Xx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ft(t,e))return;i.uniform4iv(this.addr,e),kt(t,e)}}function $x(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function qx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ft(t,e))return;i.uniform2uiv(this.addr,e),kt(t,e)}}function jx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ft(t,e))return;i.uniform3uiv(this.addr,e),kt(t,e)}}function Yx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ft(t,e))return;i.uniform4uiv(this.addr,e),kt(t,e)}}function Kx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Mh.compareFunction=_p,r=Mh):r=Lp,t.setTexture2D(e||r,s)}function Jx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Dp,s)}function Zx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Np,s)}function Qx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Ip,s)}function ey(i){switch(i){case 5126:return Ux;case 35664:return Ox;case 35665:return Fx;case 35666:return kx;case 35674:return Bx;case 35675:return zx;case 35676:return Hx;case 5124:case 35670:return Vx;case 35667:case 35671:return Gx;case 35668:case 35672:return Wx;case 35669:case 35673:return Xx;case 5125:return $x;case 36294:return qx;case 36295:return jx;case 36296:return Yx;case 35678:case 36198:case 36298:case 36306:case 35682:return Kx;case 35679:case 36299:case 36307:return Jx;case 35680:case 36300:case 36308:case 36293:return Zx;case 36289:case 36303:case 36311:case 36292:return Qx}}function ty(i,e){i.uniform1fv(this.addr,e)}function ny(i,e){const t=Mr(e,this.size,2);i.uniform2fv(this.addr,t)}function iy(i,e){const t=Mr(e,this.size,3);i.uniform3fv(this.addr,t)}function sy(i,e){const t=Mr(e,this.size,4);i.uniform4fv(this.addr,t)}function ry(i,e){const t=Mr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function ay(i,e){const t=Mr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function oy(i,e){const t=Mr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function ly(i,e){i.uniform1iv(this.addr,e)}function cy(i,e){i.uniform2iv(this.addr,e)}function dy(i,e){i.uniform3iv(this.addr,e)}function uy(i,e){i.uniform4iv(this.addr,e)}function hy(i,e){i.uniform1uiv(this.addr,e)}function fy(i,e){i.uniform2uiv(this.addr,e)}function py(i,e){i.uniform3uiv(this.addr,e)}function my(i,e){i.uniform4uiv(this.addr,e)}function gy(i,e,t){const n=this.cache,s=e.length,r=rl(t,s);Ft(n,r)||(i.uniform1iv(this.addr,r),kt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Lp,r[a])}function vy(i,e,t){const n=this.cache,s=e.length,r=rl(t,s);Ft(n,r)||(i.uniform1iv(this.addr,r),kt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Dp,r[a])}function _y(i,e,t){const n=this.cache,s=e.length,r=rl(t,s);Ft(n,r)||(i.uniform1iv(this.addr,r),kt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Np,r[a])}function xy(i,e,t){const n=this.cache,s=e.length,r=rl(t,s);Ft(n,r)||(i.uniform1iv(this.addr,r),kt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Ip,r[a])}function yy(i){switch(i){case 5126:return ty;case 35664:return ny;case 35665:return iy;case 35666:return sy;case 35674:return ry;case 35675:return ay;case 35676:return oy;case 5124:case 35670:return ly;case 35667:case 35671:return cy;case 35668:case 35672:return dy;case 35669:case 35673:return uy;case 5125:return hy;case 36294:return fy;case 36295:return py;case 36296:return my;case 35678:case 36198:case 36298:case 36306:case 35682:return gy;case 35679:case 36299:case 36307:return vy;case 35680:case 36300:case 36308:case 36293:return _y;case 36289:case 36303:case 36311:case 36292:return xy}}class Sy{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ey(t.type)}}class My{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=yy(t.type)}}class by{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const Wl=/(\w+)(\])?(\[|\.)?/g;function Ch(i,e){i.seq.push(e),i.map[e.id]=e}function wy(i,e,t){const n=i.name,s=n.length;for(Wl.lastIndex=0;;){const r=Wl.exec(n),a=Wl.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Ch(t,c===void 0?new Sy(o,i,e):new My(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new by(o),Ch(t,u)),t=u}}}class To{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);wy(r,a,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function Rh(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Ey=37297;let Ty=0;function Ay(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}function Cy(i){const e=at.getPrimaries(at.workingColorSpace),t=at.getPrimaries(i);let n;switch(e===t?n="":e===ko&&t===Fo?n="LinearDisplayP3ToLinearSRGB":e===Fo&&t===ko&&(n="LinearSRGBToLinearDisplayP3"),i){case Xt:case il:return[n,"LinearTransferOETF"];case Ot:case Vd:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function Ph(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Ay(i.getShaderSource(e),a)}else return s}function Ry(i,e){const t=Cy(e);return`vec4 ${i}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function Py(i,e){let t;switch(e){case Cg:t="Linear";break;case Rg:t="Reinhard";break;case Pg:t="Cineon";break;case Lg:t="ACESFilmic";break;case Dg:t="AgX";break;case Ng:t="Neutral";break;case Ig:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const io=new P;function Ly(){at.getLuminanceCoefficients(io);const i=io.x.toFixed(4),e=io.y.toFixed(4),t=io.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Iy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Qr).join(`
`)}function Dy(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ny(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Qr(i){return i!==""}function Lh(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Ih(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Uy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Yc(i){return i.replace(Uy,Fy)}const Oy=new Map;function Fy(i,e){let t=Ke[e];if(t===void 0){const n=Oy.get(e);if(n!==void 0)t=Ke[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Yc(t)}const ky=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Dh(i){return i.replace(ky,By)}function By(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Nh(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function zy(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===ip?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===og?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===pi&&(e="SHADOWMAP_TYPE_VSM"),e}function Hy(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ar:case or:e="ENVMAP_TYPE_CUBE";break;case nl:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Vy(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case or:e="ENVMAP_MODE_REFRACTION";break}return e}function Gy(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case sp:e="ENVMAP_BLENDING_MULTIPLY";break;case Tg:e="ENVMAP_BLENDING_MIX";break;case Ag:e="ENVMAP_BLENDING_ADD";break}return e}function Wy(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function Xy(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=zy(t),c=Hy(t),d=Vy(t),u=Gy(t),h=Wy(t),f=Iy(t),g=Dy(r),v=s.createProgram();let p,m,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Qr).join(`
`),p.length>0&&(p+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Qr).join(`
`),m.length>0&&(m+=`
`)):(p=[Nh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Qr).join(`
`),m=[Nh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+u:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Hi?"#define TONE_MAPPING":"",t.toneMapping!==Hi?Ke.tonemapping_pars_fragment:"",t.toneMapping!==Hi?Py("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ke.colorspace_pars_fragment,Ry("linearToOutputTexel",t.outputColorSpace),Ly(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Qr).join(`
`)),a=Yc(a),a=Lh(a,t),a=Ih(a,t),o=Yc(o),o=Lh(o,t),o=Ih(o,t),a=Dh(a),o=Dh(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,m=["#define varying in",t.glslVersion===Ku?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ku?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const _=y+p+a,S=y+m+o,R=Rh(s,s.VERTEX_SHADER,_),A=Rh(s,s.FRAGMENT_SHADER,S);s.attachShader(v,R),s.attachShader(v,A),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function E(b){if(i.debug.checkShaderErrors){const B=s.getProgramInfoLog(v).trim(),z=s.getShaderInfoLog(R).trim(),N=s.getShaderInfoLog(A).trim();let G=!0,L=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,R,A);else{const H=Ph(s,R,"vertex"),U=Ph(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+b.name+`
Material Type: `+b.type+`

Program Info Log: `+B+`
`+H+`
`+U)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(z===""||N==="")&&(L=!1);L&&(b.diagnostics={runnable:G,programLog:B,vertexShader:{log:z,prefix:p},fragmentShader:{log:N,prefix:m}})}s.deleteShader(R),s.deleteShader(A),D=new To(s,v),Y=Ny(s,v)}let D;this.getUniforms=function(){return D===void 0&&E(this),D};let Y;this.getAttributes=function(){return Y===void 0&&E(this),Y};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=s.getProgramParameter(v,Ey)),x},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Ty++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=R,this.fragmentShader=A,this}let $y=0;class qy{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new jy(e),t.set(e,n)),n}}class jy{constructor(e){this.id=$y++,this.code=e,this.usedTimes=0}}function Yy(i,e,t,n,s,r,a){const o=new Mp,l=new qy,c=new Set,d=[],u=s.logarithmicDepthBuffer,h=s.reverseDepthBuffer,f=s.vertexTextures;let g=s.precision;const v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(x){return c.add(x),x===0?"uv":`uv${x}`}function m(x,b,B,z,N){const G=z.fog,L=N.geometry,H=x.isMeshStandardMaterial?z.environment:null,U=(x.isMeshStandardMaterial?t:e).get(x.envMap||H),W=U&&U.mapping===nl?U.image.height:null,K=v[x.type];x.precision!==null&&(g=s.getMaxPrecision(x.precision),g!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",g,"instead."));const q=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,te=q!==void 0?q.length:0;let he=0;L.morphAttributes.position!==void 0&&(he=1),L.morphAttributes.normal!==void 0&&(he=2),L.morphAttributes.color!==void 0&&(he=3);let X,Z,pe,ce;if(K){const hn=$n[K];X=hn.vertexShader,Z=hn.fragmentShader}else X=x.vertexShader,Z=x.fragmentShader,l.update(x),pe=l.getVertexShaderID(x),ce=l.getFragmentShaderID(x);const Re=i.getRenderTarget(),De=N.isInstancedMesh===!0,Be=N.isBatchedMesh===!0,je=!!x.map,ne=!!x.matcap,C=!!U,fe=!!x.aoMap,ue=!!x.lightMap,ae=!!x.bumpMap,me=!!x.normalMap,Oe=!!x.displacementMap,ye=!!x.emissiveMap,T=!!x.metalnessMap,M=!!x.roughnessMap,V=x.anisotropy>0,Q=x.clearcoat>0,ie=x.dispersion>0,ee=x.iridescence>0,Le=x.sheen>0,ge=x.transmission>0,we=V&&!!x.anisotropyMap,tt=Q&&!!x.clearcoatMap,oe=Q&&!!x.clearcoatNormalMap,Ee=Q&&!!x.clearcoatRoughnessMap,We=ee&&!!x.iridescenceMap,Xe=ee&&!!x.iridescenceThicknessMap,Ae=Le&&!!x.sheenColorMap,nt=Le&&!!x.sheenRoughnessMap,Ye=!!x.specularMap,gt=!!x.specularColorMap,O=!!x.specularIntensityMap,Se=ge&&!!x.transmissionMap,J=ge&&!!x.thicknessMap,se=!!x.gradientMap,_e=!!x.alphaMap,Me=x.alphaTest>0,rt=!!x.alphaHash,Rt=!!x.extensions;let un=Hi;x.toneMapped&&(Re===null||Re.isXRRenderTarget===!0)&&(un=i.toneMapping);const ot={shaderID:K,shaderType:x.type,shaderName:x.name,vertexShader:X,fragmentShader:Z,defines:x.defines,customVertexShaderID:pe,customFragmentShaderID:ce,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:g,batching:Be,batchingColor:Be&&N._colorsTexture!==null,instancing:De,instancingColor:De&&N.instanceColor!==null,instancingMorph:De&&N.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:Re===null?i.outputColorSpace:Re.isXRRenderTarget===!0?Re.texture.colorSpace:Xt,alphaToCoverage:!!x.alphaToCoverage,map:je,matcap:ne,envMap:C,envMapMode:C&&U.mapping,envMapCubeUVHeight:W,aoMap:fe,lightMap:ue,bumpMap:ae,normalMap:me,displacementMap:f&&Oe,emissiveMap:ye,normalMapObjectSpace:me&&x.normalMapType===zg,normalMapTangentSpace:me&&x.normalMapType===vp,metalnessMap:T,roughnessMap:M,anisotropy:V,anisotropyMap:we,clearcoat:Q,clearcoatMap:tt,clearcoatNormalMap:oe,clearcoatRoughnessMap:Ee,dispersion:ie,iridescence:ee,iridescenceMap:We,iridescenceThicknessMap:Xe,sheen:Le,sheenColorMap:Ae,sheenRoughnessMap:nt,specularMap:Ye,specularColorMap:gt,specularIntensityMap:O,transmission:ge,transmissionMap:Se,thicknessMap:J,gradientMap:se,opaque:x.transparent===!1&&x.blending===Zs&&x.alphaToCoverage===!1,alphaMap:_e,alphaTest:Me,alphaHash:rt,combine:x.combine,mapUv:je&&p(x.map.channel),aoMapUv:fe&&p(x.aoMap.channel),lightMapUv:ue&&p(x.lightMap.channel),bumpMapUv:ae&&p(x.bumpMap.channel),normalMapUv:me&&p(x.normalMap.channel),displacementMapUv:Oe&&p(x.displacementMap.channel),emissiveMapUv:ye&&p(x.emissiveMap.channel),metalnessMapUv:T&&p(x.metalnessMap.channel),roughnessMapUv:M&&p(x.roughnessMap.channel),anisotropyMapUv:we&&p(x.anisotropyMap.channel),clearcoatMapUv:tt&&p(x.clearcoatMap.channel),clearcoatNormalMapUv:oe&&p(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ee&&p(x.clearcoatRoughnessMap.channel),iridescenceMapUv:We&&p(x.iridescenceMap.channel),iridescenceThicknessMapUv:Xe&&p(x.iridescenceThicknessMap.channel),sheenColorMapUv:Ae&&p(x.sheenColorMap.channel),sheenRoughnessMapUv:nt&&p(x.sheenRoughnessMap.channel),specularMapUv:Ye&&p(x.specularMap.channel),specularColorMapUv:gt&&p(x.specularColorMap.channel),specularIntensityMapUv:O&&p(x.specularIntensityMap.channel),transmissionMapUv:Se&&p(x.transmissionMap.channel),thicknessMapUv:J&&p(x.thicknessMap.channel),alphaMapUv:_e&&p(x.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(me||V),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!L.attributes.uv&&(je||_e),fog:!!G,useFog:x.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:x.flatShading===!0,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:h,skinning:N.isSkinnedMesh===!0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:te,morphTextureStride:he,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&B.length>0,shadowMapType:i.shadowMap.type,toneMapping:un,decodeVideoTexture:je&&x.map.isVideoTexture===!0&&at.getTransfer(x.map.colorSpace)===_t,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===jn,flipSided:x.side===pn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Rt&&x.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Rt&&x.extensions.multiDraw===!0||Be)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return ot.vertexUv1s=c.has(1),ot.vertexUv2s=c.has(2),ot.vertexUv3s=c.has(3),c.clear(),ot}function y(x){const b=[];if(x.shaderID?b.push(x.shaderID):(b.push(x.customVertexShaderID),b.push(x.customFragmentShaderID)),x.defines!==void 0)for(const B in x.defines)b.push(B),b.push(x.defines[B]);return x.isRawShaderMaterial===!1&&(_(b,x),S(b,x),b.push(i.outputColorSpace)),b.push(x.customProgramCacheKey),b.join()}function _(x,b){x.push(b.precision),x.push(b.outputColorSpace),x.push(b.envMapMode),x.push(b.envMapCubeUVHeight),x.push(b.mapUv),x.push(b.alphaMapUv),x.push(b.lightMapUv),x.push(b.aoMapUv),x.push(b.bumpMapUv),x.push(b.normalMapUv),x.push(b.displacementMapUv),x.push(b.emissiveMapUv),x.push(b.metalnessMapUv),x.push(b.roughnessMapUv),x.push(b.anisotropyMapUv),x.push(b.clearcoatMapUv),x.push(b.clearcoatNormalMapUv),x.push(b.clearcoatRoughnessMapUv),x.push(b.iridescenceMapUv),x.push(b.iridescenceThicknessMapUv),x.push(b.sheenColorMapUv),x.push(b.sheenRoughnessMapUv),x.push(b.specularMapUv),x.push(b.specularColorMapUv),x.push(b.specularIntensityMapUv),x.push(b.transmissionMapUv),x.push(b.thicknessMapUv),x.push(b.combine),x.push(b.fogExp2),x.push(b.sizeAttenuation),x.push(b.morphTargetsCount),x.push(b.morphAttributeCount),x.push(b.numDirLights),x.push(b.numPointLights),x.push(b.numSpotLights),x.push(b.numSpotLightMaps),x.push(b.numHemiLights),x.push(b.numRectAreaLights),x.push(b.numDirLightShadows),x.push(b.numPointLightShadows),x.push(b.numSpotLightShadows),x.push(b.numSpotLightShadowsWithMaps),x.push(b.numLightProbes),x.push(b.shadowMapType),x.push(b.toneMapping),x.push(b.numClippingPlanes),x.push(b.numClipIntersection),x.push(b.depthPacking)}function S(x,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),x.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reverseDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.alphaToCoverage&&o.enable(20),x.push(o.mask)}function R(x){const b=v[x.type];let B;if(b){const z=$n[b];B=I0.clone(z.uniforms)}else B=x.uniforms;return B}function A(x,b){let B;for(let z=0,N=d.length;z<N;z++){const G=d[z];if(G.cacheKey===b){B=G,++B.usedTimes;break}}return B===void 0&&(B=new Xy(i,b,x,r),d.push(B)),B}function E(x){if(--x.usedTimes===0){const b=d.indexOf(x);d[b]=d[d.length-1],d.pop(),x.destroy()}}function D(x){l.remove(x)}function Y(){l.dispose()}return{getParameters:m,getProgramCacheKey:y,getUniforms:R,acquireProgram:A,releaseProgram:E,releaseShaderCache:D,programs:d,dispose:Y}}function Ky(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Jy(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Uh(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Oh(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,h,f,g,v,p){let m=i[e];return m===void 0?(m={id:u.id,object:u,geometry:h,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:p},i[e]=m):(m.id=u.id,m.object=u,m.geometry=h,m.material=f,m.groupOrder=g,m.renderOrder=u.renderOrder,m.z=v,m.group=p),e++,m}function o(u,h,f,g,v,p){const m=a(u,h,f,g,v,p);f.transmission>0?n.push(m):f.transparent===!0?s.push(m):t.push(m)}function l(u,h,f,g,v,p){const m=a(u,h,f,g,v,p);f.transmission>0?n.unshift(m):f.transparent===!0?s.unshift(m):t.unshift(m)}function c(u,h){t.length>1&&t.sort(u||Jy),n.length>1&&n.sort(h||Uh),s.length>1&&s.sort(h||Uh)}function d(){for(let u=e,h=i.length;u<h;u++){const f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:d,sort:c}}function Zy(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new Oh,i.set(n,[a])):s>=r.length?(a=new Oh,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Qy(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new P,color:new $e};break;case"SpotLight":t={position:new P,direction:new P,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new P,halfWidth:new P,halfHeight:new P};break}return i[e.id]=t,t}}}function eS(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let tS=0;function nS(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function iS(i){const e=new Qy,t=eS(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new P);const s=new P,r=new qe,a=new qe;function o(c){let d=0,u=0,h=0;for(let Y=0;Y<9;Y++)n.probe[Y].set(0,0,0);let f=0,g=0,v=0,p=0,m=0,y=0,_=0,S=0,R=0,A=0,E=0;c.sort(nS);for(let Y=0,x=c.length;Y<x;Y++){const b=c[Y],B=b.color,z=b.intensity,N=b.distance,G=b.shadow&&b.shadow.map?b.shadow.map.texture:null;if(b.isAmbientLight)d+=B.r*z,u+=B.g*z,h+=B.b*z;else if(b.isLightProbe){for(let L=0;L<9;L++)n.probe[L].addScaledVector(b.sh.coefficients[L],z);E++}else if(b.isDirectionalLight){const L=e.get(b);if(L.color.copy(b.color).multiplyScalar(b.intensity),b.castShadow){const H=b.shadow,U=t.get(b);U.shadowIntensity=H.intensity,U.shadowBias=H.bias,U.shadowNormalBias=H.normalBias,U.shadowRadius=H.radius,U.shadowMapSize=H.mapSize,n.directionalShadow[f]=U,n.directionalShadowMap[f]=G,n.directionalShadowMatrix[f]=b.shadow.matrix,y++}n.directional[f]=L,f++}else if(b.isSpotLight){const L=e.get(b);L.position.setFromMatrixPosition(b.matrixWorld),L.color.copy(B).multiplyScalar(z),L.distance=N,L.coneCos=Math.cos(b.angle),L.penumbraCos=Math.cos(b.angle*(1-b.penumbra)),L.decay=b.decay,n.spot[v]=L;const H=b.shadow;if(b.map&&(n.spotLightMap[R]=b.map,R++,H.updateMatrices(b),b.castShadow&&A++),n.spotLightMatrix[v]=H.matrix,b.castShadow){const U=t.get(b);U.shadowIntensity=H.intensity,U.shadowBias=H.bias,U.shadowNormalBias=H.normalBias,U.shadowRadius=H.radius,U.shadowMapSize=H.mapSize,n.spotShadow[v]=U,n.spotShadowMap[v]=G,S++}v++}else if(b.isRectAreaLight){const L=e.get(b);L.color.copy(B).multiplyScalar(z),L.halfWidth.set(b.width*.5,0,0),L.halfHeight.set(0,b.height*.5,0),n.rectArea[p]=L,p++}else if(b.isPointLight){const L=e.get(b);if(L.color.copy(b.color).multiplyScalar(b.intensity),L.distance=b.distance,L.decay=b.decay,b.castShadow){const H=b.shadow,U=t.get(b);U.shadowIntensity=H.intensity,U.shadowBias=H.bias,U.shadowNormalBias=H.normalBias,U.shadowRadius=H.radius,U.shadowMapSize=H.mapSize,U.shadowCameraNear=H.camera.near,U.shadowCameraFar=H.camera.far,n.pointShadow[g]=U,n.pointShadowMap[g]=G,n.pointShadowMatrix[g]=b.shadow.matrix,_++}n.point[g]=L,g++}else if(b.isHemisphereLight){const L=e.get(b);L.skyColor.copy(b.color).multiplyScalar(z),L.groundColor.copy(b.groundColor).multiplyScalar(z),n.hemi[m]=L,m++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ve.LTC_FLOAT_1,n.rectAreaLTC2=ve.LTC_FLOAT_2):(n.rectAreaLTC1=ve.LTC_HALF_1,n.rectAreaLTC2=ve.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=u,n.ambient[2]=h;const D=n.hash;(D.directionalLength!==f||D.pointLength!==g||D.spotLength!==v||D.rectAreaLength!==p||D.hemiLength!==m||D.numDirectionalShadows!==y||D.numPointShadows!==_||D.numSpotShadows!==S||D.numSpotMaps!==R||D.numLightProbes!==E)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=p,n.point.length=g,n.hemi.length=m,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=S,n.spotShadowMap.length=S,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=S+R-A,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=E,D.directionalLength=f,D.pointLength=g,D.spotLength=v,D.rectAreaLength=p,D.hemiLength=m,D.numDirectionalShadows=y,D.numPointShadows=_,D.numSpotShadows=S,D.numSpotMaps=R,D.numLightProbes=E,n.version=tS++)}function l(c,d){let u=0,h=0,f=0,g=0,v=0;const p=d.matrixWorldInverse;for(let m=0,y=c.length;m<y;m++){const _=c[m];if(_.isDirectionalLight){const S=n.directional[u];S.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(p),u++}else if(_.isSpotLight){const S=n.spot[f];S.position.setFromMatrixPosition(_.matrixWorld),S.position.applyMatrix4(p),S.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(p),f++}else if(_.isRectAreaLight){const S=n.rectArea[g];S.position.setFromMatrixPosition(_.matrixWorld),S.position.applyMatrix4(p),a.identity(),r.copy(_.matrixWorld),r.premultiply(p),a.extractRotation(r),S.halfWidth.set(_.width*.5,0,0),S.halfHeight.set(0,_.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),g++}else if(_.isPointLight){const S=n.point[h];S.position.setFromMatrixPosition(_.matrixWorld),S.position.applyMatrix4(p),h++}else if(_.isHemisphereLight){const S=n.hemi[v];S.direction.setFromMatrixPosition(_.matrixWorld),S.direction.transformDirection(p),v++}}}return{setup:o,setupView:l,state:n}}function Fh(i){const e=new iS(i),t=[],n=[];function s(d){c.camera=d,t.length=0,n.length=0}function r(d){t.push(d)}function a(d){n.push(d)}function o(){e.setup(t)}function l(d){e.setupView(t,d)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function sS(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Fh(i),e.set(s,[o])):r>=a.length?(o=new Fh(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}class rS extends Wn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=kg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class aS extends Wn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const oS=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,lS=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function cS(i,e,t){let n=new Wd;const s=new le,r=new le,a=new ct,o=new rS({depthPacking:Bg}),l=new aS,c={},d=t.maxTextureSize,u={[Ei]:pn,[pn]:Ei,[jn]:jn},h=new Qn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new le},radius:{value:4}},vertexShader:oS,fragmentShader:lS}),f=h.clone();f.defines.HORIZONTAL_PASS=1;const g=new nn;g.setAttribute("position",new dn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Mt(g,h),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ip;let m=this.type;this.render=function(A,E,D){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;const Y=i.getRenderTarget(),x=i.getActiveCubeFace(),b=i.getActiveMipmapLevel(),B=i.state;B.setBlending(zi),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const z=m!==pi&&this.type===pi,N=m===pi&&this.type!==pi;for(let G=0,L=A.length;G<L;G++){const H=A[G],U=H.shadow;if(U===void 0){console.warn("THREE.WebGLShadowMap:",H,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);const W=U.getFrameExtents();if(s.multiply(W),r.copy(U.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/W.x),s.x=r.x*W.x,U.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/W.y),s.y=r.y*W.y,U.mapSize.y=r.y)),U.map===null||z===!0||N===!0){const q=this.type!==pi?{minFilter:cn,magFilter:cn}:{};U.map!==null&&U.map.dispose(),U.map=new gs(s.x,s.y,q),U.map.texture.name=H.name+".shadowMap",U.camera.updateProjectionMatrix()}i.setRenderTarget(U.map),i.clear();const K=U.getViewportCount();for(let q=0;q<K;q++){const te=U.getViewport(q);a.set(r.x*te.x,r.y*te.y,r.x*te.z,r.y*te.w),B.viewport(a),U.updateMatrices(H,q),n=U.getFrustum(),S(E,D,U.camera,H,this.type)}U.isPointLightShadow!==!0&&this.type===pi&&y(U,D),U.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(Y,x,b)};function y(A,E){const D=e.update(v);h.defines.VSM_SAMPLES!==A.blurSamples&&(h.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new gs(s.x,s.y)),h.uniforms.shadow_pass.value=A.map.texture,h.uniforms.resolution.value=A.mapSize,h.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(E,null,D,h,v,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(E,null,D,f,v,null)}function _(A,E,D,Y){let x=null;const b=D.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(b!==void 0)x=b;else if(x=D.isPointLight===!0?l:o,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){const B=x.uuid,z=E.uuid;let N=c[B];N===void 0&&(N={},c[B]=N);let G=N[z];G===void 0&&(G=x.clone(),N[z]=G,E.addEventListener("dispose",R)),x=G}if(x.visible=E.visible,x.wireframe=E.wireframe,Y===pi?x.side=E.shadowSide!==null?E.shadowSide:E.side:x.side=E.shadowSide!==null?E.shadowSide:u[E.side],x.alphaMap=E.alphaMap,x.alphaTest=E.alphaTest,x.map=E.map,x.clipShadows=E.clipShadows,x.clippingPlanes=E.clippingPlanes,x.clipIntersection=E.clipIntersection,x.displacementMap=E.displacementMap,x.displacementScale=E.displacementScale,x.displacementBias=E.displacementBias,x.wireframeLinewidth=E.wireframeLinewidth,x.linewidth=E.linewidth,D.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const B=i.properties.get(x);B.light=D}return x}function S(A,E,D,Y,x){if(A.visible===!1)return;if(A.layers.test(E.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&x===pi)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,A.matrixWorld);const z=e.update(A),N=A.material;if(Array.isArray(N)){const G=z.groups;for(let L=0,H=G.length;L<H;L++){const U=G[L],W=N[U.materialIndex];if(W&&W.visible){const K=_(A,W,Y,x);A.onBeforeShadow(i,A,E,D,z,K,U),i.renderBufferDirect(D,null,z,K,A,U),A.onAfterShadow(i,A,E,D,z,K,U)}}}else if(N.visible){const G=_(A,N,Y,x);A.onBeforeShadow(i,A,E,D,z,G,null),i.renderBufferDirect(D,null,z,G,A,null),A.onAfterShadow(i,A,E,D,z,G,null)}}const B=A.children;for(let z=0,N=B.length;z<N;z++)S(B[z],E,D,Y,x)}function R(A){A.target.removeEventListener("dispose",R);for(const D in c){const Y=c[D],x=A.target.uuid;x in Y&&(Y[x].dispose(),delete Y[x])}}}const dS={[hc]:fc,[pc]:vc,[mc]:_c,[rr]:gc,[fc]:hc,[vc]:pc,[_c]:mc,[gc]:rr};function uS(i){function e(){let O=!1;const Se=new ct;let J=null;const se=new ct(0,0,0,0);return{setMask:function(_e){J!==_e&&!O&&(i.colorMask(_e,_e,_e,_e),J=_e)},setLocked:function(_e){O=_e},setClear:function(_e,Me,rt,Rt,un){un===!0&&(_e*=Rt,Me*=Rt,rt*=Rt),Se.set(_e,Me,rt,Rt),se.equals(Se)===!1&&(i.clearColor(_e,Me,rt,Rt),se.copy(Se))},reset:function(){O=!1,J=null,se.set(-1,0,0,0)}}}function t(){let O=!1,Se=!1,J=null,se=null,_e=null;return{setReversed:function(Me){Se=Me},setTest:function(Me){Me?pe(i.DEPTH_TEST):ce(i.DEPTH_TEST)},setMask:function(Me){J!==Me&&!O&&(i.depthMask(Me),J=Me)},setFunc:function(Me){if(Se&&(Me=dS[Me]),se!==Me){switch(Me){case hc:i.depthFunc(i.NEVER);break;case fc:i.depthFunc(i.ALWAYS);break;case pc:i.depthFunc(i.LESS);break;case rr:i.depthFunc(i.LEQUAL);break;case mc:i.depthFunc(i.EQUAL);break;case gc:i.depthFunc(i.GEQUAL);break;case vc:i.depthFunc(i.GREATER);break;case _c:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}se=Me}},setLocked:function(Me){O=Me},setClear:function(Me){_e!==Me&&(i.clearDepth(Me),_e=Me)},reset:function(){O=!1,J=null,se=null,_e=null}}}function n(){let O=!1,Se=null,J=null,se=null,_e=null,Me=null,rt=null,Rt=null,un=null;return{setTest:function(ot){O||(ot?pe(i.STENCIL_TEST):ce(i.STENCIL_TEST))},setMask:function(ot){Se!==ot&&!O&&(i.stencilMask(ot),Se=ot)},setFunc:function(ot,hn,ai){(J!==ot||se!==hn||_e!==ai)&&(i.stencilFunc(ot,hn,ai),J=ot,se=hn,_e=ai)},setOp:function(ot,hn,ai){(Me!==ot||rt!==hn||Rt!==ai)&&(i.stencilOp(ot,hn,ai),Me=ot,rt=hn,Rt=ai)},setLocked:function(ot){O=ot},setClear:function(ot){un!==ot&&(i.clearStencil(ot),un=ot)},reset:function(){O=!1,Se=null,J=null,se=null,_e=null,Me=null,rt=null,Rt=null,un=null}}}const s=new e,r=new t,a=new n,o=new WeakMap,l=new WeakMap;let c={},d={},u=new WeakMap,h=[],f=null,g=!1,v=null,p=null,m=null,y=null,_=null,S=null,R=null,A=new $e(0,0,0),E=0,D=!1,Y=null,x=null,b=null,B=null,z=null;const N=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,L=0;const H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(L=parseFloat(/^WebGL (\d)/.exec(H)[1]),G=L>=1):H.indexOf("OpenGL ES")!==-1&&(L=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),G=L>=2);let U=null,W={};const K=i.getParameter(i.SCISSOR_BOX),q=i.getParameter(i.VIEWPORT),te=new ct().fromArray(K),he=new ct().fromArray(q);function X(O,Se,J,se){const _e=new Uint8Array(4),Me=i.createTexture();i.bindTexture(O,Me),i.texParameteri(O,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(O,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let rt=0;rt<J;rt++)O===i.TEXTURE_3D||O===i.TEXTURE_2D_ARRAY?i.texImage3D(Se,0,i.RGBA,1,1,se,0,i.RGBA,i.UNSIGNED_BYTE,_e):i.texImage2D(Se+rt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,_e);return Me}const Z={};Z[i.TEXTURE_2D]=X(i.TEXTURE_2D,i.TEXTURE_2D,1),Z[i.TEXTURE_CUBE_MAP]=X(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[i.TEXTURE_2D_ARRAY]=X(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Z[i.TEXTURE_3D]=X(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),a.setClear(0),pe(i.DEPTH_TEST),r.setFunc(rr),ue(!1),ae(Hu),pe(i.CULL_FACE),C(zi);function pe(O){c[O]!==!0&&(i.enable(O),c[O]=!0)}function ce(O){c[O]!==!1&&(i.disable(O),c[O]=!1)}function Re(O,Se){return d[O]!==Se?(i.bindFramebuffer(O,Se),d[O]=Se,O===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=Se),O===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=Se),!0):!1}function De(O,Se){let J=h,se=!1;if(O){J=u.get(Se),J===void 0&&(J=[],u.set(Se,J));const _e=O.textures;if(J.length!==_e.length||J[0]!==i.COLOR_ATTACHMENT0){for(let Me=0,rt=_e.length;Me<rt;Me++)J[Me]=i.COLOR_ATTACHMENT0+Me;J.length=_e.length,se=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,se=!0);se&&i.drawBuffers(J)}function Be(O){return f!==O?(i.useProgram(O),f=O,!0):!1}const je={[as]:i.FUNC_ADD,[cg]:i.FUNC_SUBTRACT,[dg]:i.FUNC_REVERSE_SUBTRACT};je[ug]=i.MIN,je[hg]=i.MAX;const ne={[fg]:i.ZERO,[pg]:i.ONE,[mg]:i.SRC_COLOR,[dc]:i.SRC_ALPHA,[Sg]:i.SRC_ALPHA_SATURATE,[xg]:i.DST_COLOR,[vg]:i.DST_ALPHA,[gg]:i.ONE_MINUS_SRC_COLOR,[uc]:i.ONE_MINUS_SRC_ALPHA,[yg]:i.ONE_MINUS_DST_COLOR,[_g]:i.ONE_MINUS_DST_ALPHA,[Mg]:i.CONSTANT_COLOR,[bg]:i.ONE_MINUS_CONSTANT_COLOR,[wg]:i.CONSTANT_ALPHA,[Eg]:i.ONE_MINUS_CONSTANT_ALPHA};function C(O,Se,J,se,_e,Me,rt,Rt,un,ot){if(O===zi){g===!0&&(ce(i.BLEND),g=!1);return}if(g===!1&&(pe(i.BLEND),g=!0),O!==lg){if(O!==v||ot!==D){if((p!==as||_!==as)&&(i.blendEquation(i.FUNC_ADD),p=as,_=as),ot)switch(O){case Zs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Vu:i.blendFunc(i.ONE,i.ONE);break;case Gu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Wu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case Zs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Vu:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Gu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Wu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}m=null,y=null,S=null,R=null,A.set(0,0,0),E=0,v=O,D=ot}return}_e=_e||Se,Me=Me||J,rt=rt||se,(Se!==p||_e!==_)&&(i.blendEquationSeparate(je[Se],je[_e]),p=Se,_=_e),(J!==m||se!==y||Me!==S||rt!==R)&&(i.blendFuncSeparate(ne[J],ne[se],ne[Me],ne[rt]),m=J,y=se,S=Me,R=rt),(Rt.equals(A)===!1||un!==E)&&(i.blendColor(Rt.r,Rt.g,Rt.b,un),A.copy(Rt),E=un),v=O,D=!1}function fe(O,Se){O.side===jn?ce(i.CULL_FACE):pe(i.CULL_FACE);let J=O.side===pn;Se&&(J=!J),ue(J),O.blending===Zs&&O.transparent===!1?C(zi):C(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),r.setFunc(O.depthFunc),r.setTest(O.depthTest),r.setMask(O.depthWrite),s.setMask(O.colorWrite);const se=O.stencilWrite;a.setTest(se),se&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Oe(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?pe(i.SAMPLE_ALPHA_TO_COVERAGE):ce(i.SAMPLE_ALPHA_TO_COVERAGE)}function ue(O){Y!==O&&(O?i.frontFace(i.CW):i.frontFace(i.CCW),Y=O)}function ae(O){O!==rg?(pe(i.CULL_FACE),O!==x&&(O===Hu?i.cullFace(i.BACK):O===ag?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ce(i.CULL_FACE),x=O}function me(O){O!==b&&(G&&i.lineWidth(O),b=O)}function Oe(O,Se,J){O?(pe(i.POLYGON_OFFSET_FILL),(B!==Se||z!==J)&&(i.polygonOffset(Se,J),B=Se,z=J)):ce(i.POLYGON_OFFSET_FILL)}function ye(O){O?pe(i.SCISSOR_TEST):ce(i.SCISSOR_TEST)}function T(O){O===void 0&&(O=i.TEXTURE0+N-1),U!==O&&(i.activeTexture(O),U=O)}function M(O,Se,J){J===void 0&&(U===null?J=i.TEXTURE0+N-1:J=U);let se=W[J];se===void 0&&(se={type:void 0,texture:void 0},W[J]=se),(se.type!==O||se.texture!==Se)&&(U!==J&&(i.activeTexture(J),U=J),i.bindTexture(O,Se||Z[O]),se.type=O,se.texture=Se)}function V(){const O=W[U];O!==void 0&&O.type!==void 0&&(i.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function Q(){try{i.compressedTexImage2D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ie(){try{i.compressedTexImage3D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ee(){try{i.texSubImage2D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Le(){try{i.texSubImage3D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ge(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function we(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function tt(){try{i.texStorage2D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function oe(){try{i.texStorage3D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ee(){try{i.texImage2D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function We(){try{i.texImage3D.apply(i,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Xe(O){te.equals(O)===!1&&(i.scissor(O.x,O.y,O.z,O.w),te.copy(O))}function Ae(O){he.equals(O)===!1&&(i.viewport(O.x,O.y,O.z,O.w),he.copy(O))}function nt(O,Se){let J=l.get(Se);J===void 0&&(J=new WeakMap,l.set(Se,J));let se=J.get(O);se===void 0&&(se=i.getUniformBlockIndex(Se,O.name),J.set(O,se))}function Ye(O,Se){const se=l.get(Se).get(O);o.get(Se)!==se&&(i.uniformBlockBinding(Se,se,O.__bindingPointIndex),o.set(Se,se))}function gt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),c={},U=null,W={},d={},u=new WeakMap,h=[],f=null,g=!1,v=null,p=null,m=null,y=null,_=null,S=null,R=null,A=new $e(0,0,0),E=0,D=!1,Y=null,x=null,b=null,B=null,z=null,te.set(0,0,i.canvas.width,i.canvas.height),he.set(0,0,i.canvas.width,i.canvas.height),s.reset(),r.reset(),a.reset()}return{buffers:{color:s,depth:r,stencil:a},enable:pe,disable:ce,bindFramebuffer:Re,drawBuffers:De,useProgram:Be,setBlending:C,setMaterial:fe,setFlipSided:ue,setCullFace:ae,setLineWidth:me,setPolygonOffset:Oe,setScissorTest:ye,activeTexture:T,bindTexture:M,unbindTexture:V,compressedTexImage2D:Q,compressedTexImage3D:ie,texImage2D:Ee,texImage3D:We,updateUBOMapping:nt,uniformBlockBinding:Ye,texStorage2D:tt,texStorage3D:oe,texSubImage2D:ee,texSubImage3D:Le,compressedTexSubImage2D:ge,compressedTexSubImage3D:we,scissor:Xe,viewport:Ae,reset:gt}}function kh(i,e,t,n){const s=hS(n);switch(t){case dp:return i*e;case hp:return i*e;case fp:return i*e*2;case kd:return i*e/s.components*s.byteLength;case Bd:return i*e/s.components*s.byteLength;case pp:return i*e*2/s.components*s.byteLength;case zd:return i*e*2/s.components*s.byteLength;case up:return i*e*3/s.components*s.byteLength;case Pn:return i*e*4/s.components*s.byteLength;case Hd:return i*e*4/s.components*s.byteLength;case yo:case So:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Mo:case bo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Mc:case wc:return Math.max(i,16)*Math.max(e,8)/4;case Sc:case bc:return Math.max(i,8)*Math.max(e,8)/2;case Ec:case Tc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ac:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Cc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Rc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Pc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Lc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Ic:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Dc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Nc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Uc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Oc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Fc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case kc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Bc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case zc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Hc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case wo:case Vc:case Gc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case mp:case Wc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Xc:case $c:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function hS(i){switch(i){case Ti:case op:return{byteLength:1,components:1};case _a:case lp:case La:return{byteLength:2,components:1};case Od:case Fd:return{byteLength:2,components:4};case ms:case Ud:case Vn:return{byteLength:4,components:1};case cp:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function fS(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new le,d=new WeakMap;let u;const h=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,M){return f?new OffscreenCanvas(T,M):Sa("canvas")}function v(T,M,V){let Q=1;const ie=ye(T);if((ie.width>V||ie.height>V)&&(Q=V/Math.max(ie.width,ie.height)),Q<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const ee=Math.floor(Q*ie.width),Le=Math.floor(Q*ie.height);u===void 0&&(u=g(ee,Le));const ge=M?g(ee,Le):u;return ge.width=ee,ge.height=Le,ge.getContext("2d").drawImage(T,0,0,ee,Le),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+ee+"x"+Le+")."),ge}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),T;return T}function p(T){return T.generateMipmaps&&T.minFilter!==cn&&T.minFilter!==Kt}function m(T){i.generateMipmap(T)}function y(T,M,V,Q,ie=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let ee=M;if(M===i.RED&&(V===i.FLOAT&&(ee=i.R32F),V===i.HALF_FLOAT&&(ee=i.R16F),V===i.UNSIGNED_BYTE&&(ee=i.R8)),M===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(ee=i.R8UI),V===i.UNSIGNED_SHORT&&(ee=i.R16UI),V===i.UNSIGNED_INT&&(ee=i.R32UI),V===i.BYTE&&(ee=i.R8I),V===i.SHORT&&(ee=i.R16I),V===i.INT&&(ee=i.R32I)),M===i.RG&&(V===i.FLOAT&&(ee=i.RG32F),V===i.HALF_FLOAT&&(ee=i.RG16F),V===i.UNSIGNED_BYTE&&(ee=i.RG8)),M===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(ee=i.RG8UI),V===i.UNSIGNED_SHORT&&(ee=i.RG16UI),V===i.UNSIGNED_INT&&(ee=i.RG32UI),V===i.BYTE&&(ee=i.RG8I),V===i.SHORT&&(ee=i.RG16I),V===i.INT&&(ee=i.RG32I)),M===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(ee=i.RGB8UI),V===i.UNSIGNED_SHORT&&(ee=i.RGB16UI),V===i.UNSIGNED_INT&&(ee=i.RGB32UI),V===i.BYTE&&(ee=i.RGB8I),V===i.SHORT&&(ee=i.RGB16I),V===i.INT&&(ee=i.RGB32I)),M===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(ee=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(ee=i.RGBA16UI),V===i.UNSIGNED_INT&&(ee=i.RGBA32UI),V===i.BYTE&&(ee=i.RGBA8I),V===i.SHORT&&(ee=i.RGBA16I),V===i.INT&&(ee=i.RGBA32I)),M===i.RGB&&V===i.UNSIGNED_INT_5_9_9_9_REV&&(ee=i.RGB9_E5),M===i.RGBA){const Le=ie?Oo:at.getTransfer(Q);V===i.FLOAT&&(ee=i.RGBA32F),V===i.HALF_FLOAT&&(ee=i.RGBA16F),V===i.UNSIGNED_BYTE&&(ee=Le===_t?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(ee=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(ee=i.RGB5_A1)}return(ee===i.R16F||ee===i.R32F||ee===i.RG16F||ee===i.RG32F||ee===i.RGBA16F||ee===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function _(T,M){let V;return T?M===null||M===ms||M===lr?V=i.DEPTH24_STENCIL8:M===Vn?V=i.DEPTH32F_STENCIL8:M===_a&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===ms||M===lr?V=i.DEPTH_COMPONENT24:M===Vn?V=i.DEPTH_COMPONENT32F:M===_a&&(V=i.DEPTH_COMPONENT16),V}function S(T,M){return p(T)===!0||T.isFramebufferTexture&&T.minFilter!==cn&&T.minFilter!==Kt?Math.log2(Math.max(M.width,M.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?M.mipmaps.length:1}function R(T){const M=T.target;M.removeEventListener("dispose",R),E(M),M.isVideoTexture&&d.delete(M)}function A(T){const M=T.target;M.removeEventListener("dispose",A),Y(M)}function E(T){const M=n.get(T);if(M.__webglInit===void 0)return;const V=T.source,Q=h.get(V);if(Q){const ie=Q[M.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&D(T),Object.keys(Q).length===0&&h.delete(V)}n.remove(T)}function D(T){const M=n.get(T);i.deleteTexture(M.__webglTexture);const V=T.source,Q=h.get(V);delete Q[M.__cacheKey],a.memory.textures--}function Y(T){const M=n.get(T);if(T.depthTexture&&T.depthTexture.dispose(),T.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(M.__webglFramebuffer[Q]))for(let ie=0;ie<M.__webglFramebuffer[Q].length;ie++)i.deleteFramebuffer(M.__webglFramebuffer[Q][ie]);else i.deleteFramebuffer(M.__webglFramebuffer[Q]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[Q])}else{if(Array.isArray(M.__webglFramebuffer))for(let Q=0;Q<M.__webglFramebuffer.length;Q++)i.deleteFramebuffer(M.__webglFramebuffer[Q]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let Q=0;Q<M.__webglColorRenderbuffer.length;Q++)M.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[Q]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}const V=T.textures;for(let Q=0,ie=V.length;Q<ie;Q++){const ee=n.get(V[Q]);ee.__webglTexture&&(i.deleteTexture(ee.__webglTexture),a.memory.textures--),n.remove(V[Q])}n.remove(T)}let x=0;function b(){x=0}function B(){const T=x;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),x+=1,T}function z(T){const M=[];return M.push(T.wrapS),M.push(T.wrapT),M.push(T.wrapR||0),M.push(T.magFilter),M.push(T.minFilter),M.push(T.anisotropy),M.push(T.internalFormat),M.push(T.format),M.push(T.type),M.push(T.generateMipmaps),M.push(T.premultiplyAlpha),M.push(T.flipY),M.push(T.unpackAlignment),M.push(T.colorSpace),M.join()}function N(T,M){const V=n.get(T);if(T.isVideoTexture&&me(T),T.isRenderTargetTexture===!1&&T.version>0&&V.__version!==T.version){const Q=T.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{he(V,T,M);return}}t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+M)}function G(T,M){const V=n.get(T);if(T.version>0&&V.__version!==T.version){he(V,T,M);return}t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+M)}function L(T,M){const V=n.get(T);if(T.version>0&&V.__version!==T.version){he(V,T,M);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+M)}function H(T,M){const V=n.get(T);if(T.version>0&&V.__version!==T.version){X(V,T,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+M)}const U={[ps]:i.REPEAT,[zn]:i.CLAMP_TO_EDGE,[Uo]:i.MIRRORED_REPEAT},W={[cn]:i.NEAREST,[ap]:i.NEAREST_MIPMAP_NEAREST,[Zr]:i.NEAREST_MIPMAP_LINEAR,[Kt]:i.LINEAR,[xo]:i.LINEAR_MIPMAP_NEAREST,[Hn]:i.LINEAR_MIPMAP_LINEAR},K={[Hg]:i.NEVER,[qg]:i.ALWAYS,[Vg]:i.LESS,[_p]:i.LEQUAL,[Gg]:i.EQUAL,[$g]:i.GEQUAL,[Wg]:i.GREATER,[Xg]:i.NOTEQUAL};function q(T,M){if(M.type===Vn&&e.has("OES_texture_float_linear")===!1&&(M.magFilter===Kt||M.magFilter===xo||M.magFilter===Zr||M.magFilter===Hn||M.minFilter===Kt||M.minFilter===xo||M.minFilter===Zr||M.minFilter===Hn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,U[M.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,U[M.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,U[M.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,W[M.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,W[M.minFilter]),M.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,K[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===cn||M.minFilter!==Zr&&M.minFilter!==Hn||M.type===Vn&&e.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){const V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(T,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function te(T,M){let V=!1;T.__webglInit===void 0&&(T.__webglInit=!0,M.addEventListener("dispose",R));const Q=M.source;let ie=h.get(Q);ie===void 0&&(ie={},h.set(Q,ie));const ee=z(M);if(ee!==T.__cacheKey){ie[ee]===void 0&&(ie[ee]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),ie[ee].usedTimes++;const Le=ie[T.__cacheKey];Le!==void 0&&(ie[T.__cacheKey].usedTimes--,Le.usedTimes===0&&D(M)),T.__cacheKey=ee,T.__webglTexture=ie[ee].texture}return V}function he(T,M,V){let Q=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(Q=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(Q=i.TEXTURE_3D);const ie=te(T,M),ee=M.source;t.bindTexture(Q,T.__webglTexture,i.TEXTURE0+V);const Le=n.get(ee);if(ee.version!==Le.__version||ie===!0){t.activeTexture(i.TEXTURE0+V);const ge=at.getPrimaries(at.workingColorSpace),we=M.colorSpace===Cn?null:at.getPrimaries(M.colorSpace),tt=M.colorSpace===Cn||ge===we?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let oe=v(M.image,!1,s.maxTextureSize);oe=Oe(M,oe);const Ee=r.convert(M.format,M.colorSpace),We=r.convert(M.type);let Xe=y(M.internalFormat,Ee,We,M.colorSpace,M.isVideoTexture);q(Q,M);let Ae;const nt=M.mipmaps,Ye=M.isVideoTexture!==!0,gt=Le.__version===void 0||ie===!0,O=ee.dataReady,Se=S(M,oe);if(M.isDepthTexture)Xe=_(M.format===cr,M.type),gt&&(Ye?t.texStorage2D(i.TEXTURE_2D,1,Xe,oe.width,oe.height):t.texImage2D(i.TEXTURE_2D,0,Xe,oe.width,oe.height,0,Ee,We,null));else if(M.isDataTexture)if(nt.length>0){Ye&&gt&&t.texStorage2D(i.TEXTURE_2D,Se,Xe,nt[0].width,nt[0].height);for(let J=0,se=nt.length;J<se;J++)Ae=nt[J],Ye?O&&t.texSubImage2D(i.TEXTURE_2D,J,0,0,Ae.width,Ae.height,Ee,We,Ae.data):t.texImage2D(i.TEXTURE_2D,J,Xe,Ae.width,Ae.height,0,Ee,We,Ae.data);M.generateMipmaps=!1}else Ye?(gt&&t.texStorage2D(i.TEXTURE_2D,Se,Xe,oe.width,oe.height),O&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe.width,oe.height,Ee,We,oe.data)):t.texImage2D(i.TEXTURE_2D,0,Xe,oe.width,oe.height,0,Ee,We,oe.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){Ye&&gt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Se,Xe,nt[0].width,nt[0].height,oe.depth);for(let J=0,se=nt.length;J<se;J++)if(Ae=nt[J],M.format!==Pn)if(Ee!==null)if(Ye){if(O)if(M.layerUpdates.size>0){const _e=kh(Ae.width,Ae.height,M.format,M.type);for(const Me of M.layerUpdates){const rt=Ae.data.subarray(Me*_e/Ae.data.BYTES_PER_ELEMENT,(Me+1)*_e/Ae.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,Me,Ae.width,Ae.height,1,Ee,rt,0,0)}M.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,Ae.width,Ae.height,oe.depth,Ee,Ae.data,0,0)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,J,Xe,Ae.width,Ae.height,oe.depth,0,Ae.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ye?O&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,Ae.width,Ae.height,oe.depth,Ee,We,Ae.data):t.texImage3D(i.TEXTURE_2D_ARRAY,J,Xe,Ae.width,Ae.height,oe.depth,0,Ee,We,Ae.data)}else{Ye&&gt&&t.texStorage2D(i.TEXTURE_2D,Se,Xe,nt[0].width,nt[0].height);for(let J=0,se=nt.length;J<se;J++)Ae=nt[J],M.format!==Pn?Ee!==null?Ye?O&&t.compressedTexSubImage2D(i.TEXTURE_2D,J,0,0,Ae.width,Ae.height,Ee,Ae.data):t.compressedTexImage2D(i.TEXTURE_2D,J,Xe,Ae.width,Ae.height,0,Ae.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ye?O&&t.texSubImage2D(i.TEXTURE_2D,J,0,0,Ae.width,Ae.height,Ee,We,Ae.data):t.texImage2D(i.TEXTURE_2D,J,Xe,Ae.width,Ae.height,0,Ee,We,Ae.data)}else if(M.isDataArrayTexture)if(Ye){if(gt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Se,Xe,oe.width,oe.height,oe.depth),O)if(M.layerUpdates.size>0){const J=kh(oe.width,oe.height,M.format,M.type);for(const se of M.layerUpdates){const _e=oe.data.subarray(se*J/oe.data.BYTES_PER_ELEMENT,(se+1)*J/oe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,se,oe.width,oe.height,1,Ee,We,_e)}M.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,oe.width,oe.height,oe.depth,Ee,We,oe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Xe,oe.width,oe.height,oe.depth,0,Ee,We,oe.data);else if(M.isData3DTexture)Ye?(gt&&t.texStorage3D(i.TEXTURE_3D,Se,Xe,oe.width,oe.height,oe.depth),O&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,oe.width,oe.height,oe.depth,Ee,We,oe.data)):t.texImage3D(i.TEXTURE_3D,0,Xe,oe.width,oe.height,oe.depth,0,Ee,We,oe.data);else if(M.isFramebufferTexture){if(gt)if(Ye)t.texStorage2D(i.TEXTURE_2D,Se,Xe,oe.width,oe.height);else{let J=oe.width,se=oe.height;for(let _e=0;_e<Se;_e++)t.texImage2D(i.TEXTURE_2D,_e,Xe,J,se,0,Ee,We,null),J>>=1,se>>=1}}else if(nt.length>0){if(Ye&&gt){const J=ye(nt[0]);t.texStorage2D(i.TEXTURE_2D,Se,Xe,J.width,J.height)}for(let J=0,se=nt.length;J<se;J++)Ae=nt[J],Ye?O&&t.texSubImage2D(i.TEXTURE_2D,J,0,0,Ee,We,Ae):t.texImage2D(i.TEXTURE_2D,J,Xe,Ee,We,Ae);M.generateMipmaps=!1}else if(Ye){if(gt){const J=ye(oe);t.texStorage2D(i.TEXTURE_2D,Se,Xe,J.width,J.height)}O&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ee,We,oe)}else t.texImage2D(i.TEXTURE_2D,0,Xe,Ee,We,oe);p(M)&&m(Q),Le.__version=ee.version,M.onUpdate&&M.onUpdate(M)}T.__version=M.version}function X(T,M,V){if(M.image.length!==6)return;const Q=te(T,M),ie=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+V);const ee=n.get(ie);if(ie.version!==ee.__version||Q===!0){t.activeTexture(i.TEXTURE0+V);const Le=at.getPrimaries(at.workingColorSpace),ge=M.colorSpace===Cn?null:at.getPrimaries(M.colorSpace),we=M.colorSpace===Cn||Le===ge?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);const tt=M.isCompressedTexture||M.image[0].isCompressedTexture,oe=M.image[0]&&M.image[0].isDataTexture,Ee=[];for(let se=0;se<6;se++)!tt&&!oe?Ee[se]=v(M.image[se],!0,s.maxCubemapSize):Ee[se]=oe?M.image[se].image:M.image[se],Ee[se]=Oe(M,Ee[se]);const We=Ee[0],Xe=r.convert(M.format,M.colorSpace),Ae=r.convert(M.type),nt=y(M.internalFormat,Xe,Ae,M.colorSpace),Ye=M.isVideoTexture!==!0,gt=ee.__version===void 0||Q===!0,O=ie.dataReady;let Se=S(M,We);q(i.TEXTURE_CUBE_MAP,M);let J;if(tt){Ye&&gt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Se,nt,We.width,We.height);for(let se=0;se<6;se++){J=Ee[se].mipmaps;for(let _e=0;_e<J.length;_e++){const Me=J[_e];M.format!==Pn?Xe!==null?Ye?O&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,_e,0,0,Me.width,Me.height,Xe,Me.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,_e,nt,Me.width,Me.height,0,Me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ye?O&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,_e,0,0,Me.width,Me.height,Xe,Ae,Me.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,_e,nt,Me.width,Me.height,0,Xe,Ae,Me.data)}}}else{if(J=M.mipmaps,Ye&&gt){J.length>0&&Se++;const se=ye(Ee[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Se,nt,se.width,se.height)}for(let se=0;se<6;se++)if(oe){Ye?O&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,Ee[se].width,Ee[se].height,Xe,Ae,Ee[se].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,nt,Ee[se].width,Ee[se].height,0,Xe,Ae,Ee[se].data);for(let _e=0;_e<J.length;_e++){const rt=J[_e].image[se].image;Ye?O&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,_e+1,0,0,rt.width,rt.height,Xe,Ae,rt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,_e+1,nt,rt.width,rt.height,0,Xe,Ae,rt.data)}}else{Ye?O&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,Xe,Ae,Ee[se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,nt,Xe,Ae,Ee[se]);for(let _e=0;_e<J.length;_e++){const Me=J[_e];Ye?O&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,_e+1,0,0,Xe,Ae,Me.image[se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,_e+1,nt,Xe,Ae,Me.image[se])}}}p(M)&&m(i.TEXTURE_CUBE_MAP),ee.__version=ie.version,M.onUpdate&&M.onUpdate(M)}T.__version=M.version}function Z(T,M,V,Q,ie,ee){const Le=r.convert(V.format,V.colorSpace),ge=r.convert(V.type),we=y(V.internalFormat,Le,ge,V.colorSpace);if(!n.get(M).__hasExternalTextures){const oe=Math.max(1,M.width>>ee),Ee=Math.max(1,M.height>>ee);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,ee,we,oe,Ee,M.depth,0,Le,ge,null):t.texImage2D(ie,ee,we,oe,Ee,0,Le,ge,null)}t.bindFramebuffer(i.FRAMEBUFFER,T),ae(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Q,ie,n.get(V).__webglTexture,0,ue(M)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Q,ie,n.get(V).__webglTexture,ee),t.bindFramebuffer(i.FRAMEBUFFER,null)}function pe(T,M,V){if(i.bindRenderbuffer(i.RENDERBUFFER,T),M.depthBuffer){const Q=M.depthTexture,ie=Q&&Q.isDepthTexture?Q.type:null,ee=_(M.stencilBuffer,ie),Le=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=ue(M);ae(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ge,ee,M.width,M.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,ge,ee,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,ee,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Le,i.RENDERBUFFER,T)}else{const Q=M.textures;for(let ie=0;ie<Q.length;ie++){const ee=Q[ie],Le=r.convert(ee.format,ee.colorSpace),ge=r.convert(ee.type),we=y(ee.internalFormat,Le,ge,ee.colorSpace),tt=ue(M);V&&ae(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,tt,we,M.width,M.height):ae(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,tt,we,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,we,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ce(T,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,T),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(M.depthTexture).__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),N(M.depthTexture,0);const Q=n.get(M.depthTexture).__webglTexture,ie=ue(M);if(M.depthTexture.format===Qs)ae(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if(M.depthTexture.format===cr)ae(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Re(T){const M=n.get(T),V=T.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==T.depthTexture){const Q=T.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),Q){const ie=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,Q.removeEventListener("dispose",ie)};Q.addEventListener("dispose",ie),M.__depthDisposeCallback=ie}M.__boundDepthTexture=Q}if(T.depthTexture&&!M.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");ce(M.__webglFramebuffer,T)}else if(V){M.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[Q]),M.__webglDepthbuffer[Q]===void 0)M.__webglDepthbuffer[Q]=i.createRenderbuffer(),pe(M.__webglDepthbuffer[Q],T,!1);else{const ie=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ee=M.__webglDepthbuffer[Q];i.bindRenderbuffer(i.RENDERBUFFER,ee),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,ee)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),pe(M.__webglDepthbuffer,T,!1);else{const Q=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ie)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function De(T,M,V){const Q=n.get(T);M!==void 0&&Z(Q.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Re(T)}function Be(T){const M=T.texture,V=n.get(T),Q=n.get(M);T.addEventListener("dispose",A);const ie=T.textures,ee=T.isWebGLCubeRenderTarget===!0,Le=ie.length>1;if(Le||(Q.__webglTexture===void 0&&(Q.__webglTexture=i.createTexture()),Q.__version=M.version,a.memory.textures++),ee){V.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(M.mipmaps&&M.mipmaps.length>0){V.__webglFramebuffer[ge]=[];for(let we=0;we<M.mipmaps.length;we++)V.__webglFramebuffer[ge][we]=i.createFramebuffer()}else V.__webglFramebuffer[ge]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){V.__webglFramebuffer=[];for(let ge=0;ge<M.mipmaps.length;ge++)V.__webglFramebuffer[ge]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(Le)for(let ge=0,we=ie.length;ge<we;ge++){const tt=n.get(ie[ge]);tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture(),a.memory.textures++)}if(T.samples>0&&ae(T)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ge=0;ge<ie.length;ge++){const we=ie[ge];V.__webglColorRenderbuffer[ge]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[ge]);const tt=r.convert(we.format,we.colorSpace),oe=r.convert(we.type),Ee=y(we.internalFormat,tt,oe,we.colorSpace,T.isXRRenderTarget===!0),We=ue(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,We,Ee,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,V.__webglColorRenderbuffer[ge])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),pe(V.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ee){t.bindTexture(i.TEXTURE_CUBE_MAP,Q.__webglTexture),q(i.TEXTURE_CUBE_MAP,M);for(let ge=0;ge<6;ge++)if(M.mipmaps&&M.mipmaps.length>0)for(let we=0;we<M.mipmaps.length;we++)Z(V.__webglFramebuffer[ge][we],T,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,we);else Z(V.__webglFramebuffer[ge],T,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);p(M)&&m(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Le){for(let ge=0,we=ie.length;ge<we;ge++){const tt=ie[ge],oe=n.get(tt);t.bindTexture(i.TEXTURE_2D,oe.__webglTexture),q(i.TEXTURE_2D,tt),Z(V.__webglFramebuffer,T,tt,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,0),p(tt)&&m(i.TEXTURE_2D)}t.unbindTexture()}else{let ge=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ge=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ge,Q.__webglTexture),q(ge,M),M.mipmaps&&M.mipmaps.length>0)for(let we=0;we<M.mipmaps.length;we++)Z(V.__webglFramebuffer[we],T,M,i.COLOR_ATTACHMENT0,ge,we);else Z(V.__webglFramebuffer,T,M,i.COLOR_ATTACHMENT0,ge,0);p(M)&&m(ge),t.unbindTexture()}T.depthBuffer&&Re(T)}function je(T){const M=T.textures;for(let V=0,Q=M.length;V<Q;V++){const ie=M[V];if(p(ie)){const ee=T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,Le=n.get(ie).__webglTexture;t.bindTexture(ee,Le),m(ee),t.unbindTexture()}}}const ne=[],C=[];function fe(T){if(T.samples>0){if(ae(T)===!1){const M=T.textures,V=T.width,Q=T.height;let ie=i.COLOR_BUFFER_BIT;const ee=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Le=n.get(T),ge=M.length>1;if(ge)for(let we=0;we<M.length;we++)t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Le.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Le.__webglFramebuffer);for(let we=0;we<M.length;we++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),ge){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Le.__webglColorRenderbuffer[we]);const tt=n.get(M[we]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,tt,0)}i.blitFramebuffer(0,0,V,Q,0,0,V,Q,ie,i.NEAREST),l===!0&&(ne.length=0,C.length=0,ne.push(i.COLOR_ATTACHMENT0+we),T.depthBuffer&&T.resolveDepthBuffer===!1&&(ne.push(ee),C.push(ee),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,C)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ne))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ge)for(let we=0;we<M.length;we++){t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,Le.__webglColorRenderbuffer[we]);const tt=n.get(M[we]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,tt,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Le.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const M=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function ue(T){return Math.min(s.maxSamples,T.samples)}function ae(T){const M=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function me(T){const M=a.render.frame;d.get(T)!==M&&(d.set(T,M),T.update())}function Oe(T,M){const V=T.colorSpace,Q=T.format,ie=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||V!==Xt&&V!==Cn&&(at.getTransfer(V)===_t?(Q!==Pn||ie!==Ti)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),M}function ye(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=B,this.resetTextureUnits=b,this.setTexture2D=N,this.setTexture2DArray=G,this.setTexture3D=L,this.setTextureCube=H,this.rebindTextures=De,this.setupRenderTarget=Be,this.updateRenderTargetMipmap=je,this.updateMultisampleRenderTarget=fe,this.setupDepthRenderbuffer=Re,this.setupFrameBufferTexture=Z,this.useMultisampledRTT=ae}function pS(i,e){function t(n,s=Cn){let r;const a=at.getTransfer(s);if(n===Ti)return i.UNSIGNED_BYTE;if(n===Od)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Fd)return i.UNSIGNED_SHORT_5_5_5_1;if(n===cp)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===op)return i.BYTE;if(n===lp)return i.SHORT;if(n===_a)return i.UNSIGNED_SHORT;if(n===Ud)return i.INT;if(n===ms)return i.UNSIGNED_INT;if(n===Vn)return i.FLOAT;if(n===La)return i.HALF_FLOAT;if(n===dp)return i.ALPHA;if(n===up)return i.RGB;if(n===Pn)return i.RGBA;if(n===hp)return i.LUMINANCE;if(n===fp)return i.LUMINANCE_ALPHA;if(n===Qs)return i.DEPTH_COMPONENT;if(n===cr)return i.DEPTH_STENCIL;if(n===kd)return i.RED;if(n===Bd)return i.RED_INTEGER;if(n===pp)return i.RG;if(n===zd)return i.RG_INTEGER;if(n===Hd)return i.RGBA_INTEGER;if(n===yo||n===So||n===Mo||n===bo)if(a===_t)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===yo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===So)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===bo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===yo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===So)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Mo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===bo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Sc||n===Mc||n===bc||n===wc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Sc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Mc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===bc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===wc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ec||n===Tc||n===Ac)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ec||n===Tc)return a===_t?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ac)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Cc||n===Rc||n===Pc||n===Lc||n===Ic||n===Dc||n===Nc||n===Uc||n===Oc||n===Fc||n===kc||n===Bc||n===zc||n===Hc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Cc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Rc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Pc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Lc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ic)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Dc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Nc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Uc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Oc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Fc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===kc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Bc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===zc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Hc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===wo||n===Vc||n===Gc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===wo)return a===_t?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Vc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Gc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===mp||n===Wc||n===Xc||n===$c)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===wo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Wc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Xc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===$c)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===lr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}class mS extends on{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class ln extends St{constructor(){super(),this.isGroup=!0,this.type="Group"}}const gS={type:"move"};class Xl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ln,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ln,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ln,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const p=t.getJointPose(v,n),m=this._getHandJoint(c,v);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}const d=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],h=d.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&h>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(gS)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new ln;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const vS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_S=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class xS{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const s=new Tt,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Qn({vertexShader:vS,fragmentShader:_S,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Mt(new xs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class yS extends Sr{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,u=null,h=null,f=null,g=null;const v=new xS,p=t.getContextAttributes();let m=null,y=null;const _=[],S=[],R=new le;let A=null;const E=new on;E.layers.enable(1),E.viewport=new ct;const D=new on;D.layers.enable(2),D.viewport=new ct;const Y=[E,D],x=new mS;x.layers.enable(1),x.layers.enable(2);let b=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let Z=_[X];return Z===void 0&&(Z=new Xl,_[X]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(X){let Z=_[X];return Z===void 0&&(Z=new Xl,_[X]=Z),Z.getGripSpace()},this.getHand=function(X){let Z=_[X];return Z===void 0&&(Z=new Xl,_[X]=Z),Z.getHandSpace()};function z(X){const Z=S.indexOf(X.inputSource);if(Z===-1)return;const pe=_[Z];pe!==void 0&&(pe.update(X.inputSource,X.frame,c||a),pe.dispatchEvent({type:X.type,data:X.inputSource}))}function N(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",N),s.removeEventListener("inputsourceschange",G);for(let X=0;X<_.length;X++){const Z=S[X];Z!==null&&(S[X]=null,_[X].disconnect(Z))}b=null,B=null,v.reset(),e.setRenderTarget(m),f=null,h=null,u=null,s=null,y=null,he.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(m=e.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",N),s.addEventListener("inputsourceschange",G),p.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(R),s.renderState.layers===void 0){const Z={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Z),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new gs(f.framebufferWidth,f.framebufferHeight,{format:Pn,type:Ti,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil})}else{let Z=null,pe=null,ce=null;p.depth&&(ce=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Z=p.stencil?cr:Qs,pe=p.stencil?lr:ms);const Re={colorFormat:t.RGBA8,depthFormat:ce,scaleFactor:r};u=new XRWebGLBinding(s,t),h=u.createProjectionLayer(Re),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),y=new gs(h.textureWidth,h.textureHeight,{format:Pn,type:Ti,depthTexture:new Pp(h.textureWidth,h.textureHeight,pe,void 0,void 0,void 0,void 0,void 0,void 0,Z),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),he.setContext(s),he.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function G(X){for(let Z=0;Z<X.removed.length;Z++){const pe=X.removed[Z],ce=S.indexOf(pe);ce>=0&&(S[ce]=null,_[ce].disconnect(pe))}for(let Z=0;Z<X.added.length;Z++){const pe=X.added[Z];let ce=S.indexOf(pe);if(ce===-1){for(let De=0;De<_.length;De++)if(De>=S.length){S.push(pe),ce=De;break}else if(S[De]===null){S[De]=pe,ce=De;break}if(ce===-1)break}const Re=_[ce];Re&&Re.connect(pe)}}const L=new P,H=new P;function U(X,Z,pe){L.setFromMatrixPosition(Z.matrixWorld),H.setFromMatrixPosition(pe.matrixWorld);const ce=L.distanceTo(H),Re=Z.projectionMatrix.elements,De=pe.projectionMatrix.elements,Be=Re[14]/(Re[10]-1),je=Re[14]/(Re[10]+1),ne=(Re[9]+1)/Re[5],C=(Re[9]-1)/Re[5],fe=(Re[8]-1)/Re[0],ue=(De[8]+1)/De[0],ae=Be*fe,me=Be*ue,Oe=ce/(-fe+ue),ye=Oe*-fe;if(Z.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(ye),X.translateZ(Oe),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),Re[10]===-1)X.projectionMatrix.copy(Z.projectionMatrix),X.projectionMatrixInverse.copy(Z.projectionMatrixInverse);else{const T=Be+Oe,M=je+Oe,V=ae-ye,Q=me+(ce-ye),ie=ne*je/M*T,ee=C*je/M*T;X.projectionMatrix.makePerspective(V,Q,ie,ee,T,M),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function W(X,Z){Z===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(Z.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let Z=X.near,pe=X.far;v.texture!==null&&(v.depthNear>0&&(Z=v.depthNear),v.depthFar>0&&(pe=v.depthFar)),x.near=D.near=E.near=Z,x.far=D.far=E.far=pe,(b!==x.near||B!==x.far)&&(s.updateRenderState({depthNear:x.near,depthFar:x.far}),b=x.near,B=x.far);const ce=X.parent,Re=x.cameras;W(x,ce);for(let De=0;De<Re.length;De++)W(Re[De],ce);Re.length===2?U(x,E,D):x.projectionMatrix.copy(E.projectionMatrix),K(X,x,ce)};function K(X,Z,pe){pe===null?X.matrix.copy(Z.matrixWorld):(X.matrix.copy(pe.matrixWorld),X.matrix.invert(),X.matrix.multiply(Z.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(Z.projectionMatrix),X.projectionMatrixInverse.copy(Z.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=dr*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(h===null&&f===null))return l},this.setFoveation=function(X){l=X,h!==null&&(h.fixedFoveation=X),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=X)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(x)};let q=null;function te(X,Z){if(d=Z.getViewerPose(c||a),g=Z,d!==null){const pe=d.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let ce=!1;pe.length!==x.cameras.length&&(x.cameras.length=0,ce=!0);for(let De=0;De<pe.length;De++){const Be=pe[De];let je=null;if(f!==null)je=f.getViewport(Be);else{const C=u.getViewSubImage(h,Be);je=C.viewport,De===0&&(e.setRenderTargetTextures(y,C.colorTexture,h.ignoreDepthValues?void 0:C.depthStencilTexture),e.setRenderTarget(y))}let ne=Y[De];ne===void 0&&(ne=new on,ne.layers.enable(De),ne.viewport=new ct,Y[De]=ne),ne.matrix.fromArray(Be.transform.matrix),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.projectionMatrix.fromArray(Be.projectionMatrix),ne.projectionMatrixInverse.copy(ne.projectionMatrix).invert(),ne.viewport.set(je.x,je.y,je.width,je.height),De===0&&(x.matrix.copy(ne.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),ce===!0&&x.cameras.push(ne)}const Re=s.enabledFeatures;if(Re&&Re.includes("depth-sensing")){const De=u.getDepthInformation(pe[0]);De&&De.isValid&&De.texture&&v.init(e,De,s.renderState)}}for(let pe=0;pe<_.length;pe++){const ce=S[pe],Re=_[pe];ce!==null&&Re!==void 0&&Re.update(ce,Z,c||a)}q&&q(X,Z),Z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Z}),g=null}const he=new Rp;he.setAnimationLoop(te),this.setAnimationLoop=function(X){q=X},this.dispose=function(){}}}const Zi=new Zn,SS=new qe;function MS(i,e){function t(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,Tp(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,y,_,S){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(p,m):m.isMeshToonMaterial?(r(p,m),u(p,m)):m.isMeshPhongMaterial?(r(p,m),d(p,m)):m.isMeshStandardMaterial?(r(p,m),h(p,m),m.isMeshPhysicalMaterial&&f(p,m,S)):m.isMeshMatcapMaterial?(r(p,m),g(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),v(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(a(p,m),m.isLineDashedMaterial&&o(p,m)):m.isPointsMaterial?l(p,m,y,_):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,t(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===pn&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,t(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===pn&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,t(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,t(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);const y=e.get(m),_=y.envMap,S=y.envMapRotation;_&&(p.envMap.value=_,Zi.copy(S),Zi.x*=-1,Zi.y*=-1,Zi.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Zi.y*=-1,Zi.z*=-1),p.envMapRotation.value.setFromMatrix4(SS.makeRotationFromEuler(Zi)),p.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,p.aoMapTransform))}function a(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform))}function o(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,y,_){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*y,p.scale.value=_*.5,m.map&&(p.map.value=m.map,t(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function d(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function u(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function h(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,y){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===pn&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function v(p,m){const y=e.get(m).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function bS(i,e,t,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,_){const S=_.program;n.uniformBlockBinding(y,S)}function c(y,_){let S=s[y.id];S===void 0&&(g(y),S=d(y),s[y.id]=S,y.addEventListener("dispose",p));const R=_.program;n.updateUBOMapping(y,R);const A=e.render.frame;r[y.id]!==A&&(h(y),r[y.id]=A)}function d(y){const _=u();y.__bindingPointIndex=_;const S=i.createBuffer(),R=y.__size,A=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,R,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,S),S}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(y){const _=s[y.id],S=y.uniforms,R=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let A=0,E=S.length;A<E;A++){const D=Array.isArray(S[A])?S[A]:[S[A]];for(let Y=0,x=D.length;Y<x;Y++){const b=D[Y];if(f(b,A,Y,R)===!0){const B=b.__offset,z=Array.isArray(b.value)?b.value:[b.value];let N=0;for(let G=0;G<z.length;G++){const L=z[G],H=v(L);typeof L=="number"||typeof L=="boolean"?(b.__data[0]=L,i.bufferSubData(i.UNIFORM_BUFFER,B+N,b.__data)):L.isMatrix3?(b.__data[0]=L.elements[0],b.__data[1]=L.elements[1],b.__data[2]=L.elements[2],b.__data[3]=0,b.__data[4]=L.elements[3],b.__data[5]=L.elements[4],b.__data[6]=L.elements[5],b.__data[7]=0,b.__data[8]=L.elements[6],b.__data[9]=L.elements[7],b.__data[10]=L.elements[8],b.__data[11]=0):(L.toArray(b.__data,N),N+=H.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,B,b.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(y,_,S,R){const A=y.value,E=_+"_"+S;if(R[E]===void 0)return typeof A=="number"||typeof A=="boolean"?R[E]=A:R[E]=A.clone(),!0;{const D=R[E];if(typeof A=="number"||typeof A=="boolean"){if(D!==A)return R[E]=A,!0}else if(D.equals(A)===!1)return D.copy(A),!0}return!1}function g(y){const _=y.uniforms;let S=0;const R=16;for(let E=0,D=_.length;E<D;E++){const Y=Array.isArray(_[E])?_[E]:[_[E]];for(let x=0,b=Y.length;x<b;x++){const B=Y[x],z=Array.isArray(B.value)?B.value:[B.value];for(let N=0,G=z.length;N<G;N++){const L=z[N],H=v(L),U=S%R,W=U%H.boundary,K=U+W;S+=W,K!==0&&R-K<H.storage&&(S+=R-K),B.__data=new Float32Array(H.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=S,S+=H.storage}}}const A=S%R;return A>0&&(S+=R-A),y.__size=S,y.__cache={},this}function v(y){const _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=48,_.storage=48):y.isMatrix4?(_.boundary=64,_.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),_}function p(y){const _=y.target;_.removeEventListener("dispose",p);const S=a.indexOf(_.__bindingPointIndex);a.splice(S,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function m(){for(const y in s)i.deleteBuffer(s[y]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}class wS{constructor(e={}){const{canvas:t=u0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let h;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");h=n.getContextAttributes().alpha}else h=a;const f=new Uint32Array(4),g=new Int32Array(4);let v=null,p=null;const m=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ot,this.toneMapping=Hi,this.toneMappingExposure=1;const _=this;let S=!1,R=0,A=0,E=null,D=-1,Y=null;const x=new ct,b=new ct;let B=null;const z=new $e(0);let N=0,G=t.width,L=t.height,H=1,U=null,W=null;const K=new ct(0,0,G,L),q=new ct(0,0,G,L);let te=!1;const he=new Wd;let X=!1,Z=!1;const pe=new qe,ce=new qe,Re=new P,De=new ct,Be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let je=!1;function ne(){return E===null?H:1}let C=n;function fe(w,F){return t.getContext(w,F)}try{const w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Nd}`),t.addEventListener("webglcontextlost",se,!1),t.addEventListener("webglcontextrestored",_e,!1),t.addEventListener("webglcontextcreationerror",Me,!1),C===null){const F="webgl2";if(C=fe(F,w),C===null)throw fe(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let ue,ae,me,Oe,ye,T,M,V,Q,ie,ee,Le,ge,we,tt,oe,Ee,We,Xe,Ae,nt,Ye,gt,O;function Se(){ue=new Rx(C),ue.init(),Ye=new pS(C,ue),ae=new bx(C,ue,e,Ye),me=new uS(C),ae.reverseDepthBuffer&&me.buffers.depth.setReversed(!0),Oe=new Ix(C),ye=new Ky,T=new fS(C,ue,me,ye,ae,Ye,Oe),M=new Ex(_),V=new Cx(_),Q=new B0(C),gt=new Sx(C,Q),ie=new Px(C,Q,Oe,gt),ee=new Nx(C,ie,Q,Oe),Xe=new Dx(C,ae,T),oe=new wx(ye),Le=new Yy(_,M,V,ue,ae,gt,oe),ge=new MS(_,ye),we=new Zy,tt=new sS(ue),We=new yx(_,M,V,me,ee,h,l),Ee=new cS(_,ee,ae),O=new bS(C,Oe,ae,me),Ae=new Mx(C,ue,Oe),nt=new Lx(C,ue,Oe),Oe.programs=Le.programs,_.capabilities=ae,_.extensions=ue,_.properties=ye,_.renderLists=we,_.shadowMap=Ee,_.state=me,_.info=Oe}Se();const J=new yS(_,C);this.xr=J,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){const w=ue.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=ue.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(w){w!==void 0&&(H=w,this.setSize(G,L,!1))},this.getSize=function(w){return w.set(G,L)},this.setSize=function(w,F,$=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=w,L=F,t.width=Math.floor(w*H),t.height=Math.floor(F*H),$===!0&&(t.style.width=w+"px",t.style.height=F+"px"),this.setViewport(0,0,w,F)},this.getDrawingBufferSize=function(w){return w.set(G*H,L*H).floor()},this.setDrawingBufferSize=function(w,F,$){G=w,L=F,H=$,t.width=Math.floor(w*$),t.height=Math.floor(F*$),this.setViewport(0,0,w,F)},this.getCurrentViewport=function(w){return w.copy(x)},this.getViewport=function(w){return w.copy(K)},this.setViewport=function(w,F,$,j){w.isVector4?K.set(w.x,w.y,w.z,w.w):K.set(w,F,$,j),me.viewport(x.copy(K).multiplyScalar(H).round())},this.getScissor=function(w){return w.copy(q)},this.setScissor=function(w,F,$,j){w.isVector4?q.set(w.x,w.y,w.z,w.w):q.set(w,F,$,j),me.scissor(b.copy(q).multiplyScalar(H).round())},this.getScissorTest=function(){return te},this.setScissorTest=function(w){me.setScissorTest(te=w)},this.setOpaqueSort=function(w){U=w},this.setTransparentSort=function(w){W=w},this.getClearColor=function(w){return w.copy(We.getClearColor())},this.setClearColor=function(){We.setClearColor.apply(We,arguments)},this.getClearAlpha=function(){return We.getClearAlpha()},this.setClearAlpha=function(){We.setClearAlpha.apply(We,arguments)},this.clear=function(w=!0,F=!0,$=!0){let j=0;if(w){let k=!1;if(E!==null){const de=E.texture.format;k=de===Hd||de===zd||de===Bd}if(k){const de=E.texture.type,xe=de===Ti||de===ms||de===_a||de===lr||de===Od||de===Fd,Ce=We.getClearColor(),Ie=We.getClearAlpha(),Ve=Ce.r,Ge=Ce.g,Ne=Ce.b;xe?(f[0]=Ve,f[1]=Ge,f[2]=Ne,f[3]=Ie,C.clearBufferuiv(C.COLOR,0,f)):(g[0]=Ve,g[1]=Ge,g[2]=Ne,g[3]=Ie,C.clearBufferiv(C.COLOR,0,g))}else j|=C.COLOR_BUFFER_BIT}F&&(j|=C.DEPTH_BUFFER_BIT,C.clearDepth(this.capabilities.reverseDepthBuffer?0:1)),$&&(j|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C.clear(j)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",se,!1),t.removeEventListener("webglcontextrestored",_e,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),we.dispose(),tt.dispose(),ye.dispose(),M.dispose(),V.dispose(),ee.dispose(),gt.dispose(),O.dispose(),Le.dispose(),J.dispose(),J.removeEventListener("sessionstart",Du),J.removeEventListener("sessionend",Nu),$i.stop()};function se(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function _e(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;const w=Oe.autoReset,F=Ee.enabled,$=Ee.autoUpdate,j=Ee.needsUpdate,k=Ee.type;Se(),Oe.autoReset=w,Ee.enabled=F,Ee.autoUpdate=$,Ee.needsUpdate=j,Ee.type=k}function Me(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function rt(w){const F=w.target;F.removeEventListener("dispose",rt),Rt(F)}function Rt(w){un(w),ye.remove(w)}function un(w){const F=ye.get(w).programs;F!==void 0&&(F.forEach(function($){Le.releaseProgram($)}),w.isShaderMaterial&&Le.releaseShaderCache(w))}this.renderBufferDirect=function(w,F,$,j,k,de){F===null&&(F=Be);const xe=k.isMesh&&k.matrixWorld.determinant()<0,Ce=tg(w,F,$,j,k);me.setMaterial(j,xe);let Ie=$.index,Ve=1;if(j.wireframe===!0){if(Ie=ie.getWireframeAttribute($),Ie===void 0)return;Ve=2}const Ge=$.drawRange,Ne=$.attributes.position;let ht=Ge.start*Ve,vt=(Ge.start+Ge.count)*Ve;de!==null&&(ht=Math.max(ht,de.start*Ve),vt=Math.min(vt,(de.start+de.count)*Ve)),Ie!==null?(ht=Math.max(ht,0),vt=Math.min(vt,Ie.count)):Ne!=null&&(ht=Math.max(ht,0),vt=Math.min(vt,Ne.count));const Et=vt-ht;if(Et<0||Et===1/0)return;gt.setup(k,j,Ce,$,Ie);let mn,dt=Ae;if(Ie!==null&&(mn=Q.get(Ie),dt=nt,dt.setIndex(mn)),k.isMesh)j.wireframe===!0?(me.setLineWidth(j.wireframeLinewidth*ne()),dt.setMode(C.LINES)):dt.setMode(C.TRIANGLES);else if(k.isLine){let Fe=j.linewidth;Fe===void 0&&(Fe=1),me.setLineWidth(Fe*ne()),k.isLineSegments?dt.setMode(C.LINES):k.isLineLoop?dt.setMode(C.LINE_LOOP):dt.setMode(C.LINE_STRIP)}else k.isPoints?dt.setMode(C.POINTS):k.isSprite&&dt.setMode(C.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)dt.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(ue.get("WEBGL_multi_draw"))dt.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Fe=k._multiDrawStarts,qt=k._multiDrawCounts,ut=k._multiDrawCount,Nn=Ie?Q.get(Ie).bytesPerElement:1,Ss=ye.get(j).currentProgram.getUniforms();for(let gn=0;gn<ut;gn++)Ss.setValue(C,"_gl_DrawID",gn),dt.render(Fe[gn]/Nn,qt[gn])}else if(k.isInstancedMesh)dt.renderInstances(ht,Et,k.count);else if($.isInstancedBufferGeometry){const Fe=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,qt=Math.min($.instanceCount,Fe);dt.renderInstances(ht,Et,qt)}else dt.render(ht,Et)};function ot(w,F,$){w.transparent===!0&&w.side===jn&&w.forceSinglePass===!1?(w.side=pn,w.needsUpdate=!0,Fa(w,F,$),w.side=Ei,w.needsUpdate=!0,Fa(w,F,$),w.side=jn):Fa(w,F,$)}this.compile=function(w,F,$=null){$===null&&($=w),p=tt.get($),p.init(F),y.push(p),$.traverseVisible(function(k){k.isLight&&k.layers.test(F.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),w!==$&&w.traverseVisible(function(k){k.isLight&&k.layers.test(F.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),p.setupLights();const j=new Set;return w.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const de=k.material;if(de)if(Array.isArray(de))for(let xe=0;xe<de.length;xe++){const Ce=de[xe];ot(Ce,$,k),j.add(Ce)}else ot(de,$,k),j.add(de)}),y.pop(),p=null,j},this.compileAsync=function(w,F,$=null){const j=this.compile(w,F,$);return new Promise(k=>{function de(){if(j.forEach(function(xe){ye.get(xe).currentProgram.isReady()&&j.delete(xe)}),j.size===0){k(w);return}setTimeout(de,10)}ue.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let hn=null;function ai(w){hn&&hn(w)}function Du(){$i.stop()}function Nu(){$i.start()}const $i=new Rp;$i.setAnimationLoop(ai),typeof self<"u"&&$i.setContext(self),this.setAnimationLoop=function(w){hn=w,J.setAnimationLoop(w),w===null?$i.stop():$i.start()},J.addEventListener("sessionstart",Du),J.addEventListener("sessionend",Nu),this.render=function(w,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(F),F=J.getCamera()),w.isScene===!0&&w.onBeforeRender(_,w,F,E),p=tt.get(w,y.length),p.init(F),y.push(p),ce.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),he.setFromProjectionMatrix(ce),Z=this.localClippingEnabled,X=oe.init(this.clippingPlanes,Z),v=we.get(w,m.length),v.init(),m.push(v),J.enabled===!0&&J.isPresenting===!0){const de=_.xr.getDepthSensingMesh();de!==null&&fl(de,F,-1/0,_.sortObjects)}fl(w,F,0,_.sortObjects),v.finish(),_.sortObjects===!0&&v.sort(U,W),je=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,je&&We.addToRenderList(v,w),this.info.render.frame++,X===!0&&oe.beginShadows();const $=p.state.shadowsArray;Ee.render($,w,F),X===!0&&oe.endShadows(),this.info.autoReset===!0&&this.info.reset();const j=v.opaque,k=v.transmissive;if(p.setupLights(),F.isArrayCamera){const de=F.cameras;if(k.length>0)for(let xe=0,Ce=de.length;xe<Ce;xe++){const Ie=de[xe];Ou(j,k,w,Ie)}je&&We.render(w);for(let xe=0,Ce=de.length;xe<Ce;xe++){const Ie=de[xe];Uu(v,w,Ie,Ie.viewport)}}else k.length>0&&Ou(j,k,w,F),je&&We.render(w),Uu(v,w,F);E!==null&&(T.updateMultisampleRenderTarget(E),T.updateRenderTargetMipmap(E)),w.isScene===!0&&w.onAfterRender(_,w,F),gt.resetDefaultState(),D=-1,Y=null,y.pop(),y.length>0?(p=y[y.length-1],X===!0&&oe.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,m.pop(),m.length>0?v=m[m.length-1]:v=null};function fl(w,F,$,j){if(w.visible===!1)return;if(w.layers.test(F.layers)){if(w.isGroup)$=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(F);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||he.intersectsSprite(w)){j&&De.setFromMatrixPosition(w.matrixWorld).applyMatrix4(ce);const xe=ee.update(w),Ce=w.material;Ce.visible&&v.push(w,xe,Ce,$,De.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||he.intersectsObject(w))){const xe=ee.update(w),Ce=w.material;if(j&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),De.copy(w.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),De.copy(xe.boundingSphere.center)),De.applyMatrix4(w.matrixWorld).applyMatrix4(ce)),Array.isArray(Ce)){const Ie=xe.groups;for(let Ve=0,Ge=Ie.length;Ve<Ge;Ve++){const Ne=Ie[Ve],ht=Ce[Ne.materialIndex];ht&&ht.visible&&v.push(w,xe,ht,$,De.z,Ne)}}else Ce.visible&&v.push(w,xe,Ce,$,De.z,null)}}const de=w.children;for(let xe=0,Ce=de.length;xe<Ce;xe++)fl(de[xe],F,$,j)}function Uu(w,F,$,j){const k=w.opaque,de=w.transmissive,xe=w.transparent;p.setupLightsView($),X===!0&&oe.setGlobalState(_.clippingPlanes,$),j&&me.viewport(x.copy(j)),k.length>0&&Oa(k,F,$),de.length>0&&Oa(de,F,$),xe.length>0&&Oa(xe,F,$),me.buffers.depth.setTest(!0),me.buffers.depth.setMask(!0),me.buffers.color.setMask(!0),me.setPolygonOffset(!1)}function Ou(w,F,$,j){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[j.id]===void 0&&(p.state.transmissionRenderTarget[j.id]=new gs(1,1,{generateMipmaps:!0,type:ue.has("EXT_color_buffer_half_float")||ue.has("EXT_color_buffer_float")?La:Ti,minFilter:Hn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:at.workingColorSpace}));const de=p.state.transmissionRenderTarget[j.id],xe=j.viewport||x;de.setSize(xe.z,xe.w);const Ce=_.getRenderTarget();_.setRenderTarget(de),_.getClearColor(z),N=_.getClearAlpha(),N<1&&_.setClearColor(16777215,.5),_.clear(),je&&We.render($);const Ie=_.toneMapping;_.toneMapping=Hi;const Ve=j.viewport;if(j.viewport!==void 0&&(j.viewport=void 0),p.setupLightsView(j),X===!0&&oe.setGlobalState(_.clippingPlanes,j),Oa(w,$,j),T.updateMultisampleRenderTarget(de),T.updateRenderTargetMipmap(de),ue.has("WEBGL_multisampled_render_to_texture")===!1){let Ge=!1;for(let Ne=0,ht=F.length;Ne<ht;Ne++){const vt=F[Ne],Et=vt.object,mn=vt.geometry,dt=vt.material,Fe=vt.group;if(dt.side===jn&&Et.layers.test(j.layers)){const qt=dt.side;dt.side=pn,dt.needsUpdate=!0,Fu(Et,$,j,mn,dt,Fe),dt.side=qt,dt.needsUpdate=!0,Ge=!0}}Ge===!0&&(T.updateMultisampleRenderTarget(de),T.updateRenderTargetMipmap(de))}_.setRenderTarget(Ce),_.setClearColor(z,N),Ve!==void 0&&(j.viewport=Ve),_.toneMapping=Ie}function Oa(w,F,$){const j=F.isScene===!0?F.overrideMaterial:null;for(let k=0,de=w.length;k<de;k++){const xe=w[k],Ce=xe.object,Ie=xe.geometry,Ve=j===null?xe.material:j,Ge=xe.group;Ce.layers.test($.layers)&&Fu(Ce,F,$,Ie,Ve,Ge)}}function Fu(w,F,$,j,k,de){w.onBeforeRender(_,F,$,j,k,de),w.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),k.onBeforeRender(_,F,$,j,w,de),k.transparent===!0&&k.side===jn&&k.forceSinglePass===!1?(k.side=pn,k.needsUpdate=!0,_.renderBufferDirect($,F,j,k,w,de),k.side=Ei,k.needsUpdate=!0,_.renderBufferDirect($,F,j,k,w,de),k.side=jn):_.renderBufferDirect($,F,j,k,w,de),w.onAfterRender(_,F,$,j,k,de)}function Fa(w,F,$){F.isScene!==!0&&(F=Be);const j=ye.get(w),k=p.state.lights,de=p.state.shadowsArray,xe=k.state.version,Ce=Le.getParameters(w,k.state,de,F,$),Ie=Le.getProgramCacheKey(Ce);let Ve=j.programs;j.environment=w.isMeshStandardMaterial?F.environment:null,j.fog=F.fog,j.envMap=(w.isMeshStandardMaterial?V:M).get(w.envMap||j.environment),j.envMapRotation=j.environment!==null&&w.envMap===null?F.environmentRotation:w.envMapRotation,Ve===void 0&&(w.addEventListener("dispose",rt),Ve=new Map,j.programs=Ve);let Ge=Ve.get(Ie);if(Ge!==void 0){if(j.currentProgram===Ge&&j.lightsStateVersion===xe)return Bu(w,Ce),Ge}else Ce.uniforms=Le.getUniforms(w),w.onBeforeCompile(Ce,_),Ge=Le.acquireProgram(Ce,Ie),Ve.set(Ie,Ge),j.uniforms=Ce.uniforms;const Ne=j.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ne.clippingPlanes=oe.uniform),Bu(w,Ce),j.needsLights=ig(w),j.lightsStateVersion=xe,j.needsLights&&(Ne.ambientLightColor.value=k.state.ambient,Ne.lightProbe.value=k.state.probe,Ne.directionalLights.value=k.state.directional,Ne.directionalLightShadows.value=k.state.directionalShadow,Ne.spotLights.value=k.state.spot,Ne.spotLightShadows.value=k.state.spotShadow,Ne.rectAreaLights.value=k.state.rectArea,Ne.ltc_1.value=k.state.rectAreaLTC1,Ne.ltc_2.value=k.state.rectAreaLTC2,Ne.pointLights.value=k.state.point,Ne.pointLightShadows.value=k.state.pointShadow,Ne.hemisphereLights.value=k.state.hemi,Ne.directionalShadowMap.value=k.state.directionalShadowMap,Ne.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Ne.spotShadowMap.value=k.state.spotShadowMap,Ne.spotLightMatrix.value=k.state.spotLightMatrix,Ne.spotLightMap.value=k.state.spotLightMap,Ne.pointShadowMap.value=k.state.pointShadowMap,Ne.pointShadowMatrix.value=k.state.pointShadowMatrix),j.currentProgram=Ge,j.uniformsList=null,Ge}function ku(w){if(w.uniformsList===null){const F=w.currentProgram.getUniforms();w.uniformsList=To.seqWithValue(F.seq,w.uniforms)}return w.uniformsList}function Bu(w,F){const $=ye.get(w);$.outputColorSpace=F.outputColorSpace,$.batching=F.batching,$.batchingColor=F.batchingColor,$.instancing=F.instancing,$.instancingColor=F.instancingColor,$.instancingMorph=F.instancingMorph,$.skinning=F.skinning,$.morphTargets=F.morphTargets,$.morphNormals=F.morphNormals,$.morphColors=F.morphColors,$.morphTargetsCount=F.morphTargetsCount,$.numClippingPlanes=F.numClippingPlanes,$.numIntersection=F.numClipIntersection,$.vertexAlphas=F.vertexAlphas,$.vertexTangents=F.vertexTangents,$.toneMapping=F.toneMapping}function tg(w,F,$,j,k){F.isScene!==!0&&(F=Be),T.resetTextureUnits();const de=F.fog,xe=j.isMeshStandardMaterial?F.environment:null,Ce=E===null?_.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:Xt,Ie=(j.isMeshStandardMaterial?V:M).get(j.envMap||xe),Ve=j.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ge=!!$.attributes.tangent&&(!!j.normalMap||j.anisotropy>0),Ne=!!$.morphAttributes.position,ht=!!$.morphAttributes.normal,vt=!!$.morphAttributes.color;let Et=Hi;j.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(Et=_.toneMapping);const mn=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,dt=mn!==void 0?mn.length:0,Fe=ye.get(j),qt=p.state.lights;if(X===!0&&(Z===!0||w!==Y)){const wn=w===Y&&j.id===D;oe.setState(j,w,wn)}let ut=!1;j.version===Fe.__version?(Fe.needsLights&&Fe.lightsStateVersion!==qt.state.version||Fe.outputColorSpace!==Ce||k.isBatchedMesh&&Fe.batching===!1||!k.isBatchedMesh&&Fe.batching===!0||k.isBatchedMesh&&Fe.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&Fe.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&Fe.instancing===!1||!k.isInstancedMesh&&Fe.instancing===!0||k.isSkinnedMesh&&Fe.skinning===!1||!k.isSkinnedMesh&&Fe.skinning===!0||k.isInstancedMesh&&Fe.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Fe.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Fe.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Fe.instancingMorph===!1&&k.morphTexture!==null||Fe.envMap!==Ie||j.fog===!0&&Fe.fog!==de||Fe.numClippingPlanes!==void 0&&(Fe.numClippingPlanes!==oe.numPlanes||Fe.numIntersection!==oe.numIntersection)||Fe.vertexAlphas!==Ve||Fe.vertexTangents!==Ge||Fe.morphTargets!==Ne||Fe.morphNormals!==ht||Fe.morphColors!==vt||Fe.toneMapping!==Et||Fe.morphTargetsCount!==dt)&&(ut=!0):(ut=!0,Fe.__version=j.version);let Nn=Fe.currentProgram;ut===!0&&(Nn=Fa(j,F,k));let Ss=!1,gn=!1,pl=!1;const At=Nn.getUniforms(),Ci=Fe.uniforms;if(me.useProgram(Nn.program)&&(Ss=!0,gn=!0,pl=!0),j.id!==D&&(D=j.id,gn=!0),Ss||Y!==w){ae.reverseDepthBuffer?(pe.copy(w.projectionMatrix),f0(pe),p0(pe),At.setValue(C,"projectionMatrix",pe)):At.setValue(C,"projectionMatrix",w.projectionMatrix),At.setValue(C,"viewMatrix",w.matrixWorldInverse);const wn=At.map.cameraPosition;wn!==void 0&&wn.setValue(C,Re.setFromMatrixPosition(w.matrixWorld)),ae.logarithmicDepthBuffer&&At.setValue(C,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(j.isMeshPhongMaterial||j.isMeshToonMaterial||j.isMeshLambertMaterial||j.isMeshBasicMaterial||j.isMeshStandardMaterial||j.isShaderMaterial)&&At.setValue(C,"isOrthographic",w.isOrthographicCamera===!0),Y!==w&&(Y=w,gn=!0,pl=!0)}if(k.isSkinnedMesh){At.setOptional(C,k,"bindMatrix"),At.setOptional(C,k,"bindMatrixInverse");const wn=k.skeleton;wn&&(wn.boneTexture===null&&wn.computeBoneTexture(),At.setValue(C,"boneTexture",wn.boneTexture,T))}k.isBatchedMesh&&(At.setOptional(C,k,"batchingTexture"),At.setValue(C,"batchingTexture",k._matricesTexture,T),At.setOptional(C,k,"batchingIdTexture"),At.setValue(C,"batchingIdTexture",k._indirectTexture,T),At.setOptional(C,k,"batchingColorTexture"),k._colorsTexture!==null&&At.setValue(C,"batchingColorTexture",k._colorsTexture,T));const ml=$.morphAttributes;if((ml.position!==void 0||ml.normal!==void 0||ml.color!==void 0)&&Xe.update(k,$,Nn),(gn||Fe.receiveShadow!==k.receiveShadow)&&(Fe.receiveShadow=k.receiveShadow,At.setValue(C,"receiveShadow",k.receiveShadow)),j.isMeshGouraudMaterial&&j.envMap!==null&&(Ci.envMap.value=Ie,Ci.flipEnvMap.value=Ie.isCubeTexture&&Ie.isRenderTargetTexture===!1?-1:1),j.isMeshStandardMaterial&&j.envMap===null&&F.environment!==null&&(Ci.envMapIntensity.value=F.environmentIntensity),gn&&(At.setValue(C,"toneMappingExposure",_.toneMappingExposure),Fe.needsLights&&ng(Ci,pl),de&&j.fog===!0&&ge.refreshFogUniforms(Ci,de),ge.refreshMaterialUniforms(Ci,j,H,L,p.state.transmissionRenderTarget[w.id]),To.upload(C,ku(Fe),Ci,T)),j.isShaderMaterial&&j.uniformsNeedUpdate===!0&&(To.upload(C,ku(Fe),Ci,T),j.uniformsNeedUpdate=!1),j.isSpriteMaterial&&At.setValue(C,"center",k.center),At.setValue(C,"modelViewMatrix",k.modelViewMatrix),At.setValue(C,"normalMatrix",k.normalMatrix),At.setValue(C,"modelMatrix",k.matrixWorld),j.isShaderMaterial||j.isRawShaderMaterial){const wn=j.uniformsGroups;for(let gl=0,sg=wn.length;gl<sg;gl++){const zu=wn[gl];O.update(zu,Nn),O.bind(zu,Nn)}}return Nn}function ng(w,F){w.ambientLightColor.needsUpdate=F,w.lightProbe.needsUpdate=F,w.directionalLights.needsUpdate=F,w.directionalLightShadows.needsUpdate=F,w.pointLights.needsUpdate=F,w.pointLightShadows.needsUpdate=F,w.spotLights.needsUpdate=F,w.spotLightShadows.needsUpdate=F,w.rectAreaLights.needsUpdate=F,w.hemisphereLights.needsUpdate=F}function ig(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(w,F,$){ye.get(w.texture).__webglTexture=F,ye.get(w.depthTexture).__webglTexture=$;const j=ye.get(w);j.__hasExternalTextures=!0,j.__autoAllocateDepthBuffer=$===void 0,j.__autoAllocateDepthBuffer||ue.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),j.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,F){const $=ye.get(w);$.__webglFramebuffer=F,$.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(w,F=0,$=0){E=w,R=F,A=$;let j=!0,k=null,de=!1,xe=!1;if(w){const Ie=ye.get(w);if(Ie.__useDefaultFramebuffer!==void 0)me.bindFramebuffer(C.FRAMEBUFFER,null),j=!1;else if(Ie.__webglFramebuffer===void 0)T.setupRenderTarget(w);else if(Ie.__hasExternalTextures)T.rebindTextures(w,ye.get(w.texture).__webglTexture,ye.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Ne=w.depthTexture;if(Ie.__boundDepthTexture!==Ne){if(Ne!==null&&ye.has(Ne)&&(w.width!==Ne.image.width||w.height!==Ne.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(w)}}const Ve=w.texture;(Ve.isData3DTexture||Ve.isDataArrayTexture||Ve.isCompressedArrayTexture)&&(xe=!0);const Ge=ye.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ge[F])?k=Ge[F][$]:k=Ge[F],de=!0):w.samples>0&&T.useMultisampledRTT(w)===!1?k=ye.get(w).__webglMultisampledFramebuffer:Array.isArray(Ge)?k=Ge[$]:k=Ge,x.copy(w.viewport),b.copy(w.scissor),B=w.scissorTest}else x.copy(K).multiplyScalar(H).floor(),b.copy(q).multiplyScalar(H).floor(),B=te;if(me.bindFramebuffer(C.FRAMEBUFFER,k)&&j&&me.drawBuffers(w,k),me.viewport(x),me.scissor(b),me.setScissorTest(B),de){const Ie=ye.get(w.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+F,Ie.__webglTexture,$)}else if(xe){const Ie=ye.get(w.texture),Ve=F||0;C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ie.__webglTexture,$||0,Ve)}D=-1},this.readRenderTargetPixels=function(w,F,$,j,k,de,xe){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=ye.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&xe!==void 0&&(Ce=Ce[xe]),Ce){me.bindFramebuffer(C.FRAMEBUFFER,Ce);try{const Ie=w.texture,Ve=Ie.format,Ge=Ie.type;if(!ae.textureFormatReadable(Ve)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ae.textureTypeReadable(Ge)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=w.width-j&&$>=0&&$<=w.height-k&&C.readPixels(F,$,j,k,Ye.convert(Ve),Ye.convert(Ge),de)}finally{const Ie=E!==null?ye.get(E).__webglFramebuffer:null;me.bindFramebuffer(C.FRAMEBUFFER,Ie)}}},this.readRenderTargetPixelsAsync=async function(w,F,$,j,k,de,xe){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=ye.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&xe!==void 0&&(Ce=Ce[xe]),Ce){const Ie=w.texture,Ve=Ie.format,Ge=Ie.type;if(!ae.textureFormatReadable(Ve))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ae.textureTypeReadable(Ge))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=w.width-j&&$>=0&&$<=w.height-k){me.bindFramebuffer(C.FRAMEBUFFER,Ce);const Ne=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,Ne),C.bufferData(C.PIXEL_PACK_BUFFER,de.byteLength,C.STREAM_READ),C.readPixels(F,$,j,k,Ye.convert(Ve),Ye.convert(Ge),0);const ht=E!==null?ye.get(E).__webglFramebuffer:null;me.bindFramebuffer(C.FRAMEBUFFER,ht);const vt=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await h0(C,vt,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,Ne),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,de),C.deleteBuffer(Ne),C.deleteSync(vt),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,F=null,$=0){w.isTexture!==!0&&(Eo("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,w=arguments[1]);const j=Math.pow(2,-$),k=Math.floor(w.image.width*j),de=Math.floor(w.image.height*j),xe=F!==null?F.x:0,Ce=F!==null?F.y:0;T.setTexture2D(w,0),C.copyTexSubImage2D(C.TEXTURE_2D,$,0,0,xe,Ce,k,de),me.unbindTexture()},this.copyTextureToTexture=function(w,F,$=null,j=null,k=0){w.isTexture!==!0&&(Eo("WebGLRenderer: copyTextureToTexture function signature has changed."),j=arguments[0]||null,w=arguments[1],F=arguments[2],k=arguments[3]||0,$=null);let de,xe,Ce,Ie,Ve,Ge;$!==null?(de=$.max.x-$.min.x,xe=$.max.y-$.min.y,Ce=$.min.x,Ie=$.min.y):(de=w.image.width,xe=w.image.height,Ce=0,Ie=0),j!==null?(Ve=j.x,Ge=j.y):(Ve=0,Ge=0);const Ne=Ye.convert(F.format),ht=Ye.convert(F.type);T.setTexture2D(F,0),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,F.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,F.unpackAlignment);const vt=C.getParameter(C.UNPACK_ROW_LENGTH),Et=C.getParameter(C.UNPACK_IMAGE_HEIGHT),mn=C.getParameter(C.UNPACK_SKIP_PIXELS),dt=C.getParameter(C.UNPACK_SKIP_ROWS),Fe=C.getParameter(C.UNPACK_SKIP_IMAGES),qt=w.isCompressedTexture?w.mipmaps[k]:w.image;C.pixelStorei(C.UNPACK_ROW_LENGTH,qt.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,qt.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Ce),C.pixelStorei(C.UNPACK_SKIP_ROWS,Ie),w.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,k,Ve,Ge,de,xe,Ne,ht,qt.data):w.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,k,Ve,Ge,qt.width,qt.height,Ne,qt.data):C.texSubImage2D(C.TEXTURE_2D,k,Ve,Ge,de,xe,Ne,ht,qt),C.pixelStorei(C.UNPACK_ROW_LENGTH,vt),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Et),C.pixelStorei(C.UNPACK_SKIP_PIXELS,mn),C.pixelStorei(C.UNPACK_SKIP_ROWS,dt),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Fe),k===0&&F.generateMipmaps&&C.generateMipmap(C.TEXTURE_2D),me.unbindTexture()},this.copyTextureToTexture3D=function(w,F,$=null,j=null,k=0){w.isTexture!==!0&&(Eo("WebGLRenderer: copyTextureToTexture3D function signature has changed."),$=arguments[0]||null,j=arguments[1]||null,w=arguments[2],F=arguments[3],k=arguments[4]||0);let de,xe,Ce,Ie,Ve,Ge,Ne,ht,vt;const Et=w.isCompressedTexture?w.mipmaps[k]:w.image;$!==null?(de=$.max.x-$.min.x,xe=$.max.y-$.min.y,Ce=$.max.z-$.min.z,Ie=$.min.x,Ve=$.min.y,Ge=$.min.z):(de=Et.width,xe=Et.height,Ce=Et.depth,Ie=0,Ve=0,Ge=0),j!==null?(Ne=j.x,ht=j.y,vt=j.z):(Ne=0,ht=0,vt=0);const mn=Ye.convert(F.format),dt=Ye.convert(F.type);let Fe;if(F.isData3DTexture)T.setTexture3D(F,0),Fe=C.TEXTURE_3D;else if(F.isDataArrayTexture||F.isCompressedArrayTexture)T.setTexture2DArray(F,0),Fe=C.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,F.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,F.unpackAlignment);const qt=C.getParameter(C.UNPACK_ROW_LENGTH),ut=C.getParameter(C.UNPACK_IMAGE_HEIGHT),Nn=C.getParameter(C.UNPACK_SKIP_PIXELS),Ss=C.getParameter(C.UNPACK_SKIP_ROWS),gn=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,Et.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Et.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Ie),C.pixelStorei(C.UNPACK_SKIP_ROWS,Ve),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Ge),w.isDataTexture||w.isData3DTexture?C.texSubImage3D(Fe,k,Ne,ht,vt,de,xe,Ce,mn,dt,Et.data):F.isCompressedArrayTexture?C.compressedTexSubImage3D(Fe,k,Ne,ht,vt,de,xe,Ce,mn,Et.data):C.texSubImage3D(Fe,k,Ne,ht,vt,de,xe,Ce,mn,dt,Et),C.pixelStorei(C.UNPACK_ROW_LENGTH,qt),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,ut),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Nn),C.pixelStorei(C.UNPACK_SKIP_ROWS,Ss),C.pixelStorei(C.UNPACK_SKIP_IMAGES,gn),k===0&&F.generateMipmaps&&C.generateMipmap(Fe),me.unbindTexture()},this.initRenderTarget=function(w){ye.get(w).__webglFramebuffer===void 0&&T.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?T.setTextureCube(w,0):w.isData3DTexture?T.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?T.setTexture2DArray(w,0):T.setTexture2D(w,0),me.unbindTexture()},this.resetState=function(){R=0,A=0,E=null,me.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return xi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===Vd?"display-p3":"srgb",t.unpackColorSpace=at.workingColorSpace===il?"display-p3":"srgb"}}class ES extends St{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Zn,this.environmentIntensity=1,this.environmentRotation=new Zn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Up{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=jc,this.updateRanges=[],this.version=0,this.uuid=In()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=In()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=In()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const sn=new P;class Ma{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.applyMatrix4(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.applyNormalMatrix(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.transformDirection(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ft(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=ft(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ft(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ft(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ft(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Bn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Bn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Bn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Bn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),s=ft(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),s=ft(s,this.array),r=ft(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new dn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Ma(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Kc extends Wn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new $e(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Os;const Fr=new P,Fs=new P,ks=new P,Bs=new le,kr=new le,Op=new qe,so=new P,Br=new P,ro=new P,Bh=new le,$l=new le,zh=new le;class Hh extends St{constructor(e=new Kc){if(super(),this.isSprite=!0,this.type="Sprite",Os===void 0){Os=new nn;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Up(t,5);Os.setIndex([0,1,2,0,2,3]),Os.setAttribute("position",new Ma(n,3,0,!1)),Os.setAttribute("uv",new Ma(n,2,3,!1))}this.geometry=Os,this.material=e,this.center=new le(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Fs.setFromMatrixScale(this.matrixWorld),Op.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ks.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Fs.multiplyScalar(-ks.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const a=this.center;ao(so.set(-.5,-.5,0),ks,a,Fs,s,r),ao(Br.set(.5,-.5,0),ks,a,Fs,s,r),ao(ro.set(.5,.5,0),ks,a,Fs,s,r),Bh.set(0,0),$l.set(1,0),zh.set(1,1);let o=e.ray.intersectTriangle(so,Br,ro,!1,Fr);if(o===null&&(ao(Br.set(-.5,.5,0),ks,a,Fs,s,r),$l.set(0,1),o=e.ray.intersectTriangle(so,ro,Br,!1,Fr),o===null))return;const l=e.ray.origin.distanceTo(Fr);l<e.near||l>e.far||t.push({distance:l,point:Fr.clone(),uv:Rn.getInterpolation(Fr,so,Br,ro,Bh,$l,zh,new le),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function ao(i,e,t,n,s,r){Bs.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(kr.x=r*Bs.x-s*Bs.y,kr.y=s*Bs.x+r*Bs.y):kr.copy(Bs),i.copy(e),i.x+=kr.x,i.y+=kr.y,i.applyMatrix4(Op)}const Vh=new P,Gh=new ct,Wh=new ct,TS=new P,Xh=new qe,oo=new P,ql=new ni,$h=new qe,jl=new sl;class AS extends Mt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Xu,this.bindMatrix=new qe,this.bindMatrixInverse=new qe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new ti),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,oo),this.boundingBox.expandByPoint(oo)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ni),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,oo),this.boundingSphere.expandByPoint(oo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ql.copy(this.boundingSphere),ql.applyMatrix4(s),e.ray.intersectsSphere(ql)!==!1&&($h.copy(s).invert(),jl.copy(e.ray).applyMatrix4($h),!(this.boundingBox!==null&&jl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,jl)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new ct,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);const r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Xu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Ug?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,s=this.geometry;Gh.fromBufferAttribute(s.attributes.skinIndex,e),Wh.fromBufferAttribute(s.attributes.skinWeight,e),Vh.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){const a=Wh.getComponent(r);if(a!==0){const o=Gh.getComponent(r);Xh.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(TS.copy(Vh).applyMatrix4(Xh),a)}}return t.applyMatrix4(this.bindMatrixInverse)}}class Fp extends St{constructor(){super(),this.isBone=!0,this.type="Bone"}}class kp extends Tt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=cn,d=cn,u,h){super(null,a,o,l,c,d,s,r,u,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const qh=new qe,CS=new qe;class qd{constructor(e=[],t=[]){this.uuid=In(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new qe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new qe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){const o=e[r]?e[r].matrixWorld:CS;qh.multiplyMatrices(o,t[r]),qh.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new qd(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new kp(t,e,e,Pn,Vn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){const r=e.bones[n];let a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new Fp),this.bones.push(a),this.boneInverses.push(new qe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){const a=t[s];e.bones.push(a.uuid);const o=n[s];e.boneInverses.push(o.toArray())}return e}}class Jc extends dn{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const zs=new qe,jh=new qe,lo=[],Yh=new ti,RS=new qe,zr=new Mt,Hr=new ni;class PS extends Mt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Jc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,RS)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ti),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,zs),Yh.copy(e.boundingBox).applyMatrix4(zs),this.boundingBox.union(Yh)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ni),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,zs),Hr.copy(e.boundingSphere).applyMatrix4(zs),this.boundingSphere.union(Hr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(zr.geometry=this.geometry,zr.material=this.material,zr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Hr.copy(this.boundingSphere),Hr.applyMatrix4(n),e.ray.intersectsSphere(Hr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,zs),jh.multiplyMatrices(n,zs),zr.matrixWorld=jh,zr.raycast(e,lo);for(let a=0,o=lo.length;a<o;a++){const l=lo[a];l.instanceId=r,l.object=this,t.push(l)}lo.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Jc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new kp(new Float32Array(s*this.count),s,this.count,kd,Vn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class jd extends Wn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new $e(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const zo=new P,Ho=new P,Kh=new qe,Vr=new sl,co=new ni,Yl=new P,Jh=new P;class Yd extends St{constructor(e=new nn,t=new jd){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)zo.fromBufferAttribute(t,s-1),Ho.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=zo.distanceTo(Ho);e.setAttribute("lineDistance",new Wt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),co.copy(n.boundingSphere),co.applyMatrix4(s),co.radius+=r,e.ray.intersectsSphere(co)===!1)return;Kh.copy(s).invert(),Vr.copy(e.ray).applyMatrix4(Kh);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=n.index,h=n.attributes.position;if(d!==null){const f=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let v=f,p=g-1;v<p;v+=c){const m=d.getX(v),y=d.getX(v+1),_=uo(this,e,Vr,l,m,y);_&&t.push(_)}if(this.isLineLoop){const v=d.getX(g-1),p=d.getX(f),m=uo(this,e,Vr,l,v,p);m&&t.push(m)}}else{const f=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let v=f,p=g-1;v<p;v+=c){const m=uo(this,e,Vr,l,v,v+1);m&&t.push(m)}if(this.isLineLoop){const v=uo(this,e,Vr,l,g-1,f);v&&t.push(v)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function uo(i,e,t,n,s,r){const a=i.geometry.attributes.position;if(zo.fromBufferAttribute(a,s),Ho.fromBufferAttribute(a,r),t.distanceSqToSegment(zo,Ho,Yl,Jh)>n)return;Yl.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(Yl);if(!(l<e.near||l>e.far))return{distance:l,point:Jh.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}const Zh=new P,Qh=new P;class LS extends Yd{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Zh.fromBufferAttribute(t,s),Qh.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Zh.distanceTo(Qh);e.setAttribute("lineDistance",new Wt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Bp extends Yd{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class Kd extends Wn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new $e(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const ef=new qe,Zc=new sl,ho=new ni,fo=new P;class zp extends St{constructor(e=new nn,t=new Kd){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ho.copy(n.boundingSphere),ho.applyMatrix4(s),ho.radius+=r,e.ray.intersectsSphere(ho)===!1)return;ef.copy(s).invert(),Zc.copy(e.ray).applyMatrix4(ef);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){const h=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let g=h,v=f;g<v;g++){const p=c.getX(g);fo.fromBufferAttribute(u,p),tf(fo,p,l,s,e,t,this)}}else{const h=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=h,v=f;g<v;g++)fo.fromBufferAttribute(u,g),tf(fo,g,l,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function tf(i,e,t,n,s,r,a){const o=Zc.distanceSqToPoint(i);if(o<t){const l=new P;Zc.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}class al extends Tt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ii{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const n=this.getLengths();let s=0;const r=n.length;let a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const d=n[s],h=n[s+1]-d,f=(a-d)/h;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new le:new P);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){const n=new P,s=[],r=[],a=[],o=new P,l=new qe;for(let f=0;f<=e;f++){const g=f/e;s[f]=this.getTangentAt(g,new P)}r[0]=new P,a[0]=new P;let c=Number.MAX_VALUE;const d=Math.abs(s[0].x),u=Math.abs(s[0].y),h=Math.abs(s[0].z);d<=c&&(c=d,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),h<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(Vt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(Vt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Jd extends ii{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new le){const n=t,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+e*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const d=Math.cos(this.aRotation),u=Math.sin(this.aRotation),h=l-this.aX,f=c-this.aY;l=h*d-f*u+this.aX,c=h*u+f*d+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class IS extends Jd{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Zd(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,d,u){let h=(a-r)/c-(o-r)/(c+d)+(o-a)/d,f=(o-a)/d-(l-a)/(d+u)+(l-o)/u;h*=d,f*=d,s(a,o,h,f)},calc:function(r){const a=r*r,o=a*r;return i+e*r+t*a+n*o}}}const po=new P,Kl=new Zd,Jl=new Zd,Zl=new Zd;class DS extends ii{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new P){const n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,d;this.closed||o>0?c=s[(o-1)%r]:(po.subVectors(s[0],s[1]).add(s[0]),c=po);const u=s[o%r],h=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(po.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=po),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(h),f),p=Math.pow(h.distanceToSquared(d),f);v<1e-4&&(v=1),g<1e-4&&(g=v),p<1e-4&&(p=v),Kl.initNonuniformCatmullRom(c.x,u.x,h.x,d.x,g,v,p),Jl.initNonuniformCatmullRom(c.y,u.y,h.y,d.y,g,v,p),Zl.initNonuniformCatmullRom(c.z,u.z,h.z,d.z,g,v,p)}else this.curveType==="catmullrom"&&(Kl.initCatmullRom(c.x,u.x,h.x,d.x,this.tension),Jl.initCatmullRom(c.y,u.y,h.y,d.y,this.tension),Zl.initCatmullRom(c.z,u.z,h.z,d.z,this.tension));return n.set(Kl.calc(l),Jl.calc(l),Zl.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new P().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function nf(i,e,t,n,s){const r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function NS(i,e){const t=1-i;return t*t*e}function US(i,e){return 2*(1-i)*i*e}function OS(i,e){return i*i*e}function ra(i,e,t,n){return NS(i,e)+US(i,t)+OS(i,n)}function FS(i,e){const t=1-i;return t*t*t*e}function kS(i,e){const t=1-i;return 3*t*t*i*e}function BS(i,e){return 3*(1-i)*i*i*e}function zS(i,e){return i*i*i*e}function aa(i,e,t,n,s){return FS(i,e)+kS(i,t)+BS(i,n)+zS(i,s)}class Hp extends ii{constructor(e=new le,t=new le,n=new le,s=new le){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new le){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(aa(e,s.x,r.x,a.x,o.x),aa(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class HS extends ii{constructor(e=new P,t=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new P){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(aa(e,s.x,r.x,a.x,o.x),aa(e,s.y,r.y,a.y,o.y),aa(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Vp extends ii{constructor(e=new le,t=new le){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new le){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new le){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class VS extends ii{constructor(e=new P,t=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new P){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new P){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Gp extends ii{constructor(e=new le,t=new le,n=new le){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new le){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(ra(e,s.x,r.x,a.x),ra(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class GS extends ii{constructor(e=new P,t=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new P){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(ra(e,s.x,r.x,a.x),ra(e,s.y,r.y,a.y),ra(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Wp extends ii{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new le){const n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],d=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(nf(o,l.x,c.x,d.x,u.x),nf(o,l.y,c.y,d.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new le().fromArray(s))}return this}}var Qc=Object.freeze({__proto__:null,ArcCurve:IS,CatmullRomCurve3:DS,CubicBezierCurve:Hp,CubicBezierCurve3:HS,EllipseCurve:Jd,LineCurve:Vp,LineCurve3:VS,QuadraticBezierCurve:Gp,QuadraticBezierCurve3:GS,SplineCurve:Wp});class WS extends ii{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Qc[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){const d=l[c];n&&n.equals(d)||(t.push(d),n=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(new Qc[s.type]().fromJSON(s))}return this}}class sf extends WS{constructor(e){super(),this.type="Path",this.currentPoint=new le,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new Vp(this.currentPoint.clone(),new le(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){const r=new Gp(this.currentPoint.clone(),new le(e,t),new le(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){const o=new Hp(this.currentPoint.clone(),new le(e,t),new le(n,s),new le(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new Wp(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){const c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+c,t+d,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){const c=new Jd(e,t,n,s,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Qd extends nn{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const d=[],u=[],h=[],f=[];let g=0;const v=[],p=n/2;let m=0;y(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(d),this.setAttribute("position",new Wt(u,3)),this.setAttribute("normal",new Wt(h,3)),this.setAttribute("uv",new Wt(f,2));function y(){const S=new P,R=new P;let A=0;const E=(t-e)/n;for(let D=0;D<=r;D++){const Y=[],x=D/r,b=x*(t-e)+e;for(let B=0;B<=s;B++){const z=B/s,N=z*l+o,G=Math.sin(N),L=Math.cos(N);R.x=b*G,R.y=-x*n+p,R.z=b*L,u.push(R.x,R.y,R.z),S.set(G,E,L).normalize(),h.push(S.x,S.y,S.z),f.push(z,1-x),Y.push(g++)}v.push(Y)}for(let D=0;D<s;D++)for(let Y=0;Y<r;Y++){const x=v[Y][D],b=v[Y+1][D],B=v[Y+1][D+1],z=v[Y][D+1];e>0&&(d.push(x,b,z),A+=3),t>0&&(d.push(b,B,z),A+=3)}c.addGroup(m,A,0),m+=A}function _(S){const R=g,A=new le,E=new P;let D=0;const Y=S===!0?e:t,x=S===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,p*x,0),h.push(0,x,0),f.push(.5,.5),g++;const b=g;for(let B=0;B<=s;B++){const N=B/s*l+o,G=Math.cos(N),L=Math.sin(N);E.x=Y*L,E.y=p*x,E.z=Y*G,u.push(E.x,E.y,E.z),h.push(0,x,0),A.x=G*.5+.5,A.y=L*.5*x+.5,f.push(A.x,A.y),g++}for(let B=0;B<s;B++){const z=R+B,N=b+B;S===!0?d.push(N,N+1,z):d.push(N+1,N,z),D+=3}c.addGroup(m,D,S===!0?1:2),m+=D}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Qd(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class ol extends Qd{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new ol(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Xp extends sf{constructor(e){super(e),this.uuid=In(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(new sf().fromJSON(s))}return this}}const XS={triangulate:function(i,e,t=2){const n=e&&e.length,s=n?e[0]*t:i.length;let r=$p(i,0,s,t,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c,d,u,h,f;if(n&&(r=KS(i,e,r,t)),i.length>80*t){o=c=i[0],l=d=i[1];for(let g=t;g<s;g+=t)u=i[g],h=i[g+1],u<o&&(o=u),h<l&&(l=h),u>c&&(c=u),h>d&&(d=h);f=Math.max(c-o,d-l),f=f!==0?32767/f:0}return ba(r,a,t,o,l,f,0),a}};function $p(i,e,t,n,s){let r,a;if(s===oM(i,e,t,n)>0)for(r=e;r<t;r+=n)a=rf(r,i[r],i[r+1],a);else for(r=t-n;r>=e;r-=n)a=rf(r,i[r],i[r+1],a);return a&&ll(a,a.next)&&(Ea(a),a=a.next),a}function vs(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(ll(t,t.next)||bt(t.prev,t,t.next)===0)){if(Ea(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function ba(i,e,t,n,s,r,a){if(!i)return;!a&&r&&tM(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?qS(i,n,s,r):$S(i)){e.push(l.i/t|0),e.push(i.i/t|0),e.push(c.i/t|0),Ea(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=jS(vs(i),e,t),ba(i,e,t,n,s,r,2)):a===2&&YS(i,e,t,n,s,r):ba(vs(i),e,t,n,s,r,1);break}}}function $S(i){const e=i.prev,t=i,n=i.next;if(bt(e,t,n)>=0)return!1;const s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,d=s<r?s<a?s:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,h=s>r?s>a?s:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c;let g=n.next;for(;g!==e;){if(g.x>=d&&g.x<=h&&g.y>=u&&g.y<=f&&js(s,o,r,l,a,c,g.x,g.y)&&bt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function qS(i,e,t,n){const s=i.prev,r=i,a=i.next;if(bt(s,r,a)>=0)return!1;const o=s.x,l=r.x,c=a.x,d=s.y,u=r.y,h=a.y,f=o<l?o<c?o:c:l<c?l:c,g=d<u?d<h?d:h:u<h?u:h,v=o>l?o>c?o:c:l>c?l:c,p=d>u?d>h?d:h:u>h?u:h,m=ed(f,g,e,t,n),y=ed(v,p,e,t,n);let _=i.prevZ,S=i.nextZ;for(;_&&_.z>=m&&S&&S.z<=y;){if(_.x>=f&&_.x<=v&&_.y>=g&&_.y<=p&&_!==s&&_!==a&&js(o,d,l,u,c,h,_.x,_.y)&&bt(_.prev,_,_.next)>=0||(_=_.prevZ,S.x>=f&&S.x<=v&&S.y>=g&&S.y<=p&&S!==s&&S!==a&&js(o,d,l,u,c,h,S.x,S.y)&&bt(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;_&&_.z>=m;){if(_.x>=f&&_.x<=v&&_.y>=g&&_.y<=p&&_!==s&&_!==a&&js(o,d,l,u,c,h,_.x,_.y)&&bt(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;S&&S.z<=y;){if(S.x>=f&&S.x<=v&&S.y>=g&&S.y<=p&&S!==s&&S!==a&&js(o,d,l,u,c,h,S.x,S.y)&&bt(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function jS(i,e,t){let n=i;do{const s=n.prev,r=n.next.next;!ll(s,r)&&qp(s,n,n.next,r)&&wa(s,r)&&wa(r,s)&&(e.push(s.i/t|0),e.push(n.i/t|0),e.push(r.i/t|0),Ea(n),Ea(n.next),n=i=r),n=n.next}while(n!==i);return vs(n)}function YS(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&sM(a,o)){let l=jp(a,o);a=vs(a,a.next),l=vs(l,l.next),ba(a,e,t,n,s,r,0),ba(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function KS(i,e,t,n){const s=[];let r,a,o,l,c;for(r=0,a=e.length;r<a;r++)o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=$p(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(iM(c));for(s.sort(JS),r=0;r<s.length;r++)t=ZS(s[r],t);return t}function JS(i,e){return i.x-e.x}function ZS(i,e){const t=QS(i,e);if(!t)return e;const n=jp(t,i);return vs(n,n.next),vs(t,t.next)}function QS(i,e){let t=e,n=-1/0,s;const r=i.x,a=i.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){const h=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=r&&h>n&&(n=h,s=t.x<t.next.x?t:t.next,h===r))return s}t=t.next}while(t!==e);if(!s)return null;const o=s,l=s.x,c=s.y;let d=1/0,u;t=s;do r>=t.x&&t.x>=l&&r!==t.x&&js(a<c?r:n,a,l,c,a<c?n:r,a,t.x,t.y)&&(u=Math.abs(a-t.y)/(r-t.x),wa(t,i)&&(u<d||u===d&&(t.x>s.x||t.x===s.x&&eM(s,t)))&&(s=t,d=u)),t=t.next;while(t!==o);return s}function eM(i,e){return bt(i.prev,i,e.prev)<0&&bt(e.next,i,i.next)<0}function tM(i,e,t,n){let s=i;do s.z===0&&(s.z=ed(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,nM(s)}function nM(i){let e,t,n,s,r,a,o,l,c=1;do{for(t=i,i=null,r=null,a=0;t;){for(a++,n=t,o=0,e=0;e<c&&(o++,n=n.nextZ,!!n);e++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||t.z<=n.z)?(s=t,t=t.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;t=n}r.nextZ=null,c*=2}while(a>1);return i}function ed(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function iM(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function js(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function sM(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!rM(i,e)&&(wa(i,e)&&wa(e,i)&&aM(i,e)&&(bt(i.prev,i,e.prev)||bt(i,e.prev,e))||ll(i,e)&&bt(i.prev,i,i.next)>0&&bt(e.prev,e,e.next)>0)}function bt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function ll(i,e){return i.x===e.x&&i.y===e.y}function qp(i,e,t,n){const s=go(bt(i,e,t)),r=go(bt(i,e,n)),a=go(bt(t,n,i)),o=go(bt(t,n,e));return!!(s!==r&&a!==o||s===0&&mo(i,t,e)||r===0&&mo(i,n,e)||a===0&&mo(t,i,n)||o===0&&mo(t,e,n))}function mo(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function go(i){return i>0?1:i<0?-1:0}function rM(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&qp(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function wa(i,e){return bt(i.prev,i,i.next)<0?bt(i,e,i.next)>=0&&bt(i,i.prev,e)>=0:bt(i,e,i.prev)<0||bt(i,i.next,e)<0}function aM(i,e){let t=i,n=!1;const s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function jp(i,e){const t=new td(i.i,i.x,i.y),n=new td(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function rf(i,e,t,n){const s=new td(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ea(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function td(i,e,t){this.i=i,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function oM(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}class oa{static area(e){const t=e.length;let n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return oa.area(e)<0}static triangulateShape(e,t){const n=[],s=[],r=[];af(e),of(n,e);let a=e.length;t.forEach(af);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,of(n,t[l]);const o=XS.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function af(i){const e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function of(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}class eu extends nn{constructor(e=new Xp([new le(.5,.5),new le(-.5,.5),new le(-.5,-.5),new le(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];a(c)}this.setAttribute("position",new Wt(s,3)),this.setAttribute("uv",new Wt(r,2)),this.computeVertexNormals();function a(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1;let h=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,p=t.bevelSegments!==void 0?t.bevelSegments:3;const m=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:lM;let _,S=!1,R,A,E,D;m&&(_=m.getSpacedPoints(d),S=!0,h=!1,R=m.computeFrenetFrames(d,!1),A=new P,E=new P,D=new P),h||(p=0,f=0,g=0,v=0);const Y=o.extractPoints(c);let x=Y.shape;const b=Y.holes;if(!oa.isClockWise(x)){x=x.reverse();for(let ne=0,C=b.length;ne<C;ne++){const fe=b[ne];oa.isClockWise(fe)&&(b[ne]=fe.reverse())}}const z=oa.triangulateShape(x,b),N=x;for(let ne=0,C=b.length;ne<C;ne++){const fe=b[ne];x=x.concat(fe)}function G(ne,C,fe){return C||console.error("THREE.ExtrudeGeometry: vec does not exist"),ne.clone().addScaledVector(C,fe)}const L=x.length,H=z.length;function U(ne,C,fe){let ue,ae,me;const Oe=ne.x-C.x,ye=ne.y-C.y,T=fe.x-ne.x,M=fe.y-ne.y,V=Oe*Oe+ye*ye,Q=Oe*M-ye*T;if(Math.abs(Q)>Number.EPSILON){const ie=Math.sqrt(V),ee=Math.sqrt(T*T+M*M),Le=C.x-ye/ie,ge=C.y+Oe/ie,we=fe.x-M/ee,tt=fe.y+T/ee,oe=((we-Le)*M-(tt-ge)*T)/(Oe*M-ye*T);ue=Le+Oe*oe-ne.x,ae=ge+ye*oe-ne.y;const Ee=ue*ue+ae*ae;if(Ee<=2)return new le(ue,ae);me=Math.sqrt(Ee/2)}else{let ie=!1;Oe>Number.EPSILON?T>Number.EPSILON&&(ie=!0):Oe<-Number.EPSILON?T<-Number.EPSILON&&(ie=!0):Math.sign(ye)===Math.sign(M)&&(ie=!0),ie?(ue=-ye,ae=Oe,me=Math.sqrt(V)):(ue=Oe,ae=ye,me=Math.sqrt(V/2))}return new le(ue/me,ae/me)}const W=[];for(let ne=0,C=N.length,fe=C-1,ue=ne+1;ne<C;ne++,fe++,ue++)fe===C&&(fe=0),ue===C&&(ue=0),W[ne]=U(N[ne],N[fe],N[ue]);const K=[];let q,te=W.concat();for(let ne=0,C=b.length;ne<C;ne++){const fe=b[ne];q=[];for(let ue=0,ae=fe.length,me=ae-1,Oe=ue+1;ue<ae;ue++,me++,Oe++)me===ae&&(me=0),Oe===ae&&(Oe=0),q[ue]=U(fe[ue],fe[me],fe[Oe]);K.push(q),te=te.concat(q)}for(let ne=0;ne<p;ne++){const C=ne/p,fe=f*Math.cos(C*Math.PI/2),ue=g*Math.sin(C*Math.PI/2)+v;for(let ae=0,me=N.length;ae<me;ae++){const Oe=G(N[ae],W[ae],ue);ce(Oe.x,Oe.y,-fe)}for(let ae=0,me=b.length;ae<me;ae++){const Oe=b[ae];q=K[ae];for(let ye=0,T=Oe.length;ye<T;ye++){const M=G(Oe[ye],q[ye],ue);ce(M.x,M.y,-fe)}}}const he=g+v;for(let ne=0;ne<L;ne++){const C=h?G(x[ne],te[ne],he):x[ne];S?(E.copy(R.normals[0]).multiplyScalar(C.x),A.copy(R.binormals[0]).multiplyScalar(C.y),D.copy(_[0]).add(E).add(A),ce(D.x,D.y,D.z)):ce(C.x,C.y,0)}for(let ne=1;ne<=d;ne++)for(let C=0;C<L;C++){const fe=h?G(x[C],te[C],he):x[C];S?(E.copy(R.normals[ne]).multiplyScalar(fe.x),A.copy(R.binormals[ne]).multiplyScalar(fe.y),D.copy(_[ne]).add(E).add(A),ce(D.x,D.y,D.z)):ce(fe.x,fe.y,u/d*ne)}for(let ne=p-1;ne>=0;ne--){const C=ne/p,fe=f*Math.cos(C*Math.PI/2),ue=g*Math.sin(C*Math.PI/2)+v;for(let ae=0,me=N.length;ae<me;ae++){const Oe=G(N[ae],W[ae],ue);ce(Oe.x,Oe.y,u+fe)}for(let ae=0,me=b.length;ae<me;ae++){const Oe=b[ae];q=K[ae];for(let ye=0,T=Oe.length;ye<T;ye++){const M=G(Oe[ye],q[ye],ue);S?ce(M.x,M.y+_[d-1].y,_[d-1].x+fe):ce(M.x,M.y,u+fe)}}}X(),Z();function X(){const ne=s.length/3;if(h){let C=0,fe=L*C;for(let ue=0;ue<H;ue++){const ae=z[ue];Re(ae[2]+fe,ae[1]+fe,ae[0]+fe)}C=d+p*2,fe=L*C;for(let ue=0;ue<H;ue++){const ae=z[ue];Re(ae[0]+fe,ae[1]+fe,ae[2]+fe)}}else{for(let C=0;C<H;C++){const fe=z[C];Re(fe[2],fe[1],fe[0])}for(let C=0;C<H;C++){const fe=z[C];Re(fe[0]+L*d,fe[1]+L*d,fe[2]+L*d)}}n.addGroup(ne,s.length/3-ne,0)}function Z(){const ne=s.length/3;let C=0;pe(N,C),C+=N.length;for(let fe=0,ue=b.length;fe<ue;fe++){const ae=b[fe];pe(ae,C),C+=ae.length}n.addGroup(ne,s.length/3-ne,1)}function pe(ne,C){let fe=ne.length;for(;--fe>=0;){const ue=fe;let ae=fe-1;ae<0&&(ae=ne.length-1);for(let me=0,Oe=d+p*2;me<Oe;me++){const ye=L*me,T=L*(me+1),M=C+ue+ye,V=C+ae+ye,Q=C+ae+T,ie=C+ue+T;De(M,V,Q,ie)}}}function ce(ne,C,fe){l.push(ne),l.push(C),l.push(fe)}function Re(ne,C,fe){Be(ne),Be(C),Be(fe);const ue=s.length/3,ae=y.generateTopUV(n,s,ue-3,ue-2,ue-1);je(ae[0]),je(ae[1]),je(ae[2])}function De(ne,C,fe,ue){Be(ne),Be(C),Be(ue),Be(C),Be(fe),Be(ue);const ae=s.length/3,me=y.generateSideWallUV(n,s,ae-6,ae-3,ae-2,ae-1);je(me[0]),je(me[1]),je(me[3]),je(me[1]),je(me[2]),je(me[3])}function Be(ne){s.push(l[ne*3+0]),s.push(l[ne*3+1]),s.push(l[ne*3+2])}function je(ne){r.push(ne.x),r.push(ne.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return cM(t,n,e)}static fromJSON(e,t){const n=[];for(let r=0,a=e.shapes.length;r<a;r++){const o=t[e.shapes[r]];n.push(o)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Qc[s.type]().fromJSON(s)),new eu(n,e.options)}}const lM={generateTopUV:function(i,e,t,n,s){const r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],d=e[s*3+1];return[new le(r,a),new le(o,l),new le(c,d)]},generateSideWallUV:function(i,e,t,n,s,r){const a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],d=e[n*3+1],u=e[n*3+2],h=e[s*3],f=e[s*3+1],g=e[s*3+2],v=e[r*3],p=e[r*3+1],m=e[r*3+2];return Math.abs(o-d)<Math.abs(a-c)?[new le(a,1-l),new le(c,1-u),new le(h,1-g),new le(v,1-m)]:[new le(o,1-l),new le(d,1-u),new le(f,1-g),new le(p,1-m)]}};function cM(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class tu extends nn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const d=[],u=new P,h=new P,f=[],g=[],v=[],p=[];for(let m=0;m<=n;m++){const y=[],_=m/n;let S=0;m===0&&a===0?S=.5/t:m===n&&l===Math.PI&&(S=-.5/t);for(let R=0;R<=t;R++){const A=R/t;u.x=-e*Math.cos(s+A*r)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(s+A*r)*Math.sin(a+_*o),g.push(u.x,u.y,u.z),h.copy(u).normalize(),v.push(h.x,h.y,h.z),p.push(A+S,1-_),y.push(c++)}d.push(y)}for(let m=0;m<n;m++)for(let y=0;y<t;y++){const _=d[m][y+1],S=d[m][y],R=d[m+1][y],A=d[m+1][y+1];(m!==0||a>0)&&f.push(_,S,A),(m!==n-1||l<Math.PI)&&f.push(S,R,A)}this.setIndex(f),this.setAttribute("position",new Wt(g,3)),this.setAttribute("normal",new Wt(v,3)),this.setAttribute("uv",new Wt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new tu(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class tr extends Wn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new $e(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vp,this.normalScale=new le(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class si extends tr{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new le(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Vt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new $e(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new $e(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new $e(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}function vo(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function dM(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function uM(i){function e(s,r){return i[s]-i[r]}const t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function lf(i,e,t){const n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){const o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function Yp(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push.apply(t,a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}class Ia{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){const o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){const o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class hM extends Ia{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$u,endingEnd:$u}}intervalChanged_(e,t,n){const s=this.parameterPositions;let r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case qu:r=e,o=2*t-n;break;case ju:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case qu:a=e,l=2*n-t;break;case ju:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}const c=(n-t)*.5,d=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this._offsetPrev,u=this._offsetNext,h=this._weightPrev,f=this._weightNext,g=(n-t)/(s-t),v=g*g,p=v*g,m=-h*p+2*h*v-h*g,y=(1+h)*p+(-1.5-2*h)*v+(-.5+h)*g+1,_=(-1-f)*p+(1.5+f)*v+.5*g,S=f*p-f*v;for(let R=0;R!==o;++R)r[R]=m*a[d+R]+y*a[c+R]+_*a[l+R]+S*a[u+R];return r}}class fM extends Ia{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=(n-t)/(s-t),u=1-d;for(let h=0;h!==o;++h)r[h]=a[c+h]*u+a[l+h]*d;return r}}class pM extends Ia{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}}class ri{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=vo(t,this.TimeBufferType),this.values=vo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:vo(e.times,Array),values:vo(e.values,Array)};const s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new pM(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new fM(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new hM(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case xa:t=this.InterpolantFactoryMethodDiscrete;break;case ya:t=this.InterpolantFactoryMethodLinear;break;case vl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return xa;case this.InterpolantFactoryMethodLinear:return ya;case this.InterpolantFactoryMethodSmooth:return vl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){const n=this.times,s=n.length;let r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);const o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){const l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&dM(s))for(let o=0,l=s.length;o!==l;++o){const c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===vl,r=e.length-1;let a=1;for(let o=1;o<r;++o){let l=!1;const c=e[o],d=e[o+1];if(c!==d&&(o!==1||c!==e[0]))if(s)l=!0;else{const u=o*n,h=u-n,f=u+n;for(let g=0;g!==n;++g){const v=t[u+g];if(v!==t[h+g]||v!==t[f+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];const u=o*n,h=a*n;for(let f=0;f!==n;++f)t[h+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}}ri.prototype.TimeBufferType=Float32Array;ri.prototype.ValueBufferType=Float32Array;ri.prototype.DefaultInterpolation=ya;class br extends ri{constructor(e,t,n){super(e,t,n)}}br.prototype.ValueTypeName="bool";br.prototype.ValueBufferType=Array;br.prototype.DefaultInterpolation=xa;br.prototype.InterpolantFactoryMethodLinear=void 0;br.prototype.InterpolantFactoryMethodSmooth=void 0;class Kp extends ri{}Kp.prototype.ValueTypeName="color";class hr extends ri{}hr.prototype.ValueTypeName="number";class mM extends Ia{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t);let c=e*o;for(let d=c+o;c!==d;c+=4)Xi.slerpFlat(r,0,a,c-o,a,c,l);return r}}class fr extends ri{InterpolantFactoryMethodLinear(e){return new mM(this.times,this.values,this.getValueSize(),e)}}fr.prototype.ValueTypeName="quaternion";fr.prototype.InterpolantFactoryMethodSmooth=void 0;class wr extends ri{constructor(e,t,n){super(e,t,n)}}wr.prototype.ValueTypeName="string";wr.prototype.ValueBufferType=Array;wr.prototype.DefaultInterpolation=xa;wr.prototype.InterpolantFactoryMethodLinear=void 0;wr.prototype.InterpolantFactoryMethodSmooth=void 0;class pr extends ri{}pr.prototype.ValueTypeName="vector";class gM{constructor(e="",t=-1,n=[],s=Og){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=In(),this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(_M(n[a]).scale(s));const r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){const t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,a=n.length;r!==a;++r)t.push(ri.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){const r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);const d=uM(l);l=lf(l,1,d),c=lf(c,1,d),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new hr(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){const c=e[o],d=c.name.match(r);if(d&&d.length>1){const u=d[1];let h=s[u];h||(s[u]=h=[]),h.push(c)}}const a=[];for(const o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(u,h,f,g,v){if(f.length!==0){const p=[],m=[];Yp(f,p,m,g),p.length!==0&&v.push(new u(h,p,m))}},s=[],r=e.name||"default",a=e.fps||30,o=e.blendMode;let l=e.length||-1;const c=e.hierarchy||[];for(let u=0;u<c.length;u++){const h=c[u].keys;if(!(!h||h.length===0))if(h[0].morphTargets){const f={};let g;for(g=0;g<h.length;g++)if(h[g].morphTargets)for(let v=0;v<h[g].morphTargets.length;v++)f[h[g].morphTargets[v]]=-1;for(const v in f){const p=[],m=[];for(let y=0;y!==h[g].morphTargets.length;++y){const _=h[g];p.push(_.time),m.push(_.morphTarget===v?1:0)}s.push(new hr(".morphTargetInfluence["+v+"]",p,m))}l=f.length*a}else{const f=".bones["+t[u].name+"]";n(pr,f+".position",h,"pos",s),n(fr,f+".quaternion",h,"rot",s),n(pr,f+".scale",h,"scl",s)}}return s.length===0?null:new this(r,l,s,o)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,s=e.length;n!==s;++n){const r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}}function vM(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return hr;case"vector":case"vector2":case"vector3":case"vector4":return pr;case"color":return Kp;case"quaternion":return fr;case"bool":case"boolean":return br;case"string":return wr}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function _M(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=vM(i.type);if(i.times===void 0){const t=[],n=[];Yp(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}const ki={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class xM{constructor(e,t,n){const s=this;let r=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,u){return c.push(d,u),this},this.removeHandler=function(d){const u=c.indexOf(d);return u!==-1&&c.splice(u,2),this},this.getHandler=function(d){for(let u=0,h=c.length;u<h;u+=2){const f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(d))return g}return null}}}const yM=new xM;class Er{constructor(e){this.manager=e!==void 0?e:yM,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}}Er.DEFAULT_MATERIAL_NAME="__DEFAULT";const hi={};class SM extends Error{constructor(e,t){super(e),this.response=t}}class Jp extends Er{constructor(e){super(e)}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=ki.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(hi[e]!==void 0){hi[e].push({onLoad:t,onProgress:n,onError:s});return}hi[e]=[],hi[e].push({onLoad:t,onProgress:n,onError:s});const a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const d=hi[e],u=c.body.getReader(),h=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=h?parseInt(h):0,g=f!==0;let v=0;const p=new ReadableStream({start(m){y();function y(){u.read().then(({done:_,value:S})=>{if(_)m.close();else{v+=S.byteLength;const R=new ProgressEvent("progress",{lengthComputable:g,loaded:v,total:f});for(let A=0,E=d.length;A<E;A++){const D=d[A];D.onProgress&&D.onProgress(R)}m.enqueue(S),y()}},_=>{m.error(_)})}}});return new Response(p)}else throw new SM(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(d=>new DOMParser().parseFromString(d,o));case"json":return c.json();default:if(o===void 0)return c.text();{const u=/charset="?([^;"\s]*)"?/i.exec(o),h=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(h);return c.arrayBuffer().then(g=>f.decode(g))}}}).then(c=>{ki.add(e,c);const d=hi[e];delete hi[e];for(let u=0,h=d.length;u<h;u++){const f=d[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{const d=hi[e];if(d===void 0)throw this.manager.itemError(e),c;delete hi[e];for(let u=0,h=d.length;u<h;u++){const f=d[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}}class MM extends Er{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=ki.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;const o=Sa("img");function l(){d(),ki.add(e,this),t&&t(this),r.manager.itemEnd(e)}function c(u){d(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}}class nd extends Er{constructor(e){super(e)}load(e,t,n,s){const r=new Tt,a=new MM(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}}class cl extends St{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new $e(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}const Ql=new qe,cf=new P,df=new P;class nu{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new le(512,512),this.map=null,this.mapPass=null,this.matrix=new qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Wd,this._frameExtents=new le(1,1),this._viewportCount=1,this._viewports=[new ct(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;cf.setFromMatrixPosition(e.matrixWorld),t.position.copy(cf),df.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(df),t.updateMatrixWorld(),Ql.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ql),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ql)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class bM extends nu{constructor(){super(new on(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){const t=this.camera,n=dr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class wM extends cl{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new bM}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const uf=new qe,Gr=new P,ec=new P;class EM extends nu{constructor(){super(new on(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new le(4,2),this._viewportCount=6,this._viewports=[new ct(2,1,1,1),new ct(0,1,1,1),new ct(3,1,1,1),new ct(1,1,1,1),new ct(3,0,1,1),new ct(1,0,1,1)],this._cubeDirections=[new P(1,0,0),new P(-1,0,0),new P(0,0,1),new P(0,0,-1),new P(0,1,0),new P(0,-1,0)],this._cubeUps=[new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,0,1),new P(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Gr.setFromMatrixPosition(e.matrixWorld),n.position.copy(Gr),ec.copy(n.position),ec.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(ec),n.updateMatrixWorld(),s.makeTranslation(-Gr.x,-Gr.y,-Gr.z),uf.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(uf)}}class TM extends cl{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new EM}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class AM extends nu{constructor(){super(new Xd(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class id extends cl{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.shadow=new AM}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class CM extends cl{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class la{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,s=e.length;n<s;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}class RM extends Er{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=ki.get(e);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{t&&t(c),r.manager.itemEnd(e)}).catch(c=>{s&&s(c)});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}const o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;const l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return ki.add(e,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),ki.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});ki.add(e,l),r.manager.itemStart(e)}}const iu="\\[\\]\\.:\\/",PM=new RegExp("["+iu+"]","g"),su="[^"+iu+"]",LM="[^"+iu.replace("\\.","")+"]",IM=/((?:WC+[\/:])*)/.source.replace("WC",su),DM=/(WCOD+)?/.source.replace("WCOD",LM),NM=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",su),UM=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",su),OM=new RegExp("^"+IM+DM+NM+UM+"$"),FM=["material","materials","bones","map"];class kM{constructor(e,t,n){const s=n||pt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class pt{constructor(e,t,n){this.path=t,this.parsedPath=n||pt.parseTrackName(t),this.node=pt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new pt.Composite(e,t,n):new pt(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(PM,"")}static parseTrackName(e){const t=OM.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=n.nodeName.substring(s+1);FM.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(r){for(let a=0;a<r.length;a++){const o=r[a];if(o.name===t||o.uuid===t)return o;const l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,s=t.propertyName;let r=t.propertyIndex;if(e||(e=pt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}const a=e[s];if(a===void 0){const c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}pt.Composite=kM;pt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};pt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};pt.prototype.GetterByBindingType=[pt.prototype._getValue_direct,pt.prototype._getValue_array,pt.prototype._getValue_arrayElement,pt.prototype._getValue_toArray];pt.prototype.SetterByBindingTypeAndVersioning=[[pt.prototype._setValue_direct,pt.prototype._setValue_direct_setNeedsUpdate,pt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_array,pt.prototype._setValue_array_setNeedsUpdate,pt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_arrayElement,pt.prototype._setValue_arrayElement_setNeedsUpdate,pt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_fromArray,pt.prototype._setValue_fromArray_setNeedsUpdate,pt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Nd}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Nd);const Nt={lat:-21.867,lon:-46.572,ringKm:33},Sn=[{slug:"pocos",name:"Poços de Caldas",lat:-21.7900318,lon:-46.5647928,pois:[{name:"Cristo Redentor",lat:-21.773243,lon:-46.569877,osm:"way/836841599"},{name:"Praça Getúlio Vargas",lat:-21.785167,lon:-46.571482,osm:"way/129462509"},{name:"Fonte dos Amores",lat:-21.778914,lon:-46.570386,osm:"way/821947064"},{name:"Pedra Balão",lat:-21.761096,lon:-46.555986,osm:"way/751923509"}]},{slug:"aguas-da-prata",name:"Águas da Prata",lat:-21.9464285,lon:-46.7192121,pois:[]},{slug:"caldas",name:"Caldas",lat:-21.923611,lon:-46.386111,pois:[]},{slug:"andradas",name:"Andradas",lat:-22.0693412,lon:-46.5707584,pois:[]},{slug:"ibitiura",name:"Ibitiúra de Minas",lat:-22.060833,lon:-46.439722,pois:[]},{slug:"sao-joao",name:"São João da Boa Vista",lat:-21.9687099,lon:-46.7969216,pois:[]},{slug:"santa-rita",name:"Santa Rita de Caldas",lat:-22.028889,lon:-46.336944,pois:[]},{slug:"bandeira",name:"Bandeira do Sul",lat:-21.728056,lon:-46.385555,pois:[]},{slug:"divinolandia",name:"Divinolândia",lat:-21.6604584,lon:-46.7371151,pois:[]},{slug:"santo-antonio",name:"Santo Antônio do Jardim",lat:-22.1323121,lon:-46.6803553,pois:[]},{slug:"botelhos",name:"Botelhos",lat:-21.6494125,lon:-46.3955093,pois:[]},{slug:"sao-sebastiao",name:"São Sebastião da Grama",lat:-21.7118854,lon:-46.8284162,pois:[]},{slug:"vargem-grande",name:"Vargem Grande do Sul",lat:-21.8310636,lon:-46.893303,pois:[]}],Zp="Zephyr",Ao={file:"/audio/cidade/00-caldeira.mp3",sec:7.72,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},BM={"aguas-da-prata":{aproximacao:{file:"/audio/cidade/aguas-da-prata-aproximacao.mp3",sec:9.68,text:"Águas da Prata, a 833 m de altitude, a uns 18 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/aguas-da-prata-cidade.mp3",sec:8,text:"Águas da Prata, a sede vista de 6 km: o traçado urbano e a serra fechando o horizonte."}},caldas:{aproximacao:{file:"/audio/cidade/caldas-aproximacao.mp3",sec:9.28,text:"Caldas, a 1142 m de altitude, a uns 20 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/caldas-cidade.mp3",sec:5.44,text:"Caldas, a sede vista de 6 km, no alto do planalto."}},andradas:{aproximacao:{file:"/audio/cidade/andradas-aproximacao.mp3",sec:9.24,text:"Andradas, a 913 m de altitude, a uns 22 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/andradas-cidade.mp3",sec:5.08,text:"Andradas, a sede vista de 6 km, no alto do planalto."}},ibitiura:{aproximacao:{file:"/audio/cidade/ibitiura-aproximacao.mp3",sec:9.44,text:"Ibitiúra de Minas, a 930 m de altitude, a uns 25 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/ibitiura-cidade.mp3",sec:6.52,text:"Ibitiúra de Minas, a sede vista de 6 km, no alto do planalto."}},"sao-joao":{aproximacao:{file:"/audio/cidade/sao-joao-aproximacao.mp3",sec:9.76,text:"São João da Boa Vista, a 767 m de altitude, a uns 26 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/sao-joao-cidade.mp3",sec:6.2,text:"São João da Boa Vista, a sede vista de 6 km, no alto do planalto."}},"santa-rita":{aproximacao:{file:"/audio/cidade/santa-rita-aproximacao.mp3",sec:9.16,text:"Santa Rita de Caldas, a 1162 m de altitude, a uns 30 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/santa-rita-cidade.mp3",sec:5.6,text:"Santa Rita de Caldas, a sede vista de 6 km, no alto do planalto."}},bandeira:{aproximacao:{file:"/audio/cidade/bandeira-aproximacao.mp3",sec:9.32,text:"Bandeira do Sul, a 951 m de altitude, a uns 25 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/bandeira-cidade.mp3",sec:5.6,text:"Bandeira do Sul, a sede vista de 6 km, no alto do planalto."}},divinolandia:{aproximacao:{file:"/audio/cidade/divinolandia-aproximacao.mp3",sec:9.2,text:"Divinolândia, a 1055 m de altitude, a uns 29 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/divinolandia-cidade.mp3",sec:5.88,text:"Divinolândia, a sede vista de 6 km, no alto do planalto."}},"santo-antonio":{aproximacao:{file:"/audio/cidade/santo-antonio-aproximacao.mp3",sec:10.12,text:"Santo Antônio do Jardim, a 834 m de altitude, a uns 31 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/santo-antonio-cidade.mp3",sec:5.76,text:"Santo Antônio do Jardim, a sede vista de 6 km, no alto do planalto."}},botelhos:{aproximacao:{file:"/audio/cidade/botelhos-aproximacao.mp3",sec:8.48,text:"Botelhos, a 1000 m de altitude, a uns 30 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/botelhos-cidade.mp3",sec:6,text:"Botelhos, a sede vista de 6 km, no alto do planalto."}},"sao-sebastiao":{aproximacao:{file:"/audio/cidade/sao-sebastiao-aproximacao.mp3",sec:10.24,text:"São Sebastião da Grama, a 945 m de altitude, a uns 32 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/sao-sebastiao-cidade.mp3",sec:6.44,text:"São Sebastião da Grama, a sede vista de 6 km, no alto do planalto."}},"vargem-grande":{aproximacao:{file:"/audio/cidade/vargem-grande-aproximacao.mp3",sec:9.8,text:"Vargem Grande do Sul, a 721 m de altitude, a uns 33 km do centro da caldeira: dentro do planalto."},cidade:{file:"/audio/cidade/vargem-grande-cidade.mp3",sec:5.48,text:"Vargem Grande do Sul, a sede vista de 6 km, no alto do planalto."}}},Ta=[{id:"pocos",title:"Poços de Caldas",city:"pocos",duration:15,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[{name:"Cristo Redentor",lat:-21.773243,lon:-46.569877},{name:"Praça Getúlio Vargas",lat:-21.785167,lon:-46.571482},{name:"Fonte dos Amores",lat:-21.778914,lon:-46.570386},{name:"Fonte Pedro Botelho",lat:-21.7873795,lon:-46.5689269},{name:"Capela de Santa Cruz",lat:-21.7893546,lon:-46.5688371},{name:"Pedra Balão",lat:-21.761096,lon:-46.555986},{name:"Hosp. M. Margarita Morales (Zona Sul)",lat:-21.853409,lon:-46.564118}],anm:"pocos",anmSource:"27/12/2026",openStill:"abertura",flyTargets:[{id:"cidade",name:"Centro de Poços de Caldas",lat:-21.7900318,lon:-46.5647928,alt:10500},{id:"hospital",name:"Hosp. M. Margarita Morales (Zona Sul)",lat:-21.853409,lon:-46.564118,alt:1800},{id:"viridis",name:"Viridis · 834214/1994 bauxita",lat:-21.81757,lon:-46.65422,alt:5200,process:"834214/1994"},{id:"raras",name:"Terras raras · 830082/2023 (Axel REE)",lat:-21.73723,lon:-46.57285,alt:6e3,process:"830082/2023"},{id:"caldense",name:"Mineração Caldense · 832214/1987 rocha potássica",lat:-21.95067,lon:-46.59099,alt:6e3,process:"832214/1987"}],stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,narration:[{voice:"Zephyr",file:"/audio/pocos/01-caldeira.mp3",sec:9.08,text:"33 km de diâmetro. O observatório acompanha treze municípios do planalto e do entorno."}],text:"33 km de diâmetro. O observatório acompanha treze municípios do planalto e do entorno."},{id:"ins-centro",name:"Centro · imagem de satélite de rua",still:"centro",lat:-21.7900318,lon:-46.5647928,alt:9e3,view:"obliq",bearing:0,hold:5,text:"O centro visto de perto: quadras densas, telhado de barro e a serra em volta."},{id:"centro",name:"Poços de Caldas",lat:-21.7900318,lon:-46.5647928,alt:9e3,view:"obliq",bearing:0,hold:7,narration:[{voice:"Laomedeia",file:"/audio/pocos/02-centro.mp3",sec:7.08,text:"Poços de Caldas é a sede do observatório, no planalto da caldeira."}],text:"Poços de Caldas é a sede do observatório, no planalto da caldeira."},{id:"ins-leste",name:"Centro, olhando o leste",still:"centro-leste",lat:-21.7900318,lon:-46.5647928,alt:9e3,view:"obliq",bearing:90,hold:5,text:"Do centro para o leste, a cidade sobe a encosta até a serra."},{id:"ins-hospital",name:"Zona Sul · o hospital e as quadras",still:"hospital",lat:-21.853409,lon:-46.564118,alt:6e3,view:"obliq",bearing:0,hold:5,text:"Zona Sul: o hospital municipal e as quadras em volta, vistos de perto."},{id:"hospital",name:"Hospital Margarita Morales",lat:-21.853409,lon:-46.564118,alt:1800,view:"perto",bearing:25,hold:6.5,narration:[{voice:"Pulcherrima",file:"/audio/pocos/03-hospital.mp3",sec:5.8,text:"Na Zona Sul está o hospital Margarita Morales, um dos pontos de referência de saúde da cidade."}],text:"Na Zona Sul está o hospital Margarita Morales."},{id:"viridis",mining:!0,name:"Viridis · 834214/1994",lat:-21.81757,lon:-46.65422,alt:5200,view:"perto",bearing:30,hold:9,narration:[{voice:"Laomedeia",file:"/audio/pocos/04a-viridis.mp3",sec:16.84,text:"Olha, este é o processo 834214/1994: bauxita, 852 ha, requerimento de lavra, da Viridis Mineração. É a fase do processo na ANM, não uma mina em operação."},{voice:"Pulcherrima",file:"/audio/pocos/04b-viridis.mp3",sec:6.24,text:"E o que tem ali perto? O PSF Bortolan, a 334 m da borda."}],process:"834214/1994",text:"Bauxita, 852 ha, requerimento de lavra: fase do processo na ANM, não mina em operação. O PSF Bortolan fica a 334 m da borda."},{id:"raras",mining:!0,name:"Terras raras · 830082/2023",lat:-21.73723,lon:-46.57285,alt:6200,view:"orbita",bearing:0,hold:9,narration:[{voice:"Vindemiatrix",file:"/audio/pocos/05-raras.mp3",sec:24.08,text:"Terras raras: 98 processos na área. Este é o 830082/2023, 1.549 ha em autorização de pesquisa, da Axel REE. O maior é o 830164/2024, 1.650 ha, da RTB Geologia e Mineração."}],process:"830082/2023",text:"Terras raras: 98 processos na área. Este é o 830082/2023, 1.549 ha, da Axel REE; o maior é o 830164/2024, 1.650 ha, da RTB."},{id:"caldense",mining:!0,name:"Mineração Caldense · 832214/1987",lat:-21.95067,lon:-46.59099,alt:6e3,view:"obliq",bearing:340,hold:8,narration:[{voice:"Zephyr",file:"/audio/pocos/06-caldense.mp3",sec:16.44,text:"Rocha potássica, 832214/1987, 1.008 ha em concessão de lavra, da Mineração Caldense. A Caldense é quem tem mais processos na área: 140."}],process:"832214/1987",text:"Rocha potássica, 1.008 ha em concessão de lavra. A Caldense tem 140 processos na área."},{id:"titulares",mining:!0,name:"Quem pede o quê",lat:-21.867,lon:-46.572,alt:34e3,view:"cima",bearing:15,hold:8,narration:[{voice:"Laomedeia",file:"/audio/pocos/07-titulares.mp3",sec:10.36,text:"Somando os processos por titular: Caldense 140, Viridis 94, CBA 77, Varginha 69."}],text:"Por titular: Caldense 140, Viridis 94, CBA 77, Varginha 69."},{id:"ins-escola",name:"Zona Sul · casas e escola",still:"escola",lat:-21.8535,lon:-46.5732,alt:6e3,view:"obliq",bearing:0,hold:5,text:"Casas e escola na Zona Sul: é aqui que os 53 pontos do mapa fazem sentido."},{id:"osm",name:"Escolas e saúde",lat:-21.79,lon:-46.5648,alt:6e3,view:"obliq",bearing:0,hold:7,narration:[{voice:"Pulcherrima",file:"/audio/pocos/08-osm.mp3",sec:9.72,text:"Escolas e unidades de saúde vêm do OpenStreetMap: 53 pontos mapeados nesta área. O mapa é incompleto, então pode haver mais."}],text:"Escolas e unidades de saúde vêm do OpenStreetMap: 53 pontos nesta área. O mapa é incompleto."}],templates:[{id:"completo",name:"Tour completo (8 blocos)",ids:["caldeira","centro","hospital","viridis","raras","caldense","titulares","osm"]},{id:"processos",name:"Só processos (3 blocos)",ids:["viridis","raras","caldense"]},{id:"curto",name:"Curto (caldeira + cidade)",ids:["caldeira","centro"]}],anmTiming:[.6,.7],markerTiming:[.72,.86]},{id:"bacia",title:"Bacia · de onde sai a água",city:"pocos",duration:130,fps:30,size:[1080,1920],subtitle:"divisor do planalto · Antas vai para o Pardo, Soberbo para o Verde",markers:[],anm:null,anmSource:"27/12/2026",stops:[{id:"divisor",name:"O divisor do planalto",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,narration:[{voice:"Zephyr",file:"/audio/bacia/bacia-01-divisor.mp3",sec:6.88,text:"O planalto tem um divisor de águas. É ele que decide para onde vai cada gota que cai aqui."}]},{id:"duas",name:"Duas sub-bacias",lat:-21.867,lon:-46.572,alt:62e3,view:"cima",bearing:5,narration:[{voice:"Laomedeia",file:"/audio/bacia/bacia-02-duas.mp3",sec:8.2,text:"Ribeirão das Antas, que vai para o Rio Pardo, e Ribeirão Soberbo, que vai para o Rio Verde."}]},{id:"antas",name:"Antas · Águas Claras",lat:-21.888,lon:-46.556,alt:9e3,view:"obliq",bearing:10,narration:[{voice:"Pulcherrima",file:"/audio/bacia/bacia-03-antas.mp3",sec:6.68,text:"Nas Antas está a Barragem de Águas Claras, que recebe os efluentes neutralizados da unidade."}]},{id:"aluminio",name:"O alumínio de junho de 2023",lat:-21.888,lon:-46.556,alt:3200,view:"perto",bearing:0,narration:[{voice:"Vindemiatrix",file:"/audio/bacia/bacia-04-aluminio.mp3",sec:17.56,text:"Junho de 2023: 29,53 mg/L de alumínio dissolvido no ponto 041, o maior registro da unidade."}]},{id:"verde",name:"Soberbo · Rio Verde",lat:-21.905,lon:-46.47,alt:22e3,view:"obliq",bearing:45,narration:[{voice:"Laomedeia",file:"/audio/bacia/bacia-05-verde.mp3",sec:4.36,text:"Do outro lado do divisor, o Soberbo desce para o Rio Verde."}]},{id:"pardo",name:"Rio Pardo",lat:-21.8,lon:-46.36,alt:45e3,view:"cima",bearing:350,narration:[{voice:"Zephyr",file:"/audio/bacia/bacia-06-pardo.mp3",sec:9.48,text:"Antas e Verde deságuam no Pardo, que leva essa água para fora do planalto, por Caldas, Campestre, Bandeira do Sul e Botelhos."}]},{id:"grande",name:"O Pardo e o Rio Grande",lat:-21.4,lon:-46.45,alt:46e3,view:"obliq",bearing:0,narration:[{voice:"Pulcherrima",file:"/audio/bacia/bacia-07-grande.mp3",sec:9.4,text:"O Pardo entra em São Paulo por Caconde e encontra o Rio Grande muito abaixo da barragem de Furnas."}]},{id:"prata",name:"Rio Grande, Paraná, Prata",lat:-21.867,lon:-46.572,alt:9e4,view:"cima",bearing:20,narration:[{voice:"Laomedeia",file:"/audio/bacia/bacia-08-prata.mp3",sec:5,text:"Do Rio Grande a água segue para o Paraná, depois para o Prata, e sai no Atlântico."}]},{id:"furnas",name:"Do outro lado da escarpa",lat:-21.87,lon:-46.45,alt:34e3,view:"obliq",bearing:90,narration:[{voice:"Vindemiatrix",file:"/audio/bacia/bacia-09-furnas.mp3",sec:20.96,text:"Quem deságua em Furnas é a bacia do Rio Machado, que nasce em Congonhal, do outro lado da escarpa. A unidade está na vertente do Pardo."}]},{id:"hoje",name:"A situação hoje",lat:-21.888,lon:-46.556,alt:7e3,view:"obliq",bearing:15,narration:[{voice:"Laomedeia",file:"/audio/bacia/bacia-10-hoje.mp3",sec:18.6,text:"Unidade em descomissionamento, licença do Ibama de janeiro de 2025. Rejeitos em nível de alerta; D4 e BNF em nível 1, com obras em andamento."}]}],templates:[{id:"bacia-completa",name:"Bacia completa (10 blocos)",ids:["divisor","duas","antas","aluminio","verde","pardo","grande","prata","furnas","hoje"]},{id:"bacia-agua",name:"Só o caminho da água (7 blocos)",ids:["divisor","duas","antas","verde","pardo","grande","furnas"]}],anmTiming:[.6,.7],markerTiming:[.72,.86]},{id:"simulacao",title:"Simulação de cenário",city:"pocos",duration:80,fps:30,size:[1080,1920],subtitle:"simulação com base em estudos publicados · não é previsão nem medição",markers:[],anm:null,anmSource:"27/12/2026",simLabel:"SIMULAÇÃO DE CENÁRIO · não é previsão nem medição",stops:[{id:"aviso",name:"O que vem agora",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,narration:[{voice:"Vindemiatrix",file:"/audio/bacia/sim-01-aviso.mp3",sec:7.32,text:"Simulação de cenário, com base em estudos publicados. Não é previsão, nem medição."}]},{id:"rejeitos",name:"Cenário 1 · barragem de rejeitos",lat:-21.9,lon:-46.5,alt:2e4,view:"obliq",bearing:45,narration:[{voice:"Laomedeia",file:"/audio/bacia/sim-02-rejeitos.mp3",sec:8.76,text:"Rompimento da barragem de rejeitos: a água desceria pelo Soberbo, alcançaria o Rio Verde e chegaria a Caldas."}]},{id:"antas2",name:"Cenário 2 · Águas Claras",lat:-21.83,lon:-46.52,alt:25e3,view:"obliq",bearing:30,narration:[{voice:"Pulcherrima",file:"/audio/bacia/sim-03-antas.mp3",sec:8.08,text:"Águas Claras: pelo Antas, a mancha percorreria cerca de 25 km até Poços de Caldas."}]},{id:"pluma",name:"Cenário 3 · drenagem ácida",lat:-21.888,lon:-46.556,alt:4e3,view:"obliq",bearing:0,narration:[{voice:"Zephyr",file:"/audio/bacia/sim-04-pluma.mp3",sec:20.08,text:"Drenagem ácida: recarga de 202,8 m³/h no BF-4 e descarga de 40,2 m³/h para a cava mantêm plumas ativas a jusante."}]},{id:"rebaixamento",name:"A variável nova",lat:-21.888,lon:-46.556,alt:6e3,view:"obliq",bearing:340,narration:[{voice:"Vindemiatrix",file:"/audio/bacia/sim-05-rebaixamento.mp3",sec:9.88,text:"O rebaixamento do lençol para abrir as cavas de argila pode desviar ou acelerar as plumas para fora da bacia de contenção."}]},{id:"aberto",name:"O que não está demonstrado",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,narration:[{voice:"Laomedeia",file:"/audio/bacia/sim-06-aberto.mp3",sec:7.96,text:"Não encontramos estudo que mostre água da INB chegando a Furnas. Para afirmar ou negar, falta um estudo hidrogeológico da região."}]}],templates:[{id:"sim-completa",name:"Simulação completa (6 blocos)",ids:["aviso","rejeitos","antas2","pluma","rebaixamento","aberto"]}],anmTiming:[.6,.7],markerTiming:[.72,.86]},{id:"aguas-da-prata",title:"Águas da Prata",city:"aguas-da-prata",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[{name:"Escola Estadual Timótheo Silva",k:"school",lat:-21.940518,lon:-46.719193},{name:"Creche Municipal José Baptista de Souza",k:"school",lat:-21.945845,lon:-46.722368},{name:"Pronto Socorro",k:"hospital",lat:-21.946711,lon:-46.72504},{name:"Uasf Ana Zacarias",k:"clinic",lat:-21.859358,lon:-46.678934},{name:"Reserva Estadual de Águas da Prata",k:"park",lat:-21.930423,lon:-46.713733},{name:"Bairro Fonte Platina",k:"bairro",lat:-21.94622,lon:-46.685824}],anm:"aguas-da-prata",stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Águas da Prata",lat:-21.936944,lon:-46.716944,alt:12e3,view:"obliq",bearing:30,hold:6,text:"Águas da Prata, a 833 m de altitude, a uns 18 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Águas da Prata",lat:-21.936944,lon:-46.716944,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km: o traçado urbano e a serra fechando o horizonte."},{id:"perto",name:"O miolo da cidade",lat:-21.936944,lon:-46.716944,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade, com o relevo que segura a água mineral."}]},{id:"caldas",title:"Caldas",city:"caldas",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[{name:"Santa Casa De Misericordia De Caldas",k:"hospital",lat:-21.922743,lon:-46.393823},{name:"Esf Santa Cruz",k:"clinic",lat:-21.917657,lon:-46.392136},{name:"Ubs De Caldas",k:"clinic",lat:-21.921447,lon:-46.415249},{name:"Praça Vicente Tabasco Doria",k:"park",lat:-21.935079,lon:-46.42455}],anm:"caldas",stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Caldas",lat:-21.923611,lon:-46.386111,alt:8500,view:"obliq",bearing:0,hold:6,text:"Caldas, a 1142 m de altitude, a uns 20 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Caldas",lat:-21.923611,lon:-46.386111,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-21.923611,lon:-46.386111,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"andradas",title:"Andradas",city:"andradas",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Andradas",lat:-22.0693412,lon:-46.5707584,alt:12e3,view:"obliq",bearing:0,hold:6,text:"Andradas, a 913 m de altitude, a uns 22 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Andradas",lat:-22.0693412,lon:-46.5707584,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-22.0693412,lon:-46.5707584,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"ibitiura",title:"Ibitiúra de Minas",city:"ibitiura",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Ibitiúra de Minas",lat:-22.0638,lon:-46.4378,alt:8500,view:"obliq",bearing:0,hold:6,text:"Ibitiúra de Minas, a 930 m de altitude, a uns 25 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Ibitiúra de Minas",lat:-22.0638,lon:-46.4378,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-22.0638,lon:-46.4378,alt:3400,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"sao-joao",title:"São João da Boa Vista",city:"sao-joao",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em São João da Boa Vista",lat:-21.9687099,lon:-46.7969216,alt:12e3,view:"obliq",bearing:0,hold:6,text:"São João da Boa Vista, a 767 m de altitude, a uns 26 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"São João da Boa Vista",lat:-21.9687099,lon:-46.7969216,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-21.9687099,lon:-46.7969216,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"santa-rita",title:"Santa Rita de Caldas",city:"santa-rita",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Santa Rita de Caldas",lat:-22.0326,lon:-46.329,alt:8500,view:"obliq",bearing:0,hold:6,text:"Santa Rita de Caldas, a 1162 m de altitude, a uns 30 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Santa Rita de Caldas",lat:-22.0326,lon:-46.329,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-22.0326,lon:-46.329,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"bandeira",title:"Bandeira do Sul",city:"bandeira",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Bandeira do Sul",lat:-21.728056,lon:-46.385555,alt:8500,view:"obliq",bearing:0,hold:6,text:"Bandeira do Sul, a 951 m de altitude, a uns 25 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Bandeira do Sul",lat:-21.728056,lon:-46.385555,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-21.728056,lon:-46.385555,alt:3400,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"divinolandia",title:"Divinolândia",city:"divinolandia",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Divinolândia",lat:-21.660833,lon:-46.738889,alt:12e3,view:"obliq",bearing:0,hold:6,text:"Divinolândia, a 1055 m de altitude, a uns 29 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Divinolândia",lat:-21.660833,lon:-46.738889,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-21.660833,lon:-46.738889,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"santo-antonio",title:"Santo Antônio do Jardim",city:"santo-antonio",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Santo Antônio do Jardim",lat:-22.1172,lon:-46.6805,alt:12e3,view:"obliq",bearing:0,hold:6,text:"Santo Antônio do Jardim, a 834 m de altitude, a uns 31 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Santo Antônio do Jardim",lat:-22.1172,lon:-46.6805,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-22.1172,lon:-46.6805,alt:3400,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"botelhos",title:"Botelhos",city:"botelhos",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Botelhos",lat:-21.6494125,lon:-46.3955093,alt:12e3,view:"obliq",bearing:0,hold:6,text:"Botelhos, a 1000 m de altitude, a uns 30 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Botelhos",lat:-21.6494125,lon:-46.3955093,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-21.6494125,lon:-46.3955093,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"sao-sebastiao",title:"São Sebastião da Grama",city:"sao-sebastiao",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em São Sebastião da Grama",lat:-21.7118854,lon:-46.8284162,alt:12e3,view:"obliq",bearing:0,hold:6,text:"São Sebastião da Grama, a 945 m de altitude, a uns 32 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"São Sebastião da Grama",lat:-21.7118854,lon:-46.8284162,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-21.7118854,lon:-46.8284162,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"vargem-grande",title:"Vargem Grande do Sul",city:"vargem-grande",duration:40,fps:30,size:[1080,1920],subtitle:"caldeira vulcânica de 33 km · planalto de Poços de Caldas",markers:[],anm:null,stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"aproximacao",name:"Chegando em Vargem Grande do Sul",lat:-21.8310636,lon:-46.893303,alt:12e3,view:"obliq",bearing:0,hold:6,text:"Vargem Grande do Sul, a 721 m de altitude, a uns 33 km do centro da caldeira: dentro do planalto."},{id:"cidade",name:"Vargem Grande do Sul",lat:-21.8310636,lon:-46.893303,alt:6e3,view:"obliq",bearing:0,hold:7,text:"A sede vista de 6 km, no alto do planalto."},{id:"perto",name:"O miolo da cidade",lat:-21.8310636,lon:-46.893303,alt:2600,view:"orbita",bearing:0,hold:7,text:"De perto, o miolo da cidade."}]},{id:"video",title:"Vídeo · componentes 3D",subtitle:"caldeira vulcânica de 33 km · nome e placas no mapa",city:"pocos",noTerritory:!0,duration:26,fps:30,size:[1080,1920],markers:[],anm:null,inserts:[{id:"placa-painel",kind:"sign3d",variant:"panel",showAt:"painel",size:1.15,text:"PLANALTO DE POÇOS",sub:"1.200 m · treze municípios",lat:-21.905,lon:-46.5,size:1,wood:"#6f4526",red:"#8f1a22",altMax:2e4},{id:"nome-pocos",kind:"name3d",text:"POÇOS DE CALDAS",lat:-21.7875,lon:-46.5612,size:74,color:"#ffffff",depth:.24,rot:-5,altMax:34e3,lift:60}],stops:[{id:"caldeira",name:"A caldeira",lat:-21.867,lon:-46.572,alt:88e3,view:"cima",bearing:20,hold:7,text:"A caldeira do vulcão, 33 km de diâmetro, com treze municípios no planalto e no entorno."},{id:"painel",name:"Placa 3 · painel inclinado",lat:-21.905,lon:-46.5,alt:9e3,lift:1200,view:"obliq",bearing:205,hold:6,text:"Modelo 3: painel de moldura grossa, inclinado, em duas pernas."},{id:"nome",name:"O nome no mapa",lat:-21.7875,lon:-46.5612,alt:16e3,view:"obliq",bearing:12,hold:6,text:"O nome da cidade entra no mapa como peça, não como etiqueta."}]}];{const i=Ta.find(t=>t.id==="video"),e=i&&i.stops&&i.stops.find(t=>t.id==="caldeira");e&&(e.narration=[{voice:Zp,file:Ao.file,sec:Ao.sec,text:Ao.text}])}for(const i of Ta){const e=i.city&&BM[i.city];if(e)for(const t of i.stops){const n=t.id==="caldeira"?Ao:e[t.id];n&&(t.narration=[{voice:Zp,file:n.file,sec:n.sec,text:n.text}])}}const $t=i=>Ta.find(e=>e.id===i)||Ta[0],hf=4.6,zM=1.6;function HM(i,e){const t=Math.max(300,Number(i&&i.alt)||6e3),n=Math.max(300,Number(e&&e.alt)||6e3),s=Math.max(t,n)/Math.min(t,n);return Math.min(5.5,Math.max(zM,1.3+1.5*Math.log10(s)))}const ff={cima:{k:.12,spin:0},obliq:{k:.85,spin:0},orbita:{k:.62,spin:55},perto:{k:1.25,spin:0}},sd=i=>ff[i.view]||ff.obliq;function ru(i){const e=i.narration||(i.audio?[{file:i.audio,sec:i.audioSec,text:i.text}]:[]);let t=0;return e.map(n=>{const s=Number(n.sec)||0,r={...n,start:t,end:t+s,sec:s};return t+=s,r})}function Qp(i){return ru(i).reduce((e,t)=>e+t.sec,0)}function Tr(i){const e=Number(i.hold)||0,t=Qp(i)+.35;return Math.max(e,t,2.5)}function Hs(i,e=0){const t=sd(i);return{lat:i.lat,lon:i.lon,alt:Math.max(300,Number(i.alt)||6e3),k:i.k==null?t.k:Number(i.k),lift:Number(i.lift)||0,bearing:Number(i.bearing)||0,spin:e}}const VM={lat:Nt.lat,lon:Nt.lon,alt:98e3,k:.16,bearing:18,spin:0};function GM(i){const e=Sn.find(s=>s.slug===i.city)||Sn[0],t=[...i.flyTargets||[],...i.markers||[]],n=new Set;return t.filter(s=>s&&Number.isFinite(s.lat)&&Number.isFinite(s.lon)).map(s=>{const r=Math.hypot((s.lat-e.lat)*111,(s.lon-e.lon)*103);return{pt:s,km:r}}).filter(s=>s.km<12).sort((s,r)=>s.km-r.km).slice(0,5).filter(s=>{const r=`${s.pt.name}`;return n.has(r)?!1:(n.add(r),!0)}).map((s,r)=>{const a=s.pt,o=!!a.process;return{id:`${a.id||"pt"}-${r+1}`,name:a.name,lat:a.lat,lon:a.lon,alt:o?1400:1100,view:"orbita",bearing:(r*55+20)%360,hold:4.5,process:a.process||null,text:o?`${a.name}. Fase do processo, não mina em operação.`:a.name}})}function WM(i){const e=Sn.find(n=>n.slug===i.city)||Sn[0],t=GM(i);return[{id:"caldeira",name:"A caldeira",lat:Nt.lat,lon:Nt.lon,alt:88e3,view:"cima",bearing:20,hold:6,text:"A caldeira vulcânica de Poços de Caldas, cerca de 33 km de diâmetro."},{id:"cidade",name:e.name,lat:e.lat,lon:e.lon,alt:3200,view:"orbita",bearing:0,hold:6,text:"A sede do município."},...t]}const XM=i=>(i||[]).map((e,t)=>({id:e.id||`p${t+1}`,name:e.name||`Ponto ${t+1}`,lat:e.lat,lon:e.lon,alt:e.alt,k:e.k==null?.85:e.k,bearing:e.bearing||0,spin:e.spin||0,hold:e.hold||4,view:"path",text:e.text||e.name||""})),$M=i=>!i.still&&!/^ins-/.test(i.id||""),dl=i=>(i&&i.path&&i.path.length?XM(i.path):i&&i.blocks&&i.blocks.length?i.blocks:i&&i.stops&&i.stops.length?i.stops:WM(i||{city:"pocos"})).filter($M);function qM(i,e){const t=i.stops||[];if(!e)return t.map(s=>({...s}));if(e.blocks)return JSON.parse(JSON.stringify(e.blocks));const n=(e.ids||[]).map(s=>t.find(r=>r.id===s)).filter(Boolean).map(s=>({...s}));return n.length?n:t.map(s=>({...s}))}const jM=i=>!!(i&&i.mining);let rd=null;function YM(i){rd=Array.isArray(i)&&i.length?i:null}function KM(i,e){if(!rd||i&&i.noTerritory)return e;const t=e.find(f=>f.id==="territorio");if(t&&typeof t.lat=="number"&&typeof t.lon=="number")return e;e=t?e.filter(f=>f.id!=="territorio"):e;const n=String(i.city||""),s=rd.find(f=>f.slug===n||f.slug.startsWith(n+"-")||n.startsWith(f.slug));if(!s)return e;let r=e.findIndex(f=>f.id==="aproximacao");const a=r<0;if(a&&(r=e.findIndex(f=>f.id==="caldeira")),r<0&&(r=0),!e.length)return e;const o=e[r];if(a){const f=o.narration||[],g=f.reduce((y,_)=>y+(Number(_.sec)||0),0),v=f.length?{...o,narration:[],audio:void 0,hold:Math.min(Number(o.hold)||4,4)}:o,p={id:"territorio",name:`O município de ${s.name}`,lat:s.centre[0],lon:s.centre[1],alt:s.alt,view:"cima",bearing:s.bearing||0,hold:f.length?Math.max(4.5,g+.4):4,narration:f,text:o.text||`${s.name}, ${Math.round(s.kmW||0)} por ${Math.round(s.kmH||0)} km, dentro da caldeira.`},m=e.slice();return m[r]=v,m.splice(r+1,0,p),m}const l=o.narration||[],c=l.reduce((f,g)=>f+(Number(g.sec)||0),0),d=l.length?{...o,narration:[],audio:void 0,hold:Math.min(Number(o.hold)||4,4)}:o,u={id:"territorio",name:`O município de ${s.name}`,lat:s.centre[0],lon:s.centre[1],alt:s.alt,view:"cima",bearing:s.bearing||0,hold:l.length?Math.max(4.5,c+.4):4.5,narration:l,text:o.text||""},h=e.slice();return h[r]=d,h.splice(r+1,0,u),h}function Aa(i,e={}){const t=e.mining!==!1,n=KM(i,dl(i).filter(a=>t||!jM(a))),s=[];let r=0;return s.push({kind:"open",t0:0,t1:hf,to:0}),r=hf,n.forEach((a,o)=>{const l=Tr(a);if(a.clipSchedule=ru(a).map(c=>({...c,t0:r+c.start,t1:r+c.end})),s.push({kind:"hold",t0:r,t1:r+l,i:o,stop:a}),r+=l,o<n.length-1){const c=HM(n[o],n[o+1]);s.push({kind:"move",t0:r,t1:r+c,from:o,to:o+1}),r+=c}}),{stops:n,legs:s,total:r,starts:s.filter(a=>a.kind==="hold").map(a=>a.t0)}}function em(i,e){const t=Math.min(Math.max(e,0),i.total);for(const n of i.legs)if(t<n.t1||n===i.legs[i.legs.length-1]){if(n.kind==="open")return{kind:"open",e:(t-n.t0)/Math.max(1e-6,n.t1-n.t0),a:VM,b:Hs(i.stops[n.to]),stopIndex:n.to,stopLocal:0};if(n.kind==="hold"){const o=(t-n.t0)/Math.max(1e-6,n.t1-n.t0),l=sd(n.stop),c=Hs(n.stop,l.spin*o);return{kind:"hold",e:o,a:c,b:c,stopIndex:n.i,stopLocal:o,hold:n.t1-n.t0}}const s=(t-n.t0)/Math.max(1e-6,n.t1-n.t0),r=i.stops[n.from],a=i.stops[n.to];return{kind:"move",e:s,a:Hs(r,sd(r).spin),b:Hs(a,0),stopIndex:n.to,stopLocal:0}}return{kind:"hold",e:1,a:Hs(i.stops[0]),b:Hs(i.stops[0]),stopIndex:0,stopLocal:1,hold:1}}function Ws(i,e,t,n){const s=Math.min(Math.max(t,0),1)*(e-1),r=Math.min(Math.max(n,0),1)*(e-1),a=Math.floor(s),o=Math.floor(r),l=Math.min(a+1,e-1),c=Math.min(o+1,e-1),d=s-a,u=r-o,h=i[o*e+a],f=i[o*e+l],g=i[c*e+a],v=i[c*e+l];return(h*(1-d)+f*d)*(1-u)+(g*(1-d)+v*d)*u}function JM(i){return new Promise((e,t)=>{const n=new Image;n.onload=()=>e(n),n.onerror=()=>t(new Error("failed to load "+i)),n.src=i})}async function pf(i,e,t=()=>{}){t(`carregando ${e}`);const n=await(await fetch(`${i}${e}/meta.json`)).json(),s=await(await fetch(`${i}${e}/height.bin`)).arrayBuffer(),r=new Int16Array(s),a=await JM(`${i}${e}/imagery.jpg?v=${n.bake||1}`);return{meta:n,heights:r,img:a}}const tm=`
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
void main() {
  vUv = uv;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,nm=`
uniform sampler2D map;
uniform vec3 sunDir;
uniform float exposure;
uniform float fogDensity;
uniform float fadeStart;
uniform float fadeEnd;
uniform vec2 ringC;
uniform float ringR;
uniform float ringW;
uniform float ringStrength;
uniform float alphaMul;
uniform float desat;
uniform float patchFade;
uniform vec2 fadeC;
uniform sampler2D alphaMap;
uniform float hasAlpha;
uniform float cutH;
uniform float cutMix;
uniform float exag;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;

void main() {
  vec3 tex = texture2D(map, vUv).rgb;
  float lum = dot(tex, vec3(0.299, 0.587, 0.114));
  tex = mix(tex, vec3(lum), desat);
  vec3 n = normalize(vN);
  float ndl = max(dot(n, sunDir), 0.0);
  float shade = 0.50 + 0.78 * ndl;
  vec3 col = tex * shade * exposure;

  float d = length(vW - cameraPosition);
  float f = 1.0 - exp(-pow(d * fogDensity, 2.0));
  col = mix(col, vec3(0.0), clamp(f, 0.0, 1.0));

  float r = length(vW.xz - fadeC);
  float a = 1.0 - smoothstep(fadeStart, fadeEnd, r);
  float edge = smoothstep(0.0, 0.26, vUv.x) * smoothstep(1.0, 0.74, vUv.x)
             * smoothstep(0.0, 0.26, vUv.y) * smoothstep(1.0, 0.74, vUv.y);
  a *= mix(1.0, edge, patchFade);
  if (hasAlpha > 0.5) a *= texture2D(alphaMap, vUv).r;

  if (ringStrength > 0.001) {
    float dr = abs(length(vW.xz - ringC) - ringR);
    float band = 1.0 - smoothstep(ringW * 0.45, ringW, dr);
    float ang = atan(vW.z - ringC.y, vW.x - ringC.x);
    float dash = step(0.42, fract(ang * 7.6394373));
    float k = band * dash * ringStrength;
    col = mix(col, vec3(1.0, 0.44, 0.10), k * 0.95);
    a = max(a, k);
  }

  // a height cut: everything above cutH is the plateau and reads warm and
  // bright, everything below is pushed back so the step is obvious
  if (cutMix > 0.001) {
    float hm = vW.y / max(exag, 0.001);
    float above = smoothstep(cutH - 12.0, cutH + 12.0, hm);
    float l2 = dot(col, vec3(0.299, 0.587, 0.114));
    // below the line: pushed back to a cold, flat grey-green
    vec3 low = mix(vec3(l2 * 0.62), col, 0.16) * 0.32;
    col = mix(low, col, above);
    // above it: warm and lifted, so the plateau is the bright part of the frame
    col = mix(col, col * vec3(1.34, 1.06, 0.70) + vec3(0.035, 0.022, 0.0), above * 0.85);
    // a bright line right at the cut makes the step unmistakable
    float band = 1.0 - smoothstep(5.0, 18.0, abs(hm - cutH));
    col = mix(col, vec3(1.0, 0.60, 0.16), band * 0.9);
  }

  gl_FragColor = vec4(col, a * alphaMul);
}
`;function mf(i,{seg:e=512,exag:t=1.8,fade:n=[45e3,58e3],ring:s=0}={}){const{meta:r,heights:a,img:o}=i,l=r.grid[0],c=r.size_m[0],d=new xs(c,c,e,e);d.rotateX(-Math.PI/2);const u=d.attributes.position;for(let v=0;v<u.count;v++){const p=u.getX(v),m=u.getZ(v),y=(p+c/2)/c,_=(m+c/2)/c;u.setY(v,Ws(a,l,y,_)*t)}d.computeVertexNormals();const h=new Tt(o);h.colorSpace=Cn,h.wrapS=h.wrapT=zn,h.minFilter=Hn,h.magFilter=Kt,h.generateMipmaps=!0,h.anisotropy=8,h.needsUpdate=!0;const f=new Qn({vertexShader:tm,fragmentShader:nm,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{map:{value:h},sunDir:{value:new P(.38,.6,-.52).normalize()},exposure:{value:1.35},fogDensity:{value:58e-7},fadeStart:{value:n[0]},fadeEnd:{value:n[1]},cutH:{value:700},cutMix:{value:0},exag:{value:t},ringC:{value:new le(0,0)},ringR:{value:16500},ringW:{value:110},ringStrength:{value:s},alphaMul:{value:1},desat:{value:0},patchFade:{value:0},fadeC:{value:new le(0,0)}}}),g=new Mt(d,f);return g.frustumCulled=!1,{mesh:g,mat:f,heights:a,grid:l,meta:r,sizeM:c}}function ZM({img:i,alphaImg:e,bbox:t,seg:n=200,worldY:s,centre:r,credit:a}){const[o,l,c,d]=t,u=(d-l)*111320*Math.cos((c+o)/2*Math.PI/180),h=(c-o)*110574,f=new xs(u,h,n,n);f.rotateX(-Math.PI/2);const g=f.attributes.position;for(let y=0;y<g.count;y++){const _=g.getX(y),S=g.getZ(y),R=c-(S+h/2)/h*(c-o),A=l+(_+u/2)/u*(d-l);g.setY(y,s(R,A)+2.5)}f.computeVertexNormals();const v=new Tt(i);v.colorSpace=Cn,v.wrapS=v.wrapT=zn,v.minFilter=Hn,v.magFilter=Kt,v.generateMipmaps=!0,v.anisotropy=8,v.needsUpdate=!0;const p=new Qn({vertexShader:tm,fragmentShader:nm,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{map:{value:v},sunDir:{value:new P(.38,.6,-.52).normalize()},exposure:{value:1.35},fogDensity:{value:58e-7},fadeStart:{value:1e9},fadeEnd:{value:1000000001},ringC:{value:new le(0,0)},ringR:{value:16500},ringW:{value:110},ringStrength:{value:0},alphaMul:{value:1},desat:{value:0},patchFade:{value:e?0:1},fadeC:{value:new le(0,0)},alphaMap:{value:null},hasAlpha:{value:e?1:0}}});if(e){const y=new Tt(e);y.colorSpace=Cn,y.wrapS=y.wrapT=zn,y.minFilter=Kt,y.magFilter=Kt,y.generateMipmaps=!1,y.needsUpdate=!0,p.uniforms.alphaMap.value=y}const m=new Mt(f,p);return m.position.set(r.x,0,r.z),m.renderOrder=3,m.frustumCulled=!1,m.userData.credit=a,{mesh:m,mat:p,w:u,h}}function im(i,e,t,n,s){const r=document.createElement("canvas");r.width=64,r.height=64;const a=r.getContext("2d");a.drawImage(i,e,t,n,s,0,0,64,64);const o=a.getImageData(0,0,64,64).data,l=[0,0,0],c=[0,0,0];for(let d=0;d<o.length;d+=4)for(let u=0;u<3;u++)l[u]+=o[d+u]/255;for(let d=0;d<3;d++)l[d]/=o.length/4;for(let d=0;d<o.length;d+=4)for(let u=0;u<3;u++)c[u]+=Math.pow(o[d+u]/255-l[u],2);for(let d=0;d<3;d++)c[d]=Math.sqrt(c[d]/(o.length/4))||.01;return{mean:l,std:c}}function QM(i,e,{sharpen:t=.35,sat:n=1.05,meanBlend:s=1}={}){const r=i.naturalWidth||i.width,a=i.naturalHeight||i.height,o=document.createElement("canvas");o.width=r,o.height=a;const l=o.getContext("2d");l.drawImage(i,0,0);const c=im(i,0,0,r,a),d=l.getImageData(0,0,r,a),u=d.data,h=[0,1,2].map(g=>Math.min(1.15,Math.max(.85,e.mean[g]/Math.max(8,c.mean[g])))),f=.299*e.mean[0]+.587*e.mean[1]+.114*e.mean[2];for(let g=0;g<u.length;g+=4){let v=[0,0,0];for(let m=0;m<3;m++){const y=1+(h[m]-1)*s;v[m]=u[g+m]/255*y}const p=.299*v[0]+.587*v[1]+.114*v[2];for(let m=0;m<3;m++){let y=p+(v[m]-p)*n;y+=(f-p)*.1,y=(y-f)*1.12+f,y=Math.pow(Math.max(0,Math.min(1,y)),1),u[g+m]=Math.max(0,Math.min(255,Math.round(y*255)))}}if(t>0){const g=new Uint8ClampedArray(u);for(let v=1;v<a-1;v++)for(let p=1;p<r-1;p++){const m=(v*r+p)*4;for(let y=0;y<3;y++){const _=g[m+y],S=(g[m-4+y]+g[m+4+y]+g[m-r*4+y]+g[m+r*4+y])/4;u[m+y]=Math.max(0,Math.min(255,Math.round(_+(_-S)*t)))}}}return l.putImageData(d,0,0),o}function Wr(i,e,t,n){const s=(e-n)*111320*Math.cos(t*Math.PI/180),r=-(i-t)*110574;return{x:s,z:r}}const eb=[{id:"nome-3d",cat:"Componentes 3D",name:"Nome de cidade em 3D",kind:"name3d",hint:"letras extrudadas, com sombra, plantadas no ponto",params:{text:"POÇOS DE CALDAS",size:62,color:"#ffffff",depth:.22,rot:-4}},{id:"placa-tabua",cat:"Componentes 3D",name:"Placa 1 · tábua",kind:"sign3d",hint:"tábua reta em dois postes, faixa vermelha no topo",params:{variant:"plank",text:"POÇOS DE CALDAS",sub:"",wood:"#8a5a33",red:"#b3202a",font:"#ffffff",size:1}},{id:"placa-seta",cat:"Componentes 3D",name:"Placa 2 · seta",kind:"sign3d",hint:"seta de estrada, faixa inteira vermelha",params:{variant:"arrow",text:"CENTRO",sub:"",wood:"#8a5a33",red:"#b3202a",font:"#ffffff",size:1}},{id:"placa-painel",cat:"Componentes 3D",name:"Placa 3 · painel inclinado",kind:"sign3d",hint:"moldura grossa, duas pernas, texto na faixa",params:{variant:"panel",text:"PLANALTO DE POÇOS",sub:"1.200 m · treze municípios",wood:"#6f4526",red:"#8f1a22",font:"#ffffff",size:1}}];function Xr(i,e,t,n,s,r){const a=Math.min(r,n/2,s/2);i.beginPath(),i.moveTo(e+a,t),i.lineTo(e+n-a,t),i.quadraticCurveTo(e+n,t,e+n,t+a),i.lineTo(e+n,t+s-a),i.quadraticCurveTo(e+n,t+s,e+n-a,t+s),i.lineTo(e+a,t+s),i.quadraticCurveTo(e,t+s,e,t+s-a),i.lineTo(e,t+a),i.quadraticCurveTo(e,t,e+a,t),i.closePath()}function sm(i,e,t,n,s,r=1){const a=String(e.text||"").toUpperCase();if(!a)return;const o=Math.max(10,(Number(e.size)||62)*s),l=Math.max(1,o*(Number(e.depth)||.22)),c=(Number(e.rot)||0)*Math.PI/180;i.save(),i.globalAlpha=r,i.translate(t,n),i.rotate(c),i.font=`800 ${o}px ${e.font||"Helvetica, Arial, sans-serif"}`,i.textAlign="center",i.textBaseline="middle",i.lineJoin="round",i.save(),i.shadowColor="rgba(0,0,0,0.55)",i.shadowBlur=o*.35,i.shadowOffsetY=o*.1,i.fillStyle="rgba(0,0,0,0.35)",i.fillText(a,0,0),i.restore();const d=Math.max(3,Math.round(l));for(let u=d;u>=1;u--){const h=u/d;i.fillStyle=u===d?"rgba(8,10,12,0.92)":"rgba(20,24,28,0.9)",i.fillText(a,l*.55*h,l*h)}i.fillStyle=e.color||"#ffffff",i.fillText(a,0,0),i.globalAlpha=r*.55,i.fillStyle="rgba(255,255,255,0.85)",i.fillText(a,-l*.06,-l*.06),i.restore()}function tb(i,e,t,n,s,r=1){const a=String(e.text||"").toUpperCase(),o=String(e.sub||""),l=Math.max(10,(Number(e.size)||54)*s),c=l*.5;i.save(),i.globalAlpha=r;const d=`800 ${l*.42}px ${e.font||"Helvetica, Arial, sans-serif"}`,u=`500 ${l*.34}px ${e.font||"Helvetica, Arial, sans-serif"}`;i.font=d;const h=i.measureText(a).width;i.font=u;const f=o?i.measureText(o).width:0,g=Math.max(h,f)+c*2,v=l*.52,p=v+l*(o?.86:.5),m=(Number(e.rot)||0)*Math.PI/180;i.translate(t,n),i.rotate(m),i.save(),i.globalAlpha=r*.5,i.fillStyle="rgba(0,0,0,0.6)",i.beginPath(),i.ellipse(0,0,g*.4,l*.15,0,0,Math.PI*2),i.fill(),i.restore();const y=e.wood||"#8a5a33",_=e.red||"#b3202a",S=-l*.42,R=Math.max(2,l*.15);for(const x of[-g*.3,g*.3])i.fillStyle=$r(y,.55),i.fillRect(x-R/2,S,R,-S),i.fillStyle=$r(y,.95),i.fillRect(x-R/2,S,Math.max(1,R*.34),-S);const A=-g/2,E=S-p,D=l*.14;i.fillStyle="rgba(34,21,12,0.95)",Xr(i,A,E+D,g,p,l*.14),i.fill();const Y=i.createLinearGradient(0,E,0,E+p);Y.addColorStop(0,$r(y,1.22)),Y.addColorStop(.5,y),Y.addColorStop(1,$r(y,.72)),i.fillStyle=Y,Xr(i,A,E,g,p,l*.14),i.fill(),i.save(),Xr(i,A,E,g,p,l*.14),i.clip(),i.globalAlpha=r*.16,i.strokeStyle="#2b1a0e",i.lineWidth=Math.max(1,l*.02);for(let x=1;x<6;x++){const b=E+p*x/6;i.beginPath(),i.moveTo(A,b),i.bezierCurveTo(A+g/3,b+l*.05,A+2*g/3,b-l*.05,A+g,b+l*.02),i.stroke()}i.restore(),i.fillStyle=_,Xr(i,A+l*.07,E+l*.07,g-l*.14,v,l*.09),i.fill(),i.strokeStyle=$r(y,.8),i.lineWidth=Math.max(1.5,l*.05),Xr(i,A+l*.07,E+l*.07,g-l*.14,p-l*.14,l*.09),i.stroke(),i.textAlign="center",i.textBaseline="middle",i.font=d,i.fillStyle="#ffffff",i.fillText(a,0,E+l*.07+v/2),o&&(i.font=u,i.fillStyle="rgba(255,248,236,0.94)",i.fillText(o,0,E+v+l*.42)),i.restore()}function $r(i,e){const t=/^#?([0-9a-f]{6})$/i.exec(String(i).trim());if(!t)return i;const n=parseInt(t[1],16),s=l=>Math.max(0,Math.min(255,Math.round(l*e))),r=s(n>>16&255),a=s(n>>8&255),o=s(n&255);return`rgb(${r},${a},${o})`}function nb(i,e,t,n,s,r,a){if(!(!e||!e.length))for(const o of e){const l=o.altMax==null?1/0:Number(o.altMax),c=o.altMin==null?0:Number(o.altMin);if(s>l||s<c)continue;const d=t(o.lat,o.lon,Number(o.lift)||0);if(!d)continue;const u=Math.min(1,Math.max(0,o.alpha==null?1:Number(o.alpha))),h=d.x,f=d.y;h<-r*.3||h>r*1.3||f<-a*.3||f>a*1.3||(o.kind==="name3d"?sm(i,o,h,f,n,u):o.kind==="sign"&&tb(i,o,h,f,n,u))}}const ib="Helvetica, Arial, sans-serif";function rm(i,e,t,n=.06){const s=i.getImageData(0,0,e,t),r=s.data;for(let a=0;a<r.length;a+=4){const o=(Math.random()-.5)*255*n;r[a]+=o,r[a+1]+=o,r[a+2]+=o}i.putImageData(s,0,0)}function am({w:i=1024,h:e=512,base:t="#a8703e",light:n="#dcaa74",dark:s="#5c3a1c",planks:r=3}={}){const a=document.createElement("canvas");a.width=i,a.height=e;const o=a.getContext("2d"),l=o.createLinearGradient(0,0,i*.3,e);l.addColorStop(0,n),l.addColorStop(.45,t),l.addColorStop(1,s),o.fillStyle=l,o.fillRect(0,0,i,e);for(let c=0;c<140;c++){const d=Math.random()*e,u=1+Math.random()*5,h=.04+Math.random()*.16;o.strokeStyle=`rgba(38,22,10,${h})`,o.lineWidth=.5+Math.random()*2.4,o.beginPath(),o.moveTo(-20,d);for(let f=0;f<=i+20;f+=18)o.lineTo(f,d+Math.sin(f/i*Math.PI*(1.5+Math.random())+c)*u);o.stroke()}for(let c=0;c<5;c++){const d=Math.random()*i,u=Math.random()*e,h=6+Math.random()*16;for(let f=6;f>0;f--)o.strokeStyle=`rgba(32,18,8,${.05+f*.02})`,o.lineWidth=1.2,o.beginPath(),o.ellipse(d,u,h*(f/6),h*.6*(f/6),.3,0,Math.PI*2),o.stroke()}for(let c=1;c<r;c++){const d=e*c/r;o.fillStyle="rgba(24,13,6,0.55)",o.fillRect(0,d-1.5,i,3),o.fillStyle="rgba(255,225,190,0.10)",o.fillRect(0,d+1.5,i,1.5)}return rm(o,i,e,.07),a}function sb(i){const e=new al(am(i));return e.colorSpace=Ot,e.wrapS=e.wrapT=ps,e.anisotropy=4,e}function gf(i,e,t,n,s=800){let r=n;do{if(i.font=`${s} ${r}px ${ib}`,i.measureText(e).width<=t)break;r-=Math.max(1,r*.06)}while(r>6);return r}function rb({text:i,sub:e,red:t="#b3202a",font:n="#ffffff",subFont:s="rgba(255,246,232,0.95)",wood:r={},w:a=1024,h:o=512,bandRatio:l=.34}){const c=am({...r,w:a,h:o}),d=c.getContext("2d"),u=o*l;d.fillStyle=t,d.fillRect(0,0,a,u);const h=d.createLinearGradient(0,0,0,u);h.addColorStop(0,"rgba(255,255,255,0.16)"),h.addColorStop(1,"rgba(0,0,0,0.22)"),d.fillStyle=h,d.fillRect(0,0,a,u),d.strokeStyle="rgba(20,10,4,0.55)",d.lineWidth=Math.max(3,o*.014),d.strokeRect(d.lineWidth,d.lineWidth,a-d.lineWidth*2,o-d.lineWidth*2);const f=a*.06,g=String(i||"").toUpperCase(),v=gf(d,g,a-f*2,u*.78);d.textAlign="center",d.textBaseline="middle",d.fillStyle="rgba(0,0,0,0.35)",d.fillText(g,a/2+v*.03,u/2+v*.05),d.fillStyle=n,d.fillText(g,a/2,u/2),e&&(gf(d,String(e),a-f*2,(o-u)*.42,500),d.fillStyle=s,d.fillText(String(e),a/2,u+(o-u)/2)),rm(d,a,o,.04);const p=new al(c);return p.colorSpace=Ot,p.anisotropy=4,p}function ab(){const i=document.createElement("canvas");i.width=i.height=256;const e=i.getContext("2d"),t=e.createRadialGradient(128,128,4,128,128,124);t.addColorStop(0,"rgba(0,0,0,0.55)"),t.addColorStop(.55,"rgba(0,0,0,0.28)"),t.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=t,e.fillRect(0,0,256,256);const n=new al(i);return n.colorSpace=Ot,n}let vf=null;const ob=()=>vf||(vf=ab());function qr(i,e,t,n){return new Mt(new Wi(i,e,t),n)}function lb(i,e={}){const t={base:e.wood||"#8a5a33"},n=sb({...t,planks:2}),s=new tr({map:n,roughness:.8,metalness:0,transparent:!0,emissive:16777215,emissiveMap:n,emissiveIntensity:.35}),r=rb({text:e.text,sub:e.sub,red:e.red||"#b3202a",font:e.font||"#ffffff",subFont:e.subFont||"rgba(255,246,232,0.95)",wood:t,bandRatio:i==="arrow"?1:.34}),a=new tr({map:r,roughness:.7,metalness:0,transparent:!0,emissive:16777215,emissiveMap:r,emissiveIntensity:.8}),o=new ln,l=new ln;if(o.add(l),i==="plank"){const f=new Mt(new Wi(4.2,1.7,.18),[s,s,s,s,a,s]);f.position.y=2.9,l.add(f);for(const g of[-4.2*.33,4.2*.33]){const v=qr(.2,2.4,.2,s);v.position.set(g,1.2,-.12),l.add(v);const p=new Mt(new ol(.16,.22,4),s);p.position.set(g,2.5,-.12),l.add(p)}}else if(i==="arrow"){const f=new Xp;f.moveTo(0,-1.25/2),f.lineTo(3.8*.72,-1.25/2),f.lineTo(3.8,0),f.lineTo(3.8*.72,1.25/2),f.lineTo(0,1.25/2),f.closePath();const g=new eu(f,{depth:.18,bevelEnabled:!0,bevelSize:.03,bevelThickness:.03,bevelSegments:2});g.translate(-3.8/2,0,-.18/2);const v=new Mt(g,[a,s]);v.position.y=2.4,v.rotation.y=0,l.add(v);const p=qr(.22,2.4,.22,s);p.position.set(-3.8*.34,1.2,0),l.add(p)}else{const f=new Mt(new Wi(3.2,2,.26),[s,s,s,s,a,s]);f.position.y=2.5,l.add(f);const g=new tr({color:e.frame||"#3a2416",roughness:.7,transparent:!0,emissive:1182214,emissiveIntensity:.6}),v=qr(3.2+.22,.16,.26+.12,g);v.position.set(0,2.5+2/2,0);const p=qr(3.2+.22,.16,.26+.12,g);p.position.set(0,2.5-2/2,0),l.add(v,p);for(const m of[-3.2*.36,3.2*.36]){const y=qr(.16,2,.16,s);y.position.set(m,1,-.1),l.add(y)}l.rotation.x=-.16}const c=new Mt(new xs(6.4,3.2),new yi({map:ob(),transparent:!0,depthWrite:!1,opacity:.9}));return c.rotation.x=-Math.PI/2,c.position.y=.02,c.renderOrder=2,o.add(c),o.userData.shadow=c,o.userData.variant=i,o}const Ca=[{k:"lavra",label:"Concessão de lavra",hue:[8,26],phases:["CONCESSÃO DE LAVRA"]},{k:"req",label:"Requerimento de lavra",hue:[28,44],phases:["REQUERIMENTO DE LAVRA","DIREITO DE REQUERER A LAVRA","REGISTRO DE EXTRAÇÃO","REQUERIMENTO DE REGISTRO DE EXTRAÇÃO"]},{k:"pesq",label:"Pesquisa",hue:[150,178],phases:["AUTORIZAÇÃO DE PESQUISA","REQUERIMENTO DE PESQUISA","RECONHECIMENTO GEOLÓGICO"]},{k:"outros",label:"Disponibilidade / licenciamento",hue:[210,232],phases:["DISPONIBILIDADE","APTO PARA DISPONIBILIDADE","LICENCIAMENTO","REQUERIMENTO DE LICENCIAMENTO"]}],_f={"CONCESSÃO DE LAVRA":"concessão","REQUERIMENTO DE LAVRA":"requer. lavra","DIREITO DE REQUERER A LAVRA":"direito de requerer","REGISTRO DE EXTRAÇÃO":"registro extração","REQUERIMENTO DE REGISTRO DE EXTRAÇÃO":"requer. registro","AUTORIZAÇÃO DE PESQUISA":"pesquisa","REQUERIMENTO DE PESQUISA":"requer. pesquisa","RECONHECIMENTO GEOLÓGICO":"reconhecimento",DISPONIBILIDADE:"disponibilidade","APTO PARA DISPONIBILIDADE":"apto disponibilidade",LICENCIAMENTO:"licenciamento","REQUERIMENTO DE LICENCIAMENTO":"requer. licenciamento"},om={};for(const i of Ca)for(const e of i.phases)om[e]=i;const ad=i=>om[i]||Ca[3];function lm(i){let e=2166136261;for(let t=0;t<i.length;t++)e^=i.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}const mr=(i,e,t)=>`hsl(${i},${e}%,${t}%)`;function cb(i){const e=ad(i.f),t=lm(i.p),n=e.hue[0]+t%1e3/1e3*(e.hue[1]-e.hue[0]);return{h:n,stroke:mr(n,92,58),fill:mr(n,88,52)}}const tc=new Map;function db(i,e,t,n){const s=`${e.h.toFixed(0)}|${t}`;if(tc.has(s))return tc.get(s);const r=document.createElement("canvas"),a=Math.max(6,Math.round(10*n));r.width=r.height=a;const o=r.getContext("2d");o.strokeStyle=mr(e.h,95,62),o.fillStyle=mr(e.h,95,62),o.lineWidth=Math.max(1,2*n),t===1?(o.beginPath(),o.moveTo(0,a),o.lineTo(a,0),o.stroke()):t===2?(o.beginPath(),o.arc(a/2,a/2,Math.max(1.4,2.1*n),0,6.283),o.fill()):t===3&&(o.beginPath(),o.moveTo(0,a),o.lineTo(a,0),o.moveTo(0,0),o.lineTo(a,a),o.stroke());const l=i.createPattern(r,"repeat");return tc.set(s,l),l}function ea(i){if(!i)return!1;if(i.r)return!0;const e=String(i.s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();return/terras?\s+raras?/.test(e)||/\btr\b/.test(e)}function ub(i){const e={};let t=0;for(const n of i)e[ad(n.f).k]=(e[ad(n.f).k]||0)+1,ea(n)&&t++;return{counts:e,rare:t,total:i.length}}function hb(i,e,t){const n=t.alpha??1;if(n<=.01)return[];const s=t.scale||1,{cityLat:r,cityLon:a,focus:o=1}=t,l=t.labels!==!1,c=!!t.onlyRare,d=t.W,u=t.H,h=[];i.save(),i.lineJoin="round";const f=[];for(const m of e){if(c&&!ea(m))continue;const y=cb(m);let _=0,S=0,R=0;for(const te of m.g)for(const he of te)_+=he[0],S+=he[1],R++;if(!R)continue;if(_/=R,S/=R,t.visible){const te=t.project(_,S);if(te){const he=.55*d,X=.55*u;if(te.x<-he||te.x>d+he||te.y<-X||te.y>u+X)continue}}const A=(S-a)*111*Math.cos(r*Math.PI/180),E=(_-r)*111,D=Math.hypot(A,E),Y=1-o*Math.min(1,Math.max(0,(D-4)/12))*.45,x=[];let b=1e9,B=1e9,z=-1e9,N=-1e9,G=0,L=0,H=0;for(const te of m.g){const he=[];for(const X of te){const Z=t.project(X[0],X[1]);Z&&(he.push([Z.x,Z.y]),b=Math.min(b,Z.x),z=Math.max(z,Z.x),B=Math.min(B,Z.y),N=Math.max(N,Z.y),G+=Z.x,L+=Z.y,H++)}he.length>2&&x.push(he)}if(!H||!x.length)continue;const U=40*s;if(z<-U||b>d+U||N<-U||B>u+U||z-b<3&&N-B<3)continue;const W=()=>{i.beginPath();for(const te of x){i.moveTo(te[0][0],te[0][1]);for(let he=1;he<te.length;he++)i.lineTo(te[he][0],te[he][1]);i.closePath()}},K=lm(m.p)%4;if(W(),i.globalAlpha=.2*Y*n,i.fillStyle=y.fill,i.fill("evenodd"),K){const te=db(i,y,K,s);te&&(W(),i.globalAlpha=.26*Y*n,i.fillStyle=te,i.fill("evenodd"))}const q=t.highlight&&m.p===t.highlight;q&&(W(),i.globalAlpha=.95*n,i.strokeStyle="rgba(0,0,0,0.55)",i.lineWidth=7*s,i.stroke(),W(),i.strokeStyle="#ffffff",i.lineWidth=3.6*s,i.stroke()),W(),i.globalAlpha=.95*Y*n,i.strokeStyle=y.stroke,i.lineWidth=(ea(m)?2.8:2.2)*s,i.stroke(),ea(m)&&(W(),i.setLineDash([8*s,5*s]),i.strokeStyle="rgba(255,248,236,0.95)",i.lineWidth=2.8*s,i.stroke(),i.setLineDash([])),i.globalAlpha=1,l&&H>2&&(D<5.5||ea(m)||q)&&f.push({isTarget:q,x:G/H,y:L/H,bw:z-b,bh:N-B,f:m,col:y,score:q?1e9:Math.min(z-b,300*s)+Math.min(N-B,300*s)})}if(i.restore(),!l)return h;f.sort((m,y)=>y.score-m.score);const g=[{x:0,y:0,w:d,h:250*s},{x:0,y:u-300*s,w:d,h:300*s},au(d,u,s),...t.avoid||[]];i.save(),i.textBaseline="middle",i.textAlign="left",i.font=`600 ${19*s}px "Helvetica Neue", Helvetica, Arial, sans-serif`;let v=0;const p=t.maxLabels||14;for(const m of f){if(v>=p)break;const y=m.isTarget?`${m.f.p}  ${m.f.s||""}  ·  ${_f[m.f.f]||m.f.f}  ·  ${m.f.n||""}`:`${m.f.p}  ${m.f.s||""}  ·  ${_f[m.f.f]||m.f.f}`,_=i.measureText(y).width,S=26*s,R=Math.max(24*s,Math.min(d-_-40*s,m.x-_/2)),A=m.y-S/2,E={x:R-8*s,y:A-3*s,w:_+16*s,h:S+6*s};g.some(Y=>!(E.x>Y.x+Y.w||E.x+E.w<Y.x||E.y>Y.y+Y.h||E.y+E.h<Y.y))||(g.push(E),h.push(E),v++,i.globalAlpha=.9*n,i.fillStyle="rgba(6,8,10,0.82)",i.fillRect(E.x,E.y,E.w,E.h),i.fillStyle=m.col.stroke,i.fillRect(E.x,E.y,4*s,E.h),i.fillStyle="#f6f1ea",i.fillText(y,R,A+S/2),i.globalAlpha=1)}return i.restore(),h}function au(i,e,t){const n=352*t,s=(30+Ca.length*31+100)*t;return{x:i-n-44*t,y:232*t,w:n,h:s}}function fb(i,e,t){const n=t.alpha??1;if(n<=.01)return;const s=t.scale||1,{W:r,H:a}=t,{counts:o,rare:l,total:c}=ub(e),d=15*s,u=352*s,h=(30+Ca.length*31+100)*s,f=au(r,a,s),g=f.x,v=f.y;i.save(),i.globalAlpha=n,i.fillStyle="rgba(6,8,10,0.78)",i.fillRect(g,v,u,h),i.fillStyle="rgba(255,91,0,0.95)",i.fillRect(g,v,4*s,h),i.textBaseline="middle",i.textAlign="left",i.font=`600 ${16*s}px "Helvetica Neue", Helvetica, Arial, sans-serif`,i.fillStyle="#f4eee6",i.fillText("PROCESSOS MINERÁRIOS · ANM",g+d,v+22*s),i.font=`400 ${13.5*s}px "Helvetica Neue", Helvetica, Arial, sans-serif`,i.fillStyle="rgba(244,238,230,0.72)",i.fillText(`${c} processos${t.onlyRare?" · só terras raras":""} · SIGMINE ${t.source||""}`,g+d,v+43*s);let p=v+70*s;for(const m of Ca){const y=m.hue[0]+6;i.globalAlpha=.85*n,i.fillStyle=mr(y,88,52),i.fillRect(g+d,p-7*s,16*s,14*s),i.globalAlpha=n,i.strokeStyle=mr(y,92,58),i.lineWidth=2*s,i.strokeRect(g+d,p-7*s,16*s,14*s),i.fillStyle="#f4eee6",i.font=`500 ${15*s}px "Helvetica Neue", Helvetica, Arial, sans-serif`,i.fillText(m.label,g+d+25*s,p),i.fillStyle="rgba(244,238,230,0.75)",i.textAlign="right",i.fillText(String(o[m.k]||0),g+u-d,p),i.textAlign="left",p+=31*s}i.strokeStyle="rgba(255,248,236,0.95)",i.setLineDash([7*s,4*s]),i.lineWidth=2*s,i.beginPath(),i.moveTo(g+d,p-4*s),i.lineTo(g+d+16*s,p-4*s),i.stroke(),i.setLineDash([]),i.fillStyle="#f4eee6",i.font=`500 ${15*s}px "Helvetica Neue", Helvetica, Arial, sans-serif`,i.fillText(`Terras raras (${l})`,g+d+25*s,p-4*s),i.fillStyle="rgba(244,238,230,0.62)",i.font=`400 ${12.5*s}px "Helvetica Neue", Helvetica, Arial, sans-serif`,i.fillText("cor = fase do processo, não mina em operação",g+d,p+30*s),i.fillText("substância: no rótulo de cada ponto",g+d,p+48*s),i.restore()}function xf(i,e){if(e===Fg)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===qc||e===gp){let t=i.getIndex();if(t===null){const a=[],o=i.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);i.setIndex(a),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}const n=t.count-2,s=[];if(e===qc)for(let a=1;a<=n;a++)s.push(t.getX(0)),s.push(t.getX(a)),s.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(s.push(t.getX(a)),s.push(t.getX(a+1)),s.push(t.getX(a+2))):(s.push(t.getX(a+2)),s.push(t.getX(a+1)),s.push(t.getX(a)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}class pb extends Er{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new xb(t)}),this.register(function(t){return new yb(t)}),this.register(function(t){return new Rb(t)}),this.register(function(t){return new Pb(t)}),this.register(function(t){return new Lb(t)}),this.register(function(t){return new Mb(t)}),this.register(function(t){return new bb(t)}),this.register(function(t){return new wb(t)}),this.register(function(t){return new Eb(t)}),this.register(function(t){return new _b(t)}),this.register(function(t){return new Tb(t)}),this.register(function(t){return new Sb(t)}),this.register(function(t){return new Cb(t)}),this.register(function(t){return new Ab(t)}),this.register(function(t){return new gb(t)}),this.register(function(t){return new Ib(t)}),this.register(function(t){return new Db(t)})}load(e,t,n,s){const r=this;let a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){const c=la.extractUrlBase(e);a=la.resolveURL(c,this.path)}else a=la.extractUrlBase(e);this.manager.itemStart(e);const o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Jp(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(d){t(d),r.manager.itemEnd(e)},o)}catch(d){o(d)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r;const a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===cm){try{a[Qe.KHR_BINARY_GLTF]=new Nb(e)}catch(u){s&&s(u);return}r=JSON.parse(a[Qe.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const c=new qb(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let d=0;d<this.pluginCallbacks.length;d++){const u=this.pluginCallbacks[d](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let d=0;d<r.extensionsUsed.length;++d){const u=r.extensionsUsed[d],h=r.extensionsRequired||[];switch(u){case Qe.KHR_MATERIALS_UNLIT:a[u]=new vb;break;case Qe.KHR_DRACO_MESH_COMPRESSION:a[u]=new Ub(r,this.dracoLoader);break;case Qe.KHR_TEXTURE_TRANSFORM:a[u]=new Ob;break;case Qe.KHR_MESH_QUANTIZATION:a[u]=new Fb;break;default:h.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,s)}parseAsync(e,t){const n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}}function mb(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}const Qe={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class gb{constructor(e){this.parser=e,this.name=Qe.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){const r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let s=t.cache.get(n);if(s)return s;const r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e];let c;const d=new $e(16777215);l.color!==void 0&&d.setRGB(l.color[0],l.color[1],l.color[2],Xt);const u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new id(d),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new TM(d),c.distance=u;break;case"spot":c=new wM(d),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,gi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}}class vb{constructor(){this.name=Qe.KHR_MATERIALS_UNLIT}getMaterialType(){return yi}extendParams(e,t,n){const s=[];e.color=new $e(1,1,1),e.opacity=1;const r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){const a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Xt),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Ot))}return Promise.all(s)}}class _b{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}}class xb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){const o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new le(o,o)}return Promise.all(r)}}class yb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_DISPERSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}}class Sb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}}class Mb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[];t.sheenColor=new $e(0,0,0),t.sheenRoughness=0,t.sheen=1;const a=s.extensions[this.name];if(a.sheenColorFactor!==void 0){const o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],Xt)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Ot)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}}class bb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}}class wb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;const o=a.attenuationColor||[1,1,1];return t.attenuationColor=new $e().setRGB(o[0],o[1],o[2],Xt),Promise.all(r)}}class Eb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}}class Tb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));const o=a.specularColorFactor||[1,1,1];return t.specularColor=new $e().setRGB(o[0],o[1],o[2],Xt),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Ot)),Promise.all(r)}}class Ab{constructor(e){this.parser=e,this.name=Qe.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}}class Cb{constructor(e){this.parser=e,this.name=Qe.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:si}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}}class Rb{constructor(e){this.parser=e,this.name=Qe.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;const r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}}class Pb{constructor(e){this.parser=e,this.name=Qe.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const a=r.extensions[t],o=s.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class Lb{constructor(e){this.parser=e,this.name=Qe.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const a=r.extensions[t],o=s.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class Ib{constructor(e){this.name=Qe.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){const l=s.byteOffset||0,c=s.byteLength||0,d=s.count,u=s.byteStride,h=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(d,u,h,s.mode,s.filter).then(function(f){return f.buffer}):a.ready.then(function(){const f=new ArrayBuffer(d*u);return a.decodeGltfBuffer(new Uint8Array(f),d,u,h,s.mode,s.filter),f})})}else return null}}class Db{constructor(e){this.name=Qe.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const s=t.meshes[n.mesh];for(const c of s.primitives)if(c.mode!==Tn.TRIANGLES&&c.mode!==Tn.TRIANGLE_STRIP&&c.mode!==Tn.TRIANGLE_FAN&&c.mode!==void 0)return null;const a=n.extensions[this.name].attributes,o=[],l={};for(const c in a)o.push(this.parser.getDependency("accessor",a[c]).then(d=>(l[c]=d,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{const d=c.pop(),u=d.isGroup?d.children:[d],h=c[0].count,f=[];for(const g of u){const v=new qe,p=new P,m=new Xi,y=new P(1,1,1),_=new PS(g.geometry,g.material,h);for(let S=0;S<h;S++)l.TRANSLATION&&p.fromBufferAttribute(l.TRANSLATION,S),l.ROTATION&&m.fromBufferAttribute(l.ROTATION,S),l.SCALE&&y.fromBufferAttribute(l.SCALE,S),_.setMatrixAt(S,v.compose(p,m,y));for(const S in l)if(S==="_COLOR_0"){const R=l[S];_.instanceColor=new Jc(R.array,R.itemSize,R.normalized)}else S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"&&g.geometry.setAttribute(S,l[S]);St.prototype.copy.call(_,g),this.parser.assignFinalMaterial(_),f.push(_)}return d.isGroup?(d.clear(),d.add(...f),d):f[0]}))}}const cm="glTF",jr=12,yf={JSON:1313821514,BIN:5130562};class Nb{constructor(e){this.name=Qe.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,jr),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==cm)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const s=this.header.length-jr,r=new DataView(e,jr);let a=0;for(;a<s;){const o=r.getUint32(a,!0);a+=4;const l=r.getUint32(a,!0);if(a+=4,l===yf.JSON){const c=new Uint8Array(e,jr+a,o);this.content=n.decode(c)}else if(l===yf.BIN){const c=jr+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class Ub{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Qe.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(const d in a){const u=od[d]||d.toLowerCase();o[u]=a[d]}for(const d in e.attributes){const u=od[d]||d.toLowerCase();if(a[d]!==void 0){const h=n.accessors[e.attributes[d]],f=nr[h.componentType];c[u]=f.name,l[u]=h.normalized===!0}}return t.getDependency("bufferView",r).then(function(d){return new Promise(function(u,h){s.decodeDracoFile(d,function(f){for(const g in f.attributes){const v=f.attributes[g],p=l[g];p!==void 0&&(v.normalized=p)}u(f)},o,c,Xt,h)})})}}class Ob{constructor(){this.name=Qe.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class Fb{constructor(){this.name=Qe.KHR_MESH_QUANTIZATION}}class dm extends Ia{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,d=s-t,u=(n-t)/d,h=u*u,f=h*u,g=e*c,v=g-c,p=-2*f+3*h,m=f-h,y=1-p,_=m-h+u;for(let S=0;S!==o;S++){const R=a[v+S+o],A=a[v+S+l]*d,E=a[g+S+o],D=a[g+S]*d;r[S]=y*R+_*A+p*E+m*D}return r}}const kb=new Xi;class Bb extends dm{interpolate_(e,t,n,s){const r=super.interpolate_(e,t,n,s);return kb.fromArray(r).normalize().toArray(r),r}}const Tn={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},nr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Sf={9728:cn,9729:Kt,9984:ap,9985:xo,9986:Zr,9987:Hn},Mf={33071:zn,33648:Uo,10497:ps},nc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},od={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Ui={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},zb={CUBICSPLINE:void 0,LINEAR:ya,STEP:xa},ic={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Hb(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new tr({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Ei})),i.DefaultMaterial}function Qi(i,e,t){for(const n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function gi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Vb(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,d=e.length;c<d;c++){const u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);const a=[],o=[],l=[];for(let c=0,d=e.length;c<d;c++){const u=e[c];if(n){const h=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;a.push(h)}if(s){const h=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;o.push(h)}if(r){const h=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;l.push(h)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){const d=c[0],u=c[1],h=c[2];return n&&(i.morphAttributes.position=d),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=h),i.morphTargetsRelative=!0,i})}function Gb(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Wb(i){let e;const t=i.extensions&&i.extensions[Qe.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+sc(t.attributes):e=i.indices+":"+sc(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+sc(i.targets[n]);return e}function sc(i){let e="";const t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function ld(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Xb(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":"image/png"}const $b=new qe;class qb{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new mb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"){const o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;const l=o.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?this.textureLoader=new nd(this.options.manager):this.textureLoader=new RM(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Jp(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){const o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return Qi(r,o,s),gi(o,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(const l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){const a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){const a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const s=n.clone(),r=(a,o)=>{const l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(const[c,d]of a.children.entries())r(d,o.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const s=e(t[n]);if(s)return s}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let s=0;s<t.length;s++){const r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){const n=e+":"+t;let s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Qe.KHR_BINARY_GLTF].body);const s=this.options;return new Promise(function(r,a){n.load(la.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){const t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){const a=nc[s.type],o=nr[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new dn(c,a,l))}const r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){const o=a[0],l=nc[s.type],c=nr[s.componentType],d=c.BYTES_PER_ELEMENT,u=d*l,h=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0;let v,p;if(f&&f!==u){const m=Math.floor(h/f),y="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+m+":"+s.count;let _=t.cache.get(y);_||(v=new c(o,m*f,s.count*f/d),_=new Up(v,f/d),t.cache.add(y,_)),p=new Ma(_,l,h%f/d,g)}else o===null?v=new c(s.count*l):v=new c(o,h,s.count*l),p=new dn(v,l,g);if(s.sparse!==void 0){const m=nc.SCALAR,y=nr[s.sparse.indices.componentType],_=s.sparse.indices.byteOffset||0,S=s.sparse.values.byteOffset||0,R=new y(a[1],_,s.sparse.count*m),A=new c(a[2],S,s.sparse.count*l);o!==null&&(p=new dn(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let E=0,D=R.length;E<D;E++){const Y=R[E];if(p.setX(Y,A[E*l]),l>=2&&p.setY(Y,A[E*l+1]),l>=3&&p.setZ(Y,A[E*l+2]),l>=4&&p.setW(Y,A[E*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}p.normalized=g}return p})}loadTexture(e){const t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r];let o=this.textureLoader;if(a.uri){const l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){const s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];const c=this.loadImageSource(t,n).then(function(d){d.flipY=!1,d.name=a.name||o.name||"",d.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(d.name=o.uri);const h=(r.samplers||{})[a.sampler]||{};return d.magFilter=Sf[h.magFilter]||Kt,d.minFilter=Sf[h.minFilter]||Hn,d.wrapS=Mf[h.wrapS]||ps,d.wrapT=Mf[h.wrapT]||ps,s.associations.set(d,{textures:e}),d}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){const n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());const a=s.images[e],o=self.URL||self.webkitURL;let l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(u){c=!0;const h=new Blob([u],{type:a.mimeType});return l=o.createObjectURL(h),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const d=Promise.resolve(l).then(function(u){return new Promise(function(h,f){let g=h;t.isImageBitmapLoader===!0&&(g=function(v){const p=new Tt(v);p.needsUpdate=!0,h(p)}),t.load(la.resolveURL(u,r.path),g,void 0,f)})}).then(function(u){return c===!0&&o.revokeObjectURL(l),gi(u,a),u.userData.mimeType=a.mimeType||Xb(a.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=d,d}assignTexture(e,t,n,s){const r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[Qe.KHR_TEXTURE_TRANSFORM]){const o=n.extensions!==void 0?n.extensions[Qe.KHR_TEXTURE_TRANSFORM]:void 0;if(o){const l=r.associations.get(a);a=r.extensions[Qe.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){const o="PointsMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new Kd,Wn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){const o="LineBasicMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new jd,Wn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return tr}loadMaterial(e){const t=this,n=this.json,s=this.extensions,r=n.materials[e];let a;const o={},l=r.extensions||{},c=[];if(l[Qe.KHR_MATERIALS_UNLIT]){const u=s[Qe.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{const u=r.pbrMetallicRoughness||{};if(o.color=new $e(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){const h=u.baseColorFactor;o.color.setRGB(h[0],h[1],h[2],Xt),o.opacity=h[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Ot)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(h){return h.getMaterialType&&h.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(h){return h.extendMaterialParams&&h.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=jn);const d=r.alphaMode||ic.OPAQUE;if(d===ic.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,d===ic.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==yi&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new le(1,1),r.normalTexture.scale!==void 0)){const u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==yi&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==yi){const u=r.emissiveFactor;o.emissive=new $e().setRGB(u[0],u[1],u[2],Xt)}return r.emissiveTexture!==void 0&&a!==yi&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Ot)),Promise.all(c).then(function(){const u=new a(o);return r.name&&(u.name=r.name),gi(u,r),t.associations.set(u,{materials:e}),r.extensions&&Qi(s,u,r),u})}createUniqueName(e){const t=pt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[Qe.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return bf(l,o,t)})}const a=[];for(let o=0,l=e.length;o<l;o++){const c=e[o],d=Wb(c),u=s[d];if(u)a.push(u.promise);else{let h;c.extensions&&c.extensions[Qe.KHR_DRACO_MESH_COMPRESSION]?h=r(c):h=bf(new nn,c,t),s[d]={primitive:c,promise:h},a.push(h)}}return Promise.all(a)}loadMesh(e){const t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){const d=a[l].material===void 0?Hb(this.cache):this.getDependency("material",a[l].material);o.push(d)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){const c=l.slice(0,l.length-1),d=l[l.length-1],u=[];for(let f=0,g=d.length;f<g;f++){const v=d[f],p=a[f];let m;const y=c[f];if(p.mode===Tn.TRIANGLES||p.mode===Tn.TRIANGLE_STRIP||p.mode===Tn.TRIANGLE_FAN||p.mode===void 0)m=r.isSkinnedMesh===!0?new AS(v,y):new Mt(v,y),m.isSkinnedMesh===!0&&m.normalizeSkinWeights(),p.mode===Tn.TRIANGLE_STRIP?m.geometry=xf(m.geometry,gp):p.mode===Tn.TRIANGLE_FAN&&(m.geometry=xf(m.geometry,qc));else if(p.mode===Tn.LINES)m=new LS(v,y);else if(p.mode===Tn.LINE_STRIP)m=new Yd(v,y);else if(p.mode===Tn.LINE_LOOP)m=new Bp(v,y);else if(p.mode===Tn.POINTS)m=new zp(v,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+p.mode);Object.keys(m.geometry.morphAttributes).length>0&&Gb(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),gi(m,r),p.extensions&&Qi(s,m,p),t.assignFinalMaterial(m),u.push(m)}for(let f=0,g=u.length;f<g;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&Qi(s,u[0],r),u[0];const h=new ln;r.extensions&&Qi(s,h,r),t.associations.set(h,{meshes:e});for(let f=0,g=u.length;f<g;f++)h.add(u[f]);return h})}loadCamera(e){let t;const n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new on(d0.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Xd(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),gi(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){const r=s.pop(),a=s,o=[],l=[];for(let c=0,d=a.length;c<d;c++){const u=a[c];if(u){o.push(u);const h=new qe;r!==null&&h.fromArray(r.array,c*16),l.push(h)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new qd(o,l)})}loadAnimation(e){const t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],d=[];for(let u=0,h=s.channels.length;u<h;u++){const f=s.channels[u],g=s.samplers[f.sampler],v=f.target,p=v.node,m=s.parameters!==void 0?s.parameters[g.input]:g.input,y=s.parameters!==void 0?s.parameters[g.output]:g.output;v.node!==void 0&&(a.push(this.getDependency("node",p)),o.push(this.getDependency("accessor",m)),l.push(this.getDependency("accessor",y)),c.push(g),d.push(v))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(d)]).then(function(u){const h=u[0],f=u[1],g=u[2],v=u[3],p=u[4],m=[];for(let y=0,_=h.length;y<_;y++){const S=h[y],R=f[y],A=g[y],E=v[y],D=p[y];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();const Y=n._createAnimationTracks(S,R,A,E,D);if(Y)for(let x=0;x<Y.length;x++)m.push(Y[x])}return new gM(r,void 0,m)})}createNodeMesh(e){const t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){const a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){const t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,d=o.length;c<d;c++)a.push(n.getDependency("node",o[c]));const l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){const d=c[0],u=c[1],h=c[2];h!==null&&d.traverse(function(f){f.isSkinnedMesh&&f.bind(h,$b)});for(let f=0,g=u.length;f<g;f++)d.add(u[f]);return d})}_loadNodeShallow(e){const t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let d;if(r.isBone===!0?d=new Fp:c.length>1?d=new ln:c.length===1?d=c[0]:d=new St,d!==c[0])for(let u=0,h=c.length;u<h;u++)d.add(c[u]);if(r.name&&(d.userData.name=r.name,d.name=a),gi(d,r),r.extensions&&Qi(n,d,r),r.matrix!==void 0){const u=new qe;u.fromArray(r.matrix),d.applyMatrix4(u)}else r.translation!==void 0&&d.position.fromArray(r.translation),r.rotation!==void 0&&d.quaternion.fromArray(r.rotation),r.scale!==void 0&&d.scale.fromArray(r.scale);return s.associations.has(d)||s.associations.set(d,{}),s.associations.get(d).nodes=e,d}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],s=this,r=new ln;n.name&&(r.name=s.createUniqueName(n.name)),gi(r,n),n.extensions&&Qi(t,r,n);const a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let d=0,u=l.length;d<u;d++)r.add(l[d]);const c=d=>{const u=new Map;for(const[h,f]of s.associations)(h instanceof Wn||h instanceof Tt)&&u.set(h,f);return d.traverse(h=>{const f=s.associations.get(h);f!=null&&u.set(h,f)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){const a=[],o=e.name?e.name:e.uuid,l=[];Ui[r.path]===Ui.weights?e.traverse(function(h){h.morphTargetInfluences&&l.push(h.name?h.name:h.uuid)}):l.push(o);let c;switch(Ui[r.path]){case Ui.weights:c=hr;break;case Ui.rotation:c=fr;break;case Ui.position:case Ui.scale:c=pr;break;default:switch(n.itemSize){case 1:c=hr;break;case 2:case 3:default:c=pr;break}break}const d=s.interpolation!==void 0?zb[s.interpolation]:ya,u=this._getArrayFromAccessor(n);for(let h=0,f=l.length;h<f;h++){const g=new c(l[h]+"."+Ui[r.path],t.array,u,d);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),a.push(g)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=ld(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const s=this instanceof fr?Bb:dm;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function jb(i,e,t){const n=e.attributes,s=new ti;if(n.POSITION!==void 0){const o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new P(l[0],l[1],l[2]),new P(c[0],c[1],c[2])),o.normalized){const d=ld(nr[o.componentType]);s.min.multiplyScalar(d),s.max.multiplyScalar(d)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const r=e.targets;if(r!==void 0){const o=new P,l=new P;for(let c=0,d=r.length;c<d;c++){const u=r[c];if(u.POSITION!==void 0){const h=t.json.accessors[u.POSITION],f=h.min,g=h.max;if(f!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(g[2]))),h.normalized){const v=ld(nr[h.componentType]);l.multiplyScalar(v)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;const a=new ni;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function bf(i,e,t){const n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){i.setAttribute(o,l)})}for(const a in n){const o=od[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){const a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return at.workingColorSpace!==Xt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${at.workingColorSpace}" not supported.`),gi(i,e),jb(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?Vb(i,e.targets,t):i})}var ou=(i,e,t)=>{if(!e.has(i))throw TypeError("Cannot "+t)},I=(i,e,t)=>(ou(i,e,"read from private field"),t?t.call(i):e.get(i)),Je=(i,e,t)=>{if(e.has(i))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(i):e.set(i,t)},Gt=(i,e,t,n)=>(ou(i,e,"write to private field"),e.set(i,t),t),Yb=(i,e,t,n)=>({set _(s){Gt(i,e,s)},get _(){return I(i,e,n)}}),et=(i,e,t)=>(ou(i,e,"access private method"),t),st=new Uint8Array(8),ei=new DataView(st.buffer),Ut=i=>[(i%256+256)%256],lt=i=>(ei.setUint16(0,i,!1),[st[0],st[1]]),Kb=i=>(ei.setInt16(0,i,!1),[st[0],st[1]]),um=i=>(ei.setUint32(0,i,!1),[st[1],st[2],st[3]]),be=i=>(ei.setUint32(0,i,!1),[st[0],st[1],st[2],st[3]]),Jb=i=>(ei.setInt32(0,i,!1),[st[0],st[1],st[2],st[3]]),_s=i=>(ei.setUint32(0,Math.floor(i/2**32),!1),ei.setUint32(4,i,!1),[st[0],st[1],st[2],st[3],st[4],st[5],st[6],st[7]]),lu=i=>(ei.setInt16(0,2**8*i,!1),[st[0],st[1]]),qn=i=>(ei.setInt32(0,2**16*i,!1),[st[0],st[1],st[2],st[3]]),rc=i=>(ei.setInt32(0,2**30*i,!1),[st[0],st[1],st[2],st[3]]),An=(i,e=!1)=>{let t=Array(i.length).fill(null).map((n,s)=>i.charCodeAt(s));return e&&t.push(0),t},Vo=i=>i&&i[i.length-1],cu=i=>{let e;for(let t of i)(!e||t.presentationTimestamp>e.presentationTimestamp)&&(e=t);return e},Yn=(i,e,t=!0)=>{let n=i*e;return t?Math.round(n):n},hm=i=>{let e=i*(Math.PI/180),t=Math.cos(e),n=Math.sin(e);return[t,n,0,-n,t,0,0,0,1]},fm=hm(0),pm=i=>[qn(i[0]),qn(i[1]),rc(i[2]),qn(i[3]),qn(i[4]),rc(i[5]),qn(i[6]),qn(i[7]),rc(i[8])],ca=i=>!i||typeof i!="object"?i:Array.isArray(i)?i.map(ca):Object.fromEntries(Object.entries(i).map(([e,t])=>[e,ca(t)])),gr=i=>i>=0&&i<2**32,It=(i,e,t)=>({type:i,contents:e&&new Uint8Array(e.flat(10)),children:t}),yt=(i,e,t,n,s)=>It(i,[Ut(e),um(t),n??[]],s),Zb=i=>{let e=512;return i.fragmented?It("ftyp",[An("iso5"),be(e),An("iso5"),An("iso6"),An("mp41")]):It("ftyp",[An("isom"),be(e),An("isom"),i.holdsAvc?An("avc1"):[],An("mp41")])},cd=i=>({type:"mdat",largeSize:i}),Qb=i=>({type:"free",size:i}),Co=(i,e,t=!1)=>It("moov",null,[ew(e,i),...i.map(n=>tw(n,e)),t?Iw(i):null]),ew=(i,e)=>{let t=Yn(Math.max(0,...e.filter(a=>a.samples.length>0).map(a=>{const o=cu(a.samples);return o.presentationTimestamp+o.duration})),hd),n=Math.max(...e.map(a=>a.id))+1,s=!gr(i)||!gr(t),r=s?_s:be;return yt("mvhd",+s,0,[r(i),r(i),be(hd),r(t),qn(1),lu(1),Array(10).fill(0),pm(fm),Array(24).fill(0),be(n)])},tw=(i,e)=>It("trak",null,[nw(i,e),iw(i,e)]),nw=(i,e)=>{let t=cu(i.samples),n=Yn(t?t.presentationTimestamp+t.duration:0,hd),s=!gr(e)||!gr(n),r=s?_s:be,a;return i.info.type==="video"?a=typeof i.info.rotation=="number"?hm(i.info.rotation):i.info.rotation:a=fm,yt("tkhd",+s,3,[r(e),r(e),be(i.id),be(0),r(n),Array(8).fill(0),lt(0),lt(0),lu(i.info.type==="audio"?1:0),lt(0),pm(a),qn(i.info.type==="video"?i.info.width:0),qn(i.info.type==="video"?i.info.height:0)])},iw=(i,e)=>It("mdia",null,[sw(i,e),rw(i.info.type==="video"?"vide":"soun"),aw(i)]),sw=(i,e)=>{let t=cu(i.samples),n=Yn(t?t.presentationTimestamp+t.duration:0,i.timescale),s=!gr(e)||!gr(n),r=s?_s:be;return yt("mdhd",+s,0,[r(e),r(e),be(i.timescale),r(n),lt(21956),lt(0)])},rw=i=>yt("hdlr",0,0,[An("mhlr"),An(i),be(0),be(0),be(0),An("mp4-muxer-hdlr",!0)]),aw=i=>It("minf",null,[i.info.type==="video"?ow():lw(),cw(),hw(i)]),ow=()=>yt("vmhd",0,1,[lt(0),lt(0),lt(0),lt(0)]),lw=()=>yt("smhd",0,0,[lt(0),lt(0)]),cw=()=>It("dinf",null,[dw()]),dw=()=>yt("dref",0,0,[be(1)],[uw()]),uw=()=>yt("url ",0,1),hw=i=>{const e=i.compositionTimeOffsetTable.length>1||i.compositionTimeOffsetTable.some(t=>t.sampleCompositionTimeOffset!==0);return It("stbl",null,[fw(i),Tw(i),Aw(i),Cw(i),Rw(i),Pw(i),e?Lw(i):null])},fw=i=>yt("stsd",0,0,[be(1)],[i.info.type==="video"?pw(Vw[i.info.codec],i):bw(Ww[i.info.codec],i)]),pw=(i,e)=>It(i,[Array(6).fill(0),lt(1),lt(0),lt(0),Array(12).fill(0),lt(e.info.width),lt(e.info.height),be(4718592),be(4718592),be(0),lt(1),Array(32).fill(0),lt(24),Kb(65535)],[Gw[e.info.codec](e),e.info.decoderConfig.colorSpace?_w(e):null]),mw={bt709:1,bt470bg:5,smpte170m:6},gw={bt709:1,smpte170m:6,"iec61966-2-1":13},vw={rgb:0,bt709:1,bt470bg:5,smpte170m:6},_w=i=>It("colr",[An("nclx"),lt(mw[i.info.decoderConfig.colorSpace.primaries]),lt(gw[i.info.decoderConfig.colorSpace.transfer]),lt(vw[i.info.decoderConfig.colorSpace.matrix]),Ut((i.info.decoderConfig.colorSpace.fullRange?1:0)<<7)]),xw=i=>i.info.decoderConfig&&It("avcC",[...new Uint8Array(i.info.decoderConfig.description)]),yw=i=>i.info.decoderConfig&&It("hvcC",[...new Uint8Array(i.info.decoderConfig.description)]),Sw=i=>{if(!i.info.decoderConfig)return null;let e=i.info.decoderConfig;if(!e.colorSpace)throw new Error("'colorSpace' is required in the decoder config for VP9.");let t=e.codec.split("."),n=Number(t[1]),s=Number(t[2]),o=(Number(t[3])<<4)+(0<<1)+Number(e.colorSpace.fullRange);return yt("vpcC",1,0,[Ut(n),Ut(s),Ut(o),Ut(2),Ut(2),Ut(2),lt(0)])},Mw=()=>{let t=(1<<7)+1;return It("av1C",[t,0,0,0])},bw=(i,e)=>It(i,[Array(6).fill(0),lt(1),lt(0),lt(0),be(0),lt(e.info.numberOfChannels),lt(16),lt(0),lt(0),qn(e.info.sampleRate)],[Xw[e.info.codec](e)]),ww=i=>{let e=new Uint8Array(i.info.decoderConfig.description);return yt("esds",0,0,[be(58753152),Ut(32+e.byteLength),lt(1),Ut(0),be(75530368),Ut(18+e.byteLength),Ut(64),Ut(21),um(0),be(130071),be(130071),be(92307584),Ut(e.byteLength),...e,be(109084800),Ut(1),Ut(2)])},Ew=i=>{let e=3840,t=0;const n=i.info.decoderConfig?.description;if(n){if(n.byteLength<18)throw new TypeError("Invalid decoder description provided for Opus; must be at least 18 bytes long.");const s=ArrayBuffer.isView(n)?new DataView(n.buffer,n.byteOffset,n.byteLength):new DataView(n);e=s.getUint16(10,!0),t=s.getInt16(14,!0)}return It("dOps",[Ut(0),Ut(i.info.numberOfChannels),lt(e),be(i.info.sampleRate),lu(t),Ut(0)])},Tw=i=>yt("stts",0,0,[be(i.timeToSampleTable.length),i.timeToSampleTable.map(e=>[be(e.sampleCount),be(e.sampleDelta)])]),Aw=i=>{if(i.samples.every(t=>t.type==="key"))return null;let e=[...i.samples.entries()].filter(([,t])=>t.type==="key");return yt("stss",0,0,[be(e.length),e.map(([t])=>be(t+1))])},Cw=i=>yt("stsc",0,0,[be(i.compactlyCodedChunkTable.length),i.compactlyCodedChunkTable.map(e=>[be(e.firstChunk),be(e.samplesPerChunk),be(1)])]),Rw=i=>yt("stsz",0,0,[be(0),be(i.samples.length),i.samples.map(e=>be(e.size))]),Pw=i=>i.finalizedChunks.length>0&&Vo(i.finalizedChunks).offset>=2**32?yt("co64",0,0,[be(i.finalizedChunks.length),i.finalizedChunks.map(e=>_s(e.offset))]):yt("stco",0,0,[be(i.finalizedChunks.length),i.finalizedChunks.map(e=>be(e.offset))]),Lw=i=>yt("ctts",0,0,[be(i.compositionTimeOffsetTable.length),i.compositionTimeOffsetTable.map(e=>[be(e.sampleCount),be(e.sampleCompositionTimeOffset)])]),Iw=i=>It("mvex",null,i.map(Dw)),Dw=i=>yt("trex",0,0,[be(i.id),be(1),be(0),be(0),be(0)]),wf=(i,e)=>It("moof",null,[Nw(i),...e.map(Uw)]),Nw=i=>yt("mfhd",0,0,[be(i)]),mm=i=>{let e=0,t=0,n=0,s=0,r=i.type==="delta";return t|=+r,r?e|=1:e|=2,e<<24|t<<16|n<<8|s},Uw=i=>It("traf",null,[Ow(i),Fw(i),kw(i)]),Ow=i=>{let e=0;e|=8,e|=16,e|=32,e|=131072;let t=i.currentChunk.samples[1]??i.currentChunk.samples[0],n={duration:t.timescaleUnitsToNextSample,size:t.size,flags:mm(t)};return yt("tfhd",0,e,[be(i.id),be(n.duration),be(n.size),be(n.flags)])},Fw=i=>yt("tfdt",1,0,[_s(Yn(i.currentChunk.startTimestamp,i.timescale))]),kw=i=>{let e=i.currentChunk.samples.map(v=>v.timescaleUnitsToNextSample),t=i.currentChunk.samples.map(v=>v.size),n=i.currentChunk.samples.map(mm),s=i.currentChunk.samples.map(v=>Yn(v.presentationTimestamp-v.decodeTimestamp,i.timescale)),r=new Set(e),a=new Set(t),o=new Set(n),l=new Set(s),c=o.size===2&&n[0]!==n[1],d=r.size>1,u=a.size>1,h=!c&&o.size>1,f=l.size>1||[...l].some(v=>v!==0),g=0;return g|=1,g|=4*+c,g|=256*+d,g|=512*+u,g|=1024*+h,g|=2048*+f,yt("trun",1,g,[be(i.currentChunk.samples.length),be(i.currentChunk.offset-i.currentChunk.moofOffset||0),c?be(n[0]):[],i.currentChunk.samples.map((v,p)=>[d?be(e[p]):[],u?be(t[p]):[],h?be(n[p]):[],f?Jb(s[p]):[]])])},Bw=i=>It("mfra",null,[...i.map(zw),Hw()]),zw=(i,e)=>yt("tfra",1,0,[be(i.id),be(63),be(i.finalizedChunks.length),i.finalizedChunks.map(n=>[_s(Yn(n.startTimestamp,i.timescale)),_s(n.moofOffset),be(e+1),be(1),be(1)])]),Hw=()=>yt("mfro",0,0,[be(0)]),Vw={avc:"avc1",hevc:"hvc1",vp9:"vp09",av1:"av01"},Gw={avc:xw,hevc:yw,vp9:Sw,av1:Mw},Ww={aac:"mp4a",opus:"Opus"},Xw={aac:ww,opus:Ew},ul=class{},gm=class extends ul{constructor(){super(...arguments),this.buffer=null}},vm=class extends ul{constructor(i){if(super(),this.options=i,typeof i!="object")throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");if(i.onData){if(typeof i.onData!="function")throw new TypeError("options.onData, when provided, must be a function.");if(i.onData.length<2)throw new TypeError("options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs.")}if(i.chunked!==void 0&&typeof i.chunked!="boolean")throw new TypeError("options.chunked, when provided, must be a boolean.");if(i.chunkSize!==void 0&&(!Number.isInteger(i.chunkSize)||i.chunkSize<1024))throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.")}},$w=class extends ul{constructor(i,e){if(super(),this.stream=i,this.options=e,!(i instanceof FileSystemWritableFileStream))throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");if(e!==void 0&&typeof e!="object")throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");if(e&&e.chunkSize!==void 0&&(!Number.isInteger(e.chunkSize)||e.chunkSize<=0))throw new TypeError("options.chunkSize, when provided, must be a positive integer")}},ns,Xs,_m=class{constructor(){this.pos=0,Je(this,ns,new Uint8Array(8)),Je(this,Xs,new DataView(I(this,ns).buffer)),this.offsets=new WeakMap}seek(i){this.pos=i}writeU32(i){I(this,Xs).setUint32(0,i,!1),this.write(I(this,ns).subarray(0,4))}writeU64(i){I(this,Xs).setUint32(0,Math.floor(i/2**32),!1),I(this,Xs).setUint32(4,i,!1),this.write(I(this,ns).subarray(0,8))}writeAscii(i){for(let e=0;e<i.length;e++)I(this,Xs).setUint8(e%8,i.charCodeAt(e)),e%8===7&&this.write(I(this,ns));i.length%8!==0&&this.write(I(this,ns).subarray(0,i.length%8))}writeBox(i){if(this.offsets.set(i,this.pos),i.contents&&!i.children)this.writeBoxHeader(i,i.size??i.contents.byteLength+8),this.write(i.contents);else{let e=this.pos;if(this.writeBoxHeader(i,0),i.contents&&this.write(i.contents),i.children)for(let s of i.children)s&&this.writeBox(s);let t=this.pos,n=i.size??t-e;this.seek(e),this.writeBoxHeader(i,n),this.seek(t)}}writeBoxHeader(i,e){this.writeU32(i.largeSize?1:e),this.writeAscii(i.type),i.largeSize&&this.writeU64(e)}measureBoxHeader(i){return 8+(i.largeSize?8:0)}patchBox(i){let e=this.pos;this.seek(this.offsets.get(i)),this.writeBox(i),this.seek(e)}measureBox(i){if(i.contents&&!i.children)return this.measureBoxHeader(i)+i.contents.byteLength;{let e=this.measureBoxHeader(i);if(i.contents&&(e+=i.contents.byteLength),i.children)for(let t of i.children)t&&(e+=this.measureBox(t));return e}}};ns=new WeakMap;Xs=new WeakMap;var Ro,us,Ra,ta,Po,dd,qw=class extends _m{constructor(i){super(),Je(this,Po),Je(this,Ro,void 0),Je(this,us,new ArrayBuffer(2**16)),Je(this,Ra,new Uint8Array(I(this,us))),Je(this,ta,0),Gt(this,Ro,i)}write(i){et(this,Po,dd).call(this,this.pos+i.byteLength),I(this,Ra).set(i,this.pos),this.pos+=i.byteLength,Gt(this,ta,Math.max(I(this,ta),this.pos))}finalize(){et(this,Po,dd).call(this,this.pos),I(this,Ro).buffer=I(this,us).slice(0,Math.max(I(this,ta),this.pos))}};Ro=new WeakMap;us=new WeakMap;Ra=new WeakMap;ta=new WeakMap;Po=new WeakSet;dd=function(i){let e=I(this,us).byteLength;for(;e<i;)e*=2;if(e===I(this,us).byteLength)return;let t=new ArrayBuffer(e),n=new Uint8Array(t);n.set(I(this,Ra),0),Gt(this,us,t),Gt(this,Ra,n)};var jw=2**24,Yw=2,da,is,na,Mi,Mn,Go,ud,du,xm,uu,ym,ua,Wo,hu=class extends _m{constructor(i){super(),Je(this,Go),Je(this,du),Je(this,uu),Je(this,ua),Je(this,da,void 0),Je(this,is,[]),Je(this,na,void 0),Je(this,Mi,void 0),Je(this,Mn,[]),Gt(this,da,i),Gt(this,na,i.options?.chunked??!1),Gt(this,Mi,i.options?.chunkSize??jw)}write(i){I(this,is).push({data:i.slice(),start:this.pos}),this.pos+=i.byteLength}flush(){if(I(this,is).length===0)return;let i=[],e=[...I(this,is)].sort((t,n)=>t.start-n.start);i.push({start:e[0].start,size:e[0].data.byteLength});for(let t=1;t<e.length;t++){let n=i[i.length-1],s=e[t];s.start<=n.start+n.size?n.size=Math.max(n.size,s.start+s.data.byteLength-n.start):i.push({start:s.start,size:s.data.byteLength})}for(let t of i){t.data=new Uint8Array(t.size);for(let n of I(this,is))t.start<=n.start&&n.start<t.start+t.size&&t.data.set(n.data,n.start-t.start);I(this,na)?(et(this,Go,ud).call(this,t.data,t.start),et(this,ua,Wo).call(this)):I(this,da).options.onData?.(t.data,t.start)}I(this,is).length=0}finalize(){I(this,na)&&et(this,ua,Wo).call(this,!0)}};da=new WeakMap;is=new WeakMap;na=new WeakMap;Mi=new WeakMap;Mn=new WeakMap;Go=new WeakSet;ud=function(i,e){let t=I(this,Mn).findIndex(o=>o.start<=e&&e<o.start+I(this,Mi));t===-1&&(t=et(this,uu,ym).call(this,e));let n=I(this,Mn)[t],s=e-n.start,r=i.subarray(0,Math.min(I(this,Mi)-s,i.byteLength));n.data.set(r,s);let a={start:s,end:s+r.byteLength};if(et(this,du,xm).call(this,n,a),n.written[0].start===0&&n.written[0].end===I(this,Mi)&&(n.shouldFlush=!0),I(this,Mn).length>Yw){for(let o=0;o<I(this,Mn).length-1;o++)I(this,Mn)[o].shouldFlush=!0;et(this,ua,Wo).call(this)}r.byteLength<i.byteLength&&et(this,Go,ud).call(this,i.subarray(r.byteLength),e+r.byteLength)};du=new WeakSet;xm=function(i,e){let t=0,n=i.written.length-1,s=-1;for(;t<=n;){let r=Math.floor(t+(n-t+1)/2);i.written[r].start<=e.start?(t=r+1,s=r):n=r-1}for(i.written.splice(s+1,0,e),(s===-1||i.written[s].end<e.start)&&s++;s<i.written.length-1&&i.written[s].end>=i.written[s+1].start;)i.written[s].end=Math.max(i.written[s].end,i.written[s+1].end),i.written.splice(s+1,1)};uu=new WeakSet;ym=function(i){let t={start:Math.floor(i/I(this,Mi))*I(this,Mi),data:new Uint8Array(I(this,Mi)),written:[],shouldFlush:!1};return I(this,Mn).push(t),I(this,Mn).sort((n,s)=>n.start-s.start),I(this,Mn).indexOf(t)};ua=new WeakSet;Wo=function(i=!1){for(let e=0;e<I(this,Mn).length;e++){let t=I(this,Mn)[e];if(!(!t.shouldFlush&&!i)){for(let n of t.written)I(this,da).options.onData?.(t.data.subarray(n.start,n.end),t.start+n.start);I(this,Mn).splice(e--,1)}}};var Kw=class extends hu{constructor(i){super(new vm({onData:(e,t)=>i.stream.write({type:"write",data:e,position:t}),chunked:!0,chunkSize:i.options?.chunkSize}))}},hd=1e3,Jw=["avc","hevc","vp9","av1"],Zw=["aac","opus"],Qw=2082844800,eE=["strict","offset","cross-track-offset"],ke,He,Xo,yn,Yt,Ht,Ys,ir,fu,ss,rs,ha,fd,Sm,pd,Mm,pu,bm,md,wm,mu,Em,Lo,gd,Xn,mi,gu,Tm,fa,$o,qo,vu,vr,Da,Io,vd,tE=class{constructor(i){if(Je(this,fd),Je(this,pd),Je(this,pu),Je(this,md),Je(this,mu),Je(this,Lo),Je(this,Xn),Je(this,gu),Je(this,fa),Je(this,qo),Je(this,vr),Je(this,Io),Je(this,ke,void 0),Je(this,He,void 0),Je(this,Xo,void 0),Je(this,yn,void 0),Je(this,Yt,null),Je(this,Ht,null),Je(this,Ys,Math.floor(Date.now()/1e3)+Qw),Je(this,ir,[]),Je(this,fu,1),Je(this,ss,[]),Je(this,rs,[]),Je(this,ha,!1),et(this,fd,Sm).call(this,i),i.video=ca(i.video),i.audio=ca(i.audio),i.fastStart=ca(i.fastStart),this.target=i.target,Gt(this,ke,{firstTimestampBehavior:"strict",...i}),i.target instanceof gm)Gt(this,He,new qw(i.target));else if(i.target instanceof vm)Gt(this,He,new hu(i.target));else if(i.target instanceof $w)Gt(this,He,new Kw(i.target));else throw new Error(`Invalid target: ${i.target}`);et(this,md,wm).call(this),et(this,pd,Mm).call(this)}addVideoChunk(i,e,t,n){if(!(i instanceof EncodedVideoChunk))throw new TypeError("addVideoChunk's first argument (sample) must be of type EncodedVideoChunk.");if(e&&typeof e!="object")throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");if(t!==void 0&&(!Number.isFinite(t)||t<0))throw new TypeError("addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number.");if(n!==void 0&&!Number.isFinite(n))throw new TypeError("addVideoChunk's fourth argument (compositionTimeOffset), when provided, must be a real number.");let s=new Uint8Array(i.byteLength);i.copyTo(s),this.addVideoChunkRaw(s,i.type,t??i.timestamp,i.duration,e,n)}addVideoChunkRaw(i,e,t,n,s,r){if(!(i instanceof Uint8Array))throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");if(e!=="key"&&e!=="delta")throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");if(!Number.isFinite(t)||t<0)throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");if(!Number.isFinite(n)||n<0)throw new TypeError("addVideoChunkRaw's fourth argument (duration) must be a non-negative real number.");if(s&&typeof s!="object")throw new TypeError("addVideoChunkRaw's fifth argument (meta), when provided, must be an object.");if(r!==void 0&&!Number.isFinite(r))throw new TypeError("addVideoChunkRaw's sixth argument (compositionTimeOffset), when provided, must be a real number.");if(et(this,Io,vd).call(this),!I(this,ke).video)throw new Error("No video track declared.");if(typeof I(this,ke).fastStart=="object"&&I(this,Yt).samples.length===I(this,ke).fastStart.expectedVideoChunks)throw new Error(`Cannot add more video chunks than specified in 'fastStart' (${I(this,ke).fastStart.expectedVideoChunks}).`);let a=et(this,Lo,gd).call(this,I(this,Yt),i,e,t,n,s,r);if(I(this,ke).fastStart==="fragmented"&&I(this,Ht)){for(;I(this,rs).length>0&&I(this,rs)[0].decodeTimestamp<=a.decodeTimestamp;){let o=I(this,rs).shift();et(this,Xn,mi).call(this,I(this,Ht),o)}a.decodeTimestamp<=I(this,Ht).lastDecodeTimestamp?et(this,Xn,mi).call(this,I(this,Yt),a):I(this,ss).push(a)}else et(this,Xn,mi).call(this,I(this,Yt),a)}addAudioChunk(i,e,t){if(!(i instanceof EncodedAudioChunk))throw new TypeError("addAudioChunk's first argument (sample) must be of type EncodedAudioChunk.");if(e&&typeof e!="object")throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");if(t!==void 0&&(!Number.isFinite(t)||t<0))throw new TypeError("addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number.");let n=new Uint8Array(i.byteLength);i.copyTo(n),this.addAudioChunkRaw(n,i.type,t??i.timestamp,i.duration,e)}addAudioChunkRaw(i,e,t,n,s){if(!(i instanceof Uint8Array))throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");if(e!=="key"&&e!=="delta")throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");if(!Number.isFinite(t)||t<0)throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");if(!Number.isFinite(n)||n<0)throw new TypeError("addAudioChunkRaw's fourth argument (duration) must be a non-negative real number.");if(s&&typeof s!="object")throw new TypeError("addAudioChunkRaw's fifth argument (meta), when provided, must be an object.");if(et(this,Io,vd).call(this),!I(this,ke).audio)throw new Error("No audio track declared.");if(typeof I(this,ke).fastStart=="object"&&I(this,Ht).samples.length===I(this,ke).fastStart.expectedAudioChunks)throw new Error(`Cannot add more audio chunks than specified in 'fastStart' (${I(this,ke).fastStart.expectedAudioChunks}).`);let r=et(this,Lo,gd).call(this,I(this,Ht),i,e,t,n,s);if(I(this,ke).fastStart==="fragmented"&&I(this,Yt)){for(;I(this,ss).length>0&&I(this,ss)[0].decodeTimestamp<=r.decodeTimestamp;){let a=I(this,ss).shift();et(this,Xn,mi).call(this,I(this,Yt),a)}r.decodeTimestamp<=I(this,Yt).lastDecodeTimestamp?et(this,Xn,mi).call(this,I(this,Ht),r):I(this,rs).push(r)}else et(this,Xn,mi).call(this,I(this,Ht),r)}finalize(){if(I(this,ha))throw new Error("Cannot finalize a muxer more than once.");if(I(this,ke).fastStart==="fragmented"){for(let e of I(this,ss))et(this,Xn,mi).call(this,I(this,Yt),e);for(let e of I(this,rs))et(this,Xn,mi).call(this,I(this,Ht),e);et(this,qo,vu).call(this,!1)}else I(this,Yt)&&et(this,fa,$o).call(this,I(this,Yt)),I(this,Ht)&&et(this,fa,$o).call(this,I(this,Ht));let i=[I(this,Yt),I(this,Ht)].filter(Boolean);if(I(this,ke).fastStart==="in-memory"){let e;for(let n=0;n<2;n++){let s=Co(i,I(this,Ys)),r=I(this,He).measureBox(s);e=I(this,He).measureBox(I(this,yn));let a=I(this,He).pos+r+e;for(let o of I(this,ir)){o.offset=a;for(let{data:l}of o.samples)a+=l.byteLength,e+=l.byteLength}if(a<2**32)break;e>=2**32&&(I(this,yn).largeSize=!0)}let t=Co(i,I(this,Ys));I(this,He).writeBox(t),I(this,yn).size=e,I(this,He).writeBox(I(this,yn));for(let n of I(this,ir))for(let s of n.samples)I(this,He).write(s.data),s.data=null}else if(I(this,ke).fastStart==="fragmented"){let e=I(this,He).pos,t=Bw(i);I(this,He).writeBox(t);let n=I(this,He).pos-e;I(this,He).seek(I(this,He).pos-4),I(this,He).writeU32(n)}else{let e=I(this,He).offsets.get(I(this,yn)),t=I(this,He).pos-e;I(this,yn).size=t,I(this,yn).largeSize=t>=2**32,I(this,He).patchBox(I(this,yn));let n=Co(i,I(this,Ys));if(typeof I(this,ke).fastStart=="object"){I(this,He).seek(I(this,Xo)),I(this,He).writeBox(n);let s=e-I(this,He).pos;I(this,He).writeBox(Qb(s))}else I(this,He).writeBox(n)}et(this,vr,Da).call(this),I(this,He).finalize(),Gt(this,ha,!0)}};ke=new WeakMap;He=new WeakMap;Xo=new WeakMap;yn=new WeakMap;Yt=new WeakMap;Ht=new WeakMap;Ys=new WeakMap;ir=new WeakMap;fu=new WeakMap;ss=new WeakMap;rs=new WeakMap;ha=new WeakMap;fd=new WeakSet;Sm=function(i){if(typeof i!="object")throw new TypeError("The muxer requires an options object to be passed to its constructor.");if(!(i.target instanceof ul))throw new TypeError("The target must be provided and an instance of Target.");if(i.video){if(!Jw.includes(i.video.codec))throw new TypeError(`Unsupported video codec: ${i.video.codec}`);if(!Number.isInteger(i.video.width)||i.video.width<=0)throw new TypeError(`Invalid video width: ${i.video.width}. Must be a positive integer.`);if(!Number.isInteger(i.video.height)||i.video.height<=0)throw new TypeError(`Invalid video height: ${i.video.height}. Must be a positive integer.`);const e=i.video.rotation;if(typeof e=="number"&&![0,90,180,270].includes(e))throw new TypeError(`Invalid video rotation: ${e}. Has to be 0, 90, 180 or 270.`);if(Array.isArray(e)&&(e.length!==9||e.some(t=>typeof t!="number")))throw new TypeError(`Invalid video transformation matrix: ${e.join()}`);if(i.video.frameRate!==void 0&&(!Number.isInteger(i.video.frameRate)||i.video.frameRate<=0))throw new TypeError(`Invalid video frame rate: ${i.video.frameRate}. Must be a positive integer.`)}if(i.audio){if(!Zw.includes(i.audio.codec))throw new TypeError(`Unsupported audio codec: ${i.audio.codec}`);if(!Number.isInteger(i.audio.numberOfChannels)||i.audio.numberOfChannels<=0)throw new TypeError(`Invalid number of audio channels: ${i.audio.numberOfChannels}. Must be a positive integer.`);if(!Number.isInteger(i.audio.sampleRate)||i.audio.sampleRate<=0)throw new TypeError(`Invalid audio sample rate: ${i.audio.sampleRate}. Must be a positive integer.`)}if(i.firstTimestampBehavior&&!eE.includes(i.firstTimestampBehavior))throw new TypeError(`Invalid first timestamp behavior: ${i.firstTimestampBehavior}`);if(typeof i.fastStart=="object"){if(i.video){if(i.fastStart.expectedVideoChunks===void 0)throw new TypeError("'fastStart' is an object but is missing property 'expectedVideoChunks'.");if(!Number.isInteger(i.fastStart.expectedVideoChunks)||i.fastStart.expectedVideoChunks<0)throw new TypeError("'expectedVideoChunks' must be a non-negative integer.")}if(i.audio){if(i.fastStart.expectedAudioChunks===void 0)throw new TypeError("'fastStart' is an object but is missing property 'expectedAudioChunks'.");if(!Number.isInteger(i.fastStart.expectedAudioChunks)||i.fastStart.expectedAudioChunks<0)throw new TypeError("'expectedAudioChunks' must be a non-negative integer.")}}else if(![!1,"in-memory","fragmented"].includes(i.fastStart))throw new TypeError("'fastStart' option must be false, 'in-memory', 'fragmented' or an object.");if(i.minFragmentDuration!==void 0&&(!Number.isFinite(i.minFragmentDuration)||i.minFragmentDuration<0))throw new TypeError("'minFragmentDuration' must be a non-negative number.")};pd=new WeakSet;Mm=function(){if(I(this,He).writeBox(Zb({holdsAvc:I(this,ke).video?.codec==="avc",fragmented:I(this,ke).fastStart==="fragmented"})),Gt(this,Xo,I(this,He).pos),I(this,ke).fastStart==="in-memory")Gt(this,yn,cd(!1));else if(I(this,ke).fastStart!=="fragmented"){if(typeof I(this,ke).fastStart=="object"){let i=et(this,pu,bm).call(this);I(this,He).seek(I(this,He).pos+i)}Gt(this,yn,cd(!0)),I(this,He).writeBox(I(this,yn))}et(this,vr,Da).call(this)};pu=new WeakSet;bm=function(){if(typeof I(this,ke).fastStart!="object")return;let i=0,e=[I(this,ke).fastStart.expectedVideoChunks,I(this,ke).fastStart.expectedAudioChunks];for(let t of e)t&&(i+=8*Math.ceil(2/3*t),i+=4*t,i+=12*Math.ceil(2/3*t),i+=4*t,i+=8*t);return i+=4096,i};md=new WeakSet;wm=function(){if(I(this,ke).video&&Gt(this,Yt,{id:1,info:{type:"video",codec:I(this,ke).video.codec,width:I(this,ke).video.width,height:I(this,ke).video.height,rotation:I(this,ke).video.rotation??0,decoderConfig:null},timescale:I(this,ke).video.frameRate??57600,samples:[],finalizedChunks:[],currentChunk:null,firstDecodeTimestamp:void 0,lastDecodeTimestamp:-1,timeToSampleTable:[],compositionTimeOffsetTable:[],lastTimescaleUnits:null,lastSample:null,compactlyCodedChunkTable:[]}),I(this,ke).audio&&(Gt(this,Ht,{id:I(this,ke).video?2:1,info:{type:"audio",codec:I(this,ke).audio.codec,numberOfChannels:I(this,ke).audio.numberOfChannels,sampleRate:I(this,ke).audio.sampleRate,decoderConfig:null},timescale:I(this,ke).audio.sampleRate,samples:[],finalizedChunks:[],currentChunk:null,firstDecodeTimestamp:void 0,lastDecodeTimestamp:-1,timeToSampleTable:[],compositionTimeOffsetTable:[],lastTimescaleUnits:null,lastSample:null,compactlyCodedChunkTable:[]}),I(this,ke).audio.codec==="aac")){let i=et(this,mu,Em).call(this,2,I(this,ke).audio.sampleRate,I(this,ke).audio.numberOfChannels);I(this,Ht).info.decoderConfig={codec:I(this,ke).audio.codec,description:i,numberOfChannels:I(this,ke).audio.numberOfChannels,sampleRate:I(this,ke).audio.sampleRate}}};mu=new WeakSet;Em=function(i,e,t){let s=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350].indexOf(e),r=t,a="";a+=i.toString(2).padStart(5,"0"),a+=s.toString(2).padStart(4,"0"),s===15&&(a+=e.toString(2).padStart(24,"0")),a+=r.toString(2).padStart(4,"0");let o=Math.ceil(a.length/8)*8;a=a.padEnd(o,"0");let l=new Uint8Array(a.length/8);for(let c=0;c<a.length;c+=8)l[c/8]=parseInt(a.slice(c,c+8),2);return l};Lo=new WeakSet;gd=function(i,e,t,n,s,r,a){let o=n/1e6,l=(n-(a??0))/1e6,c=s/1e6,d=et(this,gu,Tm).call(this,o,l,i);return o=d.presentationTimestamp,l=d.decodeTimestamp,r?.decoderConfig&&(i.info.decoderConfig===null?i.info.decoderConfig=r.decoderConfig:Object.assign(i.info.decoderConfig,r.decoderConfig)),{presentationTimestamp:o,decodeTimestamp:l,duration:c,data:e,size:e.byteLength,type:t,timescaleUnitsToNextSample:Yn(c,i.timescale)}};Xn=new WeakSet;mi=function(i,e){I(this,ke).fastStart!=="fragmented"&&i.samples.push(e);const t=Yn(e.presentationTimestamp-e.decodeTimestamp,i.timescale);if(i.lastTimescaleUnits!==null){let s=Yn(e.decodeTimestamp,i.timescale,!1),r=Math.round(s-i.lastTimescaleUnits);if(i.lastTimescaleUnits+=r,i.lastSample.timescaleUnitsToNextSample=r,I(this,ke).fastStart!=="fragmented"){let a=Vo(i.timeToSampleTable);a.sampleCount===1?(a.sampleDelta=r,a.sampleCount++):a.sampleDelta===r?a.sampleCount++:(a.sampleCount--,i.timeToSampleTable.push({sampleCount:2,sampleDelta:r}));const o=Vo(i.compositionTimeOffsetTable);o.sampleCompositionTimeOffset===t?o.sampleCount++:i.compositionTimeOffsetTable.push({sampleCount:1,sampleCompositionTimeOffset:t})}}else i.lastTimescaleUnits=0,I(this,ke).fastStart!=="fragmented"&&(i.timeToSampleTable.push({sampleCount:1,sampleDelta:Yn(e.duration,i.timescale)}),i.compositionTimeOffsetTable.push({sampleCount:1,sampleCompositionTimeOffset:t}));i.lastSample=e;let n=!1;if(!i.currentChunk)n=!0;else{let s=e.presentationTimestamp-i.currentChunk.startTimestamp;if(I(this,ke).fastStart==="fragmented"){let r=I(this,Yt)??I(this,Ht);const a=I(this,ke).minFragmentDuration??1;i===r&&e.type==="key"&&s>=a&&(n=!0,et(this,qo,vu).call(this))}else n=s>=.5}n&&(i.currentChunk&&et(this,fa,$o).call(this,i),i.currentChunk={startTimestamp:e.presentationTimestamp,samples:[]}),i.currentChunk.samples.push(e)};gu=new WeakSet;Tm=function(i,e,t){const n=I(this,ke).firstTimestampBehavior==="strict",s=t.lastDecodeTimestamp===-1;if(n&&s&&e!==0)throw new Error(`The first chunk for your media track must have a timestamp of 0 (received DTS=${e}).Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of thedocument, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
`);if(I(this,ke).firstTimestampBehavior==="offset"||I(this,ke).firstTimestampBehavior==="cross-track-offset"){t.firstDecodeTimestamp===void 0&&(t.firstDecodeTimestamp=e);let a;I(this,ke).firstTimestampBehavior==="offset"?a=t.firstDecodeTimestamp:a=Math.min(I(this,Yt)?.firstDecodeTimestamp??1/0,I(this,Ht)?.firstDecodeTimestamp??1/0),e-=a,i-=a}if(e<t.lastDecodeTimestamp)throw new Error(`Timestamps must be monotonically increasing (DTS went from ${t.lastDecodeTimestamp*1e6} to ${e*1e6}).`);return t.lastDecodeTimestamp=e,{presentationTimestamp:i,decodeTimestamp:e}};fa=new WeakSet;$o=function(i){if(I(this,ke).fastStart==="fragmented")throw new Error("Can't finalize individual chunks if 'fastStart' is set to 'fragmented'.");if(i.currentChunk){if(i.finalizedChunks.push(i.currentChunk),I(this,ir).push(i.currentChunk),(i.compactlyCodedChunkTable.length===0||Vo(i.compactlyCodedChunkTable).samplesPerChunk!==i.currentChunk.samples.length)&&i.compactlyCodedChunkTable.push({firstChunk:i.finalizedChunks.length,samplesPerChunk:i.currentChunk.samples.length}),I(this,ke).fastStart==="in-memory"){i.currentChunk.offset=0;return}i.currentChunk.offset=I(this,He).pos;for(let e of i.currentChunk.samples)I(this,He).write(e.data),e.data=null;et(this,vr,Da).call(this)}};qo=new WeakSet;vu=function(i=!0){if(I(this,ke).fastStart!=="fragmented")throw new Error("Can't finalize a fragment unless 'fastStart' is set to 'fragmented'.");let e=[I(this,Yt),I(this,Ht)].filter(o=>o&&o.currentChunk);if(e.length===0)return;let t=Yb(this,fu)._++;if(t===1){let o=Co(e,I(this,Ys),!0);I(this,He).writeBox(o)}let n=I(this,He).pos,s=wf(t,e);I(this,He).writeBox(s);{let o=cd(!1),l=0;for(let d of e)for(let u of d.currentChunk.samples)l+=u.size;let c=I(this,He).measureBox(o)+l;c>=2**32&&(o.largeSize=!0,c=I(this,He).measureBox(o)+l),o.size=c,I(this,He).writeBox(o)}for(let o of e){o.currentChunk.offset=I(this,He).pos,o.currentChunk.moofOffset=n;for(let l of o.currentChunk.samples)I(this,He).write(l.data),l.data=null}let r=I(this,He).pos;I(this,He).seek(I(this,He).offsets.get(s));let a=wf(t,e);I(this,He).writeBox(a),I(this,He).seek(r);for(let o of e)o.finalizedChunks.push(o.currentChunk),I(this,ir).push(o.currentChunk),o.currentChunk=null;i&&et(this,vr,Da).call(this)};vr=new WeakSet;Da=function(){I(this,He)instanceof hu&&I(this,He).flush()};Io=new WeakSet;vd=function(){if(I(this,ha))throw new Error("Cannot add new video or audio chunks after the file has been finalized.")};function nE(){return typeof VideoEncoder<"u"&&typeof VideoFrame<"u"}const iE=["avc1.640034","avc1.640033","avc1.640032","avc1.64002a","avc1.640028","avc1.4d0028","avc1.42E028"],sE=["prefer-hardware","no-preference","prefer-software"];async function Am(i,e,t,n){for(const s of sE)for(const r of iE){const a={codec:r,width:i,height:e,bitrate:n,framerate:t,hardwareAcceleration:s,latencyMode:"quality",avc:{format:"avc"}};try{const o=await VideoEncoder.isConfigSupported(a);if(o.supported)return{...o.config||a,__hw:s}}catch{}}return null}async function rE(i,e,t){if(!nE())return!1;const n=Math.min(24e6,Math.max(8e6,Math.round(i*e*t*.16)));return!!await Am(i,e,t,n)}async function aE(){if(!Cm())return null;for(const[i,e]of[[{codec:"mp4a.40.2",sampleRate:48e3,numberOfChannels:1,bitrate:128e3},"aac"],[{codec:"opus",sampleRate:48e3,numberOfChannels:1,bitrate:96e3},"opus"]])try{if((await AudioEncoder.isConfigSupported(i)).supported)return e}catch{}return null}function Cm(){return typeof AudioEncoder<"u"&&typeof AudioData<"u"}function oE({clips:i,duration:e,sampleRate:t,gain:n=1}){const s=Math.ceil(e*t),r=new Float32Array(s);for(const a of i){const o=a.buffer,l=o.numberOfChannels,c=o.sampleRate/t,d=Math.round(a.start*t),u=[];for(let f=0;f<l;f++)u.push(o.getChannelData(f));const h=Math.floor(o.length/c);for(let f=0;f<h;f++){const g=d+f;if(g>=s)break;if(g<0)continue;const v=f*c,p=Math.floor(v),m=v-p;let y=0;for(let _=0;_<l;_++){const S=u[_],R=S[p]||0,A=S[Math.min(p+1,S.length-1)]||0;y+=R*(1-m)+A*m}r[g]+=y/l*n}}for(let a=0;a<s;a++){const o=r[a];r[a]=o>1?1:o<-1?-1:o}return r}async function _u({canvas:i,width:e,height:t,fps:n,duration:s,drawFrame:r,onProgress:a,audio:o}){const l=Math.round(n*s),c=Math.min(24e6,Math.max(8e6,Math.round(e*t*n*.16))),d=await Am(e,t,n,c);if(!d)throw new Error("este navegador não tem codificador H.264; use WebM");let u=null,h="aac";const f=o&&o.sampleRate||48e3,g=o&&o.gain!=null?o.gain:1;if(o&&o.clips&&o.clips.length&&Cm())for(const[S,R]of[[{codec:"mp4a.40.2",sampleRate:f,numberOfChannels:1,bitrate:128e3},"aac"],[{codec:"opus",sampleRate:f,numberOfChannels:1,bitrate:96e3},"opus"]])try{const A=await AudioEncoder.isConfigSupported(S);if(A.supported){u=A.config||S,h=R;break}}catch{}const v=new tE({target:new gm,video:{codec:"avc",width:e,height:t,frameRate:n},...u?{audio:{codec:h,sampleRate:f,numberOfChannels:1}}:{},fastStart:"in-memory"});if(u){const S=oE({clips:o.clips,duration:s,sampleRate:f,gain:g});let R=null;const A=new AudioEncoder({output:(D,Y)=>v.addAudioChunk(D,Y),error:D=>{R=D}});A.configure(u);const E=1024;for(let D=0;D<S.length;D+=E){if(R)throw R;const Y=Math.min(E,S.length-D),x=new Float32Array(Y);x.set(S.subarray(D,D+Y));const b=new AudioData({format:"f32-planar",sampleRate:f,numberOfFrames:Y,numberOfChannels:1,timestamp:Math.round(D/f*1e6),data:x});A.encode(b),b.close(),A.encodeQueueSize>24&&await new Promise(B=>setTimeout(B,0))}await A.flush(),A.close()}let p=null;const m=new VideoEncoder({output:(S,R)=>v.addVideoChunk(S,R),error:S=>{p=S}});m.configure(d);const y=1e6/n;for(let S=0;S<l;S++){if(p)throw p;await r(S/l);const R=new VideoFrame(i,{timestamp:Math.round(S*y),duration:Math.round(y)});m.encode(R,{keyFrame:S%(n*2)===0}),R.close(),m.encodeQueueSize>10||S%10===0?await new Promise(A=>setTimeout(A,0)):await Promise.resolve(),a((S+1)/l)}return await m.flush(),m.close(),v.finalize(),{blob:new Blob([v.target.buffer],{type:"video/mp4"}),hasAudio:!!u,audioCodec:u?h:null}}async function lE({canvas:i,fps:e,duration:t,drawFrame:n,onProgress:s}){if(typeof MediaRecorder>"u")throw new Error("gravação de vídeo indisponível");const r=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm",a=i.captureStream(e),o=new MediaRecorder(a,{mimeType:r,videoBitsPerSecond:12e6}),l=[];o.ondataavailable=h=>{h.data.size&&l.push(h.data)};const c=new Promise(h=>o.onstop=h);o.start();const d=Math.round(e*t),u=performance.now();for(let h=0;h<d;h++){n(h/d),s((h+1)/d);const f=u+(h+1)*1e3/e;await new Promise(g=>setTimeout(g,Math.max(0,f-performance.now())))}return o.stop(),await c,new Blob(l,{type:r})}const jt="./",re={project:"pocos",width:1080,height:1920,fps:30,duration:15,exposure:1.55,zoom:1,flyTo:null,showMining:!0,showMarkers:!0,onlyRare:!1,narration:!0,subtitles:!0},jo=(i,e,t)=>Math.min(Math.max(i,e),t),Yr=(i,e,t)=>i+(e-i)*t,Lt=(i,e,t)=>{const n=jo((t-i)/(e-i),0,1);return n*n*(3-2*n)},cE=(i,e,t)=>{const n=jo((t-i)/(e-i),0,1);return n*n*n*(n*(n*6-15)+10)};function Ef(i,e,t){const n=String(e||"").split(/\s+/).filter(Boolean),s=[];let r="";for(const a of n){const o=r?r+" "+a:a;i.measureText(o).width>t&&r?(s.push(r),r=a):r=o}return r&&s.push(r),s}function dE(i=64){const e=document.createElement("canvas");e.width=e.height=i;const t=e.getContext("2d"),n=i/2,s=t.createRadialGradient(n,n,0,n,n,n);s.addColorStop(0,"rgba(255,255,255,1)"),s.addColorStop(.4,"rgba(255,255,255,0.95)"),s.addColorStop(.55,"rgba(255,150,50,0.6)"),s.addColorStop(1,"rgba(255,150,50,0)"),t.fillStyle=s,t.fillRect(0,0,i,i);const r=new al(e);return r.colorSpace=Cn,r}class uE{constructor(e){this.canvas=e,this.renderer=new wS({canvas:e,antialias:!1,preserveDrawingBuffer:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(1),this.renderer.outputColorSpace=Xt,this.renderer.setClearColor(0,1),this.scene=new ES,this.scene.add(new CM(16777215,2.2));const t=new id(16773336,2.6);t.position.set(.38,.6,-.52).normalize().multiplyScalar(1e4),this.scene.add(t),this.fillLight=new id(16771535,1.4),this.scene.add(this.fillLight),this.signs=new Map,this.camera=new on(45,9/16,20,9e5),this.wide=null,this.city=null,this.citySlug=null,this.project=$t(re.project),this.anm=null,this.anmSlug=null,this._v=new P,this._v2=new P,this.gpu="?";try{const n=this.renderer.getContext(),s=n.getExtension("WEBGL_debug_renderer_info");this.gpu=s?n.getParameter(s.UNMASKED_RENDERER_WEBGL):"WebGL"}catch{}}resize(e,t){this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()}async loadWide(e){if(this.wide)return;e("carregando relevo e satélite da caldeira…");const t=await pf(jt,"data/wide",e),n=mf(t,{seg:512,exag:2,fade:[44e3,58e3],ring:.95});n.mesh.renderOrder=1,n.mat.uniforms.ringC.value.set(0,0),n.mat.uniforms.ringR.value=Nt.ringKm*1e3/2,this.wide=n,this.scene.add(n.mesh),this.wideCentreH=Ws(n.heights,n.grid,.5,.5)*2;const s=[];for(const o of Sn){const l=Wr(o.lat,o.lon,Nt.lat,Nt.lon),c=this.wide&&this.wide.sizeM||12e4,d=(l.x+c/2)/c,u=(l.z+c/2)/c,h=Ws(n.heights,n.grid,d,u)*2;s.push(l.x,h+120,l.z)}const r=new nn;r.setAttribute("position",new Wt(s,3));const a=new Kd({size:14,sizeAttenuation:!1,map:dE(),transparent:!0,depthTest:!1,depthWrite:!1,color:16777215,opacity:.95});this.points=new zp(r,a),this.points.renderOrder=5,this.points.frustumCulled=!1,this.scene.add(this.points)}async loadPoi(e){if(this.poiSlug!==e)try{this.pois=await(await fetch(`${jt}data/poi/${e}.json`)).json(),this.poiSlug=e}catch{this.pois=null,this.poiSlug=null}}async loadAnm(e){if(!e){this.anm=null,this.anmSlug=null;return}if(this.anmSlug!==e)try{this.anm=await(await fetch(`${jt}data/anm/${e}.json`)).json(),this.anmSlug=e}catch{this.anm=null,this.anmSlug=null}}async setProject(e,t){if(this.project=e,this.tour=Aa(e,{mining:re.showMining!==!1}),this.active=null,await this.loadWide(t),await this.loadAnm(e.anm),await this.loadPoi(e.city),this.citySlug!==e.city){t("carregando relevo e satélite da cidade…");let n=null;try{n=await pf(jt,`data/city/${e.city}`,t)}catch{n=null}if(!n){this.citySlug=e.city,t("pronto (sem o relevo detalhado desta cidade nesta cópia)");return}this.city&&(this.scene.remove(this.city.mesh),this.city.mesh.geometry.dispose(),this.city.mat.dispose());const s=mf(n,{seg:768,exag:2,fade:[9600,11900],ring:0});s.mesh.renderOrder=2,this.city=s,this.scene.add(s.mesh);const r=Sn.find(o=>o.slug===e.city)||Sn[0],a=Wr(r.lat,r.lon,Nt.lat,Nt.lon);this.cityPos=a,s.mesh.position.set(a.x,0,a.z),s.mat.uniforms.fadeC.value.set(a.x,a.z),this.cityCentreH=Ws(s.heights,s.grid,.5,.5)*2,this.citySlug=e.city}if(this.rings){this.scene.remove(this.rings);for(const n of this.rings.children)n.geometry.dispose(),n.material.dispose();this.rings=null}await this.loadHeroRings(),await this.loadTerritories(),await this.loadPatches(),await this.loadIcons(),await this.loadStills(),await this.loadModels(e),this.buildPins(e),this.updateScene(0)}async loadModels(e){this.modelGroup&&(this.scene.remove(this.modelGroup),this.modelGroup.traverse(r=>{r.geometry&&r.geometry.dispose(),r.material&&(r.material.map&&r.material.map.dispose(),r.material.dispose())}),this.modelGroup=null),this.modelGroup=new ln,this.scene.add(this.modelGroup),this.landmarks=[],this.modelNames=new Set;let t=null;try{t=await(await fetch(`${jt}data/models/index.json`)).json()}catch{t=null}const n=t&&t.models||[],s=e&&e.markers||[];this.gltf||(this.gltf=new pb);for(const r of n){const a=s.find(c=>c.name===r.marker),o=(a&&a.lat)??r.lat,l=(a&&a.lon)??r.lon;if(!(o==null||l==null))try{if(r.glb){const d=(await this.gltf.loadAsync(`${jt}data/models/${r.glb}`)).scene,u=new ti().setFromObject(d),h=new P;u.getSize(h);const g=1/(h.y||1);d.scale.setScalar(g),d.position.y=-u.min.y*g;const v=new ln;v.add(d),this.spawnLandmark({lat:o,lon:l,obj:v,kk:r.k,rotY:r.rotY}),this.modelNames.add(r.marker||r.id)}else if(r.image){const c=await new nd().loadAsync(`${jt}data/models/${r.image}`);c.colorSpace=Ot;const d=new Kc({map:c,transparent:!0,depthWrite:!1,depthTest:!1,fog:!1});if(!this.haloTex)try{this.haloTex=await new nd().loadAsync(`${jt}data/models/halo.png`)}catch{this.haloTex=null}if(this.haloTex&&r.halo){const h=new Kc({map:this.haloTex,transparent:!0,depthWrite:!1,depthTest:!1,fog:!1,opacity:.5}),f=new Hh(h);f.renderOrder=6,this.spawnLandmark({lat:o,lon:l,obj:f,kk:(r.k||.055)*1.12,sprite:!0,aspect:1,halo:!0})}const u=new Hh(d);u.renderOrder=7,this.spawnLandmark({lat:o,lon:l,obj:u,kk:r.k,sprite:!0,aspect:(c.image.width||1)/(c.image.height||1)}),this.modelNames.add(r.marker||r.id)}}catch{}}}spawnLandmark({lat:e,lon:t,obj:n,kk:s,rotY:r=0,sprite:a=!1,aspect:o=1}){const l=this.worldOf(e,t,0);return n.userData={anchor:new P(l.x,l.y,l.z),k:s||.055,rotY:r,sprite:a,aspect:o},this.modelGroup.add(n),this.landmarks.push(n),n}buildPins(e){if(this.pins){this.scene.remove(this.pins);for(const a of this.pins.children)for(const o of a.children)o.geometry.dispose(),o.material.dispose();this.pins=null}const t=e&&e.markers||[],n=this.modelNames||new Set,s=t.filter(a=>a&&!n.has(a.name));if(!s.length)return;const r=new ln;for(const a of s){const o=this.worldOf(a.lat,a.lon,0),l=new ln,c=new yi({color:16742938,transparent:!0,opacity:.92,depthWrite:!1,fog:!1}),d=new Mt(new ol(.17,1,12,1,!0),c);d.rotation.x=Math.PI,d.position.y=.5;const u=new Mt(new tu(.22,14,10),c);u.position.y=1.06,l.add(d,u),l.renderOrder=6,l.userData={anchor:new P(o.x,o.y,o.z),mat:c,name:a.name},r.add(l)}this.pins=r,this.scene.add(r)}worldOf(e,t,n=0){const s=Wr(e,t,Nt.lat,Nt.lon);let r;const a=this.cityPos||{x:0,z:0},o=s.x-a.x,l=s.z-a.z;if(this.city&&Math.abs(o)<11e3&&Math.abs(l)<11e3){const c=(o+12e3)/24e3,d=(l+12e3)/24e3;r=Ws(this.city.heights,this.city.grid,c,d)*2}else{const c=(s.x+6e4)/12e4,d=(s.z+6e4)/12e4;r=Ws(this.wide.heights,this.wide.grid,c,d)*2}return{x:s.x,y:r+n,z:s.z}}projectPoint(e,t,n=0){const s=this.worldOf(e,t,n);return this._v.set(s.x,s.y,s.z).project(this.camera),this._v.z>1?null:{x:(this._v.x*.5+.5)*this.width,y:(-this._v.y*.5+.5)*this.height}}updateScene(e){if(!this.wide)return;const t=this.tour||Aa(this.project,{mining:re.showMining!==!1}),n=e*t.total,s=em(t,n),r=Lt(0,1,jo(s.e,0,1)),a=re.zoom||1,o=Math.exp(Yr(Math.log(s.a.alt),Math.log(s.b.alt),r)),l=Math.max(260,o*a),c=Yr(s.a.k,s.b.k,r),d=s.a.bearing+s.a.spin,h=((s.b.bearing+s.b.spin-d)%360+540)%360-180,f=(d+h*r)*Math.PI/180,g=this.worldOf(s.a.lat,s.a.lon,s.a.lift||0),v=this.worldOf(s.b.lat,s.b.lon,s.b.lift||0),p=cE(0,1,jo(s.e,0,1));let m=Yr(g.x,v.x,p),y=Yr(g.y,v.y,p),_=Yr(g.z,v.z,p),S=c,R=f,A=l;const E=this.editCam;if(E){const G=this.worldOf(E.lat,E.lon,0);m=G.x,y=G.y,_=G.z,A=Math.max(260,E.alt),S=E.k==null?.85:E.k,R=E.bearing*Math.PI/180}const D=A*S;this.camera.position.set(m+Math.sin(R)*D,y+A,_+Math.cos(R)*D),this.camera.lookAt(m,y,_),this.camera.updateMatrixWorld();const Y=.45/Math.max(A,3e3),x=1+.22*(1-Lt(6e3,16e3,A));this.wide.mat.uniforms.fogDensity.value=Y,this.wide.mat.uniforms.exposure.value=re.exposure*x;const b=!!(this.active&&this.active.stop&&this.active.stop.id==="territorio");this.wide.mat.uniforms.fadeStart.value=b?7e4:45e3,this.wide.mat.uniforms.fadeEnd.value=b?74e3:58e3;const B=b?0:Lt(13e3,26e3,A);if(this.wide.mat.uniforms.ringStrength.value=0,this.rings)for(const G of this.rings.children)G.material.opacity=.95*B;const z=1-Lt(12e3,3e4,A);if(this.city&&(this.city.mat.uniforms.fogDensity.value=Y,this.city.mat.uniforms.exposure.value=re.exposure*x,this.city.mat.uniforms.alphaMul.value=z,this.city.mesh.visible=z>.002),this.points&&(this.points.material.opacity=.95*B),this.patches){const G=1-Lt(6e3,8e3,A);{let L=null,H=1/0;for(const U of this.patches.children){const W=U.userData;if(!W||!W.patchCentre||!W.patchDate)continue;const K=Math.hypot(W.patchCentre.x-m,W.patchCentre.z-_);K<=(W.patchRadius||3e3)&&(!L||!L._inside||K<H)?(L=W,H=K,L._inside=!0):!L&&K<H&&K<(W.patchRadius||3e3)+900&&(L=W,H=K)}this.patchCredit=L&&L.patchDate&&this.patchCreditTpl?this.patchCreditTpl.replace("{date}",L.patchDate):""}this.patchAlpha=G;for(const L of this.patches.children)L.material.uniforms.alphaMul.value=G,L.material.uniforms.exposure.value=re.exposure*x,L.material.uniforms.fogDensity.value=Y,L.visible=G>.01}if(this.lastAlt=A,this.updateSigns(A),this.landmarks){const G=this.camera.position;for(const L of this.landmarks){const H=G.distanceTo(L.userData.anchor),U=Math.max(80,H*L.userData.k);L.userData.sprite?(L.scale.set(U*L.userData.aspect,U,1),L.position.copy(L.userData.anchor),L.position.y+=U*.5,L.material&&(L.material.opacity=1-Lt(4e4,7e4,A))):(L.scale.setScalar(U),L.position.copy(L.userData.anchor),L.rotation.y=L.userData.rotY);const W=this.worldToScreen(L.userData.anchor),K=300*(this.width/1080);L.visible=A<7e4&&!(W&&W.y<K)}this.separateLandmarks()}if(this.pins){const G=this.camera.position,L=this._keptMarkerNames;for(const U of this.pins.children){const W=G.distanceTo(U.userData.anchor),K=Math.max(40,W*.032);U.scale.set(K,K,K),U.position.copy(U.userData.anchor);const q=1-Lt(34e3,62e3,A);U.userData.mat.opacity=.92*q,U.visible=q>.02&&(!L||L.has(U.userData.name))}const H=this.landmarkRects();if(H.length)for(const U of this.pins.children){if(!U.visible)continue;const W=this.worldToScreen(U.userData.anchor);if(!W)continue;H.some(q=>W.x>q.x-8&&W.x<q.x+q.w+8&&W.y>q.y-8&&W.y<q.y+q.h+8)&&(U.visible=!1)}}const N=t.stops[s.stopIndex]||t.stops[0];this.active={stop:N,index:s.stopIndex,kind:s.kind,local:s.kind==="open"?s.e:s.stopLocal,hold:s.hold||0,sec:n,total:t.total,firstEnd:t.starts[0]+Tr(t.stops[0])},this.highlightProcess=N&&N.process?N.process:null}async loadPatches(){const e=Sn.find(n=>n.slug===re.project)||Sn[0],t=`${e.slug}`;if(!(this.patches&&this.patchKey===t)){this.patches&&(this.scene.remove(this.patches),this.patches=null);try{const n=await(await fetch(`${jt}data/cbers/index.json?t=${Date.now()}`)).json();this.patchCredit=n.credit||"";const s=new ln,r=n.patches.map(o=>{const[l,c,d,u]=o.bbox;return{p:o,dKm:Math.hypot(((l+d)/2-e.lat)*111,((c+u)/2-e.lon)*103)}}).filter(o=>o.dKm<12).sort((o,l)=>o.dKm-l.dKm).slice(0,4);{const o=$t(re.project),l=o&&o.stops||[],c=(u,h,f)=>{const[g,v,p,m]=u.bbox;return Math.hypot(((g+p)/2-h)*111,((v+m)/2-f)*103)},d=new Set(r.map(u=>u.p.file));for(const u of l){if(!u||u.lat==null)continue;const h=n.patches.map(f=>({p:f,dKm:c(f,u.lat,u.lon)})).sort((f,g)=>f.dKm-g.dKm)[0];h&&h.dKm<6&&!d.has(h.p.file)&&(d.add(h.p.file),r.push(h))}}const a=r.length?r.map(o=>o.p):[n.patches.map(o=>{const[l,c,d,u]=o.bbox;return{p:o,dKm:Math.hypot(((l+d)/2-e.lat)*111,((c+u)/2-e.lon)*103)}}).sort((o,l)=>o.dKm-l.dKm)[0]?.p].filter(Boolean);this.patchCreditTpl=n.credit||"";for(const o of a){const l=await new Promise((y,_)=>{const S=new Image;S.onload=()=>y(S),S.onerror=()=>_(new Error(o.file)),S.src=`${jt}data/cbers/${o.file}?v=${o.v||1}`}),[c,d,u,h]=o.bbox,f=Wr((u+c)/2,(h+d)/2,Nt.lat,Nt.lon);let g=null;try{const y=this.city,_=y&&y.mesh.material.uniforms.map.value.image;if(_&&y.sizeM){const S=y.sizeM,R=Wr((u+c)/2,(h+d)/2,Nt.lat,Nt.lon),A=R.x-(this.cityPos?this.cityPos.x:0),E=R.z-(this.cityPos?this.cityPos.z:0),D=(A+S/2)/S,Y=(E+S/2)/S,x=Math.round(D*_.width),b=Math.round(Y*_.height),B=Math.max(24,Math.round(Math.max(h-d,u-c)/(S/111320)*_.width*.5)),z=(H,U,W,K)=>{const q=Math.max(0,Math.min(_.width-2,Math.round(H))),te=Math.max(0,Math.min(_.height-2,Math.round(U)));return[q,te,Math.max(2,Math.min(_.width-q,Math.round(W))),Math.max(2,Math.min(_.height-te,Math.round(K)))]},N=Math.max(6,Math.round(B*.18)),L=[z(x-B,b-B-N*1.4,B*2,N),z(x-B,b+B+N*.4,B*2,N),z(x-B-N*1.4,b-B,N,B*2),z(x+B+N*.4,b-B,N,B*2)].map(H=>im(_,H[0],H[1],H[2],H[3]));g={mean:[0,1,2].map(H=>L.reduce((U,W)=>U+W.mean[H],0)/L.length),std:[0,1,2].map(H=>L.reduce((U,W)=>U+W.std[H],0)/L.length)}}}catch{g=null}const v=g?QM(l,g,{sharpen:.75,sat:1.05}):l;let p=null;if(o.alpha)try{p=await new Promise((y,_)=>{const S=new Image;S.onload=()=>y(S),S.onerror=()=>_(new Error(o.alpha)),S.src=`${jt}data/cbers/${o.alpha}`})}catch{p=null}const m=ZM({img:v,alphaImg:p,bbox:o.bbox,seg:180,worldY:(y,_)=>this.worldOf(y,_,0).y,centre:f,credit:o.credit});m.mesh.userData.patchDate=o.date||"",m.mesh.userData.patchCentre=f,m.mesh.userData.patchRadius=Math.hypot((u-c)*111320,(h-d)*103e3)/2,s.add(m.mesh)}this.patches=s,this.patchKey=t,this.scene.add(s)}catch{this.patches=null}}}async loadIcons(){if(!this.icons)try{const e=await(await fetch(`${jt}data/icons.json`)).json();this.icons={};for(const[t,n]of Object.entries(e))this.icons[t]=n.paths.map(s=>new Path2D(s))}catch{this.icons={}}}glyph(e,t,n,s,r,a){const o=this.icons&&this.icons[t];if(!o)return!1;e.save(),e.translate(n-r/2,s-r/2),e.scale(r/24,r/24),e.strokeStyle=a,e.lineWidth=2.1,e.lineCap="round",e.lineJoin="round";for(const l of o)e.stroke(l);return e.restore(),!0}async loadStills(){this.stills={}}drawInsert(e,t,n,s,r,a=1){const o=t&&t.img;if(!o||!o.width)return 0;const l=Math.min(s/1080,r/1500),c=Lt(0,1,Math.min(1,Math.max(0,n))),d=(t.zoom0??1)+((t.zoom1??1.06)-(t.zoom0??1))*c,u=(t.x0??.5)+((t.x1??.5)-(t.x0??.5))*c,h=(t.y0??.5)+((t.y1??.5)-(t.y0??.5))*c,f=Math.max(s/o.width,r/o.height)*d,g=o.width*f,v=o.height*f;let p=s/2-u*g,m=r/2-h*v;p=Math.min(0,Math.max(s-g,p)),m=Math.min(0,Math.max(r-v,m));const y=t.barH||29,_=t.barY??o.height-y,S=o.width*(t.barFrac||.19),R=y*(s/S);return e.save(),e.globalAlpha=a,e.drawImage(o,p,m,g,v),e.fillStyle="#ececec",e.fillRect(0,r-R,s,R),e.drawImage(o,0,_,S,y,0,r-R,s,R),e.font=`400 ${20*l}px ${it.font}`,e.fillStyle="rgba(90,90,90,0.92)",e.textAlign="right",e.fillText(t.label||"Google Earth",s-34*l,r-R/2+7*l),e.textAlign="left",e.restore(),R}async loadTerritories(){if(this.territoryData===void 0)try{const e=await fetch(`${jt}data/territories.geojson`);if(!e.ok)throw new Error("sem divisas");const t=await e.json();this.territoryData=(t.features||[]).map(n=>{const s=(n.geometry.type==="Polygon"?[n.geometry.coordinates]:n.geometry.coordinates).map(v=>v[0]),r=s[0]||[],a=r.map(v=>v[1]),o=r.map(v=>v[0]),l=(Math.min(...a)+Math.max(...a))/2,c=(Math.max(...o)-Math.min(...o))*111.32*Math.cos(l*Math.PI/180),d=(Math.max(...a)-Math.min(...a))*110.574,u=c>d?90:0,h=u?c:d,f=u?d:c,g=Math.round(Math.min(95e3,Math.max(12e3,Math.max(h/.8,f/.45)*1.1*1e3)));return{name:n.properties.name,slug:n.properties.slug,rings:s,centre:[l,(Math.min(...o)+Math.max(...o))/2],alt:g,bearing:u,kmW:c,kmH:d}});try{const n=await(await fetch(`${jt}data/territories-fit.json`)).json();for(const s of this.territoryData)n[s.slug]&&(s.alt=n[s.slug])}catch{}YM(this.territoryData),typeof window<"u"&&window.__rebuildTour&&window.__rebuildTour()}catch{this.territoryData=null}}updateSigns(e){this.signs||(this.signs=new Map);const t=this.project&&this.project.inserts||[],n=new Map;for(const r of t)r.kind==="sign3d"&&n.set(r.id,r);for(const[r,a]of this.signs)n.has(r)||(this.scene.remove(a),this.signs.delete(r));const s=Math.max(300,e||this.lastAlt||6e3);for(const[r,a]of n){let o=this.signs.get(r);const l=JSON.stringify([a.variant,a.text,a.sub,a.red,a.font,a.wood,a.size]);if(o&&o.userData.signSig!==l&&(this.scene.remove(o),this.signs.delete(r),o=null),!o){try{o=lb(a.variant||"plank",a)}catch{continue}o.traverse(v=>{v.isMesh&&(v.renderOrder=3,v.frustumCulled=!1)}),o.userData.signSig=l,this.scene.add(o),this.signs.set(r,o)}const c=this.worldOf(a.lat,a.lon,0);o.position.set(c.x,c.y,c.z);const d=a.variant==="arrow"?1.45:a.variant==="panel"?1.15:1,u=s*.072*d*(Number(a.size)||1);o.scale.setScalar(u),o.rotation.y=Math.atan2(this.camera.position.x-c.x,this.camera.position.z-c.z)+.5,this.fillLight&&this.fillLight.position.copy(this.camera.position);const h=a.altMax==null?1/0:Number(a.altMax),f=this.active&&this.active.stop&&this.active.stop.id,g=!a.showAt||a.showAt===f;o.visible=g&&s<=h&&s>=(a.altMin==null?0:Number(a.altMin))}}drawInserts(e,t){const n=this.project&&this.project.inserts||[];n.length&&nb(e,n,(s,r,a)=>this.projectPoint(s,r,a),t,this.lastAlt||0,this.width,this.height)}drawTerritories(e,t){const n=this.territoryData;if(!n||!n.length)return;const s=!!(this.active&&this.active.stop&&this.active.stop.id==="aproximacao"),r=!!(this.active&&this.active.stop&&this.active.stop.id==="territorio"),a=s||r?1:1-Lt(55e3,85e3,this.lastAlt||0);if(a<.02)return;e.save(),e.lineJoin="round",e.lineCap="round";const o=String(this.project&&this.project.city||""),l=d=>d.slug===o||d.slug.startsWith(o+"-")||o.startsWith(d.slug);let c=s?null:n.find(l);if(r&&!c&&this.active.stop){let d=1/0;for(const u of n){const h=Math.abs(u.centre[0]-this.active.stop.lat)+Math.abs(u.centre[1]-this.active.stop.lon);h<d&&(d=h,c=u)}}for(const d of n){const u=!!c&&d===c,h=c?u?1:.18:1;for(const f of d.rings){const g=[];for(const[p,m]of f){const y=this.projectPoint(m,p,30);y&&g.push(y)}if(g.length<3)continue;e.beginPath(),e.moveTo(g[0].x,g[0].y);for(let p=1;p<g.length;p++)e.lineTo(g[p].x,g[p].y);e.closePath();const v=u||s;e.globalAlpha=(v?.78:.45)*a*h,e.strokeStyle="#05080c",e.lineWidth=(v?9.5:4.2)*t,e.stroke(),e.globalAlpha=(v?1:.92)*a*h,e.strokeStyle=v?"#ffffff":"#f2f5f8",e.lineWidth=(v?4.4:1.7)*t,v&&(e.shadowColor="rgba(255,255,255,0.75)",e.shadowBlur=16*t),e.stroke(),e.shadowBlur=0}}e.restore()}async loadHeroRings(){if(!this.ringData)try{const e=await fetch(`${jt}data/caldera-rings.json?t=${Date.now()}`);if(!e.ok)throw new Error("sem geometria");this.ringData=await e.json()}catch{this.ringData=null,await this.loadAtlasRings()}}async loadAtlasRings(){if(!this.rings)try{const e=await(await fetch(`${jt}data/hero-rings.json`)).json(),t=new ln;for(const n of e.rings){const s=n.points.map(([l,c])=>{const d=this.worldOf(c,l,120);return new P(d.x,d.y+60,d.z)}),r=new nn().setFromPoints(s),a=new jd({color:16734976,transparent:!0,opacity:0,depthWrite:!1}),o=new Bp(r,a);o.renderOrder=4,o.frustumCulled=!1,t.add(o)}this.rings=t,this.scene.add(t)}catch{this.rings=null}}drawCalderaRings(e,t){const n=this.ringData;if(!n||this.active&&this.active.stop&&this.active.stop.id==="territorio")return;const s=Lt(13e3,26e3,this.lastAlt||0);if(s<.02)return;const r=[{color:"#ff2f24",w:3.6,glow:!0},{color:"#ff8a5c",w:3,glow:!1},{color:"#f6f4ef",w:2.6,glow:!1}],a=o=>{let l=!1;e.beginPath();for(const c of o){if(!c){l=!1;continue}l?e.lineTo(c.x,c.y):(e.moveTo(c.x,c.y),l=!0)}e.stroke()};e.save(),e.lineJoin="round",e.lineCap="round",n.rings.forEach((o,l)=>{const c=r[l]||r[2],d=o.points.map(([u,h])=>this.projectPoint(h,u,40));d.filter(Boolean).length<2||(e.globalAlpha=.42*s,e.strokeStyle="#100b08",e.lineWidth=(c.w+3)*t,a(d),c.glow&&(e.globalAlpha=.16*s,e.strokeStyle="#ff2f24",e.lineWidth=18*t,e.shadowColor="#ff2f24",e.shadowBlur=14*t,a(d),e.shadowBlur=0),e.globalAlpha=.96*s,e.strokeStyle=c.color,e.lineWidth=c.w*t,a(d))}),e.restore()}nearestPlaces(e,t=3){if(!this.pois||!this.anm||!e)return[];const n=this.anm.find(o=>o.p===e);if(!n)return[];const s=111320*Math.cos(n.g[0][0][0]*Math.PI/180),r=110574,a=(o,l)=>{let c=1/0;for(const d of n.g)for(let u=0;u<d.length-1;u++){const h=(d[u][1]-l)*s,f=(d[u][0]-o)*r,g=(d[u+1][1]-l)*s,v=(d[u+1][0]-o)*r,p=g-h,m=v-f,y=p*p+m*m;let _=y?-(h*p+f*m)/y:0;_=Math.max(0,Math.min(1,_)),c=Math.min(c,Math.hypot(h+_*p,f+_*m))}return c};return this.pois.map(o=>({...o,d:a(o.lat,o.lon)})).sort((o,l)=>o.d-l.d).slice(0,t)}setFlyTarget(e){this.flyTarget=e||null,this.highlightProcess=e&&e.process?e.process:null,this.updateScene(0)}worldToScreen(e){return this._v.copy(e).project(this.camera),this._v.z>1?null:{x:(this._v.x*.5+.5)*this.width,y:(-this._v.y*.5+.5)*this.height}}pxPerWorld(e){const t=this.camera.fov*Math.PI/180,n=this.height/(2*Math.max(1,e)*Math.tan(t/2));return Number.isFinite(n)&&n>0?n:0}landmarkRectOf(e){try{const t=e.userData,n=this.camera.position.distanceTo(t.anchor),s=Math.max(80,n*t.k),r=this.pxPerWorld(n);if(!r)return null;const a=t.sprite?t.aspect:.55,o=this.worldToScreen(this._v2.set(t.anchor.x,t.anchor.y+s*.5,t.anchor.z));if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y))return null;const l=s*r,c=l*a;if(!Number.isFinite(l)||!Number.isFinite(c)||c<=0||l<=0)return null;const d=Number.isFinite(t.offPx)?t.offPx:0;return{x:o.x+d-c/2,y:o.y-l/2,w:c,h:l}}catch{return null}}landmarkRects(){const e=[];for(const t of this.landmarks||[]){if(!t.visible)continue;const n=this.landmarkRectOf(t);n&&e.push(n)}return e}separateLandmarks(){const e=this.landmarks||[];for(const n of e)n.userData.offPx=0;const t=e.filter(n=>n.visible);if(!(t.length<2))try{this.camera.updateMatrixWorld();const n=new P().setFromMatrixColumn(this.camera.matrixWorld,0),s=18*(this.width/1080),r=this.width*.34;for(let a=0;a<4;a++)for(let o=0;o<t.length;o++)for(let l=o+1;l<t.length;l++){const c=this.landmarkRectOf(t[o]),d=this.landmarkRectOf(t[l]);if(!c||!d)continue;const u=Math.min(c.x+c.w,d.x+d.w)-Math.max(c.x,d.x),h=Math.min(c.y+c.h,d.y+d.h)-Math.max(c.y,d.y);if(!(u>0)||!(h>0))continue;const f=c.w*c.h<=d.w*d.h,g=f?t[o]:t[l],v=f?-1:1,p=(g.userData.offPx||0)+v*(u+s);Number.isFinite(p)&&(g.userData.offPx=Math.max(-r,Math.min(p,r)))}for(const a of t){const o=a.userData,l=this.camera.position.distanceTo(o.anchor),c=this.pxPerWorld(l),d=Math.max(80,l*o.k),u=c?o.offPx/c:0;if(!Number.isFinite(u)){o.offPx=0;continue}a.position.set(o.anchor.x+n.x*u,o.anchor.y+(o.sprite?d*.5:0),o.anchor.z+n.z*u)}}catch{for(const s of e)s.userData.offPx=0}}drawLeaders(e,t){for(const n of this.landmarks||[]){const s=n.userData;if(!n.visible||!Number.isFinite(s.offPx)||Math.abs(s.offPx)<8)continue;const r=this.worldToScreen(s.anchor);!r||!Number.isFinite(r.x)||!Number.isFinite(r.y)||(e.save(),e.strokeStyle="rgba(255,255,255,0.9)",e.lineWidth=2.2*t,e.beginPath(),e.moveTo(r.x,r.y),e.lineTo(r.x+s.offPx,r.y),e.stroke(),e.fillStyle="rgba(255,255,255,0.95)",e.beginPath(),e.arc(r.x,r.y,4.5*t,0,Math.PI*2),e.fill(),e.strokeStyle="rgba(0,0,0,0.55)",e.lineWidth=1.4*t,e.stroke(),e.restore())}}layoutMarkers(e,t){const n=this.project;if(!n||!n.markers||!n.markers.length)return[];const s=this.lastAlt?1-Lt(9e3,26e3,this.lastAlt):Lt(.72,.86,e);if(s<=.01)return[];const r=[],a=this.modelNames||new Set;for(const p of n.markers){if(p.name==="Fonte dos Amores"&&a.has("Fonte Pedro Botelho"))continue;const m=this.projectPoint(p.lat,p.lon,0);if(!m)continue;const y=40*t;if(m.x<-y||m.x>this.width+y||m.y<-y||m.y>this.height+y)continue;let _=p.name;if((p.k==="bairro"||p.k==="neighbourhood"||p.k==="school"||p.k==="hospital"||p.k==="clinic")&&this.anm&&this.anm.length){const R=111320*Math.cos(p.lat*Math.PI/180),A=110574,E=(W,K,q,te,he,X)=>{const Z=he-q,pe=X-te,ce=W-q,Re=K-te,De=Z*Z+pe*pe,Be=De>0?Math.max(0,Math.min(1,(ce*Z+Re*pe)/De)):0;return Math.hypot(W-(q+Z*Be),K-(te+pe*Be))},D=(W,K,q)=>{let te=!1;for(let he=0,X=q.length-1;he<q.length;X=he++){const Z=q[he][1]*R,pe=q[he][0]*A,ce=q[X][1]*R,Re=q[X][0]*A;pe>K!=Re>K&&W<(ce-Z)*(K-pe)/(Re-pe+1e-9)+Z&&(te=!te)}return te},Y=W=>{const K=String(W||"").toLowerCase();return K.includes("concess")?"concessão de lavra":K.includes("requer")?"requerimento":K.includes("disponib")?"disponibilidade":K.includes("pesquisa")?"pesquisa":K||"processo"},x=p.lon*R,b=p.lat*A;let B=1/0,z="",N="",G=null;for(const W of this.anm)for(const K of W.g||[])if(!(!K||K.length<3)){!G&&D(x,b,K)&&(G=W);for(let q=0;q<K.length-1;q++){const te=E(x,b,K[q][1]*R,K[q][0]*A,K[q+1][1]*R,K[q+1][0]*A);te<B&&(B=te,z=W.f,N=W.s)}}const L=W=>String(W||"").toLowerCase().trim().replace(/^min[eé]rios? de\s+/,"")||"processo";p.k==="bairro"||p.k;const H=L((G||{}).s||N),U=Y((G||{}).f||z);if(G)_=`${p.name} · dentro de área de ${H}`;else if(B<1/0){const W=B/1e3,K=W<1?`${Math.round(W*1e3)} m`:`${W.toFixed(1).replace(".",",")} km`;_=`${p.name} · ${K} da área de ${H}`}if(z!==""||G){const W=`${_} (${U})`,K=this.ctx;K.save(),K.font=`600 ${25*t}px ${it.font}`,K.measureText(W).width<=this.width*.62&&(_=W),K.restore()}}r.push({...p,name:p.name,label:_,x:m.x,y:m.y})}r.sort((p,m)=>p.y-m.y);const o=this.ctx;o.save(),o.font=`600 ${25*t}px ${it.font}`;const l=16*t,c=42*t,d=this.width,u=this.height,h=(this.project&&this.project.simLabel?272:216)*t,f=[{x:0,y:0,w:d,h},{x:0,y:u-470*t,w:d,h:470*t},au(d,u,t),...this.landmarkRects()];for(const p of r)if(p.tw=o.measureText(p.label||p.name).width,p.bw=p.tw+l*2,p.hasArt=!!(this.modelNames&&this.modelNames.has(p.name)),p.hasArt){const m=(this.lastAlt||6e3)*.145,y=this.projectPoint(p.lat,p.lon,m);y&&y.y<p.y&&f.push({x:p.x-p.bw*.6,y:y.y,w:p.bw*1.2,h:p.y-y.y})}const g=p=>f.some(m=>!(p.x>m.x+m.w||p.x+p.w<m.x||p.y>m.y+m.h||p.y+p.h<m.y)),v=[];for(const p of r){const m=[];m.push({y:p.y+14*t,dx:18*t}),m.push({y:p.y-c-8*t,dx:18*t});for(let _=1;_<=5;_++)m.push({y:p.y-c-8*t-_*(c+16*t),dx:18*t}),m.push({y:p.y+14*t+_*(c+16*t),dx:18*t});let y=null;for(const _ of m){const S=Math.min(Math.max(p.x+_.dx,20*t),d-p.bw-20*t),R=Math.max(_.y,h),A={x:S-6*t,y:R-4*t,w:p.bw+12*t,h:c+8*t};if(!g(A)){y={bx:S,by:R,box:A};break}}y&&(f.push(y.box),p.bx=y.bx,p.by=y.by,p.lh=c,p.padX=l,v.push(p))}return o.restore(),this.markerAlpha=s,v}drawMarkers(e,t,n){if(!t||!t.length)return;e.save(),e.globalAlpha=this.markerAlpha,e.font=`600 ${25*n}px ${it.font}`,e.textBaseline="middle";const s=this.landmarkRects();for(const r of t){const a=s.find(c=>r.x>=c.x&&r.x<=c.x+c.w&&r.y>=c.y&&r.y<=c.y+c.h),o=a?Math.min(Math.max(r.x,a.x+12*n),a.x+a.w-12*n):r.x,l=a?a.y+a.h:r.y;if(e.strokeStyle="rgba(0,0,0,0.45)",e.lineWidth=4*n,e.beginPath(),e.moveTo(o,l),e.lineTo(r.bx+8*n,r.by+r.lh/2),e.stroke(),e.strokeStyle="rgba(255,255,255,0.95)",e.lineWidth=1.8*n,e.beginPath(),e.moveTo(o,l),e.lineTo(r.bx+8*n,r.by+r.lh/2),e.stroke(),!a){const c=15*n;e.fillStyle="rgba(0,0,0,0.42)",e.beginPath(),e.arc(r.x,r.y+2*n,c,0,Math.PI*2),e.fill(),e.fillStyle="rgba(24,28,33,0.92)",e.beginPath(),e.arc(r.x,r.y,c,0,Math.PI*2),e.fill(),e.strokeStyle="rgba(255,255,255,0.9)",e.lineWidth=2*n,e.stroke();const d=r.k||"",u=d==="school"?"school":d==="hospital"?"hospital":d==="clinic"?"stethoscope":d==="park"?"trees":d==="bairro"?"building-2":/pedra|pico|morro|serra/i.test(r.name||"")?"mountain":"landmark";this.glyph(e,u,r.x,r.y,19*n,"#ffffff")}e.fillStyle="rgba(8,10,12,0.85)",e.fillRect(r.bx,r.by,r.bw,r.lh),e.fillStyle="#ffffff",e.fillText(r.label||r.name,r.bx+r.padX,r.by+r.lh/2+1)}e.restore()}drawOverlay(e,t){const n=this.ctx,s=this.width,r=this.height;n.clearRect(0,0,s,r);const a=Math.min(s/1080,r/1500),o=this.project,l=this.active,c=l&&l.kind==="open"&&o&&o.openStill&&this.stills?this.stills[o.openStill]:null,d=l&&l.stop&&l.stop.still?l.stop:null,u=d&&this.stills?this.stills[d.still]:null;if(this._bandH=0,u){this._bandH=this.drawInsert(n,u,l.local,s,r,1),this._bandH||n.drawImage(t||this.renderer.domElement,0,0,s,r);const N=n.createLinearGradient(0,0,0,320*a);N.addColorStop(0,"rgba(0,0,0,0.62)"),N.addColorStop(1,"rgba(0,0,0,0)"),n.fillStyle=N,n.fillRect(0,0,s,320*a)}else if(n.drawImage(t||this.renderer.domElement,0,0,s,r),c){const N=1-Lt(.58,.94,l.local);N>.01&&(this._bandH=this.drawInsert(n,c,l.local,s,r,N)*N)}this.drawLeaders(n,a),this.drawTerritories(n,a),this.drawInserts(n,a),this.drawCalderaRings(n,a);const h=this.active,f=!!(h&&h.stop&&h.stop.id==="osm"),g=re.showMarkers&&!f&&!u?this.layoutMarkers(e,a):[];this._keptMarkerNames=new Set(g.map(N=>N.name));const v=g.flatMap(N=>[{x:N.bx-6*a,y:N.by-4*a,w:N.bw+12*a,h:N.lh+8*a},{x:N.x-22*a,y:N.y-22*a,w:44*a,h:44*a}]);let p=r-480*a;if(h&&h.stop&&re.subtitles!==!1){n.save(),n.font=`500 ${27*a}px ${it.font}`;const N=Math.max(1,Ef(n,h.stop.text||"",s-176*a).length);n.restore(),p=r-330*a-N*40*a-70*a}if(re.showMining&&this.anm&&o&&o.anm&&!u){const[N,G]=o.anmTiming||[.6,.7],L=Lt(N,G,e)*(f?0:1);if(L>.01){const H=Sn.find(U=>U.slug===o.city)||Sn[0];if(hb(n,this.anm,{alpha:L,scale:a,W:s,H:r,cityLat:H.lat,cityLon:H.lon,focus:1,onlyRare:re.onlyRare,highlight:this.highlightProcess,labels:!0,maxLabels:this.lastAlt&&this.lastAlt>2e4?8:14,avoid:[{x:0,y:p,w:s,h:r-p},{x:0,y:0,w:s,h:(this.project&&this.project.simLabel?272:216)*a},...v,...this.landmarkRects()],project:(U,W)=>this.projectPoint(U,W,6),visible:!0}),!f){const U=re.onlyRare?this.anm.filter(W=>W&&W.r):this.anm;fb(n,U,{alpha:L,W:s,H:r,scale:a,source:o.anmSource||"",onlyRare:re.onlyRare})}}}this.drawMarkers(n,g,a);const m=n.createLinearGradient(0,r-560*a,0,r);m.addColorStop(0,"rgba(0,0,0,0)"),m.addColorStop(.55,"rgba(0,0,0,0.34)"),m.addColorStop(1,"rgba(0,0,0,0.74)"),n.fillStyle=m,n.fillRect(0,r-560*a,s,560*a);const y=n.createLinearGradient(0,0,0,300*a);y.addColorStop(0,"rgba(0,0,0,0.66)"),y.addColorStop(1,"rgba(0,0,0,0)"),n.fillStyle=y,n.fillRect(0,0,s,300*a);const _=(N,G,L,H)=>{let U=G;for(const W of N)n.fillText(W,U,L),U+=n.measureText(W).width+H;return U};if(n.textBaseline="alphabetic",n.textAlign="left",n.font=`700 ${21*a}px ${it.font}`,n.fillStyle="rgba(255,255,255,0.92)",n.save(),n.translate(0,it.top),_("OBSERVATÓRIO DO VULCÃO",64*a,106*a,5.2*a),n.fillStyle=it.accent,n.fillRect(64*a,126*a,46*a,2.5*a),n.font=`500 ${17*a}px ${it.font}`,n.save(),n.shadowColor="rgba(0,0,0,0.92)",n.shadowBlur=14*a,n.fillStyle="rgba(255,255,255,0.97)",_("CALDEIRA DO VULCÃO · 33 KM DE DIÂMETRO",64*a,184*a,3.4*a),n.restore(),n.restore(),o.simLabel){n.save(),n.font=`700 ${18*a}px ${it.font}`;const N=String(o.simLabel).toUpperCase(),L=n.measureText(N).width+40*a,H=44*a,U=s-L-40*a,W=214*a;n.fillStyle="rgba(255,122,26,0.96)",n.fillRect(U,W,L,H),n.fillStyle="#12100c",n.fillText(N,U+20*a,W+32*a),n.restore()}if(!u&&this.pois&&this.pois.length&&this.lastAlt&&this.lastAlt<14e3){const N=1-Lt(9e3,14e3,this.lastAlt),G=this.landmarkRects(),L=(q,te,he)=>G.some(X=>q>X.x-(he||6*a)&&q<X.x+X.w+(he||6*a)&&te>X.y-(he||6*a)&&te<X.y+X.h+(he||6*a)),H=[];for(const q of this.pois){const te=this.projectPoint(q.lat,q.lon,0);!te||te.x<-30||te.x>s+30||te.y<210*a||te.y>r-470*a||L(te.x,te.y,30*a)||v.some(he=>te.x>he.x-28*a&&te.x<he.x+he.w+28*a&&te.y>he.y-28*a&&te.y<he.y+he.h+28*a)||H.push({...q,x:te.x,y:te.y})}H.sort((q,te)=>(te.k==="hospital")-(q.k==="hospital")||q.y-te.y),n.save(),n.globalAlpha=N;const U={hospital:{icon:"hospital",color:"#e8590c"},clinic:{icon:"stethoscope",color:"#0c8599"},university:{icon:"graduation-cap",color:"#6741d9"},school:{icon:"school",color:"#1c7ed6"},kindergarten:{icon:"school",color:"#4dabf7"},language_school:{icon:"graduation-cap",color:"#6741d9"},driving_school:{icon:"school",color:"#1c7ed6"},pharmacy:{icon:"pill",color:"#2f9e44"},landmark:{icon:"landmark",color:"#343a40"}};for(const q of H){const te=U[q.k]||{icon:"school",color:"#1c7ed6"},he=24*a;n.fillStyle="rgba(0,0,0,0.42)",n.beginPath(),n.arc(q.x,q.y+3.5*a,he,0,Math.PI*2),n.fill(),n.fillStyle=te.color,n.beginPath(),n.arc(q.x,q.y,he,0,Math.PI*2),n.fill(),n.strokeStyle="rgba(255,255,255,0.96)",n.lineWidth=2.8*a,n.stroke(),this.glyph(n,te.icon,q.x,q.y,30*a,"#ffffff")}const W=[];let K=0;for(const q of H){const te=U[q.k]||{color:"#1c7ed6"},he=q.k==="hospital"||q.k==="clinic";if(!he&&K>=3||!q.n)continue;n.font=`600 ${19*a}px ${it.font}`;const X=300*a;let Z=q.n;if(n.measureText(Z).width>X){const C=q.n.split(/\s+/);Z="";for(const fe of C){const ue=Z?`${Z} ${fe}`:fe;if(n.measureText(`${ue}…`).width>X)break;Z=ue}Z=`${Z||q.n.slice(0,8)}…`}const ce=n.measureText(Z).width+26*a,Re=34*a;let De=Math.min(Math.max(q.x+22*a,12*a),s-ce-12*a);const Be=Math.max(q.y-Re-10*a,(this.project&&this.project.simLabel?272:216)*a);if(Be+Re>r-400*a)continue;const je=C=>!(De>C.x+C.w||De+ce<C.x||Be>C.y+C.h||Be+Re<C.y);W.some(je)||G.some(je)||v.some(je)||(W.push({x:De,y:Be,w:ce,h:Re}),n.fillStyle="rgba(6,8,10,0.85)",n.fillRect(De,Be,ce,Re),n.fillStyle=te.color,n.fillRect(De,Be,3*a,Re),n.fillStyle="#ffffff",n.textBaseline="middle",n.fillText(Z,De+12*a,Be+Re/2+1),he||K++)}n.restore()}const S=this.active,R=S&&S.stop,A=S&&S.kind==="hold"?Lt(0,.4,S.local)*(1-Lt(.9,1,S.local)):0;if(R&&R.process&&A>.01){const N=this.nearestPlaces(R.process,3);if(N.length){const G=A;if(G>.01){const L=470*a,H=(66+N.length*34+40)*a,U=64*a,W=r-H-500*a;n.save(),n.globalAlpha=G,n.fillStyle="rgba(6,8,10,0.8)",n.fillRect(U,W,L,H),n.fillStyle="rgba(255,122,26,0.95)",n.fillRect(U,W,4*a,H),n.textBaseline="middle",n.textAlign="left",n.font=`700 ${18*a}px ${it.font}`,n.fillStyle="#f4eee6",n.fillText("ESCOLAS E HOSPITAIS PERTO",U+20*a,W+28*a);let K=W+66*a;for(const q of N){const te=q.d<1?"dentro":`${Math.round(q.d)} m`;n.font=`500 ${17*a}px ${it.font}`,n.fillStyle="#f4eee6";const he=`${te} · ${q.n||(q.k==="hospital"?"unidade de saúde, sem nome no OSM":"escola, sem nome no OSM")}`;let X=he;if(n.measureText(X).width>L-40*a){const Z=he.split(/\s+/);X="";for(const pe of Z){const ce=X?`${X} ${pe}`:pe;if(n.measureText(`${ce}…`).width>L-40*a)break;X=ce}X=`${X||he.slice(0,8)}…`}n.fillText(X,U+20*a,K),K+=34*a}n.font=`400 ${14*a}px ${it.font}`,n.fillStyle="rgba(244,238,230,0.55)",n.fillText("distância até a borda · OpenStreetMap, cobertura incompleta",U+20*a,W+H-20*a),n.restore()}}}if(!u&&this.pois&&this.pois.length&&this.lastAlt&&this.lastAlt<14e3){const N=1-Lt(9e3,14e3,this.lastAlt);n.save(),n.globalAlpha=N*.9;const G=64*a,L=r-158*a,H=[{color:"#1c7ed6",glyph:"school",label:"escola"},{color:"#e8590c",glyph:"hospital",label:"saúde"},{color:"rgba(24,28,33,0.92)",glyph:"trees",label:"reserva"},{color:"rgba(24,28,33,0.92)",glyph:"building-2",label:"bairro"},{color:"rgba(24,28,33,0.92)",glyph:"landmark",label:"atração"}],U="OpenStreetMap, incompleto · atrações: modelos e pontos nomeados";n.font=`500 ${15*a}px ${it.font}`;let W=0;for(const te of H)te.tw=n.measureText(te.label).width,te.w=te.tw+44*a,W+=te.w;n.font=`400 ${13*a}px ${it.font}`;const K=Math.max(W,n.measureText(U).width)+32*a;n.fillStyle="rgba(8,10,12,0.72)",n.fillRect(G,L-32*a,K,68*a);let q=G+18*a;for(const te of H)n.fillStyle=te.color,n.beginPath(),n.arc(q,L-8*a,12*a,0,Math.PI*2),n.fill(),n.strokeStyle="rgba(255,255,255,0.92)",n.lineWidth=2*a,n.stroke(),this.glyph(n,te.glyph,q,L-8*a,14*a,"#ffffff"),n.font=`500 ${15*a}px ${it.font}`,n.fillStyle="rgba(255,255,255,0.92)",n.fillText(te.label,q+19*a,L-2*a),q+=te.w;n.font=`400 ${13*a}px ${it.font}`,n.fillStyle="rgba(255,255,255,0.6)",n.fillText(U,G+18*a,L+22*a),n.restore()}const E=S&&S.kind==="open"?Lt(.04,.2,e)*(1-Lt(.6,1,S.local)):0;if(E>.01&&(n.globalAlpha=E,n.font=`700 ${76*a}px ${it.font}`,n.fillStyle="#ffffff",n.fillText(o.title,64*a,r-262*a+(1-E)*18*a),n.font=`500 ${23*a}px ${it.font}`,n.fillStyle="rgba(255,255,255,0.72)",n.fillText(o.subtitle||"caldeira vulcânica de 33 km",64*a,r-214*a),n.globalAlpha=1),R&&A>.01&&(R.text||R.name)){n.save(),n.globalAlpha=A;const N=64*a;n.font=`500 ${27*a}px ${it.font}`;const G=(R.clipSchedule||[]).find(he=>S.sec>=he.t0&&S.sec<he.t1),L=re.subtitles===!1?"":G&&G.text||R.text||"",H=Ef(n,L,s-176*a),U=40*a,W=R.id==="territorio",K=r-(W?132:330)*a-H.length*U,q=H.length*U+(W?60:96)*a,te=n.createLinearGradient(0,K-60*a,0,K+q);te.addColorStop(0,"rgba(4,6,8,0)"),te.addColorStop(.45,"rgba(4,6,8,0.62)"),te.addColorStop(1,"rgba(4,6,8,0.2)"),n.fillStyle=te,n.fillRect(0,K-60*a,s,q+60*a),n.font=`700 ${21*a}px ${it.font}`,n.fillStyle=it.accent,n.fillRect(N,K-40*a,46*a,2.5*a),n.fillStyle="rgba(255,255,255,0.94)",_(String(R.name||"").toUpperCase(),N,K-14*a,3*a),n.font=`500 ${27*a}px ${it.font}`,n.fillStyle="#ffffff",H.forEach((he,X)=>n.fillText(he,N,K+30*a+X*U)),n.restore()}n.font=`400 ${17*a}px ${it.font}`,n.fillStyle="rgba(255,255,255,0.55)";const D=this._bandH||0,Y="Mineração: ANM SIGMINE, processos ativos, CC BY · vulcao.org",x=re.showMining&&this.anm&&o&&o.anm,b="Imagens: Sentinel-2 L2A (Copernicus) · relevo SRTM/NASA · pontos OpenStreetMap",z=[...!u&&this.patchAlpha>.05&&this.patchCredit?[this.patchCredit,b]:[u?"Imagens: Sentinel-2 L2A (Copernicus) · relevo SRTM/NASA":b],...x?[Y]:[]];it.top||z.forEach((N,G)=>n.fillText(N,64*a,r-(78-G*26)*a-D))}draw(e){this.updateScene(e),this.renderer.render(this.scene,this.camera),this.drawOverlay(e)}async drawAsync(e){this.updateScene(e),this.renderer.render(this.scene,this.camera);let t=null;try{t=await createImageBitmap(this.renderer.domElement)}catch{t=null}this.drawOverlay(e,t||void 0),t&&t.close()}}const Bt=document.getElementById("out"),hE=document.createElement("canvas"),Ue=new uE(hE),fE=document.getElementById("status"),pE=document.getElementById("gpu"),Tf=document.getElementById("bar"),Af=document.getElementById("fill"),Ks=document.getElementById("render"),Vi=document.getElementById("play"),Oi=document.getElementById("download"),hs=document.getElementById("project"),Cf=document.getElementById("size"),_d=document.getElementById("fps"),Rf=document.getElementById("exposure"),pa=document.getElementById("fly"),Pf=document.getElementById("stops"),ls=document.getElementById("add-point"),xd=document.getElementById("add-stop"),Lf=document.getElementById("durinfo"),If=document.getElementById("narr"),Df=document.getElementById("subs"),vi=document.getElementById("tpl"),Nf=document.getElementById("tpl-save"),Uf=document.getElementById("tpl-del"),mE=document.getElementById("tpl-name");Bt.width=re.width;Bt.height=re.height;Ue.ctx=Bt.getContext("2d");Ue.width=re.width;Ue.height=re.height;Ue.resize(re.width,re.height);for(const i of Ta){const e=document.createElement("option");e.value=i.id,e.textContent=i.title,hs.appendChild(e)}hs.value=re.project;const xt=i=>{fE.textContent=i};pE.textContent=Ue.gpu;let Dt=!1,Do=null,yd=[];const ma=document.getElementById("vol"),cs=document.getElementById("mute");let ds=!1;function Rm(){const i=ma?Number(ma.value):1;return ds?0:Number.isFinite(i)?i:1}ma&&ma.addEventListener("input",()=>{ds&&Number(ma.value)>0&&(ds=!1,cs&&(cs.textContent="som",cs.setAttribute("aria-pressed","false")))});cs&&cs.addEventListener("click",()=>{ds=!ds,cs.textContent=ds?"mudo":"som",cs.setAttribute("aria-pressed",String(ds))});let ac=null;const Kr=new Map;function Pm(){return ac||(ac=new(window.AudioContext||window.webkitAudioContext)),ac}async function gE(i){if(Kr.has(i))return Kr.get(i);const e=i&&i.startsWith("/")?`${jt}${i.slice(1)}`:i;try{const t=await fetch(e,{cache:"force-cache"});if(!t.ok)throw new Error(String(t.status));Kr.set(i,await Pm().decodeAudioData(await t.arrayBuffer()))}catch{Kr.set(i,null)}return Kr.get(i)}async function xu(i){const e=[];for(const t of i.stops)for(const n of t.clipSchedule||[]){if(!n.file)continue;const s=await gE(n.file);s&&e.push({buffer:s,start:n.t0})}return e}async function Lm(){if(!re.narration||!Dt)return;const i=await xu(Ue.tour);if(!i.length||!Dt)return;const e=Ue.tour,t=Pm();t.state==="suspended"&&await t.resume();const n=t.currentTime+.06,s=(performance.now()-yu)/1e3%e.total;for(const r of i){const a=r.start-s;if(a<-r.buffer.duration)continue;const o=t.createBufferSource();o.buffer=r.buffer;const l=t.createGain();l.gain.value=Rm(),o.connect(l).connect(t.destination),a>=0?o.start(n+a):o.start(n,-a),yd.push(o)}}function Im(){for(const i of yd)try{i.stop()}catch{}yd=[]}async function Dm(){if(!re.narration)return null;const i=await xu(Ue.tour);return i.length?{clips:i,duration:Ue.tour.total,sampleRate:48e3,gain:Rm()}:null}let yu=0,mt=0;function Ar(){Dt=!1,Vi.textContent="Prévia",Do&&cancelAnimationFrame(Do),Do=null,Im()}async function Nm(){if(!Dt)return;const i=(performance.now()-yu)/1e3/re.duration%1;mt=i,await Ue.drawAsync(i),Dt&&(Do=requestAnimationFrame(Nm))}Vi.addEventListener("click",()=>{if(Dt){Ar();return}Dt=!0,Vi.textContent="Parar",yu=performance.now()-(mt<.995?mt:0)*re.duration*1e3,Nm(),Lm()});function ys(i){const e=Aa(i,{mining:re.showMining!==!1});if(Ue.tour=e,re.duration=Math.round(e.total*10)/10,re.fps=i.fps||30,_d.value=String(re.fps),Lf){const t=e.stops.length;Lf.textContent=`tour de ${t} ${t===1?"parada":"paradas"} · ${e.total.toFixed(1)} s · ${Math.round(e.total*re.fps)} quadros`}_E(),Ad()}const Um="vulcao-modelos";function hl(){try{return JSON.parse(localStorage.getItem(`${Um}:${re.project}`)||"[]")}catch{return[]}}function Om(i){localStorage.setItem(`${Um}:${re.project}`,JSON.stringify(i))}function Fm(){const i=$t(re.project);return dl(i).map(e=>({...e}))}function Sd(i){const e=$t(re.project);if(e.blocks=i,ys(e),Cr(),!Dt){const t=Ue.tour,n=t.total?(t.starts[0]+Tr(t.stops[0])*.5)/t.total:0;mt=n,Ue.draw(n)}}function vE(){const i=$t(re.project),e=wu(i.id);if(e.length?i.path=e:delete i.path,ys(i),Cr(),!Dt){const t=Ue.tour,n=t.total?(t.starts[0]+Tr(t.stops[0])*.5)/t.total:0;mt=n,Ue.draw(n)}}function Su(){if(!vi)return;const i=$t(re.project),e=hl();vi.innerHTML="";const t=document.createElement("option");t.value="",t.textContent="— edição atual —",vi.appendChild(t);const n=i.templates&&i.templates.length?i.templates:[{id:"padrao",name:"Tour (caldeira + cidade)",ids:["caldeira","cidade"]}];for(const s of n){const r=document.createElement("option");r.value="builtin:"+s.id,r.textContent=s.name,vi.appendChild(r)}e.forEach((s,r)=>{const a=document.createElement("option");a.value="saved:"+r,a.textContent="meu: "+s.name,vi.appendChild(a)})}function _E(){const i=$t(re.project),e=Ue.tour||Aa(i,{mining:re.showMining!==!1});Pf.innerHTML="",e.stops.forEach((t,n)=>{const s=document.createElement("div");s.className="stop";const r=Tr(t),a=ru(t),o=a.length?` · voz ${Qp(t).toFixed(1)} s (${a.length}${a.length>1?" falas":""})`:"";s.innerHTML=`
      <div class="stop-main">
        <span class="stop-i">${n+1}</span>
        <span class="stop-name">${t.name||"parada"}</span>
      </div>
      <div class="stop-tools">
        <label class="stop-sec"><input type="number" min="2" max="40" step="0.5" value="${r.toFixed(1)}" /> s${o}</label>
        <button type="button" data-act="up" title="subir">↑</button>
        <button type="button" data-act="down" title="descer">↓</button>
        <button type="button" data-act="del" title="remover">✕</button>
      </div>`,s.querySelector("input").addEventListener("change",l=>{const c=Math.max(2,Math.min(40,Number(l.target.value)||6));t.hold=c,ys(i),Dt||Ue.draw(mt)}),s.querySelectorAll("button").forEach(l=>l.addEventListener("click",()=>{const c=l.dataset.act,d=e.stops.slice();c==="del"&&d.splice(n,1),c==="up"&&n>0&&d.splice(n-1,0,d.splice(n,1)[0]),c==="down"&&n<d.length-1&&d.splice(n+1,0,d.splice(n,1)[0]),Sd(d)})),Pf.appendChild(s)})}async function km(){Ar(),Ks.disabled=!0,Vi.disabled=!0,xt("carregando…");const i=$t(re.project),e=wu(i.id);e.length?i.path=e:delete i.path,ys(i);try{await Ue.setProject(i,xt),i.blocks||(i.blocks=Fm()),Su(),Cr(),xE(),typeof Pa=="function"&&Pa(),Ue.draw(0),typeof Jo=="function"&&Jo(),xt("pronto")}catch(t){xt("erro ao carregar: "+t.message)}finally{Ks.disabled=!1,Vi.disabled=!1}}function Cr(){const i=Ue.tour;pa.innerHTML="",i.stops.forEach((e,t)=>{const n=document.createElement("option");n.value=String(t),n.textContent=`${t+1}. ${e.name}`,pa.appendChild(n)}),i.stops.length&&(pa.value="0")}function xE(){const i=$t(re.project),e=[...i.flyTargets||[]];for(const t of i.markers||[])e.push({id:"mk-"+t.name,name:t.name,lat:t.lat,lon:t.lon,alt:4200});if(ls.innerHTML="",e.forEach(t=>{const n=document.createElement("option");n.value=t.id,n.textContent=t.name,ls.appendChild(n)}),!e.length){const t=document.createElement("option");t.value="",t.textContent="sem pontos",ls.appendChild(t)}ls.disabled=!e.length,xd.disabled=!e.length,xd.title=e.length?"":"este filme não tem pontos livres para virar parada",ls._points=e}pa.addEventListener("change",()=>{const i=Ue.tour,e=Number(pa.value)||0,t=i.starts[e]??0;window.__setT((t+Tr(i.stops[e])*.5)/i.total)});xd.addEventListener("click",()=>{window.__pushHistory&&window.__pushHistory();const i=$t(re.project),t=(ls._points||[]).find(s=>s.id===ls.value);if(!t){xt("escolha um lugar na lista para virar parada");return}const n=(i.blocks&&i.blocks.length?i.blocks:dl(i)).slice();n.push({id:`${t.id}-${n.length+1}`,name:t.name,lat:t.lat,lon:t.lon,alt:t.alt||5200,view:"obliq",bearing:n.length*40%360,hold:6,process:t.process||null,text:""}),i.blocks&&i.blocks.length?i.blocks=n:i.stops=n,ys(i),Cr(),Dt||Ue.draw(mt)});hs.addEventListener("change",()=>{re.project=hs.value,Oi.style.display="none",km()});Cf.addEventListener("change",()=>{const[i,e]=Cf.value.split("x").map(Number);re.width=i,re.height=e,Bt.width=i,Bt.height=e,Ue.width=i,Ue.height=e,Ue.resize(i,e),Ue.draw(mt)});_d.addEventListener("change",()=>{re.fps=Number(_d.value)});const Yo=document.getElementById("cut-h"),Ko=document.getElementById("cut-on"),Of=document.getElementById("cut-out");function Jo(){const i=Yo?Number(Yo.value):700,e=!!(Ko&&Ko.checked);re.cutH=i,re.cutMix=e?1:0,Of&&(Of.textContent=`${i} m`);for(const t of[Ue.wide,Ue.city]){const n=t&&t.mat&&t.mat.uniforms;!n||!n.cutH||(n.cutH.value=i,n.cutMix.value=re.cutMix)}Dt||Ue.draw(mt)}Yo&&Yo.addEventListener("input",Jo);Ko&&Ko.addEventListener("change",Jo);const Md=document.getElementById("mining-mode"),Ff=document.getElementById("mining-hint");function bd(){const i=Md.value;re.showMining=i!=="nenhuma",re.onlyRare=i==="raras";const e=$t(re.project),t=!!(e&&e.anm);Md.disabled=!t,Ff&&(Ff.textContent=t?"":"esta cidade ainda não tem processos da ANM nos dados"),ys(e),Cr(),Dt||Ue.draw(mt)}Md.addEventListener("change",bd);document.getElementById("layers-markers").addEventListener("change",i=>{re.showMarkers=i.target.checked,Dt||Ue.draw(mt)});document.getElementById("zoom").addEventListener("input",i=>{re.zoom=Number(i.target.value),Dt||Ue.draw(mt)});Df&&Df.addEventListener("change",i=>{re.subtitles=i.target.checked,Dt||Ue.draw(mt)});vi&&vi.addEventListener("change",()=>{const i=$t(re.project),e=vi.value;if(e){if(e.startsWith("builtin:")){const t=(i.templates&&i.templates.length?i.templates:[{id:"padrao",name:"Tour (caldeira + cidade)",ids:["caldeira","cidade"]}]).find(n=>n.id===e.slice(8));t&&Sd(qM(i,t))}else if(e.startsWith("saved:")){const t=hl()[Number(e.slice(6))];t&&Sd(JSON.parse(JSON.stringify(t.blocks)))}}});Nf&&Nf.addEventListener("click",()=>{const i=(mE.value||"").trim();if(!i){xt("dê um nome ao modelo antes de salvar");return}const e=hl(),t=Fm(),n=e.findIndex(s=>s.name===i);n>=0?e[n]={name:i,blocks:t}:e.push({name:i,blocks:t}),Om(e),Su(),xt(`modelo "${i}" salvo neste navegador`)});Uf&&Uf.addEventListener("click",()=>{const i=vi.value;if(!i.startsWith("saved:")){xt("escolha um modelo salvo para excluir");return}const e=hl(),[t]=e.splice(Number(i.slice(6)),1);Om(e),Su(),xt(`modelo "${t?t.name:""}" excluído`)});If&&If.addEventListener("change",i=>{re.narration=i.target.checked,re.narration?Dt&&Lm():Im()});Rf.addEventListener("input",()=>{re.exposure=Number(Rf.value),Dt||Ue.draw(mt)});let kf=!1,wd=!1;const Bf=document.getElementById("rprog"),Ed=document.getElementById("rprog-fill"),Td=document.getElementById("rprog-pct"),zf=document.getElementById("render-cancel");zf&&zf.addEventListener("click",()=>{wd=!0,xt("cancelando o render…")});const Mu="vulcao.render.secPerMpixFrame",ga=document.getElementById("eta"),Jr=document.getElementById("download-again");function yE(){const i=Number(localStorage.getItem(Mu));return i>0?i:.05}function Bm(){const i=Math.round(re.fps*re.duration),e=re.width*re.height/1e6,t=i*e*yE(),n=Math.floor(t/60);return t<90?`~${Math.round(t)} s`:`~${n} min ${Math.round(t-n*60)} s`}function zm(){if(!ga)return;const i=Math.round(re.fps*re.duration),e=Number(localStorage.getItem(Mu))>0;ga.textContent=`est. ${Bm()}`,ga.title=`estimativa ${e?"pelo tempo do seu último render":"inicial"}: ${i} quadros ${re.width}×${re.height}`}function Hm(i,e,t){if(!Jr)return;Jr.href=URL.createObjectURL(i),Jr.download=e;const n=t?new Date(t).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"";Jr.textContent=`Baixar de novo (${(i.size/1e6).toFixed(1)} MB${n?" · "+n:""})`,Jr.style.display="inline-block"}function Vm(){return new Promise((i,e)=>{const t=indexedDB.open("vulcao-renders",1);t.onupgradeneeded=()=>t.result.createObjectStore("last"),t.onsuccess=()=>i(t.result),t.onerror=()=>e(t.error)})}async function SE(i,e,t){try{const n=await Vm();await new Promise((s,r)=>{const a=n.transaction("last","readwrite");a.objectStore("last").put({blob:i,name:e,at:t},"last"),a.oncomplete=s,a.onerror=()=>r(a.error)})}catch{}}async function ME(){try{const i=await Vm();return await new Promise((e,t)=>{const s=i.transaction("last","readonly").objectStore("last").get("last");s.onsuccess=()=>e(s.result||null),s.onerror=()=>t(s.error)})}catch{return null}}let fi=null;function Gm(i){if(!i||!i.canvas)return;const e=i.canvas.width,t=i.canvas.height;fi||(fi=document.createElement("canvas")),(fi.width!==e||fi.height!==t)&&(fi.width=e,fi.height=t);const n=fi.getContext("2d");n.clearRect(0,0,e,t),n.drawImage(i.canvas,0,0),i.save(),i.globalAlpha=.3,i.filter=`blur(${Math.max(1,Math.round(t*.0011))}px)`,i.drawImage(fi,0,0),i.restore(),i.save(),i.globalCompositeOperation="screen",i.globalAlpha=.2,i.filter=`blur(${Math.max(2,Math.round(t*.0042))}px)`,i.drawImage(fi,0,0),i.restore(),i.filter="none"}function Hf(i){Bf&&(Bf.hidden=!i,i&&(Ed.style.width="0%",Td.textContent="0%"))}Ks.addEventListener("click",async()=>{Ar(),wd=!1,Hf(!0),ga&&(ga.textContent=`est. ${Bm()}`),Ks.disabled=!0,Vi.disabled=!0,hs.disabled=!0,Tf.style.display="block",Af.style.width="0%",Oi.style.display="none";const i=performance.now(),e=Math.round(re.fps*re.duration);try{const t=await rE(re.width,re.height,re.fps);xt(`renderizando ${e} quadros em ${t?"MP4":"WebM (este navegador não tem H.264)"}…`);const n=[],s={canvas:Bt,width:re.width,height:re.height,fps:re.fps,duration:re.duration,drawFrame:async v=>{mt=v,await Ue.drawAsync(v),Gm(Bt.getContext("2d"))},onProgress:v=>{if(wd)throw new Error("cancelado");Af.style.width=`${(v*100).toFixed(1)}%`,Ed&&(Ed.style.width=`${(v*100).toFixed(1)}%`),Td&&(Td.textContent=`${Math.round(v*100)}%`);const p=performance.now();n.push({t:p,p:v}),n.length>16&&n.shift();const m=(p-i)/1e3,y=n[0],_=n.length>1?(v-y.p)/Math.max(.001,(p-y.t)/1e3):0,S=_>1e-6?(1-v)/_:null;xt(`renderizando ${Math.round(v*e)}/${e} quadros · ${m.toFixed(1)} s · ${S==null?"medindo…":`faltam ${S.toFixed(0)} s`}`)}};let r=null;if(re.narration){xt("preparando a narração…");const v=await xu(Ue.tour);if(v.length&&!await aE()&&!kf){Ks.disabled=!1,Vi.disabled=!1,hs.disabled=!1,Tf.style.display="none",kf=!0,xt(`este navegador não tem codificador de áudio (AAC nem Opus), então o vídeo sairia sem som com ${v.length} falas. Clique em Renderizar de novo para gerar SEM SOM — o vídeo em si já funciona; ou abra no Chrome do seu PC para sair com narração.`);return}r=await Dm()}const a=t?await _u({...s,audio:r}):{blob:await lE(s),hasAudio:!1},o=a.blob,l=((performance.now()-i)/1e3).toFixed(1),c=URL.createObjectURL(o),d=t?"mp4":"webm",u=$t(re.project);Oi.href=c,Oi.download=`${u.city}-${re.width}x${re.height}-${re.fps}fps.${d}`,Oi.textContent=`Baixar ${d.toUpperCase()} (${(o.size/1e6).toFixed(1)} MB)`,Oi.style.display="inline-block";const h=e,f=Number(l)/(h*(re.width*re.height/1e6));f>5e-4&&Number.isFinite(f)&&localStorage.setItem(Mu,String(f)),zm(),Hm(o,Oi.download,Date.now()),SE(o,Oi.download,Date.now());const g=a.hasAudio?" · com narração":re.narration?" · sem áudio (nenhum clipe ou AAC indisponível)":" · sem narração";xt(`pronto em ${l} s · ${(o.size/1e6).toFixed(1)} MB${g}`)}catch(t){const n=t&&t.message?t.message:String(t);try{console.error("render:",t),window.__renderError=t}catch{}xt(n==="cancelado"?"render cancelado":"erro no render: "+n)}finally{Hf(!1),Ks.disabled=!1,Vi.disabled=!1,hs.disabled=!1}});zm();ME().then(i=>{i&&i.blob&&Hm(i.blob,i.name,i.at)});const Vf=document.getElementById("story");Vf&&Vf.addEventListener("click",()=>{window.matchMedia("(max-width: 820px)").matches&&setTimeout(()=>{const i=document.getElementById("inspector");i&&!i.hidden&&i.scrollIntoView({behavior:"smooth",block:"start"})},60)});const Gf=document.getElementById("frame");function bu(i){if(!Gf)return;const e=Math.max(1,Math.round(re.duration*re.fps)),t=Math.min(e,Math.max(1,Math.round((i??mt)*re.duration*re.fps)+1));Gf.textContent=`${t}/${e}`}const bE=Ue.drawAsync.bind(Ue);Ue.drawAsync=async i=>(bu(i),bE(i));const wE=Ue.draw.bind(Ue);Ue.draw=i=>(bu(i),wE(i));bu(0);window.__film=Ue;window.__rebuildTour=()=>vE();window.__cineCompare=async(i,e=400)=>{const t=document.getElementById("out"),n=async a=>{mt=i,await Ue.drawAsync(i),a&&Gm(t.getContext("2d"));const o=document.createElement("canvas");return o.width=e,o.height=Math.round(e*t.height/t.width),o.getContext("2d").drawImage(t,0,0,o.width,o.height),o.toDataURL("image/jpeg",.8)},s=await n(!1),r=await n(!0);return{before:s,after:r,size:[t.width,t.height]}};window.__quickRender=async(i=12)=>{const e=await Dm(),t=await _u({canvas:Bt,width:360,height:640,fps:12,duration:i,drawFrame:r=>Ue.draw(r*(i/Ue.tour.total)),onProgress:()=>{},audio:e}),n=new Uint8Array(await t.blob.arrayBuffer());let s="";for(let r=0;r<n.length;r++)s+=String.fromCharCode(n[r]);return{hasAudio:t.hasAudio,codec:t.audioCodec,size:t.blob.size,soun:s.includes("soun"),clips:e?e.clips.length:0}};window.__testAudio=async()=>{const t=new Float32Array(48e3);for(let o=0;o<48e3;o++)t[o]=.2*Math.sin(2*Math.PI*220*o/48e3);const s=await _u({canvas:Bt,width:360,height:640,fps:30,duration:2,drawFrame:o=>Ue.draw(o),onProgress:()=>{},audio:{clips:[{buffer:{sampleRate:48e3,numberOfChannels:1,length:48e3,duration:1,getChannelData:()=>t},start:.4}],duration:2,sampleRate:48e3}}),r=new Uint8Array(await s.blob.arrayBuffer());let a="";for(let o=0;o<r.length;o++)a+=String.fromCharCode(r[o]);return{hasAudio:s.hasAudio,size:s.blob.size,mp4a:a.includes("mp4a"),soun:a.includes("soun")}};window.__setT=async i=>{Ar(),mt=i,await Ue.drawAsync(i)};const Wm=i=>`vulcao.path.${i}`;let Dn=!1,Ct=[];const ze={lat:Nt.lat,lon:Nt.lon,alt:22e3,bearing:20,k:.85},Gi=document.getElementById("edit-on"),Wf=document.getElementById("edit-record"),oc=document.getElementById("edit-undo"),Xf=document.getElementById("edit-save"),$f=document.getElementById("edit-normalize"),qf=document.getElementById("edit-export"),Bi=document.getElementById("edit-place"),lc=document.getElementById("edit-list");function wu(i){try{const e=localStorage.getItem(Wm(i)),t=e?JSON.parse(e):[];return Array.isArray(t)?t:[]}catch{return[]}}function EE(i,e){try{localStorage.setItem(Wm(i),JSON.stringify(e))}catch{}}function Eu(){const i=$t(re.project),e=Sn.find(n=>n.slug===i.city)||Sn[0],t=[{name:"A caldeira",lat:Nt.lat,lon:Nt.lon,alt:88e3}];for(const n of[...i.flyTargets||[],...i.markers||[]])n&&Number.isFinite(n.lat)&&Number.isFinite(n.lon)&&t.push({name:n.name,lat:n.lat,lon:n.lon,alt:n.alt||3e3});return t.push({name:e.name,lat:e.lat,lon:e.lon,alt:3200}),t}function Pa(){const i=Eu();Bi.innerHTML="",i.forEach((e,t)=>{const n=document.createElement("option");n.value=String(t),n.textContent=`${t+1}. ${e.name}`,Bi.appendChild(n)}),Bi._places=i}function Xm(){lc&&(lc.innerHTML="",Ct.forEach((i,e)=>{const t=document.createElement("div");t.className="stop";const n=document.createElement("span");n.className="stop-name",n.textContent=`${e+1}. ${i.name||"ponto"} · ${Math.round(i.alt)} m · ${Math.round(i.bearing)}°`;const s=document.createElement("input");s.type="number",s.min="1",s.step="0.5",s.value=String(i.hold||4),s.title="segundos parado neste ponto",s.addEventListener("change",()=>{i.hold=Math.max(1,Number(s.value)||4),Kn()});const r=document.createElement("button");r.type="button",r.className="ghost",r.textContent="×",r.addEventListener("click",()=>{Ct.splice(e,1),Kn()}),t.appendChild(n),t.appendChild(s),t.appendChild(r),lc.appendChild(t)}))}function Kn(){const i=$t(re.project);Ct.length?i.path=Ct.slice():delete i.path,EE(i.id,Ct),ys(i),Cr(),Xm(),typeof bd=="function"&&bd(),typeof Ad=="function"&&Ad(),typeof Pa=="function"&&Pa(),Dt||Ue.draw(mt)}function Gn(){Ue.editCam=Dn?ze:null,Dt||Ue.draw(mt)}function Tu(){if(Dn){if(!Ct.length&&!window.__editPathConfirmed){const i=$t(re.project),e=dl(i).length;e>1&&xt(`gravando o primeiro ponto cria um caminho novo e o tour de ${e} paradas deixa de valer (S salva)`),window.__editPathConfirmed=!0}Ct.push({name:`Ponto ${Ct.length+1}`,lat:ze.lat,lon:ze.lon,alt:Math.round(ze.alt),bearing:Math.round(ze.bearing*10)/10,k:ze.k,hold:4}),Kn()}}function Au(){let i=null;Ct=Ct.map(e=>{const t=Math.min(6,Math.max(3,Number(e.hold)||4));let n=Number(e.bearing)||0;return i!=null&&(n=i+((n-i)%360+540)%360-180),i=n,{...e,bearing:n,hold:t,k:e.k==null?.85:e.k,alt:Math.max(260,Math.round(e.alt))}}),Kn(),xt(`caminho normalizado: ${Ct.length} pontos`)}function TE(){const i=$t(re.project),e=new Blob([JSON.stringify({project:i.id,path:Ct},null,1)],{type:"application/json"}),t=document.createElement("a");t.href=URL.createObjectURL(e),t.download=`caminho-${i.id}.json`,t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),4e3)}function $m(i){i&&(ze.lat=i.lat,ze.lon=i.lon,ze.alt=Math.max(260,i.alt||3e3),Gn())}Gi&&Gi.addEventListener("change",()=>{if(Dn=Gi.checked,Dn){const i=Ue.tour||Aa($t(re.project),{mining:re.showMining!==!1}),e=em(i,Math.min(mt,.999)*i.total);ze.lat=e.b.lat,ze.lon=e.b.lon,ze.alt=e.b.alt,ze.bearing=e.b.bearing,ze.k=Math.max(.55,e.b.k),Ct=wu(re.project),Pa(),Xm(),xt("editor de câmera: arraste no quadro, R grava um ponto")}else xt("pronto");Gn()});Wf&&Wf.addEventListener("click",Tu);if(oc&&oc){oc.addEventListener("click",()=>{Ct.pop(),Kn()}),Xf&&Xf.addEventListener("click",()=>{Kn(),xt(`caminho salvo: ${Ct.length} pontos`)}),$f&&$f.addEventListener("click",Au),qf&&qf.addEventListener("click",TE);const i=document.getElementById("edit-import");i&&i.addEventListener("change",async()=>{const e=i.files&&i.files[0];if(e){try{const t=JSON.parse(await e.text()),n=Array.isArray(t)?t:t.path;Array.isArray(n)&&n.length&&(Ct=n,Kn(),xt(`caminho importado: ${Ct.length} pontos`))}catch{xt("não consegui ler esse arquivo de caminho")}i.value=""}}),Bi&&Bi.addEventListener("change",()=>{const e=Bi._places||Eu();$m(e[Number(Bi.value)])}),Bt.addEventListener("pointerdown",e=>{Dn&&(e.clientX,e.clientY,e.shiftKey,Bt.setPointerCapture(e.pointerId))})}Bt.addEventListener("pointermove",i=>{if(!Dn||!drag)return;const e=i.clientX-drag.x,t=i.clientY-drag.y;if(drag.x=i.clientX,drag.y=i.clientY,drag.pan){const n=ze.alt*1.6/Math.max(200,Bt.clientHeight),s=ze.bearing*Math.PI/180;ze.lat+=(-t*Math.cos(s)+e*Math.sin(s))*n/111320,ze.lon+=(t*Math.sin(s)+e*Math.cos(s))*n/(111320*Math.cos(ze.lat*Math.PI/180))}else ze.bearing=(ze.bearing+e*.35)%360,ze.alt=Math.min(14e4,Math.max(260,ze.alt*Math.exp(t*.006)));Gn()});Bt.addEventListener("pointerup",()=>{drag=null});Bt.addEventListener("wheel",i=>{if(!Dn)return;i.preventDefault();const e=i.ctrlKey,t=!e&&Math.abs(i.deltaY)>=40&&Number.isInteger(i.deltaY);e||t?Cd(Math.exp(i.deltaY*(e?.0045:.0016))):qm(-i.deltaX,-i.deltaY),Gn()},{passive:!1});let xn=null;Bt.addEventListener("touchstart",i=>{if(!Dn)return;const e=i.touches;xn=e.length>=2?{mode:"two",x:(e[0].clientX+e[1].clientX)/2,y:(e[0].clientY+e[1].clientY)/2,d:Math.hypot(e[0].clientX-e[1].clientX,e[0].clientY-e[1].clientY)}:{mode:"one",x:e[0].clientX,y:e[0].clientY}},{passive:!0});Bt.addEventListener("touchmove",i=>{if(!Dn||!xn)return;const e=i.touches;if(xn.mode==="two"&&e.length>=2){i.preventDefault();const t=(e[0].clientX+e[1].clientX)/2,n=(e[0].clientY+e[1].clientY)/2,s=Math.hypot(e[0].clientX-e[1].clientX,e[0].clientY-e[1].clientY);qm(t-xn.x,n-xn.y),xn.d>10&&Cd(xn.d/Math.max(10,s)),xn={mode:"two",x:t,y:n,d:s}}else xn.mode==="one"&&e.length===1&&(i.preventDefault(),ze.bearing=(ze.bearing+(e[0].clientX-xn.x)*.35)%360,Cd(Math.exp((e[0].clientY-xn.y)*.004)),xn={mode:"one",x:e[0].clientX,y:e[0].clientY});Gn()},{passive:!1});Bt.addEventListener("touchend",()=>{xn=null});window.addEventListener("keydown",i=>{if(!Dn)return;const e=i.target&&i.target.tagName||"";if(e==="INPUT"||e==="SELECT"||e==="TEXTAREA")return;const t=i.key;if(t==="r"||t==="R"){Tu(),i.preventDefault();return}if(t==="s"||t==="S"){Kn(),xt(`caminho salvo: ${Ct.length} pontos`),i.preventDefault();return}if(t==="n"||t==="N"){Au(),i.preventDefault();return}if(t==="Backspace"){Ct.pop(),Kn(),i.preventDefault();return}if(t==="ArrowLeft"){ze.bearing-=5,Gn(),i.preventDefault();return}if(t==="ArrowRight"){ze.bearing+=5,Gn(),i.preventDefault();return}if(t==="ArrowUp"){ze.alt=Math.max(260,ze.alt*.85),Gn(),i.preventDefault();return}if(t==="ArrowDown"){ze.alt=Math.min(14e4,ze.alt*1.18),Gn(),i.preventDefault();return}if(/^[1-9]$/.test(t)){const n=Bi._places||Eu();$m(n[Number(t)-1]),i.preventDefault()}});const Fi=document.getElementById("tl"),Js=document.getElementById("tl-time"),jf=document.getElementById("tl-marks");function Ad(){const i=Ue.tour;if(!i||!Fi)return;Fi.max=String(i.total);const e=Math.min(i.total,mt*i.total);Fi.value=String(e),Js&&(Js.textContent=`${e.toFixed(1)} s / ${i.total.toFixed(1)} s`),jf&&(jf.textContent=`${i.stops.length} quadros-chave · clique num ponto para carregar e editar`);const t=document.getElementById("tl-track");t&&(t.innerHTML="",i.stops.forEach((n,s)=>{const r=document.createElement("button");r.type="button",r.title=`${s+1}. ${n.name} · ${i.starts[s].toFixed(1)} s`;const a=i.total?i.starts[s]/i.total*100:0;r.style.cssText=`position:absolute;top:6px;left:${a}%;transform:translateX(-50%);width:10px;height:18px;border-radius:3px;border:1px solid rgba(0,0,0,0.6);background:#ff7a1a;cursor:pointer;padding:0`,r.addEventListener("click",async()=>{const o=viewOf(n);ze.lat=n.lat,ze.lon=n.lon,ze.alt=Math.max(260,n.alt||3e3),ze.bearing=n.bearing||0,ze.k=n.k==null?o.k:n.k;const l=document.getElementById("fly");l&&(l.value=String(s)),Ar(),mt=i.total?i.starts[s]/i.total:0,Fi&&(Fi.value=String(i.starts[s])),Js&&(Js.textContent=`${i.starts[s].toFixed(1)} s / ${i.total.toFixed(1)} s`),await Ue.drawAsync(mt),!Dn&&Gi&&(Gi.checked=!0,Gi.dispatchEvent(new Event("change",{bubbles:!0}))),Gn(),xt(`quadro ${s+1} carregado no editor: ${n.name}`)}),t.appendChild(r)}))}Fi&&Fi.addEventListener("input",async()=>{const i=Ue.tour;if(!i)return;const e=Number(Fi.value);Js&&(Js.textContent=`${e.toFixed(1)} s / ${i.total.toFixed(1)} s`),Ar(),mt=i.total?e/i.total:0,await Ue.drawAsync(mt)});const qm=(i,e)=>{const t=ze.alt*1.6/Math.max(200,Bt.clientHeight),n=ze.bearing*Math.PI/180;ze.lat+=(-e*Math.cos(n)+i*Math.sin(n))*t/111320,ze.lon+=(e*Math.sin(n)+i*Math.cos(n))*t/(111320*Math.cos(ze.lat*Math.PI/180))},Cd=i=>{ze.alt=Math.min(14e4,Math.max(260,ze.alt*i))};window.__edit={on:i=>{Gi.checked=i,Gi.dispatchEvent(new Event("change",{bubbles:!0}))},cam:ze,path:()=>Ct,fly:(i,e,t,n)=>{ze.lat=i,ze.lon=e,ze.alt=t,ze.k=Math.max(.55,ze.k||.85),n!=null&&(ze.bearing=n),Gn()},record:Tu,normalize:Au,save:()=>Kn(),state:()=>({on:Dn,points:Ct.length,cam:{...ze}})};km();window.__t=()=>mt;const Te=i=>document.getElementById(i),Rr={title:"",subtitle:"",end:"",accent:"#ff7a1a",font:"Helvetica, Arial, sans-serif",bars:0,contrast:1,saturation:1,warmth:0,vignette:0,grain:0,fade:0},jm={Original:{},Trailer:{title:"A CALDEIRA",subtitle:"Um vulcão sob 13 cidades",end:"vulcao.org",bars:.07,contrast:1.18,saturation:.85,vignette:.6,grain:.12,fade:1,font:"Impact, sans-serif"},Documentário:{title:"O chão que pisamos",bars:.05,contrast:1.06,warmth:.12,vignette:.35,grain:.05,fade:.8,accent:"#e8c07a",font:"Georgia, serif"},Plantão:{title:"TERRAS RARAS",accent:"#ff2d2d",contrast:1.12,saturation:1.15,fade:.3},Atlas:{saturation:.35,contrast:1.1,accent:"#5fd0ff",vignette:.25}},AE=[["title","Título","text"],["subtitle","Subtítulo","text"],["end","Cartela final","text"],["accent","Cor de destaque","color"],["font","Fonte","select"],["bars","Faixas de cinema",0,.14],["contrast","Contraste",.7,1.5],["saturation","Saturação",0,1.6],["warmth","Calor",0,.4],["vignette","Vinheta",0,1],["grain","Grão",0,.4],["fade","Fade (s)",0,2]],Na=(i,e)=>{try{return JSON.parse(localStorage.getItem(i))??e}catch{return e}},_r=(i,e)=>{try{localStorage.setItem(i,JSON.stringify(e))}catch{}};let Pe={...Rr,...Na("studio.look",{})},fs=Na("studio.templates",{}),Si="";const an=window.__film,CE=an.drawOverlay.bind(an),_o=document.createElement("canvas"),Zo=document.createElement("canvas");Zo.width=Zo.height=256;{const i=Zo.getContext("2d"),e=i.createImageData(256,256);for(let t=0;t<e.data.length;t+=4)e.data[t]=e.data[t+1]=e.data[t+2]=Math.random()*255,e.data[t+3]=255;i.putImageData(e,0,0)}an.drawOverlay=(i,e)=>{const t=an.width,n=an.height,s=an.ctx,r=Math.min(t,n)/1080;_o.width=t,_o.height=n;const a=_o.getContext("2d");if(a.filter=`contrast(${Pe.contrast}) saturate(${Pe.saturation}) sepia(${Pe.warmth})`,a.drawImage(e||an.renderer.domElement,0,0,t,n),a.filter="none",Pe.vignette){const v=a.createRadialGradient(t/2,n/2,Math.min(t,n)*.35,t/2,n/2,Math.hypot(t,n)/2);v.addColorStop(0,"transparent"),v.addColorStop(1,`rgba(0,0,0,${Pe.vignette})`),a.fillStyle=v,a.fillRect(0,0,t,n)}Pe.grain&&(a.globalAlpha=Pe.grain,a.globalCompositeOperation="overlay",a.translate(-(i*9973%256),-(i*7919%256)),a.fillStyle=a.createPattern(Zo,"repeat"),a.fillRect(0,0,t+256,n+256),a.setTransform(1,0,0,1,0,0),a.globalAlpha=1,a.globalCompositeOperation="source-over"),it.top=Math.round(n*Pe.bars),CE(i,_o);const o=an.tour?.total||1,l=i*o;s.save(),s.textAlign="center";const c=it.top;if(c){s.fillStyle="#000",s.fillRect(0,0,t,c),s.fillRect(0,n-c,t,c),s.fillStyle="#999",s.font=`${15*r}px sans-serif`;const p=an.patchAlpha>.05&&an.patchCredit?an.patchCredit+" · base Sentinel-2 L2A (Copernicus)":"Imagens: Sentinel-2 L2A (Copernicus) · relevo SRTM/NASA · pontos OpenStreetMap",m=Te("mining-mode"),y=!!(an.anm&&(!m||m.value!=="nenhuma"));s.fillText(p,t/2,n-c/2,t*.94),y&&s.fillText("Mineração: ANM SIGMINE, processos ativos, CC BY · vulcao.org",t/2,n-c/2+20*r,t*.94)}const d=Pe.titleSize||86,u=Pe.titleIn??.6,h=Pe.titleOut??.6,f=Pe.titleAnim||"fade",g=(v,p,m,y)=>{if(v<=0||!p)return;const _=f==="slide"?(1-Math.min(1,v))*40*r:0;s.globalAlpha=f==="none"?1:Math.min(1,v),s.shadowColor="#000",s.shadowBlur=24*r,s.fillStyle="#fff",s.font=`700 ${d*r}px ${Pe.font}`,s.fillText(p,t/2,y-_,t*.88),s.fillStyle=Pe.accent,s.fillRect(t/2-60*r,y+28*r-_,120*r,4*r),s.fillStyle="#fff",s.font=`400 ${Math.round(d*.4)*r}px ${Pe.font}`,m&&s.fillText(m,t/2,y+d*1.02*r-_,t*.85),s.globalAlpha=1,s.shadowBlur=0};if(g(Math.min(l/u,(3.6-l)/h),Pe.title,Pe.subtitle,n*.3),g((l-(o-2.2))/h,Pe.end,"",n*.42),Pe.fade){const v=1-Math.min(1,l/Pe.fade,(o-l)/Pe.fade);v>0&&(s.fillStyle=`rgba(0,0,0,${v})`,s.fillRect(0,0,t,n))}s.restore()};const $s=()=>an.tour&&an.drawAsync(window.__t());function fn(i){i&&(Pe={...Rr,...i}),typeof Qo=="function"&&Qo(),it.accent=Pe.accent,it.font=Pe.font,document.documentElement.style.setProperty("--accent",Pe.accent),_r("studio.look",Pe),$s()}function Ua(){Te("custom").replaceChildren(...AE.map(([i,e,t,n])=>{const s=document.createElement("label");s.className="field",s.textContent=e;const r=document.createElement(t==="select"?"select":"input");if(t==="select")for(const a of[Rr.font,"Georgia, serif","Impact, sans-serif","Courier New, monospace"])r.add(new Option(a.split(",")[0],a));else typeof t=="number"?Object.assign(r,{type:"range",min:t,max:n,step:.01}):r.type=t;return r.value=Pe[i],r.oninput=()=>{Pe[i]=typeof t=="number"?+r.value:r.value,fn()},s.append(r),s}))}function Pr(){Te("look-del").hidden=!fs[Si],Te("presets").replaceChildren(...Object.entries({...jm,...fs}).map(([i,e])=>{const t=document.createElement("button");return t.textContent=i,t.className=i===Si?"on":"",t.onclick=()=>{Si=i,fn(e),Ua(),Pr()},t}))}Te("look-save").onclick=()=>{let i=1;for(;fs[`Meu template ${i}`];)i++;Si=Te("look-name").value.trim()||`Meu template ${i}`,jm[Si]&&(Si+=" (meu)"),fs[Si]={...Pe},_r("studio.templates",fs),Te("look-name").value="",Pr()};Te("look-del").onclick=()=>{delete fs[Si],Si="",_r("studio.templates",fs),Pr()};Te("look-exp").onclick=()=>{const i=wt(),e=i&&i.project||{},t=(i&&i.tour&&i.tour.stops||[]).map(r=>({id:r.id,name:r.name,text:r.text,hold:Math.round((r.hold||0)*10)/10,alt:r.alt,bearing:r.bearing,view:r.view})),n={kind:"vulcao-template",version:1,project:e.id,look:Pe,stops:t},s=document.createElement("a");s.href=URL.createObjectURL(new Blob([JSON.stringify(n,null,2)],{type:"application/json"})),s.download=`template-vulcao-${e.id||"filme"}.json`,s.click()};Te("look-imp").onchange=async i=>{const e=i.target.files&&i.target.files[0];if(e){try{const t=JSON.parse(await e.text()),n=t&&t.look?t.look:t;fn({...Rr,...n});const s=wt();s&&s.tour&&Array.isArray(t.stops)&&t.stops.length&&(t.stops.forEach(r=>{const a=s.tour.stops.find(o=>o.id===r.id);if(a){for(const o of["name","text","hold","alt","bearing","view"])r[o]!==void 0&&(a[o]=r[o]);_i(a)}}),wi=""),Ua(),Pr(),tn(),Lr(),Te("status").textContent="template importado: "+e.name+(Array.isArray(t.stops)?` (${t.stops.length} paradas)`:"")}catch{Te("status").textContent="arquivo de template inválido"}i.target.value=""}};function Ym(i){document.querySelectorAll("[data-tab]").forEach(e=>e.classList.toggle("on",e===i)),document.querySelectorAll("[data-pane]").forEach(e=>e.hidden=e.dataset.pane!==i.dataset.tab)}document.querySelectorAll("[data-tab]").forEach(i=>i.onclick=()=>Ym(i));const bi=i=>{const e=Te("tl");e.value=Math.max(0,Math.min(+e.max,i)),e.dispatchEvent(new Event("input"))},xr=i=>bi(window.__t()*(an.tour?.total||0)+i/+Te("fps").value);Te("t-start").onclick=()=>bi(0);Te("t-prev").onclick=()=>xr(-1);Te("t-next").onclick=()=>xr(1);const kn=Te("lanes"),Yf=Te("tl-ruler"),cc=Te("tl-play"),Kf=Te("tl-clock");let bn=1,Jn=0,Ln=null;const Rd=i=>`${Math.floor(i/60)}:${String(Math.floor(i%60)).padStart(2,"0")}`,Jf=(i,e)=>(i-Jn)/(e/bn)*100;function wt(){return window.__film}function Ai(){const i=wt();return i&&i.tour&&i.tour.total||1}function RE(){const i=wt();if(!i||!i.tour)return[];const e=i.tour,t=[];e.stops.map((d,u)=>({kind:"stop",i:u,label:d.name||d.id,t0:e.starts[u],t1:e.starts[u]+(e.starts[u+1]??e.total)-e.starts[u]-0,color:"#3b6ea5"}));const n=e.stops.map((d,u)=>{const h=e.starts[u],g=(e.starts[u+1]??e.total)-h;return{kind:"stop",i:u,label:d.name||d.id,t0:h,t1:h+g*.82,color:"#3b6ea5"}});t.push({id:"cam",name:"Câmera",items:n});const s=[],r=i.project||{};r.title&&s.push({kind:"opening",i:0,label:r.title,t0:0,t1:Math.min(4.6,e.total),color:"#8a5a2c"}),Pe.title&&s.push({kind:"title",i:0,label:Pe.title,t0:0,t1:Math.min(4.2,e.total),color:"#a05a2c"}),Pe.end&&s.push({kind:"end",i:0,label:Pe.end,t0:Math.max(0,e.total-2.6),t1:e.total,color:"#7a4a8f"}),t.push({id:"title",name:"Títulos",items:s});const a=[];e.stops.forEach((d,u)=>{for(const h of d.clipSchedule||[])a.push({kind:"caption",i:u,clip:h,label:(h.text||d.text||"").slice(0,60),t0:h.t0,t1:h.t1,color:"#2f7d5a"});if(!(d.clipSchedule||[]).length&&d.text){const h=e.starts[u];a.push({kind:"caption",i:u,label:d.text.slice(0,60),t0:h,t1:h+(e.starts[u+1]??e.total)-h,color:"#2f7d5a"})}}),t.push({id:"caps",name:"Legendas",items:a});const o=i.project||{},l=[];i.anm&&o.anmTiming&&l.push({kind:"anm",i:0,label:"ANM",t0:o.anmTiming[0]*e.total,t1:o.anmTiming[1]*e.total,color:"#a33a3a"}),(o.markers||[]).length&&o.markerTiming&&l.push({kind:"markers",i:0,label:"Pontos e nomes",t0:o.markerTiming[0]*e.total,t1:o.markerTiming[1]*e.total,color:"#8a7a2a"}),t.push({id:"layers",name:"Camadas",items:l});const c=[];return e.stops.forEach((d,u)=>{for(const h of d.clipSchedule||[])h.file&&c.push({kind:"audio",i:u,clip:h,label:h.file.split("/").pop(),t0:h.t0,t1:h.t1,color:"#4a5a8a"})}),t.push({id:"audio",name:"Áudio",items:c}),t}function PE(){if(!Yf)return;const e=Ai()/bn,t=e>90?15:e>40?10:e>15?5:1,n=[];for(let s=Math.ceil(Jn/t)*t;s<=Jn+e+.001;s+=t){const r=(s-Jn)/e*100;n.push(`<i style="left:${r}%" data-t="${s}"><b>${Rd(s)}</b></i>`)}Yf.innerHTML=n.join("")}function tn(){const i=wt();if(!i||!i.tour||!kn)return;const e=Ai(),t=RE();kn.innerHTML=t.map(s=>{const r=s.items.map(a=>{const o=Jf(a.t0,e),l=Math.max(.4,Jf(a.t1,e)-o);if(o>100||o+l<0)return"";const c=Ln&&Ln.kind===a.kind&&Ln.i===a.i?" on":"",d=`${a.label} · ${a.t0.toFixed(1)}s → ${a.t1.toFixed(1)}s`;return`<button class="blk${c}" data-kind="${a.kind}" data-i="${a.i}" data-t0="${a.t0}"
        style="left:${o}%;width:${l}%;--c:${a.color}" title="${d.replace(/"/g,"&quot;")}">${a.label}<i class="hnd" data-kind="${a.kind}" data-i="${a.i}" title="arraste para mudar a duração"></i></button>`}).join("");return`<div class="lane" data-lane="${s.id}"><span class="lane-name">${s.name}</span><div class="lane-track">${r}</div></div>`}).join(""),PE(),Km(),IE();const n=document.getElementById("sum-stops");if(n){const s=wt(),r=Ai();n.textContent=s&&s.tour?s.tour.stops.length:0,document.getElementById("sum-sec").textContent=r.toFixed(1),document.getElementById("sum-frames").textContent=Math.round(r*(+Te("fps").value||30))}}function Km(){if(!cc)return;const i=Ai(),e=window.__t()*i,t=i/bn,n=(e-Jn)/t*100;cc.style.left=`${n}%`,cc.style.opacity=n>=0&&n<=100?1:0,Kf&&(Kf.textContent=`${Rd(e)} / ${Rd(i)}`)}function Pd(i,e,t){Ln={kind:i,i:e},Ld(2),typeof t=="number"&&Number.isFinite(t)&&bi(Math.max(0,t)),tn(),Lr()}const Qt=(i,e)=>{const t=document.createElement("label");t.className="field";const n=document.createElement("span");return n.textContent=i,t.append(n,e),t},Vs=(i,e)=>{const t=document.createElement("input");return t.type="text",t.value=i||"",t.oninput=()=>e(t.value),t},Zf=(i,e)=>{const t=document.createElement("textarea");return t.rows=3,t.value=i||"",t.oninput=()=>e(t.value),t},Gs=(i,e,t,n,s)=>{const r=document.createElement("input");return r.type="number",r.value=i,t!=null&&(r.min=t),n!=null&&(r.max=n),r.step=s||.1,r.oninput=()=>e(+r.value),r},LE=(i,e)=>{const t=document.createElement("input");return t.type="color",t.value=i||"#ff7a1a",t.oninput=()=>e(t.value),t};function Lr(){const i=Te("item-body");if(!i)return;const e=wt();if(!e||!e.tour){i.innerHTML="<p class='status'>carregando o filme…</p>";return}const t=e.tour,n=Te("item-head");if(!Ln){const c=Te("inspector");c&&(c.hidden=!0),i.replaceChildren();return}const s=Te("inspector");s&&(s.hidden=!1);const{kind:r,i:a}=Ln,o=t.stops[a];i.replaceChildren();const l=(...c)=>i.append(...c);if(r==="stop"){n&&(n.textContent=`Parada ${a+1}: ${o.name||o.id}`),l(Qt("Nome na tela",Vs(o.name,v=>{o.name=v,_i(o),wi="",tn()})));const c=document.createElement("button");c.textContent="Duplicar parada",c.onclick=()=>{Lu();const v=wt(),p={...o,id:o.id+"-copia"+Date.now().toString().slice(-4)},m=v.project.blocks||v.project.stops,y=m.findIndex(_=>_.id===o.id);y>=0&&m.splice(y+1,0,p),window.__rebuildTour&&window.__rebuildTour(),wi="",tn(),Te("status").textContent="parada duplicada"};const d=v=>{const p=(o.narration||[])[0],m=!!(p&&p.text&&p.text!==o.text);let y=i.querySelector(".warn");m&&!y?(y=document.createElement("p"),y.className="warn",y.textContent="a voz gravada ainda diz o texto antigo: regrave a narração desta parada",(v&&v.closest("label")?v.closest("label"):i).after(y)):!m&&y&&y.remove()},u=Zf(o.text,v=>{o.text=v,_i(o),$s(),d(u)});l(Qt("Legenda falada",u)),d(u);const h=(o.narration||[])[0];if(h&&h.text&&h.text!==o.text){const v=document.createElement("p");v.className="warn",v.textContent="a voz gravada ainda diz o texto antigo: regrave a narração desta parada",l(v)}l(Qt("Duração (s)",Gs(Math.round((o.hold||6)*10)/10,v=>{o.hold=Math.max(1,v),_i(o),wi="",tn()},1,60,.5))),l(Qt("Altitude (m)",Gs(Math.round(o.alt||6e3),v=>{o.alt=v,_i(o)},260,14e4,100))),l(Qt("Rumo (°)",Gs(Math.round(o.bearing||0),v=>{o.bearing=v,_i(o)},0,360,1)));const f=document.createElement("button");f.textContent="Ver este instante",f.onclick=()=>bi(t.starts[a]+.05);const g=document.createElement("div");g.className="actions",g.append(f,c),i.prepend(g);return}if(r==="opening"){const c=e.project||{};n&&(n.textContent="Título de abertura (o que o filme escreve)"),l(Qt("Título",Vs(c.title,h=>{c.title=h,$s(),tn()}))),l(Qt("Subtítulo",Vs(c.subtitle,h=>{c.subtitle=h,$s()})));const d=document.createElement("button");d.textContent="Ver este instante",d.onclick=()=>bi(.6);const u=document.createElement("div");u.className="actions",u.append(d),i.prepend(u);return}if(r==="title"||r==="end"){n&&(n.textContent=r==="title"?"Título de abertura":"Cartela final");const c=r==="title"?"title":"end",d=()=>{const h=Ai(),f=window.__t()*h;f<.9||f>Math.min(3.2,h-.2)?bi(Math.min(1.2,h*.1)):$s()};l(Qt(r==="title"?"Título":"Cartela",Vs(Pe[c],h=>{Pe[c]=h,fn(),d(),tn()}))),r==="title"&&l(Qt("Subtítulo",Vs(Pe.subtitle,h=>{Pe.subtitle=h,fn(),d()}))),l(Qt("Fonte",Vs(Pe.font,h=>{Pe.font=h,fn()}))),l(Qt("Cor de destaque",LE(Pe.accent,h=>{Pe.accent=h,fn()}))),l(Qt("Tamanho",Gs(Pe.titleSize||86,h=>{Pe.titleSize=h,fn()},30,160,2))),l(Qt("Entrada (s)",Gs(Pe.titleIn??.6,h=>{Pe.titleIn=h,fn()},0,3,.1))),l(Qt("Saída (s)",Gs(Pe.titleOut??.6,h=>{Pe.titleOut=h,fn()},0,3,.1)));const u=document.createElement("select");for(const[h,f]of[["fade","surgir"],["slide","subir"],["none","sem animação"]])u.add(new Option(f,h));u.value=Pe.titleAnim||"fade",u.onchange=()=>{Pe.titleAnim=u.value,fn()},l(Qt("Animação",u));return}if(r==="caption"||r==="audio"){n&&(n.textContent=`${r==="caption"?"Legenda":"Áudio"} · parada ${a+1}`),l(Qt("Texto",Zf(o.text,d=>{o.text=d,$s()})));const c=document.createElement("p");c.className="status",c.textContent=`${(t.starts[a]||0).toFixed(1)} s → ${(t.starts[a+1]??t.total).toFixed(1)} s`,l(c);return}if(r==="anm"||r==="markers"){n&&(n.textContent=r==="anm"?"Camada ANM":"Pontos e nomes");const c=document.createElement("p");c.className="status",c.textContent="esta faixa é controlada pelos dados do projeto (janela de tempo) e pelo seletor de camadas",l(c)}}function IE(){const i=Te("story");if(!i)return;const e=wt();if(!e||!e.tour){i.innerHTML='<p class="status hint">carregando o filme…</p>';return}const t=e.tour,n=r=>String(r??"").replace(/&/g,"&amp;").replace(/</g,"&lt;"),s=[];Ln||s.push('<p class="status hint">clique numa parada para editar à direita</p>'),t.stops.forEach((r,a)=>{const o=Ln&&Ln.kind==="stop"&&Ln.i===a?" on":"",l=(t.starts[a+1]??t.total)-(t.starts[a]||0),c=(r.narration||[]).length?" · voz":"",d=n(r.text||"");s.push(`<button class="card${o}" type="button" data-i="${a}">
      <span class="n">${a+1}</span>
      <span class="mid"><b>${n(r.name||r.id)}</b><small>${l.toFixed(1)} s${c}</small><em>${d.slice(0,70)}${d.length>70?"…":""}</em></span>
    </button>`)}),i.innerHTML=s.join("");for(const r of i.querySelectorAll(".card"))r.onclick=()=>{const a=+r.dataset.i;Pd("stop",a,(t.starts[a]||0)+.05)};va()}const yr="studio.guia";var en=Na(yr,{off:!1});function va(){en||(en=Na(yr,{off:!1}));const i=Te("guide");if(!i||(i.hidden=!!en.off,en.off))return;const e=en.open===!0;i.classList.toggle("open",e);const t=Te("guide-steps");t&&(t.hidden=!e);const n=wt();for(const s of i.querySelectorAll("li")){const r=s.dataset.g,a=r==="1"?!!(n&&n.tour):!!en["g"+r];s.classList.toggle("done",a)}}function Ld(i){en||(en=Na(yr,{off:!1})),!en["g"+i]&&(en["g"+i]=!0,_r(yr,en),va())}{const i=Te("guide-close");i&&(i.onclick=()=>{en.off=!0,_r(yr,en),va()});const e=Te("guide-toggle");e&&(e.onclick=()=>{en.open=en.open===!1,_r(yr,en),va()});const t=Te("play");t&&t.addEventListener("click",()=>Ld(3));const n=Te("render");n&&n.addEventListener("click",()=>Ld(4)),va()}const Id=i=>`vulcao.film.${i}`;let Qf=null;function Jm(){const i=wt();return!i||!i.tour?null:{v:1,project:i.project&&i.project.id||"",savedAt:Date.now(),look:Pe,stops:i.tour.stops.map(e=>({id:e.id,name:e.name,text:e.text,hold:e.hold,alt:e.alt,bearing:e.bearing,view:e.view,lat:e.lat,lon:e.lon}))}}function Cu(){const i=Jm();if(!i||!i.project)return;const e=DE();if(i.stops.filter(s=>!e.has(s.id)).length){const s=Te("save-state");s&&(s.textContent="não salvei: o filme em tela é de outro projeto");return}try{localStorage.setItem(Id(i.project),JSON.stringify(i))}catch{}const n=Te("save-state");n&&(n.textContent="salvo "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}))}let Ru=!1;function Qo(){if(!Ru)return;const i=Te("save-state");i&&(i.textContent="salvando…"),clearTimeout(Qf),Qf=setTimeout(Cu,700)}function DE(){const i=wt(),e=i&&i.project,t=new Set;if(e)for(const n of[...e.stops||[],...e.blocks||[]])n&&n.id&&t.add(n.id);return t.add("territorio"),t}function NE(){const i=wt(),e=i&&i.project;if(!e||!e.id)return!1;let t=null;try{t=JSON.parse(localStorage.getItem(Id(e.id))||"null")}catch{return!1}if(!t||!Array.isArray(t.stops)||!t.stops.length)return!1;if(t.v&&t.v>1){const o=Te("save-state");return o&&(o.textContent="edições salvas em formato mais novo: não carreguei"),!1}if(!t.v){const o=Te("save-state");o&&(o.textContent="edições salvas em formato antigo: carreguei e vou regravar")}const n=e.blocks&&e.blocks.length?e.blocks:e.stops||[],s=new Map(n.map(o=>[o.id,o]));if(t.stops.filter(o=>o&&o.id&&!s.has(o.id)&&o.id!=="territorio").length){try{localStorage.removeItem(Id(e.id))}catch{}const o=Te("save-state");return o&&(o.textContent="edição salva de outro filme: descartada"),!1}const a=t.stops.map(o=>{const l=s.get(o.id)||{...o};for(const c of["name","text","hold","alt","bearing","view","lat","lon"])o[c]!==void 0&&(l[c]=o[c]);return l}).filter(Boolean);return a.length?(e.blocks&&e.blocks.length?e.blocks=a:e.stops=a,t.look&&(Pe={...Rr,...t.look},it.accent=Pe.accent,it.font=Pe.font),window.__rebuildTour&&window.__rebuildTour(),wi="",!0):!1}let ep=!1;const UE=setInterval(()=>{if(ep||!window.__film||!window.__film.tour||!window.__film.project)return;ep=!0,clearInterval(UE);const i=NE();Ru=!0,i&&(fn(Pe),Ua(),Pr(),tn(),Lr(),Te("status").textContent="edições salvas deste filme restauradas")},800);window.__saveFilm=Cu;const sr=[];let el=[];function Pu(){const i=wt();return!i||!i.tour?null:{look:{...Pe},stops:i.tour.stops.map(e=>({id:e.id,name:e.name,text:e.text,hold:e.hold,alt:e.alt,bearing:e.bearing,view:e.view}))}}function Lu(){const i=Pu();i&&(sr.push(i),sr.length>60&&sr.shift(),el=[])}function Zm(i){if(!i)return;Pe={...Rr,...i.look},it.accent=Pe.accent,it.font=Pe.font;const e=wt();if(e&&e.tour){const t=e.project||{},n=t.blocks&&t.blocks.length?t.blocks:t.stops||[],s=new Map(n.map(a=>[a.id,a])),r=i.stops.map(a=>{const o=s.get(a.id)||{...a};for(const l of["name","text","hold","alt","bearing","view"])a[l]!==void 0&&(o[l]=a[l]);return o});t.blocks&&t.blocks.length?t.blocks=r:t.stops=r,window.__rebuildTour&&window.__rebuildTour()}fn(Pe),wi="",Qo(),tn(),Lr(),Ua()}function Iu(){sr.length&&(el.push(Pu()),Zm(sr.pop()),Te("status").textContent="desfeito")}function tl(){el.length&&(sr.push(Pu()),Zm(el.pop()),Te("status").textContent="refeito")}window.__undo=Iu;window.__redo=tl;window.__pushHistory=Lu;window.addEventListener("keydown",i=>{const e=i.target;if(e&&e.closest&&e.closest("input, select, textarea"))return;const t=(i.key||"").toLowerCase(),n=i.code||"",s=i.ctrlKey||i.metaKey,r=t==="z"||n==="KeyZ",a=t==="y"||n==="KeyY";if(s&&r){i.preventDefault(),i.shiftKey?tl():Iu();return}if(s&&a){i.preventDefault(),tl();return}});function _i(i){i&&typeof i.hold=="number"&&(i.hold=Math.round(i.hold*10)/10);const e=wt(),t=e&&e.project;if(!(!t||!i)){for(const n of[t.blocks,t.stops]){const s=(n||[]).find(r=>r&&r.id===i.id);s&&(s.name=i.name,s.text=i.text,s.hold=i.hold,s.alt=i.alt,s.bearing=i.bearing)}window.__rebuildTour&&window.__rebuildTour(),Qo()}}function OE(i,e,t,n){const s=wt();if(!s||!s.tour)return!1;const r=s.tour;if(i==="stop"){if(e===0)return!1;const a=r.stops[e-1],o=Math.max(1,(a.hold||6)+t);if(Math.abs(o-(a.hold||6))<.05)return!1;a.hold=o,_i(a)}else if(i==="caption"||i==="audio"){const a=n;if(!a)return!1;const o=Math.max(0,(a.start??0)+t),l=Math.max(.5,(a.end??o+2)-(a.start??0));a.start=o,a.end=o+l,a.t0=(r.starts[e]||0)+o,a.t1=a.t0+l}else return!1;return _i(i==="stop"?r.stops[e]:null),!0}function FE(i,e,t,n){const s=wt();if(!s||!s.tour)return!1;const r=s.tour;if(i==="stop"){const a=r.stops[e];a.hold=Math.max(1,(a.hold||6)+t)}else if(i==="caption"||i==="audio"){if(!n)return!1;const a=Math.max(.5,(n.end??2)-(n.start??0)+t);n.end=(n.start??0)+a,n.t1=n.t0+a}else return!1;return _i(i==="stop"?r.stops[e]:null),!0}if(kn){let i=null;const e=a=>{const o=a.target.closest?a.target.closest(".hnd"):null;let l=a.target.closest?a.target.closest(".blk"):null;if(!l){const u=a.target.closest?a.target.closest(".lane-track"):null;if(u){const h=u.getBoundingClientRect(),f=a.clientX-h.left;for(const g of u.querySelectorAll(".blk")){const v=g.getBoundingClientRect();if(f>=v.left-h.left&&f<=v.right-h.left){l=g;break}}}}if(!l)return!1;const d=l.closest(".lane-track").getBoundingClientRect();return i={b:l,x0:a.clientX,w:d.width,kind:l.dataset.kind,i:+l.dataset.i,resize:!!o},!0},t=a=>{if(!i)return;const o=a.clientX-i.x0;Math.abs(o)<4||(i.moved=!0,i.b.style.transform=`translateX(${o}px)`,i.b.style.opacity=".55")},n=a=>{if(!i)return;const o=i;i=null;const l=a.clientX-o.x0;o.b.style.transform="",o.b.style.opacity="";const c=Ai();if(Math.abs(l)<4){Pd(o.kind,o.i,+(o.b.dataset.t0||0));return}let d=l/o.w*(c/bn);if(a.shiftKey&&(d=Math.round(d*2)/2),!o.resize&&o.kind==="stop"){const f=wt(),g=+(o.b.dataset.t0||0),v=g+d;let p=null;for(const m of f.tour.starts){const y=Math.abs(m-v);y<.6&&(!p||y<p.diff)&&(p={st:m,diff:y})}p&&(d=p.st-g)}let u=null;if((o.kind==="caption"||o.kind==="audio")&&(u=(wt().tour.stops[o.i].clipSchedule||[])[0]),Lu(),!(o.resize?FE(o.kind,o.i,d,u):OE(o.kind,o.i,d,u))){const f=document.getElementById("item-head");f&&(f.textContent=o.kind==="stop"?"a primeira parada não se move":"este bloco não desliza")}wi="",tn()};kn.addEventListener("pointerdown",a=>{if(e(a))try{kn.setPointerCapture(a.pointerId)}catch{}}),window.addEventListener("pointermove",t,!0),window.addEventListener("pointerup",n,!0),window.addEventListener("mousemove",a=>{i&&t(a)},!0),window.addEventListener("mouseup",a=>{i&&n(a)},!0),kn.addEventListener("click",a=>{const o=a.target.closest(".blk");if(o){Pd(o.dataset.kind,+o.dataset.i,+o.dataset.t0);return}});const s=a=>{const o=kn.querySelector(".lane-track");if(!o)return;const l=o.getBoundingClientRect(),c=Math.min(1,Math.max(0,(a.clientX-l.left)/l.width));bi(Jn+c*(Ai()/bn))};let r=!1;kn.addEventListener("pointerdown",a=>{a.target.closest(".blk")||(r=!0,kn.setPointerCapture(a.pointerId),s(a))}),kn.addEventListener("pointermove",a=>{r&&s(a)}),kn.addEventListener("pointerup",()=>{r=!1})}document.addEventListener("pointerup",i=>{if(document.documentElement.classList.remove("dragging-comp"),!No)return;const e=No;No=null;const t=document.getElementById("lanes");if(!t)return;const n=t.getBoundingClientRect();if(i.clientX<n.left||i.clientX>n.right||i.clientY<n.top||i.clientY>n.bottom)return;const s=t.querySelector(".lane-track");if(!s)return;const r=s.getBoundingClientRect(),a=Math.min(1,Math.max(0,(i.clientX-r.left)/r.width));zE(e,Jn+a*(Ai()/bn))});Te("tl-undo")&&(Te("tl-undo").onclick=()=>Iu());Te("tl-redo")&&(Te("tl-redo").onclick=()=>tl());Te("tl-collapse")&&(Te("tl-collapse").onclick=i=>{const e=document.getElementById("timeline");e.classList.toggle("collapsed"),i.target.textContent=e.classList.contains("collapsed")?"abrir":"recolher"});Te("tl-in")&&(Te("tl-in").onclick=()=>{bn=Math.min(8,bn*1.6),Qm(),tn()});Te("tl-out")&&(Te("tl-out").onclick=()=>{bn=Math.max(1,bn/1.6),Qm(),tn()});Te("tl-fit")&&(Te("tl-fit").onclick=()=>{bn=1,Jn=0,tn()});function Qm(){const i=Ai(),e=i/bn;Jn=Math.min(Math.max(0,window.__t()*i-e/2),Math.max(0,i-e))}let wi="",tp="",np=0;function eg(){const i=wt();if(i&&i.tour){const t=JSON.stringify([i.tour.total,i.tour.stops.map(n=>[n.name,n.text,n.hold,n.alt,n.bearing]),Ln,bn,Math.round(Jn*10)]);t!==wi&&(wi=t,tn()),Km()}const e=Date.now();if(Ru&&e-np>4e3){const t=Jm();if(t){const n=JSON.stringify(t.stops)+JSON.stringify(t.look);n!==tp&&(tp=n,Cu())}np=e}requestAnimationFrame(eg)}addEventListener("keydown",i=>{const e=i.target;e&&e.closest&&e.closest("input, select, textarea")||(i.code==="Space"&&(i.preventDefault(),document.activeElement.blur(),Te("play").click()),i.key==="ArrowLeft"&&xr(i.shiftKey?-30:-1),i.key==="ArrowRight"&&xr(i.shiftKey?30:1),i.key==="Home"&&bi(0),i.key==="Escape"&&(Ln=null,tn(),Lr()))});Te("t-start")&&(Te("t-start").onclick=()=>bi(0));Te("t-prev")&&(Te("t-prev").onclick=()=>xr(-1));Te("t-next")&&(Te("t-next").onclick=()=>xr(1));Ua();Pr();fn();tn();Lr();eg();const kE={Efeitos:[["Filtro cinematográfico","véu de 30% e brilho em screen, só no render"],["Contorno municipal","divisa do IBGE, forte no município da vez"],["Anéis da caldeira","geometria traçada no construtor"],["Rótulos e líderes","nomes com ponto e linha de chamada"],["Processos ANM","fase do processo, não mina em operação"]],Filtros:[["Trailer","contraste, vinheta, grão, faixas"],["Documentário","calor e grão leves"],["Plantão","vermelho de destaque"],["Atlas","dessaturado, azul"]],Ferramentas:[["Câmera","altitude, rumo e giro por parada"],["Roteiro","paradas, tempos e falas"],["Modelos","conjuntos de paradas salvos"],["Saída","tamanho, quadros/s e render"]]};function BE(i){const e=document.createElement("canvas");e.width=132,e.height=52;const t=e.getContext("2d");if(t.fillStyle="#12161a",t.fillRect(0,0,e.width,e.height),i.kind==="name3d")sm(t,{...i.params,size:15,rot:0,text:(i.params.text||"").split(" ")[0]},66,27,1,1);else{const n=i.params.variant==="arrow"?62:78,s=i.params.variant==="arrow"?20:9;t.fillStyle=i.params.wood||"#8a5a33",t.fillRect(66-n/2,16,n,20),t.fillStyle=i.params.red||"#b3202a",t.fillRect(66-n/2,16,n,s),t.fillStyle=i.params.font||"#ffffff",t.textAlign="center",t.textBaseline="middle";const r=(o,l,c,d)=>{let u=c;t.font=`${d} ${u}px Helvetica,Arial,sans-serif`;const h=String(o);for(;u>4&&t.measureText(h).width>l;)u-=.5,t.font=`${d} ${u}px Helvetica,Arial,sans-serif`;if(t.measureText(h).width<=l)return h;let f=h;for(;f.length>1&&t.measureText(f+"…").width>l;)f=f.slice(0,-1);return f+"…"},a=r((i.params.text||"").toUpperCase(),n-8,8,700);t.fillText(a,66,i.params.variant==="arrow"?26:20),i.params.sub&&i.params.variant!=="arrow"&&(t.fillStyle="rgba(255,246,232,0.95)",t.fillText(r(i.params.sub,n-8,6,500),66,30))}return e}let No=null;function zE(i,e){const t=wt();if(!t||!t.project||!t.tour)return Dd(i);const n=t.tour;let s=0;for(let c=0;c<n.stops.length;c++){const d=(n.starts[c+1]==null?n.total:n.starts[c+1])-n.starts[c];if(e>=n.starts[c]&&e<n.starts[c]+d){s=c;break}}const r=n.stops[s],a=r.lat!=null?r.lat:-21.867,o=r.lon!=null?r.lon:-46.572;t.project.inserts=[...t.project.inserts||[],{...i.params,id:`${i.id}-${Date.now().toString(36)}`,kind:i.kind,lat:a,lon:o,lift:50,showAt:r.id,altMax:i.kind==="name3d"?34e3:2e4}],window.__rebuildTour&&window.__rebuildTour();const l=Te("status");l&&(l.textContent=`${i.name} inserido em "${r.name}"`)}function Dd(i){const e=wt();if(!e||!e.project)return;const t=e.active&&e.active.stop,n=t&&t.lat!=null?t.lat:-21.867,s=t&&t.lon!=null?t.lon:-46.572;e.project.inserts=[...e.project.inserts||[],{...i.params,id:`${i.id}-${Date.now().toString(36)}`,kind:i.kind,lat:n,lon:s,lift:50,altMax:i.kind==="name3d"?34e3:2e4}],window.__rebuildTour&&window.__rebuildTour();const r=Te("status");r&&(r.textContent=`${i.name} inserido no ponto da câmera`)}function HE(){let i=document.getElementById("library-host");if(!i){const r=document.querySelector('[data-tab="look"]'),a=r&&r.closest("nav"),o=a&&a.parentElement;if(o&&a){const l=document.createElement("button");l.dataset.tab="lib",l.textContent="Biblioteca",a.appendChild(l),i=document.createElement("section"),i.dataset.pane="lib",i.id="library-host",i.hidden=!0,o.appendChild(i),l.onclick=()=>Ym(l)}}let e,t,n;if(i)e=i,t=document.createElement("div"),t.textContent="BIBLIOTECA",t.style.cssText="letter-spacing:.14em;font-weight:700;font-size:11px;color:#9fb2c2;padding:2px 2px 8px",e.appendChild(t),n=document.createElement("div"),e.appendChild(n);else{e=document.createElement("section"),e.id="library",e.style.cssText="position:fixed;right:14px;bottom:14px;width:268px;max-height:64vh;overflow:auto;z-index:40;background:rgba(10,13,16,0.94);border:1px solid rgba(255,255,255,0.14);border-radius:10px;font:12px/1.35 Helvetica,Arial,sans-serif;color:#e8eef4;box-shadow:0 10px 30px rgba(0,0,0,0.45)",t=document.createElement("div"),t.textContent="BIBLIOTECA",t.style.cssText="padding:9px 12px;letter-spacing:.14em;font-weight:700;font-size:11px;border-bottom:1px solid rgba(255,255,255,0.12);cursor:pointer",e.appendChild(t),n=document.createElement("div"),n.style.cssText="padding:8px 10px 12px",e.appendChild(n);let r=window.innerWidth>720;n.style.display=r?"block":"none",t.onclick=()=>{r=!r,n.style.display=r?"block":"none"}}const s=r=>{const a=document.createElement("div");a.textContent=r,a.style.cssText="margin:10px 0 6px;font-size:10px;letter-spacing:.12em;color:#8fa3b5;font-weight:700",n.appendChild(a)};for(const r of eb){const a=r.cat||"Componentes 3D";if(!n.querySelector(`[data-cat="${a}"]`)){s(a);const g=document.createElement("div");g.dataset.cat=a,n.appendChild(g)}const o=n.querySelector(`[data-cat="${a}"]`),l=document.createElement("div");l.style.cssText="display:flex;gap:8px;align-items:flex-start;padding:6px;border-radius:8px;margin-bottom:6px;background:rgba(255,255,255,0.05);overflow:hidden";const c=BE(r);c.style.cssText=(c.style.cssText||"")+";flex:0 0 68px;width:68px;min-width:68px;overflow:hidden;border-radius:6px",l.appendChild(c);const d=document.createElement("div");d.style.cssText="flex:1;min-width:0";const u=document.createElement("div");u.textContent=r.name,u.style.cssText="font-weight:700";const h=document.createElement("div");h.textContent=r.hint||"",h.style.cssText="color:#9fb2c2;font-size:11px";const f=document.createElement("button");f.textContent="inserir",f.style.cssText="margin-top:4px;padding:3px 9px;border-radius:6px;border:0;background:#ff7a1a;color:#101316;font-weight:700;font-size:11px;cursor:pointer",f.onclick=g=>{g.stopPropagation(),Dd(r)},d.appendChild(u),d.appendChild(h),d.appendChild(f),l.appendChild(d),l.style.cursor="pointer",l.title="clique para inserir no tempo atual, ou arraste até a linha do tempo",l.onclick=()=>Dd(r),l.addEventListener("pointerdown",g=>{if(g.target!==f){No=r,g.preventDefault();try{window.getSelection&&window.getSelection().removeAllRanges()}catch{}document.documentElement.classList.add("dragging-comp")}}),o.appendChild(l)}for(const[r,a]of Object.entries(kE)){s(r);for(const[o,l]of a){const c=document.createElement("div");c.style.cssText="padding:5px 6px;margin-bottom:4px;border-radius:8px;background:rgba(255,255,255,0.03)",c.innerHTML="";const d=document.createElement("div");d.textContent=o,d.style.cssText="font-weight:600";const u=document.createElement("div");u.textContent=l,u.style.cssText="color:#93a6b6;font-size:11px",c.appendChild(d),c.appendChild(u),n.appendChild(c)}}i||document.body.appendChild(e)}setTimeout(()=>{try{HE()}catch{}},1500);
