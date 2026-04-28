// ==================== STARS BACKGROUND (50) ====================
const canvas=document.getElementById('starsCanvas'),ctx=canvas.getContext('2d');
let stars=[],shootingStars=[];
function resizeCanvas(){canvas.width=window.innerWidth;canvas.height=window.innerHeight}
window.addEventListener('resize',resizeCanvas);resizeCanvas();
class Star{
    constructor(){this.x=Math.random()*canvas.width;this.y=Math.random()*canvas.height;this.baseSize=Math.random()*3+1;this.size=this.baseSize;this.pulseSpeed=Math.random()*0.03+0.01;this.pulseOffset=Math.random()*Math.PI*2;this.color=['rgba(255,255,255,A)','rgba(147,197,253,A)','rgba(167,139,250,A)','rgba(34,211,238,A)'][Math.floor(Math.random()*4)]}
    update(){this.size=this.baseSize+Math.sin(Date.now()*this.pulseSpeed+this.pulseOffset)*1.5;this.opacity=0.4+Math.sin(Date.now()*0.02)*0.4}
    draw(){ctx.beginPath();ctx.arc(this.x,this.y,Math.max(0.3,this.size),0,Math.PI*2);ctx.fillStyle=this.color.replace('A',this.opacity);ctx.fill();if(this.size>this.baseSize+0.5){ctx.shadowBlur=10;ctx.shadowColor=this.color.replace('A',this.opacity*0.6);ctx.fill();ctx.shadowBlur=0}}
}
class ShootingStar{
    constructor(){const s=Math.random();this.x=s<0.5?Math.random()*canvas.width:Math.random()*(canvas.width*0.3);this.y=s<0.5?Math.random()*(canvas.height*0.3):Math.random()*canvas.height;this.length=Math.random()*80+50;this.speed=Math.random()*15+10;this.angle=Math.PI/4+(Math.random()-0.5)*0.5;this.opacity=1;this.decay=Math.random()*0.015+0.01;this.trail=[]}
    update(){this.x+=Math.cos(-this.angle)*this.speed;this.y+=Math.sin(-this.angle)*this.speed;this.opacity-=this.decay;this.trail.push({x:this.x,y:this.y,opacity:this.opacity});if(this.trail.length>30)this.trail.shift();return this.opacity>0&&this.x<canvas.width+100&&this.y<canvas.height+100}
    draw(){for(let i=0;i<this.trail.length-1;i++){const t=this.trail[i],n=this.trail[i+1],g=ctx.createLinearGradient(t.x,t.y,n.x,n.y);g.addColorStop(0,`rgba(255,255,255,${t.opacity*0.3})`);g.addColorStop(1,`rgba(96,165,250,${t.opacity})`);ctx.beginPath();ctx.moveTo(t.x,t.y);ctx.lineTo(n.x,n.y);ctx.strokeStyle=g;ctx.lineWidth=2;ctx.stroke()}ctx.beginPath();ctx.arc(this.x,this.y,2,0,Math.PI*2);ctx.fillStyle=`rgba(255,255,255,${this.opacity})`;ctx.shadowBlur=15;ctx.shadowColor='rgba(147,197,253,0.8)';ctx.fill();ctx.shadowBlur=0}
}
for(let i=0;i<50;i++)stars.push(new Star());
function animateBg(){ctx.clearRect(0,0,canvas.width,canvas.height);stars.forEach(s=>{s.update();s.draw()});shootingStars=shootingStars.filter(s=>s.update());shootingStars.forEach(s=>s.draw());requestAnimationFrame(animateBg)}
function createShootingStars(){for(let i=0;i<2;i++)setTimeout(()=>shootingStars.push(new ShootingStar()),i*200);setTimeout(createShootingStars,2000)}
setTimeout(createShootingStars,2000);animateBg();

// ==================== 3D GALAXY ====================
let galaxyScene,galaxyCamera,galaxyRenderer,galaxyGroup;
let isDragging=false,previousMouse={x:0,y:0},rotationX=0.3,rotationY=0,zoomLevel=8;
const planetImages=[
    'https://i.pinimg.com/736x/94/53/5f/94535f35fba66a18bfe734923cc5442c.jpg',
    'https://i.pinimg.com/736x/94/53/5f/94535f35fba66a18bfe734923cc5442c.jpg',
    'https://i.pinimg.com/736x/94/53/5f/94535f35fba66a18bfe734923cc5442c.jpg',
    'https://i.pinimg.com/736x/94/53/5f/94535f35fba66a18bfe734923cc5442c.jpg',
    'https://i.pinimg.com/736x/94/53/5f/94535f35fba66a18bfe734923cc5442c.jpg'
];

