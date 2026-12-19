// Second set. Append to preserve all saved level numbers.
function expandFigures(puzzles,diamond,square){
 const cone=[[6,50,50,32],[94,50,50,32]]
 const corners=[[10,10,32,32],[90,10,68,32],[10,90,32,68],[90,90,68,68]]
 const band=[[10,10],[90,10],[90,70],[10,70]]
 const octagon=[[50,6,50,34],[50,94,50,66],[6,50,34,50],[94,50,66,50]]
 puzzles.push(
  ['Kite',diamond,[...cone,[50,6,50,27]],'#4ba7b4','#f5cc69'],
  ['Snow Peak',diamond,[[50,94,50,6],[50,6,50,24],[50,50,50,42]],'#ffffff','#6683ac'],
  ['Paper Cup',diamond,[[50,94,50,6],[6,50,49,43],[94,50,51,43],[50,6,50,40]],'#5ba88f','#bce1cd'],
  ['Bookmark',diamond,[[50,94,50,6],[6,50,50,6],[94,50,50,6],[50,6,50,34]],'#9267ad','#e8ace0'],
  ['Ice Cream',diamond,[...cone,[50,6,50,33],[50,19.5,50,28]],'#ed999e','#ebb676'],
  ['Whale',diamond,[[50,6,68,50],[50,94,68,50],[94,50,64,50],[6,50,24,25],[79,50,70,50]],'#77b6ce','#4672a4'],
  ['Letter Pouch',square,[[10,50,46,50],[90,50,54,50],[50,90,50,55],[28,10,50,32],[72,10,50,32],[50,10,50,42]],'#cc7789','#fccfb1'],
  ['Bunny',diamond,[[50,6,50,94],[50,94,50,62],[6,50,36,28],[94,50,64,28],[50,70,50,63]],'#e0adb6','#fff1de'],
  ['Moth',diamond,[[50,94,50,6],[50,6,50,46],[6,50,15,25],[94,50,85,25],[50,50,50,37]],'#755493','#ebb088'],
  ['Pumpkin',diamond,[...octagon,[50,80,50,69],[50,20,50,34]],'#e8843c','#ffbc57'],
  ['Camera',square,[...corners,[50,10,50,43],[50,90,50,57],[10,50,23,50],[90,50,77,50]],'#65849b','#bfcbd2'],
  ['Panda',square,[[10,10,41,41],[90,10,59,41],[10,90,45,55],[90,90,55,55],[10,50,28,50],[90,50,72,50],[50,90,50,72]],'#f9f3e2','#43465a'],
  ['Lantern',diamond,[...octagon,[20,50,35,50],[80,50,65,50],[50,20,50,38],[50,80,50,62]],'#d24d51','#ffce71'],
  ['Shield',square,[[10,90,50,50],[90,90,50,50],[10,10,28,28],[90,10,72,28],[10,40,30,40],[90,40,70,40],[50,10,50,32]],'#5477a5','#f0c459'],
  ['Ladybug',square,[...corners,[10,50,30,50],[90,50,70,50],[50,10,50,42],[50,90,50,74]],'#e45854','#353854']
 )
}
// Small printed details on the finished paper.
function markings(i,ctx,dot){
 const ink='#34344b',cream='#fff5de'
 const spot=(x,y,r,c=ink)=>dot(x,y,r,c,ctx)
 if(i===20)spot(67,48,2)
 if(i===21)spot(50,48,3)
 if(i===22||i===26){
  for(const x of [40,60]){
   if(i===26){spot(x,48,8);spot(x,47,3,cream)}
   spot(x,i===22?54:47,1.8)
  }
  spot(50,i===22?60:60,2.6)
 }
 if(i===23){spot(29,34,3);spot(71,34,3)}
 if(i===24){spot(38,44,4);spot(62,44,4);spot(50,58,3)}
 if(i===25){spot(50,50,17,cream);spot(50,50,14);spot(46,45,4,'#94bada');spot(75,33,2,cream)}
 if(i===28)spot(50,43,7,cream)
 if(i===29){for(const x of [36,64])for(const y of [48,60,72])spot(x,y,4);spot(44,37,2,cream);spot(56,37,2,cream)}
}

