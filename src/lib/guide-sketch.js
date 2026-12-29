// Draw only authored labels and numeric inputs from the guide's local range.
const teal="#087568", gold="#a74c12", pale="#c9d9df", ink="#193849", white="#fff";
export function sketch(slug,x,a,b){
  let svg="",title="",note="";
  const rect=(l,t,w,h,c=teal)=>{if(w>0&&h>0)svg+='<rect x="'+l+'" y="'+t+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'};
  const label=(l,t,s,c=ink)=>svg+='<text x="'+l+'" y="'+t+'" text-anchor="middle" fill="'+c+'">'+s+'</text>';
  const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
  const fmt=v=>Number(v.toFixed(2));
  const line=(x1,y1,x2,y2,c=ink,w=2)=>svg+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>';
  const bar=(y,f,s,c=teal)=>{rect(12,y,276,14,pale);rect(12,y,276*f,14,c);label(150,y-6,s)};
  const pair=(u,v,limit,s,t)=>{bar(26,u/limit,s);bar(73,v/limit,t,gold)};
  const grid=(cols,rows,fn,w=264,h=72)=>repeat(cols*rows,i=>rect(150-w/2+i%cols*w/cols,13+Math.floor(i/cols)*h/rows,w/cols-2,h/rows-2,fn(i)));
  const split=(f,s,t)=>{rect(12,34,276,30,gold);rect(12,34,276*f,30);label(150,23,s);label(150,84,t)};
  switch(slug){
    case "4x8-vs-4x12-drywall": {
      title="A turn can stop the longer sheet";
      rect(18,6,180,60,teal);
      rect(18,6,120,60,pale);
      label(76,40,"4 × 8");
      label(168,40,"+4 ft",white);
      label(150,88,"Full panel · 48 in wide");
      note="A 4 × 12 panel sweeps about a 12 ft 8 in diagonal, about 3 ft 8 in longer than a 4 × 8 panel’s diagonal. A tape along the centerline misses the outside corner. Check the turn with the full outline.";
      break;
    }
    case "concrete-bag-sizes-40-60-80-lb": {
      title="The last 1.60 cubic feet";
      repeat(14,i=>rect(10+i*16,20,15,38));
      repeat(4,i=>rect(234+i*12,20,11,38,gold));
      line(276.67,10,276.67,69);
      label(150,91,"14 large + 4 small · tick at 10 ft³");
      note="Three small bags stop at 9.75 ft³. Only 0.25 ft³ of the fourth bag goes toward the target. The remaining 0.20 ft³ is already in the cart.";
      break;
    }
    case "concrete-footing-depth-and-width": {
      title="Two revisions to an eight-pad order";
      rect(38,38,72,36);
      rect(38,38-x*3,72,x*3,gold);
      rect(182,12,48+x*2,48+x*2,gold);
      rect(182,12,48,48);
      label(74,94,"Side · +"+x+" in");
      label(214,94,"Plan · "+(24+x)+" in square");
      note="Orange marks added depth on the left and added footprint on the right. The square revision adds "+x*x+" in² at the outer corner of each pad alone.";
      break;
    }
    case "concrete-for-fence-posts": {
      title="Round the order once or at every hole?";
      pair(a,b,60,a+" bags · separate",b+" bags · pooled");
      note="Pooling saves "+(a-b)+" whole bags if leftover mix can go straight to the next hole. Keep the two totals separate when pours are scheduled apart.";
      break;
    }
    case "concrete-sidewalk-thickness-walkway-depth-rules": {
      title="Section through the crossing";
      rect(16,40,268,36,pale);
      rect(150-6*x,40,12*x,36,teal);
      rect(150-6*x,76,12*x,18,gold);
      label(150,23,x+" ft of crossing");
      label(150,36,"4 in already counted");
      note="Only the lower 2 in (orange) changes the order. Adding all 6 in would count "+fmt(b)+" ft³ of the walkway twice.";
      break;
    }
    case "concrete-slab-thickness": {
      title="A low spot between form boards";
      rect(12,20,276,38,teal);
      rect(104,58,92,19,gold);
      line(12,19,288,19);
      label(150,43,"4 in over 12 × 8 ft",white);
      label(150,95,"Middle 4 × 8 ft · 2 in deeper");
      note="Example survey: both edges read 4 in, but a full-width 4 ft strip reads 6 in. Its extra 32 × 2/12 adds 5.33 ft³ to the 32 ft³ edge estimate. Confirm the intended profile before ordering.";
      break;
    }
    case "concrete-stairs-cubic-yards-bags": {
      title="One intersection on the side view";
      rect(16,15,135,66);
      rect(151-4*x,40,133,41,pale);
      rect(151-4*x,40,4*x,41,gold);
      label(150,96,x+" in shared");
      note="Trace the shared rectangle once across the 48 in width. Its "+(24*x)+" in² side area represents "+fmt(a)+" ft³ of duplicate volume.";
      break;
    }
    case "deck-beam-span-rules-and-sizing-joists": {
      title="End marks on one ply";
      rect(150-a*.8,34,a*1.6,25,gold);
      rect(34.8,34,230.4,25);
      for(const l of [34.8,265.2])line(l,26,l,75);
      label(150,20,"144 in center to center");
      label(150,91,a+" in end to end");
      note="Across the three plies there are six end allowances of "+x+" in. Keep those marks on the cut list, separate from the support spacing.";
      break;
    }
    case "deck-joist-spacing": {
      title="Does the midpoint land on a bay line?";
      rect(22,31,256,36,pale);
      repeat(x+1,i=>rect(21+256*i/x,25,2,48,ink));
      line(150,12,150,79,gold,4);
      label(150,95,"Center at "+a+" in");
      note=b?"The center splits a bay. The adjacent marks are "+(a-8)+" and "+(a+8)+" in.":"The center coincides with mark "+(x/2)+" counting from zero.";
      break;
    }
    case "deck-mud-calculator-coverage-chart-shower-pan": {
      title="How much floor lies near the edge?";
      rect(78,5,144,90,gold);
      rect(114,27.5,72,45,pale);
      label(150,54,"1 in");
      label(150,21,x+" in",white);
      note="Halfway out from the drain, the inner rectangle covers only 3.75 ft². The outer band covers 11.25 ft². The halfway shortcut misses "+fmt(b)+" ft³.";
      break;
    }
    case "drip-edge-calculator-how-many-pieces-for-roof": {
      title="One shared 10 ft profile";
      rect(12,28,170.2,36);
      rect(182.2,28,18.4,36,pale);
      rect(200.6,28,87.4,36,gold);
      label(97,51,"74 in",white);
      label(244,51,"38 in",white);
      label(150,88,"8 in between cuts");
      note="Measure from opposite ends. Mark 74 in from the left and 38 in from the right. The space between the marks must absorb both cuts and any end trimming.";
      break;
    }
    case "drywall-joint-compound-calculator-weight-per-sheet": {
      title="Subtract the pail before estimating contents";
      rect(105,7,90,86,pale);
      rect(105,85-(x-4)*1.6,90,(x-4)*1.6);
      rect(105,85,90,8,gold);
      label(247,57,(x-4)+" lb",ink);
      label(50,90,"4 lb tare");
      note="Four pounds belong to the container even at the last scoop. Counting gross weight as product adds about "+fmt(b-a)+" gal to this estimate.";
      break;
    }
    case "drywall-screws-mud-and-tape": {
      title="One stick per unbroken corner";
      repeat(x,i=>{rect(14+i*17,6,13,64);
      rect(14+i*17,71,13,16,gold)});
      label(150,101,x+" offcuts × 2 ft");
      note="The "+(2*x)+" ft left over comes in 2 ft lengths. None reaches another 8 ft corner in one piece.";
      break;
    }
    case "exterior-paint-gallons-per-1000-sq-ft-siding-stucco": {
      title="Two textures on one elevation";
      split(1-x/1000,(1000-x)+" ft² smooth · "+x+" ft² rough",fmt((1000-x)/400)+" + "+fmt(x/200)+" gal per coat");
      note="The rough portion occupies "+x/10+"% of the area but takes "+fmt(100*x/200/a)+"% of the paint at the example rates.";
      break;
    }
    case "fence-post-depth-frost-line-rules-how-deep-to-dig": {
      title="Hole depth and post length";
      rect(20,63,260,32,pale);
      rect(125,5,50,58+a*.85);
      rect(125,63+a*.85,50,x*.85,gold);
      line(15,63,285,63);
      label(68,37,"72 in");
      label(227,56,"Grade");
      label(229,85,a+" in post");
      note="The bottom "+x+" in belongs to bedding in this drawing. Count the remaining post below grade once. These are example dimensions only.";
      break;
    }
    case "fence-post-spacing": {
      title="Read the post centers across the gate";
      rect(116,29,20.8,38,gold);
      repeat(5,i=>rect(10+26*i,18,4,60));
      repeat(6,i=>rect(134.8+27.456*i,18,4,60));
      label(62,96,"25 ft");
      label(127,14,"5 ft");
      label(211,96,"33 ft");
      note="Read left to right. Center 5 is at 25 ft and center 6 is at 30 ft. Both are already counted in the eleven marks. Adding two more would count the gate twice.";
      break;
    }
    case "flooring-waste-factor": {
      title="Rotate the rows, keep the same floor";
      repeat(2,j=>{rect(20+150*j,3,96,80,pale);
      repeat(7,i=>j?line(20+150*j,13+10*i,116+150*j,13+10*i):line(32+12*i,3,32+12*i,83))});
      label(68,99,"53 planks");
      label(218,99,"55 planks");
      note="Direction key for the 10 × 12 ft simulation. The lines show orientation only. With nine usable planks per carton, the left layout fits six cartons and the right needs seven.";
      break;
    }
    case "french-drain-gravel-depth-and-trench-volume": {
      title="Two laps change the third cut";
      rect(12,35,276,26,pale);
      rect(12,35,276*99/105,26);
      line(12+276*x/105,26,12+276*x/105,70,ink,3);
      label(150,18,"Two rolls reach 99 ft");
      label(150,90,"Black tick: "+x+" ft trench");
      note=b?"Start roll three at station 98 ft. Its first foot overlaps roll two, leaving "+(b-1)+" ft of new reach.":"Two rolls cover the run with "+(99-x)+" ft of reach to spare.";
      break;
    }
    case "gravel-driveway-depth-and-layers": {
      title="Load tickets by grade";
      repeat(2,j=>{let qty=j?7:13;
      repeat(Math.ceil(qty/x),i=>{rect(12+i*94,20+46*j,88,23,pale);
      rect(12+i*94,20+46*j,88*Math.min(1,(qty-i*x)/x),23,j?gold:teal);
      label(56+i*94,15+46*j,Math.min(x,qty-i*x)+" tons")})});
      note="Each slot is a "+x+" ton trip. The 13 ton grade needs "+Math.ceil(13/x)+" trips and the 7 ton grade needs "+Math.ceil(7/x)+". Empty space cannot transfer between grades.";
      break;
    }
    case "how-deep-should-mulch-be": {
      title="Top up only the shallow half";
      rect(14,56,272,32,teal);
      rect(14,24,136,32,gold);
      rect(150,24,136,32);
      label(82,45,"Add 1 in",white);
      label(218,45,"Leave",white);
      label(150,17,"150 ft² per side");
      note="A uniform inch would use 25 ft³ and raise the right side to 3 in. Limiting the top-up to the left saves 12.5 ft³ and brings both halves to the same 2 in target.";
      break;
    }
    case "how-many-boxes-of-vinyl-plank-flooring": {
      title="The last two cartons";
      pair(53.76,4.025*x,65,"Available with room surplus · 53.76 ft²","Hall including cuts · "+fmt(4.025*x)+" ft²");
      note="After the 6.48 ft² living room surplus, the hall is "+fmt(Math.abs(53.76-4.025*x))+" ft² "+(4.025*x>53.76?"over":"under")+" the two-carton limit. Check that the spare planks are usable.";
      break;
    }
    case "how-many-bricks-per-square-foot": {
      title="One course seen from above";
      repeat(5,i=>{rect(42+i*43,12,41,19);
      rect(42,12+i*17,41,15)});
      rect(42,12,41,19,gold);
      label(196,65,x+" courses");
      label(196,84,"One common brick each");
      note="Start counting the second wall after the orange corner. With four shared corners that removes "+b+" repeated entries across the elevations.";
      break;
    }
    case "how-many-bundles-of-shingles-in-a-square": {
      title="Where the first 30 bundles end";
      pair(20,x,75,"Unused field coverage · 20 ft²","Porch · "+x+" ft²");
      note="The field can absorb "+Math.min(20,x)+" ft² of porch demand if the product matches. Keeping the products separate adds "+(b-a)+" bundle(s).";
      break;
    }
    case "how-many-deck-blocks-do-i-need-floating-deck": {
      title="Counting positions on a marked plan";
      grid(5,4,i=>i<10&&i%5>=5-Math.floor(x/2)||i===4-Math.floor(x/2)&&x%2?pale:teal,118,80);
      label(45,45,a+" shown");
      label(251,45,x+" absent");
      note="The pale positions illustrate exclusions from a supplied plan. Buying packs of four leaves "+(4*b-a)+" units unassigned. This count does not establish support locations.";
      break;
    }
    case "how-many-deck-boards-do-i-need": {
      title="Length left on each board";
      pair(14,16,16,"14 ft cut to length · $"+x,"16 ft stock · $32");
      rect(253.5,73,34.5,14,ink);
      note="The long option leaves 26 separate 2 ft ends. Choosing the exact lengths "+(a===b?"breaks even":a<b?"saves $"+(b-a):"costs $"+(a-b)+" more")+" before any value for those ends.";
      break;
    }
    case "how-many-fence-pickets-do-i-need": {
      title="One 91 in opening";
      repeat(16,i=>rect(12+i*16.5,12,15,52));
      rect(276,12,9,52,gold);
      label(150,86,"16 whole faces + one 3 in strip");
      note="Across "+x+" spans, "+x+" edge cuts leave "+x+" strips about 2½ in wide before blade loss. None can replace a 3 in closing strip.";
      break;
    }
    case "how-many-gallons-of-paint-for-15x15-room": {
      title="Five quarts against a 495 ft² target";
      pair(468.75,500,525,"375 ft² per gallon · 468.75 ft²","400 ft² per gallon · 500 ft²");
      line(272.23,20,272.23,96);
      note="The tick marks two coats plus the allowance. Five quarts need a spread rate of 396 ft² per gallon to reach it. A label range that straddles 396 leaves the fifth quart in doubt.";
      break;
    }
    case "how-many-retaining-wall-blocks-formula": {
      title="Count down from a level cap";
      repeat(12,i=>repeat(i<x?5:3,j=>rect(18+i*22,12+j*16,20,14,j<3?teal:gold)));
      line(16,8,282,8);
      note="Three courses run across all twelve columns. The lower step adds "+(2*x)+" blocks under "+x+" columns. Block count only, with caps excluded.";
      break;
    }
    case "how-many-rolls-of-wallpaper-do-i-need": {
      title="Track the batch change by strip number";
      grid(9,3,i=>i%9===8?i===26?pale:gold:teal,252,70);
      label(150,99,"One column per roll · 3 drops each");
      note="In the 26-strip bedroom, eight matching rolls give 24 drops. A ninth roll from another lot affects two visible strips even though its third drop is spare. Check the lot before cutting rolls 1–8.";
      break;
    }
    case "how-many-tiles-in-a-box": {
      title="Ten cartons opened for inspection";
      grid(10,8,i=>i>=80-x?gold:i<73?teal:pale);
      note="Orange marks "+x+" damaged tiles. "+(a>=73?"After allocating 73 pieces, "+(a-73)+" remain.":"The installation needs "+(73-a)+" replacements. Check the lot before accepting another carton.");
      break;
    }
    case "how-much-carpet-do-i-need": {
      title="Turn the 12 ft roll through 90°";
      rect(18,6,112,96,pale);
      rect(18,14,112,88);
      rect(168,14,112,88,gold);
      rect(168,14,96,88);
      label(74,59,"11 ft across",white);
      label(217,59,"14 ft across",white);
      note="Left: the pale strip is 1 × 14 ft spare. Right: the orange strip needs 2 × 11 ft. Even rotating the first offcut cannot make it 2 ft wide.";
      break;
    }
    case "how-much-does-a-cubic-yard-of-gravel-weigh": {
      title="Normalize the weight on the invoice";
      pair(a,456,550,"10.886 tonnes · $"+a.toFixed(2),"12 US tons · $456");
      note="For this 24,000 lb order, the metric offer "+(a<456?"saves":"adds")+" $"+Math.abs(a-456).toFixed(2)+" before delivery. The break-even quote is about $41.89 per tonne.";
      break;
    }
    case "how-much-grout-do-i-need": {
      title="Follow the colored joints";
      rect(90,10,120,80,pale);
      repeat(3,i=>line(90,30+20*i,210,30+20*i,teal));
      repeat(5,i=>line(110+20*i,10,110+20*i,90,i<x?gold:teal,3));
      note="The three horizontal runs stay in the main color (18 ft). The "+x+" orange vertical runs take "+b+" ft out of the original 38 ft.";
      break;
    }
    case "how-much-mulch-do-i-need": {
      title="Where the delivery fee takes over";
      pair(36,55,55,"Nine bags · $36","One yard delivered · $55");
      rect(12,73,276*30/55,14,teal);
      note="The minimum yard costs $30 before the orange delivery charge. With a $36 bag option there is just $6 available for delivery before bulk costs more.";
      break;
    }
    case "how-much-paint-for-a-12x12-room": {
      title="Read the can after one wall";
      rect(90,7,120,92,pale);
      rect(90,30,120,69);
      line(80,30,220,30,gold,3);
      label(150,68,"¾ gal left",white);
      note="For a 12 × 8 ft wall with no openings, a quarter gallon implies 384 ft² per gallon. If a third is gone, the same wall implies 288. Check how much paint is still in the tray before using that rate.";
      break;
    }
    case "how-much-paint-for-kitchen-cabinets": {
      title="Five groups of four doors";
      grid(5,4,()=>teal,121,76);
      label(42,44,x+" oz");
      label(44,62,"per group");
      label(255,44,5*x+" oz");
      label(255,62,"per coat");
      note="At the same usage on both coats, "+b+" quarts leave "+fmt(b*32-a)+" fl oz. Compare that margin with what stays in the tray.";
      break;
    }
    case "how-much-paint-to-paint-a-door-quart-vs-gallon": {
      title="Paint left after the sample";
      pair(32-x,88*128/375,32,(32-x)+" fl oz left","88 ft² needs 30.04 fl oz");
      note="The sample can use about 1.96 fl oz before the quart falls short. At "+x+" fl oz used, "+(b>0?fmt(b)+" ft² remains uncovered.":"the target fits at the stated rate.");
      break;
    }
    case "how-much-sand-under-pavers": {
      title="Remove the planting opening once";
      rect(87,3,126,98);
      rect(136,31,28,42,white);
      label(150,22,"18 × 14 ft",white);
      label(150,57,"4×6");
      note="The opening saves 24 ft² × 1/12 ft = 2 ft³. That removes four 0.5 ft³ bags from a 42-bag rectangle. Quarter-yard rounding can hide that saving on a bulk invoice.";
      break;
    }
    case "how-to-calculate-square-feet-and-yardage-for-carpet": {
      title="Trace the billed strip";
      rect(80,3,112,96);
      rect(80,3,112,8,gold);
      label(136,57,"154 ft²",white);
      label(245,15,"14 ft²");
      line(192,7,215,10);
      note="At $27 per square yard the orange strip costs $42. The installed floor accounts for $462 of the $504 cut. A separate charge for this same width would bill it twice.";
      break;
    }
    case "how-to-calculate-stair-stringer-length": {
      title="Magnified center cut";
      rect(10,31,280,26,pale);
      let k=150+54*(x-72);
      rect(10,31,k-10,26);
      rect(k,31,6.75,26,gold);
      rect(150-54*(x-72),62,140+54*(x-72),12,ink);
      line(150,15,150,83);
      label(150,98,"72 in midpoint · blade ⅛ in");
      note="Upper edge shows the first blank and blade. Lower edge shows the second blank from the other end. "+(b?"The two cuts compete for "+b+" in.":"Clearance after the blade is "+(144-a)+" in.");
      break;
    }
    case "how-to-measure-an-l-shaped-room": {
      title="Same missing area, different returns";
      for(const l of [17,170])rect(l,6,112,96);
      rect(81,6,48,x*8,white);
      rect(202,6,48,x*8,white);
      for(const l of [202,250])line(l,6,l,6+x*8,gold,4);
      note="Left: a corner cut keeps the perimeter at 52 ft. Right: the two orange returns add "+b+" ft. Both rooms lose "+6*x+" ft².";
      break;
    }
    case "mortar-mix-ratio-brick-laying-type-n-vs-s": {
      title="Check the bucket mark";
      repeat(6,i=>{rect(16+46*i,10,37,80,pale);
      rect(16+46*i,90-16*x,37,16*x)});
      line(10,42,290,42,gold,3);
      note="Orange is the original 3 gal line. Six fills at the new mark "+(a===18?"match the sample.":a>18?"add "+fmt(a-18)+" gal too much.":"leave a "+fmt(18-a)+" gal deficit.");
      break;
    }
    case "mulch-vs-wood-chips-cubic-yard-weight-and-coverage": {
      title="Compare four yards at equal volume";
      pair(108,108+b,150,"Fixed volume quote · $108","Weight quote · $"+(108+b).toFixed(2));
      note="At "+x+" lb per yard, four yards weigh "+x*4+" lb. At $75 per US ton the two offers meet at 720 lb per yard.";
      break;
    }
    case "paver-base-depth-sand-and-crushed-stone-layers": {
      title="Follow the base beyond all four sides";
      rect(82,7,136,88,gold);
      rect(86,11,128,80,pale);
      label(150,47,"10 × 16 ft");
      label(150,66,"paving");
      note="Two 16 × ½ ft strips account for 16 ft². Run the other two strips across the full 11 ft width for another 11 ft². Stopping them at 10 ft loses the four corners, exactly 1 ft².";
      break;
    }
    case "primer-and-second-coats": {
      title="Primer only · 360 ft² target";
      rect(12,32,276,27,pale);
      rect(12,32,220.8,27);
      rect(232.8,32,6.9*x/4,27,gold);
      line(276.96,21,276.96,72);
      label(150,90,"Full gallon + "+x+" fl oz");
      note="The black tick is the primer target. The opened quart must supply at least 25.6 fl oz. Keep both gallons of finish paint off this line.";
      break;
    }
    case "rebar-spacing-and-size-for-concrete-slabs": {
      title="Where the 9 ft cut can fit";
      repeat(3,i=>rect(18,8+i*33,i===2?264:240,23,pale));
      rect(18,8,144,23);
      rect(18,41,108,23,gold);
      rect(127,41,107,23,gold);
      rect(18,74,144,23);
      rect(162,74,108,23,gold);
      label(90,24,"12 ft",white);
      label(126,57,"9 + 9 ft",white);
      label(90,90,"12 ft",white);
      label(215,90,"9 ft",white);
      note="Top two patterns use 20 ft stock. Bottom pattern uses 22 ft. For "+x+" pairs the respective unused lengths are "+(20*a-21*x)+" ft and "+(22*b-21*x)+" ft, before cutting losses.";
      break;
    }
    case "roof-pitch-multiplier-chart": {
      title="Four corners outside the wall lines";
      let d=x*2.8125/12;
      rect(93.75-d,10-d,112.5+2*d,84.375+2*d,pale);
      rect(93.75,10,112.5,84.375);
      for(let l of [93.75-d,206.25])for(let t of [10-d,94.375])rect(l,t,d,d,gold);
      note="Each highlighted corner measures "+x+" × "+x+" in in plan. Together they account for "+fmt(4*(x/12)**2)+" ft² before applying the slope factor.";
      break;
    }
    case "roofing-underlayment-rolls-per-square-synthetic-vs-felt": {
      title="Seven continuous runs";
      let n=Math.floor(144/x);
      repeat(b,i=>{rect(12,5+i*14,276,11,pale);
      repeat(Math.min(n,7-i*n),j=>rect(12+j*x*276/144,5+i*14,x*276/144-1,11,j%2?gold:teal))});
      note="Each line is a 144 ft roll. A full cutting sequence yields "+n+" runs with "+(144-n*x)+" ft left. Across all rolls the uncut balance is "+(144*b-7*x)+" ft.";
      break;
    }
    case "sod-roll-vs-sod-square-coverage-calculator": {
      title="Open the sixth pallet on paper";
      grid(10,5,i=>i<13?teal:pale,206,77);
      label(150,102,"13 needed · 37 left");
      note="The sixth pallet supplies 37 more rolls than the split order. Its $115 premium works out to about $3.11 per additional roll. Count how many of those 37 have an actual destination.";
      break;
    }
    case "square-feet-vs-linear-feet-vs-board-feet": {
      title="Last board on each profile";
      repeat(2,i=>{let w=i?6:5;
      repeat(Math.ceil(x/w),j=>rect(12+2.3*w*j,10+44*i,2.3*w-1,33,i?gold:teal))});
      line(12+2.3*x,4,12+2.3*x,96);
      note="The vertical line ends the wall. Top: "+a/12+" boards at 5 in exposure. Bottom: "+b/14+" at 6 in. The order totals differ by $"+Math.abs(a-b)+".";
      break;
    }
    case "stair-baluster-spacing-how-many-balusters": {
      title="Two separate clear openings";
      repeat(2,i=>{let count=i?30-x:x,gap=i?b:a;
      rect(12,7+i*48,(i?78:72)*3.5,37,pale);
      repeat(count,j=>rect(12+3.5*(gap+j*(1.25+gap)),7+i*48,4.375,37,i?gold:teal))});
      note="Top: "+(x+1)+" gaps across 72 in. Bottom: "+(31-x)+" across 78 in. Compare the larger gap with the project requirements.";
      break;
    }
    case "stair-rise-and-run": {
      title="Two scales on a story pole";
      repeat(15,i=>line(12+19.5*i,9,12+19.5*i,27,i===x?gold:ink,i===x?4:1));
      bar(67,(a-b)/.5,"Drift at mark "+x+" · "+(a-b).toFixed(3)+" in",gold);
      note="The lower strip magnifies the accumulated error against a half-inch reference. At mark "+x+" the repeated 7½ in reading is below the divided rise.";
      break;
    }
    case "thinset-mortar-coverage-per-bag-trowel-notch-guide": {
      title="One floor, two coverage rates";
      split((150-x)/150,(150-x)+" ft² field · "+x+" ft² accent",fmt((150-x)/60)+" + "+fmt(x/35)+" bag equivalents");
      note="Each square foot switched to mosaic adds 1/84 of a bag. At 42 ft² the third bag is exactly consumed. One more square foot opens bag four.";
      break;
    }
    case "tile-waste-factor-by-layout": {
      title="The carton that disappears";
      repeat(3,j=>{repeat(48,i=>rect(15+i*5.5+Math.floor(i/8)*3,8+32*j,4.5,20,i<42-3*j?teal:pale));
      label(291,23+32*j,42-j*3)});
      note="Read each row in groups of eight. The first three-tile saving empties carton six. The next three-tile saving leaves four spaces in carton five but still requires that carton.";
      break;
    }
    case "wallpaper-accent-wall-pattern-drop-waste-guide": {
      title="Assign the middle roll to both rooms";
      repeat(3,j=>repeat(j===2?2:3,i=>{rect(49+i*68,5+j*33,65,29,j===0||j===1&&i===0?teal:gold);
      label(81+i*68,25+j*33,(i+j)%2?"B":"A",white)}));
      note="Read each roll left to right. The first B on roll two finishes the bedroom (green). The following A starts the hall (orange). Four A tops and four B tops are now assigned.";
      break;
    }
    default: return null;
  }
  return {title,svg,note};
}

export const sectionHeadings = {
  "4x8-vs-4x12-drywall": "Can the drywall sheets reach the room?",
  "concrete-bag-sizes-40-60-80-lb": "What a mixed order of concrete bags covers",
  "concrete-slab-thickness": "Before you call the order in",
  "drip-edge-calculator-how-many-pieces-for-roof": "Can a leftover finish the next edge?",
  "fence-post-spacing": "Fence post spacing around a fixed gate",
  "flooring-waste-factor": "What room size does to plank waste",
  "how-deep-should-mulch-be": "How deep should mulch be under an existing canopy?",
  "how-many-gallons-of-paint-for-15x15-room": "How many gallons of paint does the ceiling need?",
  "how-many-rolls-of-wallpaper-do-i-need": "Example: a 12 × 11 ft bedroom",
  "how-much-carpet-do-i-need": "Which direction avoids a seam?",
  "how-much-mulch-do-i-need": "Price a small top-up after delivery",
  "how-much-paint-for-a-12x12-room": "Checking as you go",
  "how-much-sand-under-pavers": "How much sand belongs on the bedding invoice?",
  "how-to-calculate-square-feet-and-yardage-for-carpet": "Check a quote that mixes feet and yards",
  "paver-base-depth-sand-and-crushed-stone-layers": "The base may extend past the visible paving",
  "sod-roll-vs-sod-square-coverage-calculator": "Will the supplier split a pallet of sod rolls?",
  "tile-waste-factor-by-layout": "Read a tile waste factor alongside the box count",
  "wallpaper-accent-wall-pattern-drop-waste-guide": "Paired accent walls in the same pattern"
};
