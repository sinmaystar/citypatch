// Recessed windows, grille doors and four pieces of equipment, all at
// their own UV scale. Surrounds, sills, balconies, compressors and frames
// are modelled separately in sg-build-housing.js.
export function units(g,k,bay,W,paint){
 const {rect,ramp,edge,ellipse,rand}=paint
 const metal='#7b898e',cream='#efece1',coal='#313933'
 if(k===W.unit){
   rect(0,0,256,256,'#14282d')
   const count=bay===3?5:4
   for(let l=0;l<count;l++){
     const w=248/count,x=4+l*w,j=rand()
     const a=j>.43?'#53636c':'#404d53',b=j>.38?'#243b44':'#142835'
     ramp(x,4,w,249,a,b)
     if(j>.65){
       const y=36+rand()*122
       rect(x,39,w,y,'#efeada60')
       for(let row=0;row<y;row+=4.8)rect(x,40+row,w,1.8,'#1b2b2d53')
     }else if(j<.39){
       const count=6+Math.floor(rand()*7)
       for(let u=0;u<count;u++){
         const c=(bay+l)%2?'#958e757a':'#c3c9c083'
         const width=(w-11)/count
         ramp(x+5+u*width,45,width+1,208,c,'#504d4115',true)
       }
       for(let q=0;q<2;q++)rect(x+7+q*19,45,2,208,'#1c292941')
     }
     ramp(x,4,w,52,'#00071683','#04131b00')
     rect(x,4,6,246,'#272f32');rect(x+4,4,1.8,245,'#869498')
   }
   rect(2,37,252,6,'#343734');rect(2,40,252,2,'#b2bcbb')
   if(bay!==0){
     for(let x=12;x<246;x+=12)rect(x,157,1.5,94,'#1a242ab6')
     for(let y=157;y<250;y+=38)rect(1,y,254,1.9,'#313632d6')
   }
   edge(1,1,254,254,'#202a2e',5);edge(5,5,246,246,metal,1.5)
 }else if(k===W.entry){
   rect(0,0,256,256,cream)
   ramp(0,0,256,87,'#0b120e86','#5c655c09')
   // Folding metal security gate, number plate and glazed transom.
   const x=bay%2?166:23
   rect(x-6,29,78,227,'#847e71')
   ramp(x-2,33,72,225,'#231f1b','#574837')
   rect(x,37,68,17,'#162429')
   for(let i=0;i<7;i++)rect(x+8*i,36,2,19,'#8c938e')
   rect(x+3,56,62,189,bay%2?'#40342d':'#5e4431')
   for(const r of [66,148]){
     edge(x+9,r,51,74,'#937451',2)
     edge(x+14,r+5,41,63,'#382619',2)
   }
   for(let j=0;j<9;j++)rect(x+2+j*8,59,2,193,'#242b28')
   for(let y=58;y<245;y+=32)rect(x, y,67,2,'#25302e')
   rect(x+4,138,6,13,'#d9ab67')
   const a=bay%2?15:112
   rect(a-4,61,125,106,'#a49e8f')
   ramp(a,65,117,96,'#2d383b','#192629')
   for(let i=0;i<3;i++){
     rect(a+i*39,65,6,97,'#66685f')
     if((i+bay)%3===1)ramp(a+i*39+5,69,33,87,'#b7b0a158','#e0ccb692',true)
   }
   for(let j=0;j<12;j++)rect(a+4+j*9.5,66,2,94,'#8c9693')
   rect(a+1,93,115,3,'#b6c0bc')
   ramp(a-4,165,125,33,'#24222299','#231d1900')
   rect(x+14,22,37,9,'#353b37')
   for(let j=0;j<6;j++)rect(x+18+j*5,24,2,5,'#d6c6a2')
   rect(6,0,5,256,'#b2b6ae')
   rect(0,232,256,23,'#544f48b3')
 }else if(k===W.hardware){
   if(bay===0){
     ramp(0,0,256,256,'#edece2','#c8cbbe')
     edge(3,3,250,250,'#7a7d73',2)
     ellipse(97,129,80,108,'#626d68');ellipse(97,129,73,99,'#293639')
     g.save();g.translate(97,129);g.scale(1,1.35)
     for(let j=0;j<5;j++){
       g.rotate(2*Math.PI/5);ellipse(15,-38,20,32,'#424d4a')
     }
     for(let j=0;j<17;j++){
       g.strokeStyle='#999e95';g.lineWidth=1.7
       g.beginPath();g.arc(0,0,12+3.9*j,0,2*Math.PI);g.stroke()
     }
     ellipse(0,0,15,15,'#a0a29b')
     g.restore()
     for(let i=0;i<5;i++)rect(40+i*29,26,1,210,'#acae9e')
     rect(193,14,2,230,'#6c7267')
     rect(198,31,45,16,'#457277')
     rect(201,55,39,7,'#d4b78a')
     edge(201,189,39,41,'#878a83',1.5)
   }else if(bay===1){
     rect(0,0,256,256,'#c2c2b7')
     rect(20,12,185,244,'#272e2e')
     for(let j=0;j<2;j++)ramp(29+j*84,24,83,227,'#737873','#b4b6af',true)
     rect(111,26,2.5,224,'#1f2522')
     rect(67,12,94,9,'#192221');rect(94,13,9,6,'#e4b681')
     rect(213,91,18,66,'#424c50');ellipse(222,107,4.5,4.5,'#e5ddc5')
     rect(210,55,22,26,'#208574')
     rect(213,61,16,2,cream);rect(213,67,12,2,cream)
   }else if(bay===2){
     rect(0,0,256,256,'#152a45')
     for(let i=0;i<8;i++)for(let j=0;j<12;j++){
       const x=3+i*31,w=31,y=3+j*20.8
       rect(x,y,w,20.8,'#778a92')
       rect(x+1,y+1,w-1.2,19.8,rand()>.5?'#253753':'#2a3b54')
     }
     edge(0,0,256,256,'#bdc7ca',4)
   }else{
     rect(0,0,256,256,'#474c48')
     for(let j=0;j<22;j++)ramp(2,3+j*11,252,10,'#9ca19b','#45504d')
     edge(0,0,256,256,'#c2c6bd',6)
     rect(127,0,3,256,metal)
   }
 }else if(k===W.blockNo){
   // Up to 36 distinct face letters or digits in the four quadrants.
   rect(0,0,256,256,'#f5f4ee')
   g.textAlign='center'
   g.font='bold 56px Arial, sans-serif';g.fillStyle='#303a3c'
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){
     const n=16*bay+x+4*y
     const key=n<10?String(n):n<36?String.fromCharCode(n+55):''
     g.fillText(key,32+64*x,52+64*y)
   }
 }
}
