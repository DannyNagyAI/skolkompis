import * as T from 'three'
import {paint,mesh} from './art.js'

// A small, tileable grain map for the benches. Keep this independent of yard placement.
export function timber(){
 const grain=paint(512,96,(ctx,w,h)=>{
  ctx.fillStyle='#ffcb95';ctx.fillRect(0,0,w,h)
  for(let i=0;i<100;i++){
   const y=i*1.013
   ctx.beginPath()
   for(let x=0;x<=w;x+=4){
    const knot=Math.sin(y*.19)*Math.exp(-((x-326)**2)/1100)*4
    ctx.lineTo(x,y+Math.sin(x*.024+y*.21)*.8+knot)
   }
   ctx.lineWidth=.4+Math.cos(i*17)**2
   ctx.strokeStyle=i%4?'#8a360e23':'#fff1c955'
   ctx.stroke()
  }
 })
 return new T.MeshStandardMaterial({color:0xffae72,map:grain,roughness:.78,bumpMap:grain,bumpScale:.006})
}

// Sun breaks through gaps in the canopy. Depth-tested ribbons approximate shafts
// without rendering a second scene or sampling a depth buffer on phones.
export function sunbeams(scene,sun){
 const along=sun.position.clone().normalize()
 const across=new T.Vector3(1,-along.x/along.y,0).normalize()
 const basis=new T.Matrix4().makeBasis(across,along,new T.Vector3().crossVectors(across,along))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
    varying vec2 v; varying float depth;
    void main(){
      v=uv;
      vec4 mv=modelViewMatrix*vec4(position,1.);
      depth=-mv.z;
      gl_Position=projectionMatrix*mv;
    }`,
  fragmentShader:`
    varying vec2 v; varying float depth;
    void main(){
      float x=(v.x-.5)*mix(1.,1.4,v.y);
      float streak=.10*exp(-190.*x*x)+.06*exp(-920.*(x-.19)*(x-.19))
                  +.045*exp(-700.*(x+.23)*(x+.23))+.04*exp(-20.*x*x);
      float soft=smoothstep(.0,.32,v.y)*(1.-smoothstep(.65,1.,v.y));
      float falloff=smoothstep(1.7,4.7,depth)*(1.-smoothstep(16.,30.,depth));
      gl_FragColor=vec4(1.,.89,.52,soft*streak*falloff);
      #include <colorspace_fragment>
    }`
 })
 const geometry=new T.PlaneGeometry()
 for(const [x,z,width,height] of [[-3.1,.55,4,7],[-5.7,1.3,2.1,6],[8.65,1.6,4.6,7],[-8,-9,4,7],[12,7,5,8],[7.9,10,3.8,6]]){
  const shaft=mesh(scene,geometry,mat,x,0,z)
  shaft.castShadow=shaft.receiveShadow=false
  shaft.quaternion.setFromRotationMatrix(basis)
  shaft.position.addScaledVector(along,height*.5)
  shaft.scale.set(width,height,1)
 }
}
