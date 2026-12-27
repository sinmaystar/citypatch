// Cumulus cloud volume baker. Compile with clang++ -O3 -std=c++17 -pthread.
// Output is a linear light / opacity lookup in RGBA for a cylindrical sky.
// One coordinate unit represents one degree around the horizon.
#include <cmath>
#include <cstdint>
#include <vector>
#include <algorithm>
#include <atomic>
#include <thread>
#include <cstdio>
#include <random>
using namespace std;
constexpr int side=128;
float values[side*side*side];
float mixf(float a,float b,float p){return a+(b-a)*p;}
float sat(float x){return min(1.f,max(x,0.f));}
float ease(float x){x=sat(x);return x*x*(3-2*x);}
float noise(float x,float y,float z){
 int i=floorf(x),j=floorf(y),k=floorf(z);
 float a=ease(x-i),b=ease(y-j),c=ease(z-k);
 auto s=[&](int l,int m,int n){return values[(l&127)+((m&127)<<7)+((n&127)<<14)];};
 auto sample=[&](int n){return mixf(mixf(s(i,j,n),s(i+1,j,n),a),mixf(s(i,j+1,n),s(i+1,j+1,n),a),b);};
 return mixf(sample(k),sample(k+1),c);
}
struct Puff {float x,y,z,r,scaleY;};
vector<Puff> cumulus[360];
float cloud(float x,float y,float z,bool lit=false) {
 float r=-42;
 auto &group=cumulus[((int)floor(x)+720)%360];
 for(auto &p:group){
  float u=x-p.x; if(u>180)u-=360;else if(u<-180)u+=360;
  float v=(y-p.y)*p.scaleY,w=z-p.z;
  float f=p.r-sqrtf(u*u+v*v+w*w);
  float a=max(.0f,1-abs(r-f)*1.42f);
  r=max(f,r)+.176f*a*a;
 }
 if(r< -2.3f||r>2.1f)return r;
 x=x<0?x+360:x>360?x-360:x;
 // Overlap adjacent noise periods near the longitude seam.
 float m=ease((360-x)/21);
 auto f=[&](float u){
  float t=noise(u*.25f,y*.25f,z*.25f)*1.32f
         +noise(u*.61f,y*.61f,z*.61f)*.61f
         +noise(u*1.56f,y*1.56f,z*1.56f)*.25f;
  if(!lit)t+=noise(u*3.72f,y*3.72f,z*3.72f)*.103f+noise(u*7.5f,y*7.5f,z*7.5f)*.037f;
  return t;
 };
 return r+mixf(m<1?f(x-360):0,f(x),m)*min(1.f,y*.15f);
}
void build(){
 mt19937 rnd(98173);
 auto uniform=[&](){return rnd()/4294967296.f;};
 for(float &v:values)v=uniform()*2-1;
 auto put=[&](float x,float y,float z,float r,float scaleY){
  for(int i=floor(x-r-3);i<=x+r+3;i++)cumulus[(i+720)%360].push_back({x,y,z,r,scaleY});
 };
 for(auto [a,h]:vector<pair<int,int>>{{8,18},{58,9},{81,19},{123,15},{164,8},{188,21},{232,12},{262,25},{312,14},{338,7}}) {
   float base=4.9f+uniform()*4.2f,w=h*(.8f+uniform()*.56f);
   for(int i=0;i<43;i++){
     float dx=(uniform()*2-1)*w, progress=1-abs(dx)/w;
     float r=1.25f+(h*.35f)*progress*(.4f+uniform()*.7f);
     float y=base+r*.69f+(uniform()-.34f)*progress*progress*h*.86f;
     float z=1.f+(uniform()-.5f)*12.f;
     put(a+dx,y,z,r,.89f+uniform()*.82f);
     if(i%2==1)put(a+dx+r*.57f,y+.08f*r,z-r*.68f,r*.53f,.98f);
     if(i%3==1)put(a+dx*1.28f,base+.38f,z,r*1.23f,3.41f);
   }
 }
 for(int i=0;i<78;i++){
   float x=uniform()*360,y=2.4f+uniform()*uniform()*18,z=-6+uniform()*7,r=1.6f+uniform()*3.4f;
   put(x,y,z,r,3.4f+uniform()*2);
   put(x+r*.66f,y+.04f,z,r*.61f,2.5f);
 }
}
int main(int argc,char**argv) {
 build();
 int w=argc>1?atoi(argv[1]):4096,h=w/8;
 vector<uint8_t> data(w*h*4);
 atomic<int> row{0};
 vector<thread> pool;
 for(int worker=0;worker<10;worker++)pool.emplace_back([&](){
  int j;
  while((j=row++)<h)for(int i=0;i<w;i++){
   float x=(i+.5f)*360/w,y=(h-j-.5f)*45/h;
   float rad=x*.0174533f,lightX=.52*cosf(rad)+.4*sinf(rad),lightZ=.49*sinf(rad)-.39*cosf(rad);
   float z=-18,alpha=0,l=0;
   while(z<17&&alpha<.994f){
    float d=cloud(x,y,z);
    if(d<-.22f){z+=max(.11f,(-d-.13f)*.44f);continue;}
    float opacity=ease((d+.22f)*1.72f)*.52f;
    if(opacity>0){
     float shadow=0.f;
     for(float f:{.38f,1.f,2.12f,4.06f,6.84f}){
       float n=cloud(x+lightX*f,y+.77f*f,z+lightZ*f,true);
       shadow+=sat((n+.17f)/(.57f+f*.23f));
     }
     float illumination=.12f+.23f*ease((y-5)*.09f)+.73f*expf(-shadow*.77f);
     float weight=(1-alpha)*opacity;
     l+=weight*illumination;alpha+=weight;
    }
    z+=.115f;
   }
   int o=4*(j*w+i);
   float q=alpha>.0001f?sat(l/alpha):.88f;
   q=mixf(q,round(q*7)/7.f,.27f);
   data[o]=data[o+1]=data[o+2]=int(q*255+.5f);
   data[o+3]=int(sat(alpha*1.08f*ease(y*.31f))*255+.5f);
  }
 });
 for(auto &t:pool)t.join();
 fwrite(data.data(),1,data.size(),stdout);
}
