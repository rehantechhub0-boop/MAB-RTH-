/** MZG Connect — Reviews backend (Google Apps Script, add-only).
 *  Sheet headers (row 1): id | ts | name | shop | rating | message | approved
 *  Deploy: Extensions → Apps Script → paste → Deploy → Web app → Execute as: Me, Access: Anyone.
 *  Paste the Web App URL into js/config.js.  The website can only APPEND rows; it has no edit/delete path.
 *  New reviews are approved automatically. For moderation set DEFAULT_APPROVED='no' and set a row's approved cell to 'yes' to publish it. */
const DEFAULT_APPROVED='yes';
function sheet_(){return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]}
function doPost(e){
  try{
    const d=JSON.parse(e.postData.contents),s=sheet_();
    const clean=(v,n)=>String(v||'').replace(/[<>]/g,'').slice(0,n);
    const rating=Math.min(5,Math.max(1,parseInt(d.rating)||5)),msg=clean(d.message,300);
    if(clean(d.name,40).length<2||msg.length<10)return ContentService.createTextOutput('bad');
    s.appendRow([clean(d.id,30),Date.now(),clean(d.name,40),clean(d.shop,60),rating,msg,DEFAULT_APPROVED]);
    return ContentService.createTextOutput('ok');
  }catch(err){return ContentService.createTextOutput('err')}
}
function doGet(){
  const rows=sheet_().getDataRange().getValues().slice(1).filter(r=>String(r[6]).toLowerCase()==='yes')
    .map(r=>({id:r[0],ts:r[1],name:r[2],shop:r[3],rating:r[4],message:r[5]})).slice(-200);
  return ContentService.createTextOutput(JSON.stringify({reviews:rows})).setMimeType(ContentService.MimeType.JSON);
}