function initGalaxy(){
    const container=document.getElementById('galaxyContainer3D');
    if(!container)return console.log('Container not found!');
    
    galaxyScene=new THREE.Scene();
    galaxyCamera=new THREE.PerspectiveCamera(60,container.clientWidth/container.clientHeight,0.1,100);
    galaxyCamera.position.z=zoomLevel;
    galaxyRenderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
    galaxyRenderer.setSize(container.clientWidth,container.clientHeight);
    galaxyRenderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    container.innerHTML='';
    container.appendChild(galaxyRenderer.domElement);
    galaxyGroup=new THREE.Group();galaxyScene.add(galaxyGroup);
    
    // 100 partikel
    const pg=new THREE.BufferGeometry(),pc=100,pos=new Float32Array(pc*3),cols=new Float32Array(pc*3);
    const c1=new THREE.Color('#60a5fa'),c2=new THREE.Color('#a78bfa'),c3=new THREE.Color('#22d3ee'),c4=new THREE.Color('#f472b6');
    for(let i=0;i<pc;i++){
        const r=Math.random()*5,a=Math.random()*Math.PI*2,sa=r*2,h=(Math.random()-0.5)*0.8;
        pos[i*3]=Math.cos(a+sa)*r;pos[i*3+1]=h;pos[i*3+2]=Math.sin(a+sa)*r;
        let co;const mc=Math.random();
        if(mc<0.33)co=c1.clone().lerp(c2,Math.random());
        else if(mc<0.66)co=c2.clone().lerp(c3,Math.random());
        else co=c3.clone().lerp(c4,Math.random());
        cols[i*3]=co.r;cols[i*3+1]=co.g;cols[i*3+2]=co.b;
    }
    pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('color',new THREE.BufferAttribute(cols,3));
    galaxyGroup.add(new THREE.Points(pg,new THREE.PointsMaterial({size:0.1,vertexColors:true,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.9})));
    
    // Inti 50 bintang
    const cg=new THREE.BufferGeometry(),cc=50,cpos=new Float32Array(cc*3);
    for(let i=0;i<cc;i++){const r=Math.random()*1.5,a=Math.random()*Math.PI*2;cpos[i*3]=Math.cos(a)*r;cpos[i*3+1]=(Math.random()-0.5)*0.3;cpos[i*3+2]=Math.sin(a)*r}
    cg.setAttribute('position',new THREE.BufferAttribute(cpos,3));
    galaxyGroup.add(new THREE.Points(cg,new THREE.PointsMaterial({size:0.12,color:'#ffffff',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.95})));
    
    // 5 Planet foto
    const textureLoader=new THREE.TextureLoader();
    const orbits=[2.5,3.3,4.1,2.8,3.6],speeds=[0.003,0.002,0.0015,0.0025,0.001],sizes=[0.5,0.4,0.55,0.35,0.6];
    for(let i=0;i<5;i++){
        textureLoader.load(planetImages[i],(texture)=>{
            const geometry=new THREE.SphereGeometry(sizes[i],32,32);
            const material=new THREE.MeshBasicMaterial({map:texture});
            const planet=new THREE.Mesh(geometry,material);
            planet.userData={orbit:orbits[i],speed:speeds[i],angle:Math.random()*Math.PI*2};
            galaxyGroup.add(planet);
        });
    }
    
    // Orbit rings
    orbits.forEach(r=>{
        const ringGeo=new THREE.RingGeometry(r-0.02,r+0.02,64);
        const ring=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0x60a5fa,side:THREE.DoubleSide,transparent:true,opacity:0.2}));
        ring.rotation.x=Math.PI/2;galaxyGroup.add(ring);
    });
    
    // Events
    container.addEventListener('mousedown',e=>{isDragging=true;previousMouse={x:e.clientX,y:e.clientY}});
    container.addEventListener('mousemove',e=>{if(!isDragging)return;const dx=e.clientX-previousMouse.x,dy=e.clientY-previousMouse.y;rotationY+=dx*0.005;rotationX+=dy*0.005;rotationX=Math.max(-Math.PI/2,Math.min(Math.PI/2,rotationX));previousMouse={x:e.clientX,y:e.clientY}});
    container.addEventListener('mouseup',()=>isDragging=false);
    container.addEventListener('mouseleave',()=>isDragging=false);
    container.addEventListener('wheel',e=>{e.preventDefault();zoomLevel+=e.deltaY*0.01;zoomLevel=Math.max(4,Math.min(20,zoomLevel));galaxyCamera.position.z=zoomLevel});
    container.addEventListener('touchstart',e=>{e.preventDefault();isDragging=true;previousMouse={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:false});
    container.addEventListener('touchmove',e=>{e.preventDefault();if(!isDragging)return;const dx=e.touches[0].clientX-previousMouse.x,dy=e.touches[0].clientY-previousMouse.y;rotationY+=dx*0.005;rotationX+=dy*0.005;rotationX=Math.max(-Math.PI/2,Math.min(Math.PI/2,rotationX));previousMouse={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:false});
    container.addEventListener('touchend',()=>isDragging=false);
    animateGalaxy();
    
    console.log('Galaxy initialized!');
}

function animateGalaxy(){
    if(!galaxyRenderer)return;requestAnimationFrame(animateGalaxy);
    galaxyGroup.children.forEach(child=>{
        if(child.isMesh&&child.userData.orbit){
            child.userData.angle+=child.userData.speed;
            const a=child.userData.angle;
            child.position.x=Math.cos(a)*child.userData.orbit;
            child.position.z=Math.sin(a)*child.userData.orbit;
            child.rotation.y+=0.01;
        }
    });
    galaxyGroup.rotation.x=rotationX;
    galaxyGroup.rotation.y+=0.001+rotationY*0.1;
    rotationY*=0.95;
    galaxyRenderer.render(galaxyScene,galaxyCamera);
}

window.addEventListener('load',()=>{
    console.log('Page loaded, initializing galaxy...');
    setTimeout(initGalaxy,800);
});

window.addEventListener('resize',()=>{
    const c=document.getElementById('galaxyContainer3D');if(!c||!galaxyRenderer)return;
    galaxyCamera.aspect=c.clientWidth/c.clientHeight;galaxyCamera.updateProjectionMatrix();galaxyRenderer.setSize(c.clientWidth,c.clientHeight);
});

// ==================== NAVBAR ====================
const navbar=document.querySelector('.navbar'),hamburger=document.getElementById('hamburger'),navMenu=document.getElementById('navMenu'),navLinks=document.querySelectorAll('.nav-link'),sections=document.querySelectorAll('section[id]');
window.addEventListener('scroll',()=>{navbar.classList.toggle('scrolled',window.scrollY>50);updateActiveNav();revealOnScroll()});
hamburger.addEventListener('click',()=>{hamburger.classList.toggle('active');navMenu.classList.toggle('active')});
navLinks.forEach(l=>l.addEventListener('click',()=>{hamburger.classList.remove('active');navMenu.classList.remove('active')}));
document.addEventListener('click',e=>{if(!hamburger.contains(e.target)&&!navMenu.contains(e.target)){hamburger.classList.remove('active');navMenu.classList.remove('active')}});
function updateActiveNav(){let cur='';sections.forEach(s=>{if(window.scrollY>=s.offsetTop-150)cur=s.getAttribute('id')});navLinks.forEach(l=>l.classList.toggle('active',l.getAttribute('data-section')===cur))}
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.addEventListener('click',function(e){const h=this.getAttribute('href');if(h==='#')return;e.preventDefault();const t=document.querySelector(h);if(t)window.scrollTo({top:t.offsetTop-70,behavior:'smooth'})})});
function revealOnScroll(){document.querySelectorAll('.fade-in-up,.fade-in,.fade-in-left,.fade-in-right').forEach(el=>{if(el.getBoundingClientRect().top<window.innerHeight-120)el.classList.add('visible')})}
window.addEventListener('load',()=>{revealOnScroll();setTimeout(()=>document.querySelector('.hero-content')?.classList.add('visible'),200)});

// ==================== SKILL BARS ====================
const ss=document.getElementById('skills');if(ss)new IntersectionObserver((e,o)=>{e.forEach(en=>{if(en.isIntersecting){document.querySelectorAll('.skill-progress').forEach(b=>{const w=b.style.width;b.style.width='0';setTimeout(()=>b.style.width=w,300)});o.unobserve(en.target)}})},{threshold:0.3}).observe(ss);

// ==================== CONTACT FORM ====================
const form=document.getElementById('contactForm');if(form)form.addEventListener('submit',e=>{e.preventDefault();const b=form.querySelector('button'),o=b.innerHTML;b.innerHTML='Sending...';b.disabled=true;setTimeout(()=>{alert('Message sent!');form.reset();b.innerHTML=o;b.disabled=false},1500)});

// ==================== PROJECT TILT ====================
document.querySelectorAll('.project-card').forEach(c=>{c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;c.style.transform=`perspective(1000px) rotateX(${(y-r.height/2)/20}deg) rotateY(${(r.width/2-x)/20}deg) translateY(-8px)`});c.addEventListener('mouseleave',()=>c.style.transform='')});

console.log('All scripts loaded!');