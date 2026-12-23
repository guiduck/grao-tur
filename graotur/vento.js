// Coordinates in the original 1672 × 941 watercolour. The joints of each
// branch rotate about the fork they share with their parent. Only the small
// painted cutouts move. The tree trunk, horizon and buildings stay fixed.
(()=>{
  const land=document.getElementById('land');
  if(!land||!CSS.supports('mask-image','linear-gradient(black,transparent)'))return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');
  const layer=document.createElement('div');
  layer.className='canopy';
  let order=0;

  // All joints share the illustration's coordinate system. A small feather
  // hides the cut around the bark without softening the painted leaves.
  function limb(parent,x,y,bend,period,outline,feather=2){
    const joint=document.createElement('div');
    joint.className='limb';
    const phase=((++order*1.371)%2)*period;
    joint.style.cssText='transform-origin:'+x+'px '+y+'px;--bend:'+bend+'deg;--period:'+period+'s;--phase:-'+phase+'s';
    parent.append(joint);
    if(!outline)return joint;
    const points=outline.split(' ').map(pair=>pair.split(',').map(Number));
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),pad=3*feather;
    const l=Math.min(...xs)-pad,t=Math.min(...ys)-pad;
    const w=Math.max(...xs)-l+pad,h=Math.max(...ys)-t+pad;
    const patch=document.createElement('div');
    patch.className='sprig';
    const mask='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[l,t,w,h].join(' ')+'"><filter id="edge"><feGaussianBlur stdDeviation="'+feather+'"/></filter><polygon filter="url(#edge)" points="'+outline+'"/></svg>';
    patch.style.cssText='left:'+l+'px;top:'+t+'px;width:'+w+'px;height:'+h+'px;background-position:'+(-l)+'px '+(-t)+'px;mask-image:url("data:image/svg+xml,'+encodeURIComponent(mask)+'")';
    joint.append(patch);
    return joint;
  }

  function plant(){
    // End of the long, crooked lower bough. Its own movement carries three
    // flower clusters and the lighter pair of leaves on the last twig.
    const arm=limb(layer,223,201,1.6,8.7,
      '219,191 277,178 306,199 333,174 350,163 407,163 440,182 465,139 563,158 604,224 571,304 450,289 385,249 355,212 310,232 274,235 231,219');
    arm.classList.add('overhang');
    const fork=limb(arm,353,189,2.35,6.7,
      '350,179 398,170 442,194 456,149 578,148 603,256 556,302 442,274 390,244 375,211 351,199');
    limb(fork,450,221,3.75,4.8,'442,220 451,179 477,140 555,147 567,209 515,224 479,233');
    limb(fork,483,234,5.7,3.9,'487,232 521,222 590,210 596,294 528,296 500,258');
    limb(fork,507,252,-6.3,2.7,'504,250 523,253 556,272 541,297 515,286');

    const crown=limb(layer,217,165,-.89,10.4);
    const high=limb(crown,249,132,1.56,7.6,
      '239,127 194,90 171,68 159,-9 368,-9 417,53 341,107 280,131');
    limb(high,235,86,1.55,5.1,'181,69 159,-8 233,-8 267,43 243,86',4);
    limb(high,259,83,2.8,4.5,'251,76 250,-8 352,-8 356,62 304,87 280,76',3);
    limb(high,298,108,3.7,5.8,'298,106 327,80 361,44 415,30 414,76 350,97');
    const middle=limb(crown,243,153,1.85,7.2,
      '236,148 292,119 325,101 373,82 409,65 482,83 488,147 435,166 402,173 302,165 236,158');
    limb(middle,344,149,-2.4,5.3,'317,118 358,89 401,72 422,100 411,135 371,150 337,145');
    limb(middle,382,153,3.55,4.6,'393,146 416,97 447,78 487,89 489,141 431,159 408,163');
    limb(middle,378,161,4.2,3.9,'375,154 423,151 450,164 434,203 404,197 386,179');
    const lower=limb(layer,156,329,-1.8,8.1,
      '145,340 151,288 193,277 220,224 298,229 354,254 378,331 335,350 239,315 239,344 159,344');
    limb(lower,211,278,2.7,5.3,'209,273 232,245 310,232 358,259 377,338 321,327 267,307 246,286');
    limb(lower,283,305,4.7,3.8,'285,298 349,301 368,317 360,344 312,324');
    limb(layer,108,438,-2.4,6.8,'112,429 119,382 129,351 185,350 218,381 197,419 144,402 122,438');
    limb(layer,54,158,1.14,7.3,'-8,147 -8,-8 148,-8 146,68 92,130 70,156',5);
    limb(layer,123,199,1.3,6.6,'84,170 122,100 208,84 236,124 175,180 125,190',4);

    // Bromeliads, flower spikes and scrub on both sides of the road.
    // Shorter pivots keep the stone wall and roof outlines undisturbed.
    const plants=[
      [89,658,3.8,'83,608 109,532 138,527 128,577 102,634'],
      [116,701,2.1,'103,647 135,556 162,553 165,612 193,634 177,675 119,696'],
      [211,754,-3.2,'164,654 227,667 245,727 217,759 204,714'],
      [215,746,2.8,'216,736 264,672 316,703 284,744 249,728'],
      [109,894,3.2,'84,840 135,755 160,786 131,864 107,894'],
      [102,895,-2.8,'80,905 6,865 0,812 61,842 94,855'],
      [127,902,-2.3,'114,899 150,827 240,815 190,865 159,888'],
      [365,924,3.3,'335,890 326,825 398,817 421,862 373,919'],
      [324,709,1.2,'236,673 213,602 367,618 375,671 342,696 313,690'],
      [352,676,-1.8,'339,673 375,607 470,646 451,684 394,668'],
      [395,773,3.3,'349,731 399,686 433,725 390,764'],
      [513,726,2.6,'451,690 496,653 576,665 547,699 502,713'],
      [456,844,-2.4,'415,772 460,732 488,794 461,845'],
      [481,900,3.2,'451,867 473,811 531,819 492,871'],
      [576,885,-3.65,'536,866 550,817 606,831 595,866'],
      [648,783,2.6,'590,759 614,727 676,735 696,767 640,782'],
      [753,823,3.8,'715,795 750,762 794,781 772,813'],
      [813,759,-2.5,'749,690 842,648 884,724 786,750'],
      [904,774,3.9,'853,750 879,721 929,720 933,752 899,766'],
      [975,762,-4.2,'933,751 954,727 999,724 1005,747 975,755'],
      [1030,705,1.2,'958,686 1004,609 1101,640 1069,686 1028,704'],
      [1043,750,3.2,'993,730 1039,704 1079,708 1063,734 1037,744'],
      [1193,802,2.3,'1168,763 1198,724 1205,768 1191,794'],
      [1308,897,-3.15,'1283,868 1311,845 1325,877 1313,895'],
      [1369,917,4.3,'1317,892 1330,858 1374,862 1382,900'],
      [1386,725,2.4,'1345,696 1344,660 1379,645 1408,688 1393,717'],
      // Keep the entire prickly pear silhouette above the dry wall still.
      [1647,626,-2.5,'1551,594 1580,564 1650,537 1678,540 1678,624 1600,617']
    ];
    plants.forEach(([x,y,tilt,shape],n)=>limb(layer,x,y,tilt,4.3+(n*17%29)/10,shape,4));
    // A heavy flowering stem leans slowly. The lighter flowers respond
    // individually, with a shorter period than the stalk.
    const blooms=limb(layer,497,792,3.1,6.8,'430,740 493,690 583,705 555,753 502,766 469,773',4);
    limb(blooms,507,749,-3.7,4.1,'438,720 505,697 519,730 469,751');
    limb(blooms,513,742,3.6,3.7,'494,701 557,701 580,733 543,749 513,731');
    const roadside=limb(layer,1154,655,2.6,6.3,'1114,618 1152,581 1198,594 1198,627 1155,651',3);
    limb(roadside,1152,620,3.7,4.5,'1119,616 1137,588 1165,582 1168,603 1144,616');
    limb(roadside,1166,621,-4.3,3.9,'1165,591 1187,596 1203,625 1175,614');
    land.append(layer);
  }

  function align(){
    if(motion.matches){layer.remove();return}
    if(!layer.children.length)plant();
    else if(!layer.isConnected)land.append(layer);
    const w=land.clientWidth,h=land.clientHeight;
    const scale=Math.max(w/1672,h/941);
    const anchor=parseFloat(getComputedStyle(land).getPropertyValue('--anchor'))/100;
    const left=(w-1672*scale)*anchor,top=(h-941*scale)*.5;
    layer.style.transform='translate('+left+'px,'+top+'px) scale('+scale+')';
    // When the portrait crop cuts off the whole tree, let just one branch
    // extend in from outside the frame, above the hanging sign.
    layer.classList.toggle('portrait-twig',left+scale*596<0&&h>540);
    layer.style.setProperty('--twig-x',(-left/scale-262)+'px');
  }
  new ResizeObserver(align).observe(land);
  motion.addEventListener('change',align);
  narrow.addEventListener('change',align);
  align();
})();
