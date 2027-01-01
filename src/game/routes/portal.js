import * as T from 'three'

// A coordinate hash keeps the randomly distributed silhouettes stable while
// racing, previewing a course or restarting it.
export function portalShape({x,y,z}) {
  const seed=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453
  return seed-Math.floor(seed)<.5 ? 'circle' : 'heart'
}

// The flat electric portal faces the camera, but the checkpoint's spherical
// trigger in routes.js still accepts a player approaching from any direction.
export function portal(ctx,{ghost=false,order=7}={}) {
  const uniforms={
    time:ctx.u?.time ?? {value:0},
    strength:{value:1}, pop:{value:0}, heart:{value:0}, seed:{value:0},
    ghost:{value:ghost?1:0}, finish:{value:0},
    body:{value:new T.Vector3(0,-1e4,0)}
  }
  const material=new T.ShaderMaterial({
    side:T.DoubleSide, forceSinglePass:true, depthWrite:false, transparent:true, uniforms,
    vertexShader:`
      varying vec2 p;
      varying vec3 world;
      void main(){
        p=position.xy;
        float size=length(modelMatrix[0].xyz);
        vec4 eye=modelViewMatrix[3]+vec4(p*size,0.,0.);
        world=(vec4(eye.xyz,0.)*viewMatrix).xyz+cameraPosition;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float time,strength,pop,heart,seed,ghost,finish;
      uniform vec3 body;
      varying vec2 p;
      varying vec3 world;
      float heartEdge(vec2 q){
        q=vec2(abs(q.x)*.63,q.y*.63+.57);
        if(q.y+q.x>1.)return length(q-vec2(.25,.75))-.353553;
        vec2 a=q-vec2(0.,1.);
        vec2 b=q-.5*max(q.x+q.y,0.);
        return sqrt(min(dot(a,a),dot(b,b)))*sign(q.x-q.y);
      }
      float band(float edge,float at,float width){
        return 1.-smoothstep(width*.35,width,abs(edge-at));
      }
      float noise(float n){return fract(sin(n*41.713+seed*91.7)*43758.5453);}
      float cusp(float x){return abs(sin(x))-.5;}
      void main(){
        if(ghost>.5){
          vec3 ray=world-cameraPosition;
          float along=dot(body-cameraPosition,ray)/max(.001,dot(ray,ray));
          vec3 off=cameraPosition+ray*along-body;
          if(along>0.&&along<1.&&length(vec2(length(off.xz)/.8,off.y/1.25))<1.)discard;
        }
        float angle=atan(p.y,p.x);
        float u=angle/6.2831853+.5;
        float edge=heart>.5 ? heartEdge(p)*1.58 : length(p)-.88;
        float tick=floor(time*26.);
        float flick=.85+.15*sin(time*42.+sin(time*16.)*2.2);
        float surge=.74+.26*(.5+.5*sin(time*9.3+seed*11.));

        // The silhouette itself is a live bolt: its kinks jump quickly while
        // the overall shape stays legible, even from across the skyline.
        float jag=.014*cusp(angle*7.+time*23.)
                 +.009*cusp(angle*17.-time*37.)
                 +.006*cusp(angle*31.+time*51.)
                 +.0035*cusp(angle*53.-time*67.);
        float d=edge+jag;
        float core=1.-smoothstep(.0015,.015,abs(d));

        // Thin, broken secondary discharges circle both sides of the main arc.
        float jag2=.019*cusp(angle*11.-time*31.)
                  +.010*cusp(angle*23.+time*47.)
                  +.005*cusp(angle*43.-time*59.);
        float outerArc=band(edge+jag2,.045,.021)*smoothstep(.34,.72,.5+.5*sin(angle*5.+time*15.));
        float innerArc=band(edge+jag2*.8,-.052,.018)*smoothstep(.40,.78,.5+.5*sin(angle*3.-time*19.+1.7));

        // Short crooked forks dart out of and into the outline, refreshed at
        // lightning speed. Their angular cells keep them from crossing.
        float cells=14.;
        float cell=floor(u*cells);
        float pick=noise(cell*1.31+tick*3.7);
        float strike=step(.61,pick);
        float reach=.075+.19*noise(cell+7.3+tick*.37);
        float outward=noise(cell+3.1)>.42 ? 1. : -1.;
        float along=outward*edge;
        float span=smoothstep(0.,.035,along)*(1.-smoothstep(reach*.72,reach,along));
        float wiggle=.036*sin(along*44.+time*17.+cell*2.4);
        float lane=abs(fract(u*cells+wiggle)-.5);
        float fork=strike*span*(1.-smoothstep(0.,.012+.035*clamp(along,0.,.3),lane));

        // A scatter of brief sparks skitters off the rim.
        float sparksN=84.;
        float scell=floor(u*sparksN);
        float life=fract(time*(.7+.65*noise(scell+2.))+noise(scell+6.));
        float spark=band(edge,.04+life*(.16+.12*noise(scell+9.)),.015)*(1.-life)
                  *step(.55,noise(scell+8.))
                  *(1.-smoothstep(.04,.24,abs(fract(u*sparksN-life*.5)-.5)));

        float bright=(core+(outerArc+innerArc+fork)*.9+spark*.75)*flick;
        float halo=(exp(-abs(edge)*11.)*.26+exp(-abs(d)*38.)*.24)*flick;
        float fade=strength*(1.-pop*pop);
        float alpha=(halo*.7+bright)*fade;
        if(ghost>.5)alpha*=.32;

        // Hearts carry a hot pink current; circles carry electric blue-white.
        vec3 glow, hot;
        if(heart>.5){
          glow=vec3(1.48,.16,.64);
          hot=vec3(1.92,.82,1.25);
        }else{
          glow=vec3(.10,.62,1.52);
          hot=vec3(.72,1.38,1.86);
        }
        if(finish>.5)glow*=1.10;
        vec3 colour=mix(glow,hot,clamp(core*.9+(fork+outerArc+innerArc)*.2,0.,1.));
        colour+=glow*halo*.22;
        if(pop>0.){
          colour=mix(colour,vec3(1.88,1.86,1.94),1.-pop);
          alpha=min(1.,alpha*1.35);
        }
        if(alpha<.004)discard;
        gl_FragColor=vec4(colour,min(1.,alpha));
      }`
  })
  if(ghost) material.depthFunc=T.GreaterDepth
  const mesh=new T.Mesh(new T.PlaneGeometry(3.05,3.05),material)
  mesh.frustumCulled=false
  mesh.renderOrder=order
  mesh.visible=false
  mesh.name=ghost?'Race checkpoint seen through':'Race checkpoint'
  ctx.scene.add(mesh)
  return {mesh,uniforms,show(ring,scale,strength,pop=0,last=false){
    mesh.visible=!!ring&&strength>.01
    if(!mesh.visible)return
    mesh.position.set(ring.x,ring.y,ring.z)
    mesh.scale.setScalar(ring.r*scale)
    uniforms.heart.value=portalShape(ring)==='heart'?1:0
    uniforms.seed.value=(ring.x+ring.z*.013)*.21
    uniforms.strength.value=strength
    uniforms.pop.value=pop
    uniforms.finish.value=last?1:0
  }}
}
