export const styles=`
.cityBook .row{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.cityBook .cityPrints{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.cityBook .printCell{min-width:0;background:#06212e;border-radius:6px;overflow:hidden}
.cityBook .cityPrints>*:not(.printCell),.cityBook .printCell>:first-child{position:relative;display:flex;align-items:end;aspect-ratio:1.72;overflow:hidden;border:1px solid #ffffff25;background:radial-gradient(ellipse at top right,#226176,#081c2b);color:#d6f9f0;text-decoration:none;border-radius:5px}
.cityBook .cityPrints>*:not(.printCell):before,.cityBook .printCell>:first-child:before{content:'◎';position:absolute;top:35%;left:50%;transform:translate(-50%,-50%);font-size:31px;color:#a2cfdd99;line-height:1}
.cityBook .cityPrints img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cityBook .cityPrints b{z-index:1;width:100%;padding:19px 9px 6px;font-size:13px;background:linear-gradient(transparent,#041922ed 39%)}
.cityBook .cityPrints small{color:#c4deda;font-size:10px;display:block;font-weight:500;line-height:1.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cityBook .cityPrints .printSize{position:absolute;top:6px;right:6px;padding:3px 7px;line-height:1.3;border-radius:4px;background:#031a28da;color:#f4f8f9;font-size:11px;font-weight:600}
.cityBook a[data-size=preview] .printSize{color:#ffce63}
.cityBook .cityPrints a:hover{border-color:#ffce63}
.cityBook .printCell>div:last-child{display:flex;justify-content:space-between;padding:3px}
.cityBook .printCell button{background:none;padding:5px 8px;min-height:36px;font-size:13px;color:#a8c3cc;border-radius:3px}
.cityBook .printCell button+button{color:#91e6cf}
.cityBook .printCell button:hover{color:white;background:#165055}
@media(max-width:660px){
 .cityBook .cityPrints{grid-template-columns:repeat(2,minmax(0,1fr))}
 .cityBook .printCell button{min-height:44px}
}
body:has(#touch[data-layout=viewfinder]:not([hidden])) #walk nav{display:none}
#touch[data-layout=viewfinder] #deck{inset:0;display:block;pointer-events:none}
#touch[data-layout=viewfinder] #deck button{position:absolute;min-height:44px;width:56px;height:56px}
#touch[data-layout=viewfinder] #deck button:not(:is([data-bind=KeyI],[data-bind=KeyC],[data-bind=Mouse0],[data-bind=Mouse2])){display:none}
#touch[data-layout=viewfinder] #deck button:is([data-bind=KeyI],[data-bind=KeyC]){
 top:max(18px,env(safe-area-inset-top));bottom:auto;
 background:#061c2bcc;border:1px solid #ffffff60;color:#fff;
 width:68px;height:44px;border-radius:12px;font-size:14px
}
#touch[data-layout=viewfinder] #deck button[data-bind=KeyI]{left:max(16px,env(safe-area-inset-left));right:auto;width:76px}
#touch[data-layout=viewfinder] button[data-bind=KeyC]{left:auto;right:max(16px,env(safe-area-inset-right))}
#touch[data-layout=viewfinder] button[data-bind=Mouse0]{background:#fff;color:#073348;box-shadow:0 0 0 3px #13243361,0 0 0 6px #ffffffed;bottom:max(48px,calc(env(safe-area-inset-bottom) + 22px));right:max(30px,calc(env(safe-area-inset-right) + 16px))}
#touch[data-layout=viewfinder] button[data-bind=Mouse0].held{background:#9af0dd}
#touch[data-layout=viewfinder] button[data-bind=Mouse2]{bottom:max(132px,calc(env(safe-area-inset-bottom) + 106px));right:max(36px,calc(env(safe-area-inset-right) + 22px))}
@media (max-height:300px) and (orientation:landscape){
 #touch[data-layout=viewfinder] button[data-bind=Mouse2]{bottom:max(48px,calc(env(safe-area-inset-bottom) + 22px));right:max(104px,calc(env(safe-area-inset-right) + 90px))}
}
`