// Series 3 and 4. Coordinates are in sheet units (0–100).
function addSeries(puzzles,square,diamond){
 const rect=(x,y)=>[[x,y],[100-x,y],[100-x,100-y],[x,100-y]]
 const top=(d,x=10,y=10)=>[[x,y,x+d,y+d],[100-x,y,100-x-d,y+d]]
 const base=(d,x=10,y=10)=>[[x,100-y,x+d,100-y-d],[100-x,100-y,100-x-d,100-y-d]]
 const sides=(x,amount)=>[[x,50,x+amount,50],[100-x,50,100-x-amount,50]]
 const down=(y,to)=>[50,y,50,to],up=down
 const clip=(a,b,c)=>[down(6,a),up(94,b),...sides(6,c)]
 const garden=['#368879','#acd689'],sun=['#dc8046','#ffd788'],sea=['#4d76ad','#a8d6da'],berry=['#be4963','#f2a699'],violet=['#725495','#d4afdf']
 const add=(name,sheet,folds,palette)=>puzzles.push([name,sheet,folds,...palette])
 // Garden and woodland
 add('Leaf',diamond,[[6,50,36,43],[94,50,64,43],up(94,78)],garden)
 add('Toadstool',rect(14,20),[...top(36,14,20),up(80,48)],berry)
 add('Fish',diamond,[down(6,45),up(94,55),[6,50,29,50]],sea)
 add('Peach',diamond,[...clip(34,74,23)],['#ef897c','#ffd2af'])
 add('Fir Tree',diamond,[up(94,6),[6,50,46,34],[94,50,54,34],up(50,40)],garden)
 add('Mouse',diamond,[down(6,94),up(94,62),[6,50,32,34],[94,50,68,34],up(78,68)],['#9089a2','#e5c3ce'])
 add('Honeybee',rect(8,20),[...top(23,8,20),...base(23,8,20),[8,50,34,50],[92,50,72,50]],sun)
 add('Strawberry',diamond,[down(6,42),...sides(6,27),up(94,78),down(24,56)],berry)
 add('Seal Pup',square,[...base(34),...top(22),down(10,43),up(90,70)],['#72a6ba','#e0edf1'])
 add('Lotus',diamond,[up(94,6),[6,50,31,15],[94,50,69,15],down(6,17),up(50,36)],['#cd6399','#f8b6c4'])
 add('Red Panda',square,[...base(36),...top(17),...sides(10,23),down(10,48),up(90,62)],['#c6633d','#f8dab4'])
 add('Butterfly',square,[...top(26),...base(34),down(10,51),up(90,46),[10,50,23,50],[90,50,77,50]],violet)
 add('Sea Turtle',diamond,[...clip(25,70,20),...sides(16,21),down(15.5,40),up(82,61)],garden)
 add('Bluebird',square,[...top(32),...base(25),[90,50,51,50],up(90,57),down(10,35)],sea)
 add('Sunflower',diamond,[...clip(35,65,29),[28,28,39,39],[72,28,61,39],[28,72,39,61],[72,72,61,61]],sun)
 add('Forest Spirit',square,[...top(24),...base(39),...sides(10,30),down(10,49),up(90,60),down(29.5,47)],garden)
 // Around town
 add('Tent',diamond,[up(94,6),[6,50,34,50],[94,50,66,50]],sun)
 add('Wallet',rect(8,18),[up(82,26),[8,40,40,40],[92,40,60,40],down(18,43)],['#997054','#e5b886'])
 add('Postcard',rect(7,20),[...top(13,7,20),...base(13,7,20)],sea)
 add('Sail',square,[[10,10,90,90],up(90,65),[90,52,73,52]],['#6882c2','#ffe2be'])
 add('Pillow',square,[...top(26),...base(26)],violet)
 add('Backpack',rect(18,8),[...top(19,18,8),...base(14,18,8),down(8,68),up(92,65)],sea)
 add('School Bell',diamond,[...clip(36,50,21),down(21,36)],sun)
 add('Tag',rect(24,7),[...top(20,24,7),...base(9,24,7),up(93,68)],berry)
 add('Mailbox',square,[...top(33),...sides(10,24),up(90,47),down(10,54)],['#bf5361','#ef998c'])
 add('Cupcake',diamond,[...clip(29,52,30),down(17.5,31),up(73,43)],['#ab7159','#f8baca'])
 add('Town Clock',square,[...top(40),...sides(10,40),up(90,73),down(10,27),up(81.5,68)],['#7086ba','#f3c076'])
 add('Treasure',rect(8,18),[...top(21,8,18),...base(15,8,18),down(18,64),up(82,62),...sides(8,18)],['#995938','#f1b554'])
 add('Robot',square,[...top(16),...base(16),...sides(10,32),down(10,36),up(90,59)],['#708ca8','#c5e0e7'])
 add('Potion',diamond,[...clip(21,66,32),[28,72,41,59],[72,72,59,59],down(13.5,42)],violet)
 add('Race Car',rect(6,24),[...top(24,6,24),...base(19,6,24),...sides(6,21),down(24,47),up(76,58)],berry)
 add('Palace',square,[...top(40),...base(21),...sides(10,19),down(10,32),up(90,65),...sides(19.5,15),up(77.5,62)],['#855caa','#f1c076'])
}

