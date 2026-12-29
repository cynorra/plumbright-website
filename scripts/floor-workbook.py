"""Rebuild the downloadable example with Python and XlsxWriter."""
from pathlib import Path
import xlsxwriter

book = xlsxwriter.Workbook(Path(__file__).resolve().parents[1] / "public/floor-order.xlsx")
book.set_properties({"author": "MaterialGuides", "title": "From six wall runs to a carton quote"})
room, quote = [book.add_worksheet(name) for name in ("Room", "Quotes")]
title = book.add_format(dict(bg_color="#164642", font_color="white", bold=True, font_size=15, valign="vcenter"))
note = book.add_format(dict(text_wrap=True, valign="vcenter", font_color="#364959"))
def style(color, number):
    return book.add_format(dict(bg_color=color, num_format=number, bold=True))
blue = style("#D7EEFF", "0.00")
green = style("#DAF5E5", "0.00")
cash = style("#DAF5E5", '"$"0.00')
def banner(sheet, row, text, fmt=note):
    sheet.merge_range(f"A{row}:C{row}", text, fmt)
    sheet.set_row(row-1, 34)
def entry(sheet, cell, value, minimum=0, fmt=blue):
    sheet.write(cell, value, fmt)
    sheet.data_validation(cell, {"validate":"decimal", "criteria":">=", "value":minimum,
        "error_message":"Enter a number at least "+str(minimum)+"."})
for sheet in (room, quote):
    sheet.hide_gridlines(2)
    sheet.set_column("A:A", 34)
    sheet.set_column("B:C", 22)
    sheet.fit_to_pages(1, 1)
    sheet.set_default_row(21)
    sheet.freeze_panes(3, 0)
banner(room, 1, "01    Measure an L-shaped floor", title)
banner(room, 2, "Enter decimal feet in blue. Start at the bottom left and walk clockwise. The missing corner is at the top right. For a rectangle enter zero for both notch runs.")
room.write_row("A3", ["Wall run", "Feet", "Walk"])
for i,(label,v,direction) in enumerate([
    ("Full height",12,"Up"),("Top edge",8,"Right"),("Notch depth",5,"Down"),
    ("Notch width",6,"Right"),("Right edge",7,"Down"),("Full width",14,"Left")],4):
    room.write(f"A{i}", label)
    entry(room, f"B{i}", v, 0 if i in (6,7) else 0.001)
    room.write(f"C{i}", direction)
for i,(label,formula,cache) in enumerate([
    ("Horizontal difference (in)", "ROUND(12*(B9-B5-B7),6)",0),
    ("Vertical difference (in)", "ROUND(12*(B4-B6-B8),6)",0),
    ("Floor (sq ft)", 'IF(AND(COUNT(B4:B9)=6,MIN(B4:B9)>=0,MIN(B4,B5,B8,B9)>0,B10=0,B11=0),ROUND(B4*B9-B6*B7,8),"Recheck walls")',138),
    ("Outline before doors (ft)", 'IF(ISNUMBER(B12),SUM(B4:B9),"")',52)],10):
    room.write(f"A{i}",label)
    room.write_formula(f"B{i}","="+formula,green,cache)
banner(room,15,"Try changing the right edge to 6.5 ft. The 6-inch mismatch stops the quote. Remeasure before correcting either run. Matching totals alone cannot confirm square corners.")
banner(room,16,"For the 200 sq ft example use 10, 20, 0, 0, 10, 20 in that order. Open Quotes to compare the same products again.")
room.write_url("A18","https://materialguides.com/guides/how-to-measure-an-l-shaped-room/",string="See the floor sketch")
banner(quote,1,"02    Compare two carton offers",title)
banner(quote,2,"Blue cells are editable. Enter the quoted price per whole carton in dollars. Prices here are examples. Both products use the same allowance. Tax, delivery and repair stock are excluded.")
quote.write("A3","Floor from Room (sq ft)")
quote.write_formula("B3","=Room!B12",green,138)
quote.write("A4","Cut allowance")
entry(quote,"B4",0.1,0,style("#D7EEFF","0.0%"))
quote.write("A5","Target (sq ft)")
quote.write_formula("B5",'=IF(AND(ISNUMBER(B3),ISNUMBER(B4),B4>=0),ROUND(B3*(1+B4),8),"Check inputs")',green,151.8)
quote.write_row("A7",["Offer","A","B"])
for i,label in enumerate(["Coverage per carton (sq ft)","Carton price ($)","Price per sq ft","Whole cartons","Coverage bought (sq ft)","Beyond target (sq ft)","Total cost"],8):
    quote.write(f"A{i}",label)
for col,area,price,count in [("B",20.1,40.20,8),("C",26.5,53,6)]:
    entry(quote,col+"8",area,0.001)
    entry(quote,col+"9",price,0.01)
    for i,(expression,fmt,cache) in enumerate([
        ("@9/@8",cash,2),("ROUNDUP(ROUND(B5/@8,10),0)",green,count),
        ("@11*@8",green,count*area),("@12-B5",green,round(count*area-151.8,8)),
        ("ROUND(@11*@9,2)",cash,round(count*price,2))],10):
        formula='=IF(AND(ISNUMBER(B5),COUNT(@8:@9)=2,MIN(@8:@9)>0),'+expression+',"")'
        quote.write_formula(col+str(i),formula.replace("@",col),fmt,cache)
banner(quote,16,"Read the last row before choosing. At 138 sq ft, B costs $3.60 less. At 200 sq ft, A costs $34.80 less. Both offers still work out to $2.00 per square foot.")
quote.write_url("A18","https://materialguides.com/guides/how-many-boxes-of-vinyl-plank-flooring/",string="See the carton comparison")
book.close()
