// Use half feet so that a full 2 × 5 ft roll spans 4 × 10 units exactly.
export function sodLayout(length, width) {
  for (const side of [length,width]) {
    if (!Number.isInteger(side*2) || side<5 || side>100)
      throw new RangeError("Enter both sides from 5 to 100 ft in half-foot steps.");
  }
  const rows=[], ends=[], rolls=[];
  let whole=0;
  for(let y=0;y<width*2;y+=4) {
    const row={width:Math.min(4,width*2-y)/2, pieces:[]};
    let x=0;
    while(x<length*2) {
      const units=Math.min(x===0 && rows.length%2 ? 5 : 10,length*2-x);
      const piece={row:rows.length+1, x:x/2, length:units/2, roll:0};
      row.pieces.push(piece);
      if(units===10) whole++;
      else ends.push(piece);
      x+=units;
    }
    rows.push(row);
  }
  // Cut longer pieces first. Trim the last row to width after crosscutting.
  for(const piece of ends.sort((a,b)=>b.length-a.length)) {
    let roll=rolls.find(r=>r.left>=piece.length);
    if(!roll) {
      roll={id:rolls.length+1,left:5,pieces:[]};
      rolls.push(roll);
    }
    roll.left-=piece.length;
    roll.pieces.push(piece);
    piece.roll=roll.id;
  }
  const total=whole+rolls.length;
  const edgeLoss=(rows.length*2-width)*length;
  const endLoss=rolls.reduce((sum,r)=>sum+2*r.left,0);
  return {length,width,rows,whole,rolls,total,edgeLoss,endLoss,saved:ends.length-rolls.length};
}