function extraDetails(i,g,dot){
 if(i<32)return
 const ink='#303856',white='#fff6e5',gold='#ffcc59'
 const spot=(x,y,r,c=ink)=>dot(x,y,r,c,g)
 const line=(x,y,u,v,c=ink,w=1.2)=>{
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 const eyes=(x,y)=>{for(const a of [x,100-x]){spot(a,y,2);spot(a-.5,y-.6,.6,white)}}
 const clock=(x,y)=>{spot(x,y,12,ink);spot(x,y,10,white);line(x,y,x,y-7);line(x,y,x+5,y+2)}
 g.save();g.lineCap='round'
 switch(i){
 case 32:line(50,18,50,81,white);for(const y of [34,46,58]){line(50,y,40,y-8,white);line(50,y,60,y-8,white)}break
 case 33:for(const [x,y] of [[49,34],[35,48],[63,47]])spot(x,y,3,white);break
 case 34:spot(74,50,4,white);spot(75,50,2);break
 case 35:line(50,27,56,23,'#418966',3);eyes(40,48);break
 case 36:for(const [x,y] of [[50,17],[44,29],[57,34]])spot(x,y,2,gold);break
 case 37:eyes(43,57);spot(50,66,2.5);for(const y of [60,64]){line(39,y,32,y-1);line(61,y,68,y-1)}break
 case 38:for(const x of [37,48,59])line(x,24,x,76,ink,4);spot(70,48,2.5);break
 case 39:for(const y of [46,56,66])for(let x=32+(y-46)*.6;x<=68-(y-46)*.6;x+=11)spot(x,y,1.6,white);break
 case 40:eyes(36,49);spot(50,58,4);line(50,59,50,66);break
 case 41:spot(50,33,4,gold);break
 case 42:for(const x of [37,63])spot(x,47,6,white);eyes(37,47);spot(50,58,3);break
 case 43:for(const x of [33,67]){spot(x,42,8,white);spot(x,42,5,ink);spot(x,57,3,gold)}line(50,33,50,64,ink,3);break
 case 44:eyes(45,26);spot(50,50,17,'#347b67');spot(50,50,12,'#76bc89');break
 case 45:spot(63,36,4,white);spot(64,36,2);break
 case 46:spot(50,50,15,'#80492f');for(const x of [44,50,56])for(const y of [44,50,56])spot(x,y,1.2,gold);break
 case 47:for(const x of [36,64])spot(x,48,7,white);eyes(36,48);spot(50,58,3);break
 case 48:line(50,26,50,50);line(50,26,63,49);break
 case 49:spot(50,35,3,gold);break
 case 50:line(48,27,48,73,white);for(const y of [46,54,62])line(55,y,79,y,white);spot(76,34,6,gold);break
 case 51:line(73,33,73,74,ink,2);break
 case 52:spot(50,50,5,white);spot(50,50,2);break
 case 53:line(32,60,68,60);spot(50,35,3,gold);break
 case 54:spot(50,68,4,ink);line(32,62,68,62);break
 case 55:spot(50,21,4,white);spot(50,21,2);break
 case 56:line(32,39,68,39,ink,4);spot(50,53,3,white);break
 case 57:for(const x of [38,46,54,62])line(x,51,x,68,white);spot(50,31,4,'#e54a58');break
 case 58:clock(50,43);line(50,58,50,70);spot(50,70,3,gold);break
 case 59:spot(50,49,6,gold);line(50,48,50,52,ink,2);break
 case 60:for(const x of [38,62])spot(x,42,6,white);eyes(38,42);line(40,58,60,58,ink,3);break
 case 61:for(const [x,y] of [[42,46],[58,53],[49,61]])spot(x,y,3,white);break
 case 62:for(const x of [31,69]){spot(x,61,6);spot(x,61,3,white)}line(39,42,60,42,white,4);break
 case 63:for(const x of [37,63]){line(x,43,x,51,ink,5);spot(x,42,2.5,gold)}line(50,59,50,70,ink,8);spot(50,59,4);break
 }
 g.restore()
}
