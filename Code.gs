function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('equipIT')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// centralizing all staff information for search
function handleAllFormSubmissions(e) {
  const sheet = e.range.getSheet();
  const sheetName = sheet.getName();
  const rowValues = e.values; // Array of submitted values in column order

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const masterSheet = ss.getSheetByName('Staff_Directory');
  if (!masterSheet) return;

  // Route based on which form tab triggered the event
  if (sheetName === 'Onboarding') {
    processOnboarding(masterSheet, rowValues);
  } else if (sheetName === 'Staff_Updates') {
    processStaffUpdate(masterSheet, rowValues);
  } else if (sheetName === 'Offboarding') {
    processOffboarding(masterSheet, rowValues);
  }
}

function formatDateOnly(val) {
  if (!val) return '';
  const dateObj = (val instanceof Date) ? val : new Date(val);
  
  // If it's a valid date, format as MM/dd/yyyy using your spreadsheet's timezone
  if (!isNaN(dateObj.getTime())) {
    const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
    return Utilities.formatDate(dateObj, tz, 'MM/dd/yyyy');
  }
  
  return String(val); // Fallback if the cell contains plain text
}

// Helper: Finds a staff member's row number (1-indexed) by Email in Column A
function findRowByEmail(masterSheet, email) {
  if (!email) return -1;
  const targetEmail = email.trim().toLowerCase();
  const data = masterSheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    const rowEmail = String(data[i][4] || '').trim().toLowerCase();
    if (rowEmail === targetEmail) {
      return i + 1; // +1 because array is 0-indexed and Sheets rows are 1-indexed
    }
  }
  return -1;
}

// 1. ONBOARDING: Add new staff row and mark "Active"
function processOnboarding(masterSheet, row) {
  const timestamp = (row[0] || '').trim();
  const lastUpBy = (row[1] || '').trim();
  const dirSup = (row[2] || '').trim();
  const fullName = (row[3] || '').trim();
  const email = (row[4] || '').trim();
  const startLastDate = formatDateOnly(row[5]);
  const dept = (row[6] || '').trim();
  const jobTitle = (row[7] || '').trim();
  const compBrand = (row[8] || '').trim();
  const compModel = (row[9] || '').trim();
  const compType = (row[10] || '').trim();
  const compName = (row[11] || '').trim();
  const st = (row[12] || '').trim();
  const mac = (row[13] || '').trim();
  const assets = (row[14] || '').trim();
  const softLicenses = (row[15] || '').trim();
  const userNotes = (row[16] || '').trim();
  const ordNum = (row[17] || '').trim();
  const stat = 'Active'

  const existingRow = findRowByEmail(masterSheet, email);

  if (existingRow !== -1) {
    // If rehiring an existing email, update their row and reactivate
    masterSheet.getRange(existingRow, 1, 1, 19).setValues([[
      timestamp, lastUpBy, dirSup, fullName, email, startLastDate, dept, jobTitle, compBrand, compModel, compType, compName, st, mac, assets, softLicenses, userNotes, ordNum, stat
    ]]);
  } else {
    // Append brand new row to Staff_Directory
    masterSheet.appendRow([
      timestamp, lastUpBy, dirSup, fullName, email, startLastDate, dept, jobTitle, compBrand, compModel, compType, compName, st, mac, assets, softLicenses, userNotes, ordNum, stat 
    ]);
  }
}

// 2. STAFF UPDATES: Update only non-blank columns
function processStaffUpdate(masterSheet, row) {
  const email = (row[4] || '').trim();
  const rowIndex = findRowByEmail(masterSheet, email);

  if (rowIndex === -1) {
    Logger.log(`Staff_Updates skipped: Email "${email}" not found in Staff_Directory.`);
    return;
  }

  // Map Form column index -> Master Sheet column number (1-indexed)
  const fieldMappings = [
    { formIdx: 0, masterCol: 0 }, // timestamp
    { formIdx: 1, masterCol: 1 }, // Last Updated By
    { formIdx: 2, masterCol: 2 }, // Staff's Direct Supervisor
    { formIdx: 3, masterCol: 3 }, // Staff's Full Name
    { formIdx: 4, masterCol: 4 }, // Staff's Email
    { formIdx: 5, masterCol: 6 }, // Staff Department
    { formIdx: 6, masterCol: 7 }, // Job Title
    { formIdx: 7, masterCol: 8 }, // Computer Brand
    { formIdx: 8, masterCol: 9 }, // Machine Type
    { formIdx: 9, masterCol: 10 }, // Model
    { formIdx: 10, masterCol: 11 }, // Computer Name
    { formIdx: 11, masterCol: 12 }, // Serial Number / Service Tag
    { formIdx: 12, masterCol: 13 }, // DNS Registered MAC Address
    { formIdx: 13, masterCol: 14 }, // Accessories
    { formIdx: 14, masterCol: 15 }, // Specialty Software
    { formIdx: 15, masterCol: 16 }, // User Notes
    { formIdx: 16, masterCol: 17 }, // Associated Order Numbers
  ];

  fieldMappings.forEach(map => {
    const newValue = row[map.formIdx] ? String(row[map.formIdx]).trim() : '';
    // Only overwrite if the form field was NOT left blank
    if (newValue !== '') {
      masterSheet.getRange(rowIndex, map.masterCol + 1).setValue(newValue);
    }
  });
}


