import { ceilSafe } from "./util.js";

export const tools = {
  sod: ["Sod rolls and pallets", "Lawn (ft²)|Waste (%)|Area per roll (ft²)|Rolls per pallet", [2500,10,10,50], "Divide adjusted area by roll coverage. Round up rolls before counting full pallets. The separate layout comparison below uses fixed 2 × 5 ft rolls."],
  "drip-edge": ["Drip edge per run", "One run (ft)|Waste (%)|Piece (ft)|Lap (in)", [32,10,10,2], "Allow one fewer lap than pieces. Calculate separate runs individually, then add their counts. No offcut reuse."],
  "deck-mud": ["Deck mud volume", "Area (ft²)|Mean depth (in)|Bag yield (ft³)|Waste (%)", [20,1.5,0.5,10], "Multiply area by average depth divided by 12. Add waste and divide by mixed yield. Estimate each layer separately."],
  "how-many-retaining": ["Straight wall blocks", "Length (ft)|Height (ft)|Face width (in)|Course height (in)", [20,2,16,6], "Round up units in each course and round up courses, then multiply. Include buried height. Excludes caps, corners and structural design."],
  "drywall-joint": ["Joint compound", "Sheets|Gallons per sheet|Gallons per pail", [24,0.29,4.5], "Multiply sheets by the rate for your sheet size and finish, then divide by pail capacity."],
  "primer-and": ["Primer and paint", "Net area (ft²)|Primer (ft²/gal)|Paint (ft²/gal)|Paint coats", [400,300,350,2], "Compare one primer coat with the selected paint coats. Divide each coated area by coverage and round each product to gallons separately."],
  packages: ["Compare package costs", "Quantity needed|Units per A|Price A ($)|Units per B|Price B ($)", [125,12,25,20,40], "Use the same coverage unit for both products. Each option buys whole packs of one size. Prices exclude delivery and tax."],
  cuts: ["Compare laying directions", "Room length|Room width|Piece length|Piece width", [144,120,36,8], "Use inches or centimetres consistently. Each grid starts at a corner with a whole piece. Edge cuts consume fresh pieces. No grout, stagger, kerf or offcut reuse. Excess is purchased area above room area."]
};

export function estimate(key, values) {
  const [,labels,defaults] = tools[key];
  if (values.length !== defaults.length || values.some((n,i) =>
    !Number.isFinite(n) || n > 1e7 || (n < 0.0001 && !(n === 0 && /Waste|Lap/.test(labels.split("|")[i])))))
    throw Error("Enter positive measurements from 0.0001 to 10 million. Waste and lap may be zero.");
  const [a,b,c,d,e] = values;
  const up = x => Math.max(1, ceilSafe(x));
  const whole = x => {
    if (!Number.isInteger(x)) throw Error("Enter whole counts.");
    return x;
  };
  const adjusted = a * (1 + b/100);
  let rows;
  switch (key) {
    case "sod": {
      const rolls = up(adjusted/c);
      rows = [["Rolls", rolls], ["Pallets if sold whole", up(rolls/whole(d))]];
      break;
    }
    case "drip-edge":
      if (d >= c*12) throw Error("Lap must be shorter than a piece.");
      rows = [["Pieces", up((adjusted*12-d)/(c*12-d))]];
      break;
    case "deck-mud": {
      const volume = a*b/12*(1+d/100);
      rows = [["Volume with waste (ft³)", volume],["Bags", up(volume/c)]];
      break;
    }
    case "how-many-retaining":
      rows = [["Blocks per course",up(a*12/c)],["Courses",up(b*12/d)],["Total blocks",up(a*12/c)*up(b*12/d)]];
      break;
    case "drywall-joint":
      rows = [["Gallons",whole(a)*b],["Pails",up(a*b/c)]];
      break;
    case "primer-and":
      rows = [["Primer (gal)",up(a/b)],["Paint (gal)",up(a*whole(d)/c)]];
      break;
    case "packages":
      rows = [["Packs A",up(a/b)],["Cost A ($)",up(a/b)*c],["Packs B",up(a/d)],["Cost B ($)",up(a/d)*e]];
      break;
    case "cuts":
      rows = [[c,d],[d,c]].flatMap(([x,y],i)=>{
        const n = up(a/x)*up(b/y);
        const label = i ? "Rotated" : "Original";
        return [[label+" pieces",n],[label+" excess (%)",Math.max(0,(n*x*y/(a*b)-1)*100)]];
      });
      break;
  }
  if (rows.some(([,v])=>!Number.isFinite(v) || v > Number.MAX_SAFE_INTEGER)) throw Error("Reduce the scale of this estimate.");
  return rows;
}
