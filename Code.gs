/**
 * Bite & Flick — Google Apps Script backend (V1)
 * Run setupBiteAndFlick() once from the Apps Script editor.
 * Deploy as Web app: Execute as Me; access Anyone.
 */
const CONFIG = {
  SPREADSHEET_NAME: "Bite & Flick Data",
  DRIVE_FOLDER_NAME: "Bite & Flick Media",
  SHEETS: {
    Places: ["id","type","name","area","category","price","rating","tag","description","address","hours","image","video","review","published"],
    Submissions: ["timestamp","name","email","suggestion_type","title","details","status"],
    Settings: ["key","value"]
  }
};

function setupBiteAndFlick() {
  const props = PropertiesService.getScriptProperties();
  let ss;
  const savedId = props.getProperty("SPREADSHEET_ID");
  if (savedId) {
    try { ss = SpreadsheetApp.openById(savedId); } catch (e) {}
  }
  if (!ss) {
    ss = SpreadsheetApp.create(CONFIG.SPREADSHEET_NAME);
    props.setProperty("SPREADSHEET_ID", ss.getId());
  }
  Object.keys(CONFIG.SHEETS).forEach(name => {
    let sh = ss.getSheetByName(name) || ss.insertSheet(name);
    const headers = CONFIG.SHEETS[name];
    if (sh.getLastRow() === 0) sh.appendRow(headers);
    sh.setFrozenRows(1);
    sh.getRange(1,1,1,headers.length).setFontWeight("bold").setBackground("#191919").setFontColor("#ffffff");
    sh.autoResizeColumns(1, headers.length);
  });
  const defaultSheet = ss.getSheetByName("Sheet1");
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) ss.deleteSheet(defaultSheet);
  let folder;
  const folderId = props.getProperty("DRIVE_FOLDER_ID");
  if (folderId) { try { folder = DriveApp.getFolderById(folderId); } catch (e) {} }
  if (!folder) {
    folder = DriveApp.createFolder(CONFIG.DRIVE_FOLDER_NAME);
    props.setProperty("DRIVE_FOLDER_ID", folder.getId());
  }
  Logger.log("Spreadsheet: " + ss.getUrl());
  Logger.log("Media folder: " + folder.getUrl());
  return {spreadsheetUrl:ss.getUrl(), mediaFolderUrl:folder.getUrl()};
}

function doGet(e) {
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName("Places");
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return json_({items:[]});
  const headers = values.shift().map(String);
  const items = values.map(row => {
    const obj = {};
    headers.forEach((h,i) => obj[h] = row[i] instanceof Date ? row[i].toISOString() : row[i]);
    return obj;
  }).filter(x => String(x.published).toLowerCase() === "true" || String(x.published) === "1");
  const payload = {items:items};
  const callback = e && e.parameter && e.parameter.callback;
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$\.]*$/.test(callback)) return jsonp_(callback, payload);
  return json_(payload);
}

/** Optional public suggestion form endpoint. Submissions are never published automatically. */
function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const sh = getSpreadsheet_().getSheetByName("Submissions");
    sh.appendRow([new Date(), clean_(data.name), clean_(data.email), clean_(data.suggestion_type), clean_(data.title), clean_(data.details), "Pending"]);
    return json_({ok:true,message:"Suggestion received"});
  } catch (err) {
    return json_({ok:false,error:"Could not save submission"});
  }
}

function getSpreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (!id) throw new Error("Run setupBiteAndFlick() first.");
  return SpreadsheetApp.openById(id);
}
function clean_(v) { return String(v || "").trim().slice(0,2000); }
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function jsonp_(callback, obj) {
  return ContentService.createTextOutput(callback + "(" + JSON.stringify(obj) + ");")
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

/** Run manually to insert starter demo records. Safe to run once; clears existing Places rows except header. */
function seedDemoData() {
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName("Places");
  const headers = CONFIG.SHEETS.Places;
  if (sh.getLastRow() > 1) sh.getRange(2,1,sh.getLastRow()-1,sh.getLastColumn()).clearContent();
  const rows = [
    ["F001","food","Murugan Idli Shop","T. Nagar","South Indian",180,"4.4","COMFORT FOOD","A classic tiffin stop for soft idlis, crisp dosas and a dependable South Indian breakfast.","T. Nagar, Chennai","Breakfast & dinner; confirm timings before visiting","https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=900&auto=format&fit=crop&q=80","","A familiar Chennai favourite when you want a satisfying tiffin meal. Verify outlet details and prices.","TRUE"],
    ["F002","food","The Brew Room","Alwarpet","Cafe",650,"4.3","SLOW AFTERNOON","A relaxed cafe pick for coffee, conversation and a longer catch-up.","Alwarpet, Chennai","Check current opening hours","https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=900&auto=format&fit=crop&q=80","","A cafe-style outing for when the plan is to sit back and spend time. Verify current menu and prices.","TRUE"],
    ["F003","food","Sowcarpet Street Food Trail","Sowcarpet","Street food",250,"4.5","POCKET FRIENDLY","A lively food walk idea with chaat, snacks and sweets across the neighbourhood.","Sowcarpet, Chennai","Evenings are popular; verify individual shop hours","https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&auto=format&fit=crop&q=80","","Go with a small appetite and share a few items. This is a neighbourhood trail, not one fixed venue.","TRUE"],
    ["F004","food","Dindigul Thalappakatti","Velachery","Biryani",450,"4.1","BIRYANI BREAK","A familiar biryani option for a filling lunch or dinner with friends.","Velachery, Chennai","Check nearest outlet hours","https://images.unsplash.com/photo-1563379091339-03246963d96c?w=900&auto=format&fit=crop&q=80","","A convenient group-meal choice. Outlet menus and pricing differ; confirm the branch and menu.","TRUE"],
    ["M001","movie","The Dark Knight","OTT / Rewatch","Crime · Drama",149,"9.0","WORTH A REWATCH","A gripping superhero crime saga with a tense story and memorable performances.","OTT availability varies by platform","152 min · English","https://images.unsplash.com/photo-1489599849927-2ee91f2b4a5a?w=900&auto=format&fit=crop&q=80","","A layered crime drama with blockbuster scale. Check your streaming service for current availability.","TRUE"],
    ["M002","movie","Jigarthanda DoubleX","OTT / Rewatch","Tamil · Action",149,"8.0","TAMIL CINEMA","A stylish Tamil film blending action, western influences and a story about cinema itself.","OTT availability varies by platform","172 min · Tamil","https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=900&auto=format&fit=crop&q=80","","An ambitious Tamil cinema experience with a distinct visual style. Verify current OTT availability.","TRUE"],
    ["M003","movie","12th Fail","OTT / Rewatch","Drama · Biographical",149,"8.8","FEEL-GOOD PICK","An inspiring, grounded drama about persistence, setbacks and second chances.","OTT availability varies by platform","147 min · Hindi","https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=900&auto=format&fit=crop&q=80","","A heartfelt choice for a thoughtful movie night. Check streaming availability and language options.","TRUE"],
    ["M004","movie","Inside Out 2","Theatre / OTT","Animation · Family",250,"7.6","FAMILY WATCH","A colourful animated story that works well for a relaxed family movie night.","Check Chennai theatre listings or OTT availability","96 min · English / dubbed options vary","https://images.unsplash.com/photo-1485846234645-a62644f84728?w=900&auto=format&fit=crop&q=80","","A fun animation pick. Indicative budget only, not a live ticket quote.","TRUE"]
  ];
  sh.getRange(2,1,rows.length,headers.length).setValues(rows);
  sh.autoResizeColumns(1,headers.length);
  return "Inserted " + rows.length + " demo rows.";
}

/** Optional helper: returns the setup URLs in the execution log. */
function showSetupInfo() {
  const p = PropertiesService.getScriptProperties();
  Logger.log("Spreadsheet: " + SpreadsheetApp.openById(p.getProperty("SPREADSHEET_ID")).getUrl());
  Logger.log("Media folder: " + DriveApp.getFolderById(p.getProperty("DRIVE_FOLDER_ID")).getUrl());
}