// 3. OFFBOARDING: Change status to "Offboarded" and email responder with equipment checklist
function offboardingEmail(masterSheet, lastUpBy, staffEmail, offboardDate){
  if (!lastUpBy || !staffEmail) return;

  const rowIndex = findRowByEmail(masterSheet, staffEmail);

  if (rowIndex === -1) {
    Logger.log(`Offboarding skipped: Email "${email}" not found in Staff_Directory.`);
    return;
  }

  compBrand = masterSheet.getRange(rowIndex, 9).getValue();
  compModel = masterSheet.getRange(rowIndex, 10).getValue();
  compName = masterSheet.getRange(rowIndex, 12).getValue();
  serTag = masterSheet.getRange(rowIndex, 13).getValue();
  macAddr = masterSheet.getRange(rowIndex, 14).getValue();
  assignedItems = masterSheet.getRange(rowIndex, 15).getValue();
  softwareLicenses = masterSheet.getRange(rowIndex, 16).getValue();

  const subject = `Equipment Collection Checklist: Offboarding for ${staffEmail}`;
  let htmlBody = `Hello,<br><br>Thanks for filling out the Staff Offboarding Sheet. `;

  if (assignedItems) {
    htmlBody += `Please collect the following assigned equipment and accessories by <i>${offboardDate}</i>:<br><br>`;
    htmlBody += `<u>Hardware</u><br>`
    htmlBody += `- <strong>Computer Name:</strong> ${compName}<br>`;
    htmlBody += `- <strong>Model:</strong> ${compBrand} ${compModel}<br>`;
    htmlBody += `- <strong>Serial Number or Service Tag:</strong> ${serTag}<br>`;
    htmlBody += `- <strong>Accessories and Peripherals</strong>: ${assignedItems}<br><br>`;
    htmlBody += `<u>Software and Services</u><br>`
    htmlBody += `- <strong>Delete the DNS Registration</strong>: ${macAddr}<br>`;
    htmlBody += `- <strong>Release or deactivate any applicable software licenses</strong>: ${softwareLicenses}<br>`;
    htmlBody += `- <strong>Deactivate work accounts (ie. Monday.com, Haystack, etc.)</strong><br><br>`;
    htmlBody += `Good luck!`;
  } else {
    htmlBody += `Good news: Our records show no active equipment or accessories currently assigned to ${staffEmail}.`;
  }

  // 4. Send the email to the form responder
  MailApp.sendEmail({
    to: lastUpBy,
    subject: subject,
    htmlBody: htmlBody
  });
}

function processOffboarding(masterSheet, row) {
  const timestamp = (row[0] || '').trim();
  const lastUpBy = (row[1] || '').trim();
  const email = (row[2] || '').trim();
  const offboardDate = (row[3] || '').trim();

  const rowIndex = findRowByEmail(masterSheet, email);

  if (rowIndex === -1) {
    Logger.log(`Offboarding skipped: Email "${email}" not found in Staff_Directory.`);
    return;
  }
  else if (masterSheet.getRange(rowIndex, 19).getValue() == 'Offboarded'){
    Logger.log(`Offboarding skipped: Email "${email}" already offboarded.`);
    return;
  }

  masterSheet.getRange(rowIndex, 1).setValue(timestamp);
  masterSheet.getRange(rowIndex, 2).setValue(lastUpBy);
  masterSheet.getRange(rowIndex, 6).setValue(offboardDate);
  masterSheet.getRange(rowIndex, 19).setValue('Offboarded');

  offboardingEmail(masterSheet, lastUpBy, email, offboardDate);
}



function searchUserData(query){
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const masterSheet = ss.getSheetByName('Staff_Directory');
  if(!masterSheet) return[];

  const data = masterSheet.getDataRange().getValues();
  const results = [];

  for (let i=1; i < data.length; i++){
    const row = data[i];

    const searchableFields = [
      row[3],  // Staff Name
      row[4],  // Staff Email
      row[11], // Computer Name
      row[12], // Serial Number / Service Tag
      row[13], // MAC Address
      row[17]  // Order Numbers
    ].map(val => String(val || '').toLowerCase());

    const isMatch = searchableFields.some(field => field.includes(q));

    if (isMatch){
      results.push({
        timestamp: String(row[0] || ''),
        lastUpdatedBy: String(row[1] || ''),
        directSupervisor: String(row[2] || ''),
        fullName: String(row[3] || ''),
        email: String(row[4] || ''),
        startLastDate: formatDateOnly(row[5]),
        department: String(row[6] || ''),
        jobTitle: String(row[7] || ''),
        compBrand: String(row[8] || ''),
        compModel: String(row[9] || ''),
        compType: String(row[10] || ''),
        compName: String(row[11] || ''),
        serialTag: String(row[12] || ''),
        macAddress: String(row[13] || ''),
        accessories: String(row[14] || ''),
        softwareLicenses: String(row[15] || ''),
        userNotes: String(row[16] || ''),
        orderNumbers: String(row[17] || ''),
        status: String(row[18] || '')
      });
    }
  }
  return results;
}
