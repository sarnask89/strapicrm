#!/usr/bin/env node

/**
 * Filter PITMAP CSV file to only Sandomierz rows
 * 
 * Filters the large CSV file (32MB, 323k lines) to only Sandomierz addresses
 * Creates a smaller filtered file (~400KB, ~3.8k lines) for easier processing
 * 
 * Usage:
 *   node scripts/filter-pitmap-sandomierz.js [input-file] [output-file]
 * 
 * Example:
 *   node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv
 */

'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const INPUT_FILE = process.argv[2] || '/home/sarnask8/Dokumenty/świętokrzyskie.csv';
const OUTPUT_FILE = process.argv[3] || path.join(__dirname, '..', 'data', 'pitmap-sandomierz.csv');

// Debug logging configuration
const DEBUG_LOG_ENDPOINT = 'http://127.0.0.1:7242/ingest/feb1a53f-b42d-4707-9d73-6a166e2d5e02';
const SESSION_ID = `filter-${Date.now()}`;
const RUN_ID = `run-${Date.now()}`;

/**
 * Debug log helper (non-blocking)
 */
function debugLog(hypothesisId, location, message, data = {}) {
  const logEntry = {
    sessionId: SESSION_ID,
    runId: RUN_ID,
    hypothesisId,
    location,
    message,
    data,
    timestamp: Date.now(),
  };
  
  fetch(DEBUG_LOG_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(logEntry),
  }).catch(() => {}); // Silently fail if logging endpoint unavailable
}

// Statistics
let stats = {
  totalLines: 0,
  filteredLines: 0,
  headerLine: null,
  outputSize: 0,
};

/**
 * Normalize string for comparison (lowercase, trim)
 */
function normalizeString(str) {
  return (str || '').toLowerCase().trim();
}

/**
 * Check if row matches Sandomierz criteria
 */
function isSandomierzRow(row) {
  const powiat = normalizeString(row.POWIAT || row[1]);
  const gmina = normalizeString(row.GMINA || row[2]);
  
  // Filter: POWIAT contains "sandomierski" AND GMINA = "Sandomierz"
  return powiat.includes('sandomierski') && gmina === 'sandomierz';
}

async function filterCSV() {
  try {
    // #region agent log
    debugLog('A', 'filter-pitmap-sandomierz.js:52', 'Filter script started', { inputFile: INPUT_FILE, outputFile: OUTPUT_FILE });
    // #endregion
    
    console.log('📂 Filtering PITMAP CSV file for Sandomierz...');
    console.log(`Input:  ${INPUT_FILE}`);
    console.log(`Output: ${OUTPUT_FILE}`);
    console.log('');

    // Check if input file exists
    if (!fs.existsSync(INPUT_FILE)) {
      // #region agent log
      debugLog('A', 'filter-pitmap-sandomierz.js:60', 'Input file not found', { inputFile: INPUT_FILE });
      // #endregion
      throw new Error(`Input file not found: ${INPUT_FILE}`);
    }

    // Get input file size
    const inputStats = fs.statSync(INPUT_FILE);
    const inputSizeMB = (inputStats.size / 1024 / 1024).toFixed(2);
    console.log(`📊 Input file size: ${inputSizeMB} MB`);
    console.log('');

    // Create output directory if it doesn't exist
    const outputDir = path.dirname(OUTPUT_FILE);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log(`📁 Created output directory: ${outputDir}`);
    }

    // Open output file for writing
    const outputStream = fs.createWriteStream(OUTPUT_FILE, { encoding: 'utf-8' });

    // Create readline interface
    const fileStream = fs.createReadStream(INPUT_FILE, { encoding: 'utf-8' });
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity,
    });

    let headerFields = null;
    let lineNumber = 0;

    console.log('🔄 Processing CSV file...');

    for await (const line of rl) {
      lineNumber++;
      stats.totalLines = lineNumber;

      // First line is header
      if (lineNumber === 1) {
        // #region agent log
        debugLog('A', 'filter-pitmap-sandomierz.js:97', 'Parsing CSV header', { rawLine: line.substring(0, 100) });
        // #endregion
        
        headerFields = line.split(',').map(h => h.trim().replace(/^"|"$/g, ''));
        
        // #region agent log
        debugLog('A', 'filter-pitmap-sandomierz.js:100', 'Header fields extracted', { fieldCount: headerFields.length, fields: headerFields });
        // #endregion
        
        stats.headerLine = line;
        outputStream.write(line + '\n');
        continue;
      }

      // Parse CSV line (simple split-based parsing)
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));

      // #region agent log
      if (lineNumber <= 5 || lineNumber % 5000 === 0) {
        debugLog('A', 'filter-pitmap-sandomierz.js:107', 'Parsing CSV line', { lineNumber, valueCount: values.length, sampleValues: values.slice(0, 3) });
      }
      // #endregion

      // Create row object
      const row = {};
      headerFields.forEach((field, index) => {
        row[field] = values[index] || '';
      });

      // #region agent log
      if (lineNumber <= 5) {
        debugLog('A', 'filter-pitmap-sandomierz.js:115', 'Row object created', { lineNumber, powiat: row.POWIAT, gmina: row.GMINA });
      }
      // #endregion

      // Check if row matches Sandomierz criteria
      const isMatch = isSandomierzRow(row);
      
      // #region agent log
      if (isMatch && stats.filteredLines < 5) {
        debugLog('A', 'filter-pitmap-sandomierz.js:122', 'Row matched Sandomierz criteria', { lineNumber, powiat: row.POWIAT, gmina: row.GMINA });
      }
      // #endregion
      
      if (isMatch) {
        outputStream.write(line + '\n');
        stats.filteredLines++;
      }

      // Progress reporting
      if (lineNumber % 10000 === 0) {
        process.stdout.write(`\r   Processed ${lineNumber} lines, found ${stats.filteredLines} Sandomierz rows...`);
      }
    }

    // Close output stream
    outputStream.end();

    // Wait for output stream to finish
    await new Promise((resolve) => {
      outputStream.on('finish', resolve);
    });

    // Get output file size
    if (fs.existsSync(OUTPUT_FILE)) {
      const outputStats = fs.statSync(OUTPUT_FILE);
      stats.outputSize = outputStats.size;
      const outputSizeKB = (outputStats.size / 1024).toFixed(2);
      const outputSizeMB = (outputStats.size / 1024 / 1024).toFixed(2);

      console.log('\n');
      console.log('✅ Filtering complete!');
      console.log('');
      console.log('📊 Statistics:');
      console.log(`   Total lines processed: ${stats.totalLines.toLocaleString()}`);
      console.log(`   Header line: 1`);
      console.log(`   Data lines: ${(stats.totalLines - 1).toLocaleString()}`);
      console.log(`   Sandomierz rows: ${stats.filteredLines.toLocaleString()}`);
      console.log(`   Output file size: ${outputSizeKB} KB (${outputSizeMB} MB)`);
      console.log(`   Reduction: ${((1 - stats.outputSize / inputStats.size) * 100).toFixed(1)}%`);
      console.log('');
      console.log(`📄 Filtered file saved to: ${OUTPUT_FILE}`);
      console.log('');
    } else {
      throw new Error('Output file was not created');
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// Run filter
filterCSV();
