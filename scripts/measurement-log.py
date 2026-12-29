"""Build two blank measurement records. Run with Python and xlsxwriter."""
from pathlib import Path
import xlsxwriter

book = xlsxwriter.Workbook(Path(__file__).resolve().parents[1] / "public/measurement-log.xlsx")
book.set_properties({"author": "MaterialGuides", "title": "Delivery and paint checks"})
title = book.add_format(dict(bg_color="#17463f",font_color="#ffffff",bold=True,font_size=15,valign="vcenter"))
note = book.add_format(dict(text_wrap=True,valign="vcenter",font_color="#254452"))
entry = book.add_format(dict(bg_color="#e1efff",border=1,border_color="#ffffff"))
result = book.add_format(dict(bg_color="#c9f3e3",num_format="#,##0.00",bold=True))
def sheet(name, heading, fields, formulas, advice, guide):
    page = book.add_worksheet(name)
    page.hide_gridlines(2)
    page.set_column("A:A",31)
    page.set_column("B:B",21)
    page.set_column("C:C",41)
    page.set_default_row(34)
    page.fit_to_pages(1,1)
    page.freeze_panes(2,0)
    page.merge_range("A1:C1",heading,title)
    page.merge_range("A2:C2","MaterialGuides   /   Blue cells are your records. Green cells calculate from your entries. Use one copy per product and date.",note)
    for i,(label,hint) in enumerate(fields,3):
        page.write("A"+str(i),label,note)
        page.write_blank("B"+str(i),None,entry)
        page.write("C"+str(i),hint,note)
        if i>=5:
            page.data_validation("B"+str(i),dict(validate="decimal",criteria=">",value=0,error_message="Use a positive number."))
    for i,(label,formula,hint) in enumerate(formulas,9):
        page.write("A"+str(i),label,note)
        page.write_formula("B"+str(i),'=IF(COUNT(B5:B8)<4,"",IF(OR(MIN(B5:B8)<=0,B5<=B6),"Check readings",'+formula+'))',result,"")
        page.write("C"+str(i),hint,note)
    page.merge_range("A13:C13",advice,note)
    page.merge_range("A14:C14","Notes / conditions / person taking the measurements",note)
    page.merge_range("A15:C15","",entry)
    page.write_url("A17","https://materialguides.com/guides/"+guide+"/",string="Open the calculation guide")
sheet("Delivery","01    Compare a scale ticket with the quote",[
    ("Delivery date / ticket ID","Keep the original weigh slip."),
    ("Supplier / product code","Check grade and moisture basis."),
    ("Loaded weight (lb)","Gross truck weight on this ticket."),
    ("Empty weight (lb)","Tare weight for the same truck."),
    ("Quoted density (lb per yd³)","Use the supplier's loose bulk density."),
    ("Ordered volume (yd³)","Loose quantity before compaction.")],[
    ("Net load (lb)","B5-B6","Gross less tare."),
    ("US short tons","B9/2000","Check the unit on the invoice."),
    ("Implied volume (yd³)","B9/B7","An estimate at the supplied density."),
    ("Difference (yd³)","B11-B8","Positive means above quoted volume.")],
    "A difference warrants a question. A scale ticket alone cannot prove delivered volume. Confirm the density and units before disputing a charge.",
    "how-much-does-a-cubic-yard-of-gravel-weigh")
sheet("Paint","02    Check coverage on a measured patch",[
    ("Test date / product","Record product code and coat number."),
    ("Surface / preparation","Keep rough and smooth patches separate."),
    ("Starting volume (US fl oz)","Record after loading the roller."),
    ("Volume left (US fl oz)","Stop with some liquid left. Use the same container and roller condition."),
    ("Area painted once (ft²)","Measure only the completed patch."),
    ("Remaining area (ft²)","Exclude the finished patch. One coat.")],[
    ("Consumed (US fl oz)","B5-B6","Starting volume less volume left."),
    ("Observed rate (ft²/US gal)","128*B7/B9","Compare with the product sheet."),
    ("Remaining work (US gal)","B8/B10","Before any reserve or stock deduction."),
    ("Additional gallons to buy","ROUNDUP(MAX(0,B11-B6/128),0)","Deduct usable paint left in the test pot. Assumes no other stock.")],
    "If only a small amount was consumed, measurement error can dominate. Repeat on a larger area before extrapolating to all walls.",
    "exterior-paint-gallons-per-1000-sq-ft-siding-stucco")
book.close()
