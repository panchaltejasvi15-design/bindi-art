// ==========================================================================
// STATE MANAGEMENT
// ==========================================================================
const state = {
  originalImage: null,      // Image object
  canvasWidthM: 2.0,        // Canvas physical width in meters
  canvasHeightM: 1.0,       // Canvas physical height in meters
  paperType: 'a4-landscape',// Paper size and orientation
  bindiCount: 5,            // Number of discrete bindi sizes
  bindiSizes: [3, 6, 9, 12, 15], // Bindi diameters in mm
  cellPadding: 1.0,         // Spacing between cells in mm
  brightness: 0,            // Adjustment offset (-100 to 100)
  contrast: 0,              // Adjustment offset (-100 to 100)
  densityFactor: 100,       // % of the canvas the grid fills (lower = smaller portrait, fewer bindis)
  posterizationZones: 4,    // Number of discrete tonal zones (3 to 6), classic method only
  detailMethod: 'dither',   // 'dither' (error diffusion) or 'classic' (posterised zones)
  ditherStrength: 85,       // % of tone error passed to neighbours (dither method)
  detailBoost: 50,          // % local-contrast boost at single-bindi scale
  bgThreshold: 8,           // Background suppression threshold 0-30 (%)
  shadowThreshold: 15,      // Darkest % of tones filled with the largest bindi, 0-30 (%)
  invertMapping: true,      // True: Darker = Larger bindis, False: Lighter = Larger bindis
  colorCodePrint: false,    // True: Faintly color-code numbers on print pages
  activeTab: 'preview-panel', // Active workspace tab
  bindiColor: 'maroon',     // Color for digital mockup
  gridData: null,           // 2D Array of mapped levels (0 to bindiCount)
  gridCols: 0,
  gridRows: 0,
  physicalCellSizeMM: 16,   // Max bindi size + cell padding
  hexRowHeightMM: 13.856,   // Vertical cell spacing in mm for hex packing
  tiledPages: [],            // List of page data for printing/previewing
  zoomLevel: 1.0,
  panX: 0,
  panY: 0,
  renderMode: 'standard',       // 'standard' or 'community'
  communityBudget: 5000,        // 2500, 5000, or 9000
  structurePreservation: true,  // boolean
  midtoneCompression: 40,       // percentage (0-100)
  numBuilders: 1,               // integer
  builderSpeed: 400,           // bindis per hour
  pdfLineWeight: 'standard',   // 'fine' | 'standard' | 'bold' circle outlines in the Full Size PDF
  lockAspect: true             // canvas height follows the photo's shape from the width (and vice versa)
};

// Paper Dimensions (Total dimensions in mm)
const PAPER_SIZES = {
  'a4-portrait':  { width: 210, height: 297, landscape: false },
  'a4-landscape': { width: 297, height: 210, landscape: true },
  'a3-portrait':  { width: 297, height: 420, landscape: false },
  'a3-landscape': { width: 420, height: 297, landscape: true }
};

// Standard safe margins for typical home printers (in mm)
const PRINTER_MARGIN = 8; 

// Digital preview color values
const COLOR_PALETTE = {
  'maroon': '#800020',
  'red':    '#d11a2a',
  'black':  '#111111',
  'gold':   '#c5a059',
  'multi':  ['#800020', '#d11a2a', '#111111', '#c5a059', '#3b82f6', '#10b981']
};

// ==========================================================================
// DOM ELEMENTS
// ==========================================================================
const el = {
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('file-input'),
  uploadPreviewContainer: document.getElementById('upload-preview-container'),
  uploadPreview: document.getElementById('upload-preview'),
  btnRemoveImage: document.getElementById('btn-remove-image'),
  
  canvasWidth: document.getElementById('input-canvas-width'),
  canvasHeight: document.getElementById('input-canvas-height'),
  paperSize: document.getElementById('select-paper-size'),
  
  sliderBindiCount: document.getElementById('slider-bindi-count'),
  valBindiCount: document.getElementById('val-bindi-count'),
  bindiInputsContainer: document.getElementById('bindi-inputs-container'),
  sliderGridPadding: document.getElementById('slider-grid-padding'),
  valGridPadding: document.getElementById('val-grid-padding'),
  
  sliderContrast: document.getElementById('slider-contrast'),
  valContrast: document.getElementById('val-contrast'),
  sliderBrightness: document.getElementById('slider-brightness'),
  valBrightness: document.getElementById('val-brightness'),
  sliderThreshold: document.getElementById('slider-threshold'),
  valThreshold: document.getElementById('val-threshold'),
  sliderPosterization: document.getElementById('slider-posterization'),
  valPosterization: document.getElementById('val-posterization'),
  posterizationContainer: document.getElementById('posterization-container'),
  selectDetailMethod: document.getElementById('select-detail-method'),
  sliderDetailBoost: document.getElementById('slider-detail-boost'),
  valDetailBoost: document.getElementById('val-detail-boost'),
  sliderDitherStrength: document.getElementById('slider-dither-strength'),
  valDitherStrength: document.getElementById('val-dither-strength'),
  ditherStrengthContainer: document.getElementById('dither-strength-container'),
  sliderBgThreshold: document.getElementById('slider-bg-threshold'),
  valBgThreshold: document.getElementById('val-bg-threshold'),
  checkInvert: document.getElementById('check-invert'),
  checkColorPrint: document.getElementById('check-color-print'),
  
  tabPreview: document.getElementById('tab-preview'),
  tabGrid: document.getElementById('tab-grid'),
  previewPanel: document.getElementById('preview-panel'),
  gridPanel: document.getElementById('grid-panel'),
  
  digitalCanvas: document.getElementById('digital-canvas'),
  canvasPlaceholder: document.getElementById('canvas-placeholder'),
  btnFitScreen: document.getElementById('btn-fit-screen'),
  colorSwatches: document.querySelectorAll('.color-swatch'),
  
  tiledPagesContainer: document.getElementById('tiled-pages-container'),
  
  statDimensions: document.getElementById('stat-dimensions'),
  statGridSize: document.getElementById('stat-grid-size'),
  statTotalBindis: document.getElementById('stat-total-bindis'),
  statSheetsCount: document.getElementById('stat-sheets-count'),
  shoppingListBody: document.getElementById('shopping-list-body'),
  
  btnPrintFull: document.getElementById('btn-print-full'),
  btnPrintCalibration: document.getElementById('btn-print-calibration'),
  btnExportFullSizePdf: document.getElementById('btn-export-fullsize-pdf'),
  printContainer: document.getElementById('print-container'),
  
  btnModeStandard: document.getElementById('btn-mode-standard'),
  btnModeCommunity: document.getElementById('btn-mode-community'),
  communitySettings: document.getElementById('community-settings'),
  selectBindiBudget: document.getElementById('select-bindi-budget'),
  checkStructurePreservation: document.getElementById('check-structure-preservation'),
  sliderMidtoneCompression: document.getElementById('slider-midtone-compression'),
  valMidtoneCompression: document.getElementById('val-midtone-compression'),
  densitySliderContainer: document.getElementById('density-slider-container'),
  
  inputBuilders: document.getElementById('input-builders'),
  inputSpeed: document.getElementById('input-speed'),
  statCompletionTime: document.getElementById('stat-completion-time')
};

// ==========================================================================
// INITIALIZATION & EVENT LISTENERS
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initBindiSizesInputs();
  setupEventListeners();
  addSliderStepButtons();
  updateUIStrings();
});

// Adds ◀ ▶ buttons around every slider. A click moves the slider one step;
// holding a button keeps stepping, speeding up the longer it is held.
function addSliderStepButtons() {
  document.querySelectorAll('input[type="range"]').forEach((slider) => {
    const wrap = document.createElement('div');
    wrap.className = 'slider-stepper';
    slider.parentNode.insertBefore(wrap, slider);

    const makeButton = (dir) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'step-btn';
      btn.textContent = dir < 0 ? '\u25C0' : '\u25B6';
      btn.setAttribute('aria-label', dir < 0 ? 'Decrease' : 'Increase');
      btn.title = dir < 0 ? 'Decrease (hold to repeat)' : 'Increase (hold to repeat)';
      attachHoldToStep(btn, slider, dir);
      return btn;
    };

    wrap.appendChild(makeButton(-1));
    wrap.appendChild(slider);
    wrap.appendChild(makeButton(1));
  });
}

function stepSlider(slider, dir) {
  const before = slider.value;
  if (dir > 0) slider.stepUp(); else slider.stepDown();
  if (slider.value === before) return false; // already at min / max
  slider.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}

function attachHoldToStep(btn, slider, dir) {
  let timer = null;
  let repeats = 0;

  const stop = () => {
    clearTimeout(timer);
    timer = null;
  };

  const repeat = () => {
    if (!stepSlider(slider, dir)) { stop(); return; }
    repeats++;
    // Start at ~8 steps/second, speed up to ~25 steps/second while held
    const delay = repeats < 10 ? 120 : (repeats < 30 ? 70 : 40);
    timer = setTimeout(repeat, delay);
  };

  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    stop();
    repeats = 0;
    stepSlider(slider, dir);
    timer = setTimeout(repeat, 400); // short pause before auto-repeat starts
  });
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('lostpointercapture', stop);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());

  // Keyboard users: Enter / Space step once
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      stepSlider(slider, dir);
    }
  });
}

function setupEventListeners() {
  // Drag and drop image
  el.dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    el.dropzone.classList.add('dragover');
  });

  el.dropzone.addEventListener('dragleave', () => {
    el.dropzone.classList.remove('dragover');
  });

  el.dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    el.dropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  });

  el.fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleImageFile(e.target.files[0]);
    }
  });

  el.btnRemoveImage.addEventListener('click', (e) => {
    e.stopPropagation();
    removeImage();
  });

  // Inputs change
  el.canvasWidth.addEventListener('input', (e) => {
    state.canvasWidthM = parseFloat(e.target.value) || 0.1;
    syncLockedDimension('width');
    processAndRender();
  });

  el.canvasHeight.addEventListener('input', (e) => {
    state.canvasHeightM = parseFloat(e.target.value) || 0.1;
    syncLockedDimension('height');
    processAndRender();
  });

  document.getElementById('check-lock-aspect').addEventListener('change', (e) => {
    state.lockAspect = e.target.checked;
    syncLockedDimension('width');
    processAndRender();
  });

  el.paperSize.addEventListener('change', (e) => {
    state.paperType = e.target.value;
    processAndRender();
  });

  // Bindi size sliders
  el.sliderBindiCount.addEventListener('input', (e) => {
    state.bindiCount = parseInt(e.target.value, 10);
    el.valBindiCount.textContent = state.bindiCount;
    // Recalculate bindi default sizes
    state.bindiSizes = Array.from({ length: state.bindiCount }, (_, i) => {
      // Scale from 3mm to 15mm or up to 20mm
      const step = state.bindiCount > 1 ? (15 - 3) / (state.bindiCount - 1) : 0;
      return Math.round(3 + i * step);
    });
    initBindiSizesInputs();
    processAndRender();
  });

  el.sliderGridPadding.addEventListener('input', (e) => {
    state.cellPadding = parseFloat(e.target.value);
    el.valGridPadding.textContent = state.cellPadding.toFixed(1);
    processAndRender();
  });

  // Image parameters
  el.sliderContrast.addEventListener('input', (e) => {
    state.contrast = parseInt(e.target.value, 10);
    el.valContrast.textContent = (state.contrast > 0 ? '+' : '') + state.contrast + '%';
    processAndRender();
  });

  el.sliderBrightness.addEventListener('input', (e) => {
    state.brightness = parseInt(e.target.value, 10);
    el.valBrightness.textContent = (state.brightness > 0 ? '+' : '') + state.brightness + '%';
    processAndRender();
  });

  el.sliderThreshold.addEventListener('input', (e) => {
    state.densityFactor = parseInt(e.target.value, 10);
    el.valThreshold.textContent = state.densityFactor + '%';
    processAndRender();
  });

  el.sliderPosterization.addEventListener('input', (e) => {
    state.posterizationZones = parseInt(e.target.value, 10);
    el.valPosterization.textContent = state.posterizationZones;
    processAndRender();
  });

  el.selectDetailMethod.addEventListener('change', (e) => {
    state.detailMethod = e.target.value;
    const classic = state.detailMethod === 'classic';
    el.posterizationContainer.classList.toggle('hidden', !classic);
    el.ditherStrengthContainer.classList.toggle('hidden', classic);
    processAndRender();
  });

  el.sliderDetailBoost.addEventListener('input', (e) => {
    state.detailBoost = parseInt(e.target.value, 10);
    el.valDetailBoost.textContent = state.detailBoost + '%';
    processAndRender();
  });

  el.sliderDitherStrength.addEventListener('input', (e) => {
    state.ditherStrength = parseInt(e.target.value, 10);
    el.valDitherStrength.textContent = state.ditherStrength + '%';
    processAndRender();
  });

  document.getElementById('slider-shadow-threshold').addEventListener('input', (e) => {
    state.shadowThreshold = parseInt(e.target.value, 10);
    document.getElementById('val-shadow-threshold').textContent = state.shadowThreshold + '%';
    processAndRender();
  });

  el.sliderBgThreshold.addEventListener('input', (e) => {
    state.bgThreshold = parseInt(e.target.value, 10);
    el.valBgThreshold.textContent = state.bgThreshold + '%';
    processAndRender();
  });

  el.checkInvert.addEventListener('change', (e) => {
    state.invertMapping = e.target.checked;
    processAndRender();
  });

  el.checkColorPrint.addEventListener('change', (e) => {
    state.colorCodePrint = e.target.checked;
    // Redraw prints only if visible or when clicked
    if (state.activeTab === 'grid-panel') {
      renderTiledPagesPreview();
    }
  });

  // Tabs
  el.tabPreview.addEventListener('click', () => switchTab('preview-panel'));
  el.tabGrid.addEventListener('click', () => switchTab('grid-panel'));

  // Color Swatches
  el.colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', (e) => {
      el.colorSwatches.forEach(s => s.classList.remove('active'));
      e.target.classList.add('active');
      state.bindiColor = e.target.getAttribute('data-color');
      renderDigitalPreview();
    });
  });

  // Fit screen & zoom reset
  el.btnFitScreen.addEventListener('click', () => {
    fitCanvasToContainer();
  });

  // Printing Action
  el.btnPrintFull.addEventListener('click', () => {
    if (!state.originalImage) {
      alert('Please upload an image first.');
      return;
    }
    preparePrintLayout(false); // Entire portrait grid
    window.print();
  });

  el.btnPrintCalibration.addEventListener('click', () => {
    preparePrintLayout(true); // Just the calibration test page
    window.print();
  });

  // Full Size PDF Export
  el.btnExportFullSizePdf.addEventListener('click', () => {
    if (!state.originalImage) {
      alert('Please upload an image first.');
      return;
    }
    exportFullSizePDF();
  });

  // Full Size PDF options (only used when exporting)
  document.getElementById('select-pdf-line-weight').addEventListener('change', (e) => {
    state.pdfLineWeight = e.target.value;
  });

  // Mode Switching
  el.btnModeStandard.addEventListener('click', () => {
    el.btnModeStandard.classList.add('active');
    el.btnModeCommunity.classList.remove('active');
    el.communitySettings.classList.add('hidden');
    el.densitySliderContainer.classList.remove('hidden');
    state.renderMode = 'standard';
    processAndRender();
  });

  el.btnModeCommunity.addEventListener('click', () => {
    el.btnModeCommunity.classList.add('active');
    el.btnModeStandard.classList.remove('active');
    el.communitySettings.classList.remove('hidden');
    el.densitySliderContainer.classList.add('hidden');
    state.renderMode = 'community';
    // Community mode: override bindi sizes to [2,3,4,5,6] mm
    state.bindiCount = 5;
    state.bindiSizes = [2, 3, 4, 5, 6];
    el.sliderBindiCount.value = 5;
    el.valBindiCount.textContent = 5;
    initBindiSizesInputs();
    processAndRender();
  });

  // Community Mode Inputs
  el.selectBindiBudget.addEventListener('change', (e) => {
    state.communityBudget = parseInt(e.target.value, 10);
    processAndRender();
  });

  el.checkStructurePreservation.addEventListener('change', (e) => {
    state.structurePreservation = e.target.checked;
    processAndRender();
  });

  el.sliderMidtoneCompression.addEventListener('input', (e) => {
    state.midtoneCompression = parseInt(e.target.value, 10);
    el.valMidtoneCompression.textContent = state.midtoneCompression + '%';
    processAndRender();
  });

  // Time Estimator Inputs
  el.inputBuilders.addEventListener('input', (e) => {
    state.numBuilders = Math.max(1, parseInt(e.target.value, 10) || 1);
    updateDashboardStats();
  });

  el.inputSpeed.addEventListener('input', (e) => {
    state.builderSpeed = Math.max(10, parseInt(e.target.value, 10) || 400);
    updateDashboardStats();
  });
}

// With "lock to photo shape" on, fill in the other dimension from the photo's
// aspect ratio so the canvas has no unused blank area. `changed` is the field
// the user just edited ('width' or 'height').
function syncLockedDimension(changed) {
  if (!state.lockAspect || !state.originalImage) return;
  const ratio = (state.originalImage.naturalWidth || state.originalImage.width) /
                (state.originalImage.naturalHeight || state.originalImage.height);
  if (!(ratio > 0)) return;
  if (changed === 'height') {
    state.canvasWidthM = Math.round(state.canvasHeightM * ratio * 100) / 100;
    el.canvasWidth.value = state.canvasWidthM.toFixed(2);
  } else {
    state.canvasHeightM = Math.round(state.canvasWidthM / ratio * 100) / 100;
    el.canvasHeight.value = state.canvasHeightM.toFixed(2);
  }
}

// Initialize input fields for the bindi sizes
function initBindiSizesInputs() {
  el.bindiInputsContainer.innerHTML = '';
  
  state.bindiSizes.forEach((size, index) => {
    const row = document.createElement('div');
    row.className = 'bindi-size-row';
    
    // Level Badge
    const labelSpan = document.createElement('span');
    labelSpan.className = 'bindi-level-label';
    
    const dot = document.createElement('span');
    dot.className = 'bindi-level-dot';
    // Visual dot sizing proportional to bindi
    const dotSize = Math.max(4, Math.min(16, size));
    dot.style.width = `${dotSize}px`;
    dot.style.height = `${dotSize}px`;
    
    labelSpan.appendChild(dot);
    labelSpan.appendChild(document.createTextNode(`Level ${index + 1}`));
    
    // Size Input
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '1';
    input.max = '50';
    input.value = size;
    input.addEventListener('change', (e) => {
      const val = Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1));
      state.bindiSizes[index] = val;
      e.target.value = val;
      
      // Update dot scale visually
      const newDotSize = Math.max(4, Math.min(16, val));
      dot.style.width = `${newDotSize}px`;
      dot.style.height = `${newDotSize}px`;
      
      processAndRender();
    });
    
    row.appendChild(labelSpan);
    row.appendChild(input);
    el.bindiInputsContainer.appendChild(row);
  });
}

function updateUIStrings() {
  let html = `${state.canvasWidthM.toFixed(1)}m &times; ${state.canvasHeightM.toFixed(1)}m`;
  if (state.originalImage && state.gridCols > 0) {
    const { widthMM, heightMM } = getPortraitSizeMM();
    html += `<small class="stat-subvalue">Art: ${(widthMM / 1000).toFixed(2)} &times; ${(heightMM / 1000).toFixed(2)}m</small>`;
  }
  el.statDimensions.innerHTML = html;
}

// ==========================================================================
// IMAGE LOADING & PROCESSING
// ==========================================================================
function handleImageFile(file) {
  if (!file.type.startsWith('image/')) {
    alert('Please upload an image file.');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      state.originalImage = img;
      syncLockedDimension('width');
      
      // Show upload thumbnail preview
      el.uploadPreview.src = e.target.result;
      el.uploadPreviewContainer.classList.remove('hidden');
      el.canvasPlaceholder.classList.add('hidden');
      
      processAndRender();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function removeImage() {
  state.originalImage = null;
  state.gridData = null;
  el.fileInput.value = '';
  el.uploadPreview.src = '';
  el.uploadPreviewContainer.classList.add('hidden');
  el.canvasPlaceholder.classList.remove('hidden');
  
  // Reset outputs
  const ctx = el.digitalCanvas.getContext('2d');
  ctx.clearRect(0, 0, el.digitalCanvas.width, el.digitalCanvas.height);
  
  el.statGridSize.textContent = '0 \u00D7 0';
  el.statTotalBindis.textContent = '0';
  el.statSheetsCount.textContent = '0 sheets';
  el.tiledPagesContainer.innerHTML = '';
  
  el.shoppingListBody.innerHTML = `
    <tr>
      <td colspan="4" class="empty-list-placeholder">Upload an image to calculate bindi totals</td>
    </tr>
  `;
}

// Coordinates image resizing, contrast tuning, sampling, and layout calculations
function processAndRender() {
  if (!state.originalImage) { updateUIStrings(); return; }
  
  calculateGridDimensions();
  updateUIStrings();
  sampleImageToGrid();
  calculateTiledLayout();
  
  renderDigitalPreview();
  renderTiledPagesPreview();
  updateDashboardStats();
}

// 1. Grid Sizing Calculations
function calculateGridDimensions() {
  // Max physical size of cell (largest bindi diameter + physical grid padding)
  const maxBindi = Math.max(...state.bindiSizes);
  
  // Real world canvas sizes in millimeters
  const canvasWidthMM = state.canvasWidthM * 1000;
  const canvasHeightMM = state.canvasHeightM * 1000;
  
  // Aspect ratio of the uploaded image
  const imgRatio = state.originalImage.width / state.originalImage.height;
  const canvasRatio = canvasWidthMM / canvasHeightMM;
  
  let activeWidthMM, activeHeightMM;
  
  // Adjust portrait bounds based on image aspect ratio to avoid stretching
  if (imgRatio > canvasRatio) {
    activeWidthMM = canvasWidthMM;
    activeHeightMM = canvasWidthMM / imgRatio;
  } else {
    activeHeightMM = canvasHeightMM;
    activeWidthMM = canvasHeightMM * imgRatio;
  }
  
  // Always use standard grid calculation for both modes
  state.physicalCellSizeMM = maxBindi + state.cellPadding;
  state.hexRowHeightMM = state.physicalCellSizeMM * 0.8660254;
  
  // Calculate maximum physical grid size
  // Odd rows are shifted half a cell right, so leave room for that half cell
  // or the last column would hang over the canvas edge
  let cols = Math.floor(activeWidthMM / state.physicalCellSizeMM - 0.5);
  if (cols < 1) cols = 1;
  let rows = Math.floor((activeHeightMM - state.physicalCellSizeMM) / state.hexRowHeightMM) + 1;
  if (rows < 1) rows = 1;
  
  // Shrink the grid (and so the printed portrait) when asked to:
  //  - Standard mode: Density / Scale slider (100% = fill the canvas)
  //  - Community mode: fit the grid to the chosen bindi budget
  let scaling = state.densityFactor / 100;
  if (state.renderMode === 'community') {
    scaling = Math.min(1, Math.sqrt(state.communityBudget / (cols * rows)));
  }
  cols = Math.max(5, Math.round(cols * scaling));
  rows = Math.max(5, Math.round(rows * scaling));
  
  state.gridCols = cols;
  state.gridRows = rows;
}

// Physical size of the bindi grid in mm (odd rows stick out by half a cell)
function getPortraitSizeMM() {
  const widthMM = (state.gridCols + 0.5) * state.physicalCellSizeMM;
  const heightMM = (state.gridRows - 1) * state.hexRowHeightMM + state.physicalCellSizeMM;
  return { widthMM, heightMM };
}

// 2. Sample Image Pixels to 2D Level Grid
//
// Pipeline:
//   A. Measure the average brightness under every hex cell (high-quality resize,
//      exact hex cell centres, odd rows shifted by half a cell).
//   B. Brightness / contrast, then auto-levels + adaptive equalisation.
//   C. Detail boost: local contrast at the scale of a single bindi, so small
//      features (eyes, mouth, hairline) survive on small grids.
//   D. Convert to bindi levels:
//        - 'dither'  : error diffusion on the hex grid, matched to the real ink
//                      area of each bindi size (recommended, best on small grids)
//        - 'classic' : posterised tonal zones + median smoothing (original look)
function sampleImageToGrid() {
  const cols = state.gridCols;
  const rows = state.gridRows;

  const gray = sampleCellLuminance(cols, rows);
  normalizeTones(gray);

  const boost = state.detailBoost / 100;
  if (boost > 0) enhanceGridDetail(gray, cols, rows, boost);

  if (state.detailMethod === 'classic') {
    quantizeClassic(gray, cols, rows);
  } else {
    quantizeDithered(gray, cols, rows);
  }
}

// ---- STEP A: Average luminance under each hex cell ----
const HEX_ROW_RATIO = 0.8660254; // row spacing / column spacing in a hex packing

function sampleCellLuminance(cols, rows) {
  // S hi-res pixels per cell pitch, so each cell is averaged over ~S*S pixels
  const S = 6;
  const hiW = Math.max(1, Math.round((cols + 0.5) * S));
  const hiH = Math.max(1, Math.round(((rows - 1) * HEX_ROW_RATIO + 1) * S));

  const hiCanvas = resizeImageHighQuality(state.originalImage, hiW, hiH);
  const hiData = hiCanvas.getContext('2d').getImageData(0, 0, hiW, hiH).data;

  const contrastFactor = (259 * (state.contrast + 255)) / (255 * (259 - state.contrast));
  const brightnessOffset = state.brightness * 2.55;

  const hiGray = new Float32Array(hiW * hiH);
  for (let i = 0; i < hiW * hiH; i++) {
    const idx = i * 4;
    // Treat transparent pixels as white background
    const a = hiData[idx + 3] / 255;
    let g = 0.299 * hiData[idx] + 0.587 * hiData[idx + 1] + 0.114 * hiData[idx + 2];
    g = g * a + 255 * (1 - a);
    g = g + brightnessOffset;
    g = contrastFactor * (g - 128) + 128;
    hiGray[i] = Math.max(0, Math.min(255, g));
  }

  // Average a hexagon-sized box around each cell centre
  const gray = new Float32Array(cols * rows);
  const halfW = S / 2;
  const halfH = (S * HEX_ROW_RATIO) / 2;
  for (let r = 0; r < rows; r++) {
    const isOdd = (r % 2 === 1);
    const cy = (r * HEX_ROW_RATIO + 0.5) * S;
    const y0 = Math.max(0, Math.floor(cy - halfH));
    const y1 = Math.min(hiH, Math.ceil(cy + halfH));
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5 + (isOdd ? 0.5 : 0)) * S;
      const x0 = Math.max(0, Math.floor(cx - halfW));
      const x1 = Math.min(hiW, Math.ceil(cx + halfW));
      let sum = 0, count = 0;
      for (let y = y0; y < y1; y++) {
        const rowOff = y * hiW;
        for (let x = x0; x < x1; x++) {
          sum += hiGray[rowOff + x];
          count++;
        }
      }
      gray[r * cols + c] = count > 0 ? sum / count : 255;
    }
  }
  return gray;
}

// Downscale in halving steps with high-quality smoothing to avoid aliasing
// (a single big drawImage() step skips most source pixels and adds noise).
function resizeImageHighQuality(img, targetW, targetH) {
  let src = img;
  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;

  while (w / 2 >= targetW && h / 2 >= targetH) {
    w = Math.max(targetW, Math.floor(w / 2));
    h = Math.max(targetH, Math.floor(h / 2));
    const step = document.createElement('canvas');
    step.width = w;
    step.height = h;
    const sctx = step.getContext('2d');
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(src, 0, 0, w, h);
    src = step;
  }

  const out = document.createElement('canvas');
  out.width = targetW;
  out.height = targetH;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(src, 0, 0, targetW, targetH);
  return out;
}

// ---- STEP B: Auto-levels + adaptive histogram equalisation ----
function normalizeTones(gray) {
  const n = gray.length;
  const histogram = new Uint32Array(256);
  for (let i = 0; i < n; i++) histogram[Math.round(gray[i])]++;

  // Auto-levels: stretch the 1st..99th percentile to the full range
  const lowCount = n * 0.01, highCount = n * 0.99;
  let acc = 0, lo = 0, hi = 255;
  for (let i = 0; i < 256; i++) { acc += histogram[i]; if (acc >= lowCount) { lo = i; break; } }
  acc = 0;
  for (let i = 0; i < 256; i++) { acc += histogram[i]; if (acc >= highCount) { hi = i; break; } }
  if (hi - lo >= 16) {
    const scale = 255 / (hi - lo);
    histogram.fill(0);
    for (let i = 0; i < n; i++) {
      gray[i] = Math.max(0, Math.min(255, (gray[i] - lo) * scale));
      histogram[Math.round(gray[i])]++;
    }
  }

  // Contrast-limited equalisation LUT: cap every histogram bin so that a
  // tone range holding lots of pixels (e.g. dark hair) can't be stretched
  // much; otherwise faint texture inside it turns into visible light streaks
  const clipFactor = 2; // max stretch of any tone range
  const limit = clipFactor * n / 256;
  let excess = 0;
  const clipped = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    clipped[i] = Math.min(histogram[i], limit);
    excess += histogram[i] - clipped[i];
  }
  const cdf = new Float32Array(256);
  cdf[0] = clipped[0] + excess / 256;
  for (let i = 1; i < 256; i++) cdf[i] = cdf[i - 1] + clipped[i] + excess / 256;
  let cdfMin = 0;
  for (let i = 0; i < 256; i++) { if (cdf[i] > 0) { cdfMin = cdf[i]; break; } }
  const eqLUT = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    eqLUT[i] = n > cdfMin ? ((cdf[i] - cdfMin) / (n - cdfMin)) * 255 : i;
  }

  // Low-contrast images get more equalisation, high-contrast images less
  let sum = 0, sumSq = 0;
  for (let i = 0; i < n; i++) { sum += gray[i]; sumSq += gray[i] * gray[i]; }
  const mean = sum / n;
  const variance = sumSq / n - mean * mean;
  let eqBlend;
  if (variance < 1500) eqBlend = 0.6;
  else if (variance > 3000) eqBlend = 0.3;
  else eqBlend = 0.6 - 0.3 * (variance - 1500) / 1500;

  for (let i = 0; i < n; i++) {
    gray[i] = gray[i] * (1 - eqBlend) + eqLUT[Math.round(gray[i])] * eqBlend;
  }
}

// ---- STEP C: Detail boost (hex-aware unsharp mask at bindi scale) ----
function enhanceGridDetail(gray, cols, rows, amount) {
  // Two passes of a 7-tap hex blur ≈ a blur radius of ~1.5 cells
  const blurred = hexBlur(hexBlur(gray, cols, rows), cols, rows);
  for (let i = 0; i < gray.length; i++) {
    gray[i] = Math.max(0, Math.min(255, gray[i] + amount * 1.5 * (gray[i] - blurred[i])));
  }
}

function hexBlur(src, cols, rows) {
  const dest = new Float32Array(src.length);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let sum = src[r * cols + c] * 2;
      let weight = 2;
      for (const nb of getHexNeighbors(r, c, rows, cols)) {
        sum += src[nb.r * cols + nb.c];
        weight += 1;
      }
      dest[r * cols + c] = sum / weight;
    }
  }
  return dest;
}

// Tone curve for the dither method (<1 lifts light midtones such as skin so
// faces keep their shape instead of washing out to empty canvas)
const DITHER_TONE_GAMMA = 0.8;

// Share of a hex cell's area covered by a bindi of the given diameter
function bindiCoverage(diameterMM) {
  const pitch = state.physicalCellSizeMM;
  const cellArea = pitch * pitch * HEX_ROW_RATIO;
  return Math.min(1, (Math.PI * diameterMM * diameterMM / 4) / cellArea);
}

// ---- STEP D1: Hex error-diffusion dithering (recommended) ----
// Each cell picks the bindi size whose ink coverage is closest to the target
// tone; the leftover error is pushed to unprocessed neighbours so that the
// average darkness of every small area matches the photo. This gives many more
// apparent tones than there are bindi sizes, and keeps edges that a few cells
// wide would otherwise be averaged away.
function quantizeDithered(gray, cols, rows) {
  const levels = state.bindiCount;
  const coverage = [0];
  for (let i = 0; i < levels; i++) coverage.push(bindiCoverage(state.bindiSizes[i]));
  const maxCoverage = Math.max(...coverage);

  const bg = state.bgThreshold / 100;
  const solid = 1 - state.shadowThreshold / 100;
  const strength = state.ditherStrength / 100;
  const err = new Float32Array(cols * rows);

  state.gridData = Array.from({ length: rows }, () => new Uint8Array(cols));

  for (let r = 0; r < rows; r++) {
    const isOdd = (r % 2 === 1);
    const leftToRight = (r % 2 === 0); // serpentine scan avoids diagonal streaks
    const dir = leftToRight ? 1 : -1;
    // Hex neighbours in the next row: even rows -> (c-1, c), odd rows -> (c, c+1)
    const belowA = isOdd ? 0 : -1;
    const belowB = isOdd ? 1 : 0;

    for (let k = 0; k < cols; k++) {
      const c = leftToRight ? k : cols - 1 - k;
      const idx = r * cols + c;
      const normalized = gray[idx] / 255;
      const tone = state.invertMapping ? 1 - normalized : normalized;

      // Background suppression: no bindi and no error carried into the background
      if (tone <= bg) {
        state.gridData[r][c] = 0;
        continue;
      }

      // Solid shadows: the darkest tones (e.g. black hair) all get the largest
      // bindi, with no error carried over. Without this, dithering sprinkles
      // the next size down through near-black areas, which shows as light
      // streaks because the top two sizes differ a lot in ink coverage.
      if (tone >= solid) {
        state.gridData[r][c] = levels;
        continue;
      }

      const mapped = Math.pow(Math.min(1, (tone - bg) / (solid - bg)), DITHER_TONE_GAMMA);
      const target = mapped * maxCoverage;
      const wanted = target + err[idx];

      let best = 0, bestDiff = Infinity;
      for (let lv = 0; lv <= levels; lv++) {
        const d = Math.abs(wanted - coverage[lv]);
        if (d < bestDiff) { bestDiff = d; best = lv; }
      }
      state.gridData[r][c] = best;

      let e = (wanted - coverage[best]) * strength;
      e = Math.max(-maxCoverage, Math.min(maxCoverage, e));
      if (e === 0) continue;

      // Weights: forward 7/16, the two cells below 9/32 each
      const fwd = c + dir;
      if (fwd >= 0 && fwd < cols) err[idx + dir] += e * 0.4375;
      if (r + 1 < rows) {
        const nextRow = (r + 1) * cols;
        const ca = c + belowA, cb = c + belowB;
        if (ca >= 0 && ca < cols) err[nextRow + ca] += e * 0.28125;
        if (cb >= 0 && cb < cols) err[nextRow + cb] += e * 0.28125;
      }
    }
  }
}

// ---- STEP D2: Classic posterised zones (original look) ----
function quantizeClassic(grayGrid, cols, rows) {
  // Tonal posterisation into 3–6 zones
  const numZones = state.posterizationZones || 4;
  const zoneWidth = 256 / numZones;
  for (let i = 0; i < grayGrid.length; i++) {
    const zoneIndex = Math.max(0, Math.min(numZones - 1, Math.floor(grayGrid[i] / zoneWidth)));
    grayGrid[i] = (zoneIndex + 0.5) * zoneWidth;
  }

  // Sigmoid S-curve for separation between zones
  for (let i = 0; i < grayGrid.length; i++) {
    const n = grayGrid[i] / 255;
    grayGrid[i] = 255 / (1 + Math.exp(-5 * (n - 0.5)));
  }

  state.gridData = Array.from({ length: rows }, () => new Uint8Array(cols));
  const bgThreshold = state.bgThreshold / 100;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const normalized = grayGrid[y * cols + x] / 255;
      const tone = state.invertMapping ? 1 - normalized : normalized;
      let level = 0;
      if (tone >= 1 - state.shadowThreshold / 100) {
        level = state.bindiCount;
      } else if (tone > bgThreshold) {
        const mapped = (tone - bgThreshold) / (1 - bgThreshold);
        const curved = Math.pow(mapped, state.invertMapping ? 0.75 : 0.6);
        level = Math.max(1, Math.min(state.bindiCount, Math.ceil(curved * state.bindiCount)));
      }
      state.gridData[y][x] = level;
    }
  }

  // Median smoothing consolidates shadow masses, but on small grids it erases
  // features only 1–2 cells wide (eyes), so use fewer passes there.
  const passes = cols >= 80 ? 2 : (cols >= 40 ? 1 : 0);
  for (let pass = 0; pass < passes; pass++) {
    const tempGrid = state.gridData.map(row => new Uint8Array(row));
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const currentLevel = tempGrid[y][x];
        if (currentLevel === 0) continue;
        const neighborLevels = getHexNeighbors(y, x, rows, cols).map(n => tempGrid[n.r][n.c]);
        if (neighborLevels.length === 0) continue;
        neighborLevels.push(currentLevel);
        neighborLevels.sort((a, b) => a - b);
        const median = neighborLevels[Math.floor(neighborLevels.length / 2)];
        if (Math.abs(currentLevel - median) > 1) state.gridData[y][x] = median;
      }
    }
  }
}

// Helper: Get neighboring coordinates in staggered hexagonal topology
function getHexNeighbors(r, c, rows, cols) {
  const neighbors = [];
  // Horizontal neighbors
  if (c > 0) neighbors.push({ r, c: c - 1 });
  if (c < cols - 1) neighbors.push({ r, c: c + 1 });
  
  const isOddRow = (r % 2 === 1);
  
  // Upper row
  if (r > 0) {
    if (isOddRow) {
      neighbors.push({ r: r - 1, c });
      if (c < cols - 1) neighbors.push({ r: r - 1, c: c + 1 });
    } else {
      if (c > 0) neighbors.push({ r: r - 1, c: c - 1 });
      neighbors.push({ r: r - 1, c });
    }
  }
  
  // Lower row
  if (r < rows - 1) {
    if (isOddRow) {
      neighbors.push({ r: r + 1, c });
      if (c < cols - 1) neighbors.push({ r: r + 1, c: c + 1 });
    } else {
      if (c > 0) neighbors.push({ r: r + 1, c: c - 1 });
      neighbors.push({ r: r + 1, c });
    }
  }
  
  return neighbors;
}

// Bilateral Filter for edge-preserving smoothing
// spaceSigma controls spatial distance, rangeSigma controls intensity difference
function bilateralFilter(src, width, height, spaceSigma, rangeSigma) {
  const dest = new Float32Array(width * height);
  const kSize = Math.max(1, Math.round(spaceSigma * 2)); // e.g. 2 for spaceSigma = 1.0 -> 5x5 window
  
  // Precompute spatial weights
  const spatialWeights = new Float32Array((kSize * 2 + 1) * (kSize * 2 + 1));
  let wIdx = 0;
  for (let dy = -kSize; dy <= kSize; dy++) {
    for (let dx = -kSize; dx <= kSize; dx++) {
      spatialWeights[wIdx++] = Math.exp(-(dx * dx + dy * dy) / (2 * spaceSigma * spaceSigma));
    }
  }
  
  const twoRangeSigmaSq = 2 * rangeSigma * rangeSigma;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const centerVal = src[y * width + x];
      let sumVal = 0;
      let sumWeight = 0;
      
      let spatialIdx = 0;
      for (let dy = -kSize; dy <= kSize; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) {
          spatialIdx += (kSize * 2 + 1);
          continue;
        }
        
        const rowOffset = ny * width;
        for (let dx = -kSize; dx <= kSize; dx++) {
          const nx = x + dx;
          const sWeight = spatialWeights[spatialIdx++];
          
          if (nx >= 0 && nx < width) {
            const neighborVal = src[rowOffset + nx];
            const diff = neighborVal - centerVal;
            const rWeight = Math.exp(-(diff * diff) / twoRangeSigmaSq);
            const weight = sWeight * rWeight;
            
            sumVal += neighborVal * weight;
            sumWeight += weight;
          }
        }
      }
      
      dest[y * width + x] = sumWeight > 0 ? (sumVal / sumWeight) : centerVal;
    }
  }
  
  return dest;
}

// 3. Tiled Layout Slicing Engine
function calculateTiledLayout() {
  const paper = PAPER_SIZES[state.paperType];
  
  // The print header occupies top: 5mm + height: 12mm = 17mm, and the grid
  // starts at top: 20mm (CSS .print-grid-container { top: 20mm; left: 8mm }).
  // Bottom margin is PRINTER_MARGIN (8mm). So available grid height is:
  //   paper.height - 20mm (grid top offset) - 8mm (bottom margin)
  // Width uses PRINTER_MARGIN on both sides (grid starts at left: 8mm).
  const GRID_TOP_OFFSET = 20; // mm — matches CSS .print-grid-container { top: 20mm }
  const printableWidthMM = paper.width - (PRINTER_MARGIN * 2);
  const printableHeightMM = paper.height - GRID_TOP_OFFSET - PRINTER_MARGIN;
  
  // Calculate how many cells fit on a single page
  const cellWidthMM = state.physicalCellSizeMM;
  const colsPerPage = Math.max(1, Math.floor((printableWidthMM - (cellWidthMM * 0.5)) / cellWidthMM));
  const rowsPerPage = Math.max(1, Math.floor((printableHeightMM - cellWidthMM) / state.hexRowHeightMM) + 1);
  
  if (colsPerPage <= 0 || rowsPerPage <= 0) {
    alert("Warning: Bindi sizes are too large to fit on a single page of this paper size! Choose a larger paper size.");
    return;
  }
  
  // Total pages needed wide and high
  const pagesWide = Math.ceil(state.gridCols / colsPerPage);
  const pagesHigh = Math.ceil(state.gridRows / rowsPerPage);
  
  state.tiledPages = [];
  
  for (let pr = 0; pr < pagesHigh; pr++) {
    for (let pc = 0; pc < pagesWide; pc++) {
      const startCol = pc * colsPerPage;
      const startRow = pr * rowsPerPage;
      const endCol = Math.min(startCol + colsPerPage, state.gridCols);
      const endRow = Math.min(startRow + rowsPerPage, state.gridRows);
      
      const pageWidthCells = endCol - startCol;
      const pageHeightCells = endRow - startRow;
      
      // Scan page segment to check if it contains any bindis.
      // If it doesn't contain any bindis, we flag it as 'empty' so we can skip printing
      let isEmpty = true;
      for (let r = startRow; r < endRow; r++) {
        for (let c = startCol; c < endCol; c++) {
          if (state.gridData[r][c] > 0) {
            isEmpty = false;
            break;
          }
        }
        if (!isEmpty) break;
      }
      
      state.tiledPages.push({
        id: `p-${pr}-${pc}`,
        pageRow: pr,
        pageCol: pc,
        startRow,
        startCol,
        endRow,
        endCol,
        widthCells: pageWidthCells,
        heightCells: pageHeightCells,
        isEmpty
      });
    }
  }
}

// ==========================================================================
// RENDERERS
// ==========================================================================

// 1. Digital Art Simulation (HTML5 Canvas)
function renderDigitalPreview() {
  const canvas = el.digitalCanvas;
  if (!state.gridData) return;
  
  const cols = state.gridCols;
  const rows = state.gridRows;
  
  // Scale canvas context with hex staggered row height
  const cellRenderSize = 12; // cell virtual diameter in pixels
  const hexRowRenderHeight = cellRenderSize * 0.8660254;
  canvas.width = cols * cellRenderSize;
  canvas.height = Math.round((rows - 1) * hexRowRenderHeight + cellRenderSize);
  
  const ctx = canvas.getContext('2d');
  
  // Canvas background (simulated textured canvas paper)
  ctx.fillStyle = '#fbf9f6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Subtle canvas grid coordinates (Hexagonal staggered grid lines)
  ctx.strokeStyle = '#eae6e0';
  ctx.lineWidth = 0.5;
  
  // Draw horizontal lines
  for (let y = 0; y <= rows; y++) {
    const yPos = y * hexRowRenderHeight;
    ctx.beginPath();
    ctx.moveTo(0, yPos);
    ctx.lineTo(canvas.width, yPos);
    ctx.stroke();
  }
  
  // Draw vertical staggered line segments
  for (let y = 0; y < rows; y++) {
    const yPosStart = y * hexRowRenderHeight;
    const yPosEnd = yPosStart + hexRowRenderHeight;
    const isOdd = (y % 2 === 1);
    const xShift = isOdd ? cellRenderSize / 2 : 0;
    
    for (let x = 0; x <= cols; x++) {
      const xPos = x * cellRenderSize + xShift;
      ctx.beginPath();
      ctx.moveTo(xPos, yPosStart);
      ctx.lineTo(xPos, yPosEnd);
      ctx.stroke();
    }
  }
  
  // Draw Bindis
  const bindiColorType = state.bindiColor;
  
  for (let y = 0; y < rows; y++) {
    const isOdd = (y % 2 === 1);
    const xShift = isOdd ? cellRenderSize / 2 : 0;
    const centerY = y * hexRowRenderHeight + cellRenderSize / 2;
    
    for (let x = 0; x < cols; x++) {
      const level = state.gridData[y][x];
      if (level === 0) continue;
      
      const bindiDiameterMM = state.bindiSizes[level - 1];
      
      // Calculate drawing dimensions relative to cell spacing
      const diameterRatio = bindiDiameterMM / state.physicalCellSizeMM;
      const bindiRadiusPx = (cellRenderSize * diameterRatio) / 2;
      
      const centerX = x * cellRenderSize + cellRenderSize / 2 + xShift;
      
      // Select Color
      let color;
      if (bindiColorType === 'multi') {
        const palette = COLOR_PALETTE.multi;
        // Deterministic pseudo-random selection based on coordinate to avoid flickering
        const hash = (x * 374761393 + y * 668265263) >>> 0;
        color = palette[hash % palette.length];
      } else {
        color = COLOR_PALETTE[bindiColorType];
      }
      
      // Draw simulated 3D bindi circle (gradient shading)
      const grad = ctx.createRadialGradient(
        centerX - bindiRadiusPx/4, centerY - bindiRadiusPx/4, bindiRadiusPx * 0.1,
        centerX, centerY, bindiRadiusPx
      );
      grad.addColorStop(0, lightenColor(color, 40));
      grad.addColorStop(0.3, color);
      grad.addColorStop(1, darkenColor(color, 20));
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, bindiRadiusPx, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
      ctx.shadowBlur = 2;
      ctx.shadowOffsetX = 0.5;
      ctx.shadowOffsetY = 1;
      ctx.fill();
      ctx.shadowColor = 'transparent'; // Reset shadow
    }
  }
}

// Helper: Fit canvas bounds to container width/height
function fitCanvasToContainer() {
  if (!state.gridData) return;
  // Canvas scales nicely with CSS container constraints, this is simple.
  el.digitalCanvas.style.width = '100%';
  el.digitalCanvas.style.height = '100%';
}

// 2. Interactive Tiled Pages Panel (Mocked Print Previews)
function renderTiledPagesPreview() {
  el.tiledPagesContainer.innerHTML = '';
  if (!state.gridData || state.tiledPages.length === 0) return;
  
  const paper = PAPER_SIZES[state.paperType];
  
  // Calculate relative aspect ratio for rendering thumbnails
  const ratio = paper.height / paper.width;
  const thumbWidthPx = 180; // fixed width for thumb preview
  const thumbHeightPx = Math.round(thumbWidthPx * ratio);
  
  // Find total grid dimensions of pages to style CSS Grid
  let maxCol = 0, maxRow = 0;
  state.tiledPages.forEach(p => {
    if (p.pageCol > maxCol) maxCol = p.pageCol;
    if (p.pageRow > maxRow) maxRow = p.pageRow;
  });
  
  el.tiledPagesContainer.style.gridTemplateColumns = `repeat(${maxCol + 1}, ${thumbWidthPx}px)`;
  
  state.tiledPages.forEach(p => {
    const pageCard = document.createElement('div');
    pageCard.className = `page-thumbnail ${p.isEmpty ? 'empty-page' : ''}`;
    pageCard.style.width = `${thumbWidthPx}px`;
    pageCard.style.height = `${thumbHeightPx}px`;
    
    // Page Header
    const header = document.createElement('div');
    header.className = 'page-thumb-header';
    header.innerHTML = `<span>Page ${p.pageRow + 1}-${p.pageCol + 1}</span>`;
    
    // Page Body
    const body = document.createElement('div');
    body.className = 'page-thumb-body';
    
    // Page coordinate indicator overlay
    const coordinate = document.createElement('div');
    coordinate.className = 'page-coordinate-badge';
    coordinate.textContent = `R${p.pageRow + 1} C${p.pageCol + 1}`;
    
    // Quick mini preview of points in page
    const canvas = document.createElement('canvas');
    canvas.width = thumbWidthPx;
    canvas.height = thumbHeightPx - 24; // offset header height
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    
    drawMiniPagePreview(canvas, p);
    
    body.appendChild(canvas);
    body.appendChild(coordinate);
    pageCard.appendChild(header);
    pageCard.appendChild(body);
    
    // Double click or click to download/print single sheet
    pageCard.addEventListener('click', () => {
      if (p.isEmpty) {
        alert("This page is empty. Sticking bindis is not required here.");
        return;
      }
      prepareSinglePagePrint(p);
      window.print();
    });
    
    el.tiledPagesContainer.appendChild(pageCard);
  });
}

// Renders a tiny dot mockup onto individual page cards
function drawMiniPagePreview(canvas, page) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Calculate the physical content dimensions of this page in mm
  // Width: need to account for the hex offset on odd rows (extra 0.5 cell)
  const cellMM = state.physicalCellSizeMM;
  const hexRowMM = state.hexRowHeightMM;
  const contentWidthMM = (page.widthCells + 0.5) * cellMM;
  const contentHeightMM = (page.heightCells - 1) * hexRowMM + cellMM;
  
  // Compute scale factors for both axes, then use the smaller one so
  // the entire content fits inside the canvas without clipping
  const scaleX = canvas.width / contentWidthMM;
  const scaleY = canvas.height / contentHeightMM;
  const scale = Math.min(scaleX, scaleY);
  
  // Center the content within the canvas
  const renderedWidth = contentWidthMM * scale;
  const renderedHeight = contentHeightMM * scale;
  const offsetX = (canvas.width - renderedWidth) / 2;
  const offsetY = (canvas.height - renderedHeight) / 2;
  
  // Pixel dimensions of a single cell at this scale
  const cellWidthPx = cellMM * scale;
  const hexRowHeightPx = hexRowMM * scale;
  
  ctx.fillStyle = '#d11a2a';
  for (let r = 0; r < page.heightCells; r++) {
    const globalRow = page.startRow + r;
    const isOdd = (globalRow % 2 === 1);
    for (let c = 0; c < page.widthCells; c++) {
      const globalCol = page.startCol + c;
      
      const level = state.gridData[globalRow][globalCol];
      if (level > 0) {
        const bindiDiameterMM = state.bindiSizes[level - 1];
        const diameterRatio = bindiDiameterMM / state.physicalCellSizeMM;
        
        const pxRadius = Math.max(1, (cellWidthPx * diameterRatio) / 2);
        const cx = offsetX + (c + (isOdd ? 0.5 : 0)) * cellWidthPx + cellWidthPx / 2;
        const cy = offsetY + r * hexRowHeightPx + cellWidthPx / 2;
        
        ctx.beginPath();
        ctx.arc(cx, cy, pxRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// 3. Stats & Shopping List Calculators
function updateDashboardStats() {
  const cols = state.gridCols;
  const rows = state.gridRows;
  
  el.statGridSize.textContent = `${cols} \u00D7 ${rows}`;
  
  // Calculate total counts per level
  const counts = Array(state.bindiCount).fill(0);
  let totalBindis = 0;
  
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const level = state.gridData[y][x];
      if (level > 0) {
        counts[level - 1]++;
        totalBindis++;
      }
    }
  }
  
  el.statTotalBindis.textContent = totalBindis.toLocaleString();

  // Update completion time estimation
  const speed = state.builderSpeed || 400;
  const builders = state.numBuilders || 1;
  const totalHours = totalBindis / (builders * speed);
  const hours = Math.floor(totalHours);
  const minutes = Math.round((totalHours - hours) * 60);
  el.statCompletionTime.textContent = totalBindis > 0 ? `${hours}h ${minutes}m` : '0h 0m';
  
  // Non-empty printable pages
  const printablePages = state.tiledPages.filter(p => !p.isEmpty).length;
  el.statSheetsCount.textContent = `${printablePages} / ${state.tiledPages.length} pages`;
  
  // Build shopping list table
  el.shoppingListBody.innerHTML = '';
  
  if (totalBindis === 0) {
    el.shoppingListBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-list-placeholder">No bindis needed for current settings</td>
      </tr>
    `;
    return;
  }
  
  for (let i = 0; i < state.bindiCount; i++) {
    const count = counts[i];
    const diameter = state.bindiSizes[i];
    const ratio = totalBindis > 0 ? (count / totalBindis * 100).toFixed(1) : '0.0';
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>Level ${i + 1}</strong></td>
      <td><span class="slider-value">${diameter}mm</span></td>
      <td><strong>${count.toLocaleString()}</strong></td>
      <td><span class="text-muted">${ratio}%</span></td>
    `;
    
    el.shoppingListBody.appendChild(tr);
  }
}

// ==========================================================================
// PHYSICAL LAYOUT EXPORTER (PRINT ENGINE)
// ==========================================================================

// Prepares print container blocks with scale-perfect grid elements
function preparePrintLayout(calibrationOnly = false) {
  el.printContainer.innerHTML = '';
  const paper = PAPER_SIZES[state.paperType];
  
  // Create print sheets styles
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    @media print {
      @page {
        size: ${paper.width}mm ${paper.height}mm ${paper.landscape ? 'landscape' : 'portrait'};
      }
      .print-page {
        width: ${paper.width}mm;
        height: ${paper.height}mm;
      }
    }
  `;
  el.printContainer.appendChild(styleEl);
  
  if (calibrationOnly) {
    // Inject single test/calibration square page
    const pageDiv = document.createElement('div');
    pageDiv.className = 'print-page';
    
    pageDiv.innerHTML = `
      <div class="print-header">
        <span class="print-title">Bindi Portrait Planner - Calibration Test Page</span>
        <span class="print-meta">Verify layout scale</span>
      </div>
      <div class="calibration-test-card">
        <h3>Scale Calibration Test</h3>
        <p>Before printing your entire massive grid, measure the box below with a physical ruler to ensure printer scaling is set correctly.</p>
        
        <div class="calibration-box-container">
          <div class="physical-calibration-box"></div>
        </div>
        
        <div class="calibration-instructions">
          <strong>Instructions:</strong>
          <ol>
            <li>Print this page using your browser's Print dialog.</li>
            <li>In the print settings dialog, set <strong>Margins = None</strong> and <strong>Scale = 100%</strong> (do NOT check "Fit to printable area" or "Fit to page").</li>
            <li>Measure the printed square above. It should measure <strong>exactly 5.0 cm x 5.0 cm</strong>.</li>
            <li>If it is too small or too large, adjust your printer scale percentages until the box is exactly 50mm.</li>
          </ol>
        </div>
      </div>
    `;
    el.printContainer.appendChild(pageDiv);
    return;
  }
  
  // Render full canvas pages (filtering empty pages to save user paper)
  const printablePages = state.tiledPages.filter(p => !p.isEmpty);
  const totalPrintPages = printablePages.length;
  
  printablePages.forEach((p, index) => {
    const pageDiv = document.createElement('div');
    pageDiv.className = 'print-page';
    
    // Create Header Metadata
    const header = document.createElement('div');
    header.className = 'print-header';
    header.innerHTML = `
      <span class="print-title">Bindi Portrait Template - Page ${p.pageRow + 1}-${p.pageCol + 1}</span>
      <span class="print-meta">Row ${p.pageRow + 1}, Col ${p.pageCol + 1} (${index + 1} of ${totalPrintPages})</span>
    `;
    pageDiv.appendChild(header);
    
    // Add page alignment mark crosshairs
    const marks = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
    marks.forEach(m => {
      const mark = document.createElement('div');
      mark.className = `alignment-mark mark-${m}`;
      pageDiv.appendChild(mark);
    });
    
    // Create Grid Container
    const grid = document.createElement('div');
    grid.className = 'print-grid-container';
    
    // Set grid container to block and position relative for absolute positioning of cells
    grid.style.display = 'block';
    grid.style.border = 'none';
    grid.style.position = 'relative';
    
    // Physical size of cells
    const cellWidthMM = state.physicalCellSizeMM;
    const cellRowHeightMM = state.hexRowHeightMM;
    
    const totalGridWidthMM = (p.widthCells + 0.5) * cellWidthMM;
    const totalGridHeightMM = (p.heightCells - 1) * cellRowHeightMM + cellWidthMM;
    grid.style.width = `${totalGridWidthMM}mm`;
    grid.style.height = `${totalGridHeightMM}mm`;
    
    for (let r = 0; r < p.heightCells; r++) {
      const globalRow = p.startRow + r;
      const isOdd = (globalRow % 2 === 1);
      
      for (let c = 0; c < p.widthCells; c++) {
        const globalCol = p.startCol + c;
        
        const cell = document.createElement('div');
        cell.className = 'print-cell';
        cell.style.width = `${cellWidthMM}mm`;
        cell.style.height = `${cellWidthMM}mm`;
        
        // Position cell absolutely
        cell.style.position = 'absolute';
        cell.style.border = '0.15mm solid #bbb';
        const leftMM = (c + (isOdd ? 0.5 : 0)) * cellWidthMM;
        const topMM = r * cellRowHeightMM;
        cell.style.left = `${leftMM}mm`;
        cell.style.top = `${topMM}mm`;
        
        const level = state.gridData[globalRow][globalCol];
        
        if (level > 0) {
          // Label number
          const numSpan = document.createElement('span');
          numSpan.className = 'print-cell-number';
          numSpan.textContent = level;
          cell.appendChild(numSpan);
          
          // Add color code class if activated
          if (state.colorCodePrint) {
            cell.classList.add(`color-${level}`);
          }
          
          // Circular guide showing exact diameter of target bindi
          const bindiDiameterMM = state.bindiSizes[level - 1];
          const outline = document.createElement('div');
          outline.className = 'print-cell-outline';
          outline.style.width = `${bindiDiameterMM}mm`;
          outline.style.height = `${bindiDiameterMM}mm`;
          // Center the circle inside cell
          const offsetMM = (cellWidthMM - bindiDiameterMM) / 2;
          outline.style.top = `${offsetMM}mm`;
          outline.style.left = `${offsetMM}mm`;
          
          cell.appendChild(outline);
        } else {
          // Empty cells print absolutely blank to keep it clean
          cell.innerHTML = '&nbsp;';
        }
        
        grid.appendChild(cell);
      }
    }
    
    pageDiv.appendChild(grid);
    el.printContainer.appendChild(pageDiv);
  });
}

// Prepares a single page sheet for printing
function prepareSinglePagePrint(page) {
  el.printContainer.innerHTML = '';
  const paper = PAPER_SIZES[state.paperType];
  
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    @media print {
      @page {
        size: ${paper.width}mm ${paper.height}mm ${paper.landscape ? 'landscape' : 'portrait'};
      }
      .print-page {
        width: ${paper.width}mm;
        height: ${paper.height}mm;
      }
    }
  `;
  el.printContainer.appendChild(styleEl);
  
  const pageDiv = document.createElement('div');
  pageDiv.className = 'print-page';
  
  const header = document.createElement('div');
  header.className = 'print-header';
  header.innerHTML = `
    <span class="print-title">Bindi Portrait Template - Page ${page.pageRow + 1}-${page.pageCol + 1} (Single Page Export)</span>
    <span class="print-meta">Row ${page.pageRow + 1}, Col ${page.pageCol + 1}</span>
  `;
  pageDiv.appendChild(header);
  
  const marks = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
  marks.forEach(m => {
    const mark = document.createElement('div');
    mark.className = `alignment-mark mark-${m}`;
    pageDiv.appendChild(mark);
  });
  
  const grid = document.createElement('div');
  grid.className = 'print-grid-container';
  
  // Set grid container to block and position relative for absolute positioning of cells
  grid.style.display = 'block';
  grid.style.border = 'none';
  grid.style.position = 'relative';
  
  const cellWidthMM = state.physicalCellSizeMM;
  const cellRowHeightMM = state.hexRowHeightMM;
  
  const totalGridWidthMM = (page.widthCells + 0.5) * cellWidthMM;
  const totalGridHeightMM = (page.heightCells - 1) * cellRowHeightMM + cellWidthMM;
  grid.style.width = `${totalGridWidthMM}mm`;
  grid.style.height = `${totalGridHeightMM}mm`;
  
  for (let r = 0; r < page.heightCells; r++) {
    const globalRow = page.startRow + r;
    const isOdd = (globalRow % 2 === 1);
    
    for (let c = 0; c < page.widthCells; c++) {
      const globalCol = page.startCol + c;
      
      const cell = document.createElement('div');
      cell.className = 'print-cell';
      cell.style.width = `${cellWidthMM}mm`;
      cell.style.height = `${cellWidthMM}mm`;
      
      // Position cell absolutely
      cell.style.position = 'absolute';
      cell.style.border = '0.15mm solid #bbb';
      const leftMM = (c + (isOdd ? 0.5 : 0)) * cellWidthMM;
      const topMM = r * cellRowHeightMM;
      cell.style.left = `${leftMM}mm`;
      cell.style.top = `${topMM}mm`;
      
      const level = state.gridData[globalRow][globalCol];
      
      if (level > 0) {
        const numSpan = document.createElement('span');
        numSpan.className = 'print-cell-number';
        numSpan.textContent = level;
        cell.appendChild(numSpan);
        
        if (state.colorCodePrint) {
          cell.classList.add(`color-${level}`);
        }
        
        const bindiDiameterMM = state.bindiSizes[level - 1];
        const outline = document.createElement('div');
        outline.className = 'print-cell-outline';
        outline.style.width = `${bindiDiameterMM}mm`;
        outline.style.height = `${bindiDiameterMM}mm`;
        const offsetMM = (cellWidthMM - bindiDiameterMM) / 2;
        outline.style.top = `${offsetMM}mm`;
        outline.style.left = `${offsetMM}mm`;
        
        cell.appendChild(outline);
      } else {
        cell.innerHTML = '&nbsp;';
      }
      
      grid.appendChild(cell);
    }
  }
  
  pageDiv.appendChild(grid);
  el.printContainer.appendChild(pageDiv);
}

// ==========================================================================
// CONTROLLERS & TAB SWITCHING
// ==========================================================================
function switchTab(tabId) {
  state.activeTab = tabId;
  
  // Update buttons
  if (tabId === 'preview-panel') {
    el.tabPreview.classList.add('active');
    el.tabGrid.classList.remove('active');
    el.previewPanel.classList.add('active');
    el.gridPanel.classList.remove('active');
    renderDigitalPreview();
  } else {
    el.tabPreview.classList.remove('active');
    el.tabGrid.classList.add('active');
    el.previewPanel.classList.remove('active');
    el.gridPanel.classList.add('active');
    renderTiledPagesPreview();
  }
}

// ==========================================================================
// FULL SIZE PDF EXPORT (SINGLE PAGE, EXACT CANVAS DIMENSIONS)
// ==========================================================================

// Line weights for the printed circle outlines (mm). Thin grey lines get
// screened into dots by printers and look fuzzy, so outlines are solid black.
const PDF_LINE_WEIGHTS = { fine: 0.25, standard: 0.35, bold: 0.5 };
// Blank margin around the outermost circles for framing / mounting: 1.5 inch (mm)
const PDF_EDGE_MM = 1.5 * 25.4;
// Labels printed just below the artwork in the Full Size PDF
const PDF_LABEL_LEFT = 'The Education Lab';
const PDF_LABEL_RIGHT = 'Project Kiran';
const PDF_LABEL_GAP_MM = 4;   // space between the lowest circles and the labels
const PDF_LABEL_FONT_PT = 14;

async function exportFullSizePDF() {
  // Access jsPDF from the UMD global
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('PDF library not loaded. Please hard-refresh the page (Ctrl+Shift+R) and try again.');
    console.error('jsPDF library not available. window.jspdf =', window.jspdf);
    return;
  }
  const { jsPDF } = window.jspdf;

  try {

  // Physical grid parameters
  const cellSizeMM = state.physicalCellSizeMM;
  const hexRowHeightMM = state.hexRowHeightMM;
  const cols = state.gridCols;
  const rows = state.gridRows;

  // Collect every circle (grid-relative mm) and the box that holds them, so the
  // PDF page is only as big as the artwork: no paid-for blank paper
  const circles = [];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let r = 0; r < rows; r++) {
    const hexShift = (r % 2 === 1) ? cellSizeMM * 0.5 : 0;
    for (let c = 0; c < cols; c++) {
      const level = state.gridData[r][c];
      if (level <= 0) continue;
      const x = c * cellSizeMM + cellSizeMM / 2 + hexShift;
      const y = r * hexRowHeightMM + cellSizeMM / 2;
      const d = state.bindiSizes[level - 1];
      circles.push([x, y, d]);
      minX = Math.min(minX, x - d / 2); maxX = Math.max(maxX, x + d / 2);
      minY = Math.min(minY, y - d / 2); maxY = Math.max(maxY, y + d / 2);
    }
  }
  if (circles.length === 0) {
    alert('There are no bindis to export with the current settings.');
    return;
  }

  const pageWidthMM = (maxX - minX) + 2 * PDF_EDGE_MM;
  const pageHeightMM = (maxY - minY) + 2 * PDF_EDGE_MM;
  const offsetX = PDF_EDGE_MM - minX;
  const offsetY = PDF_EDGE_MM - minY;

  // Ask for the file name (and, where supported, the save location) first,
  // while the click still counts as a user action for the browser
  const widthCm = Math.round(pageWidthMM / 10);
  const heightCm = Math.round(pageHeightMM / 10);
  const suggestedName = `bindi-template-${widthCm}x${heightCm}cm-fullsize.pdf`;
  const target = await chooseSaveTarget(suggestedName);
  if (!target) return; // cancelled

  const doc = new jsPDF({
    orientation: pageWidthMM >= pageHeightMM ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [pageWidthMM, pageHeightMM]
  });

  // --- Bindi circle guides only: solid black vector outlines, no text ---
  const lineWeight = PDF_LINE_WEIGHTS[state.pdfLineWeight] || PDF_LINE_WEIGHTS.standard;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(lineWeight);
  for (const [x, y, d] of circles) {
    // Stroke sits inside the circle so its outer edge is the true bindi diameter
    doc.circle(offsetX + x, offsetY + y, Math.max(0.1, d / 2 - lineWeight / 2), 'S');
  }

  // Footer labels just below the lowest circles: left under the artwork's left
  // edge, right under its right edge (inside the blank framing margin)
  const labelTopY = offsetY + maxY + PDF_LABEL_GAP_MM;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(PDF_LABEL_FONT_PT);
  doc.setTextColor(0, 0, 0);
  doc.text(PDF_LABEL_LEFT, offsetX + minX, labelTopY, { baseline: 'top' });
  doc.text(PDF_LABEL_RIGHT, offsetX + maxX, labelTopY, { align: 'right', baseline: 'top' });

  const pdfBlob = doc.output('blob');
  if (target.handle) {
    const writable = await target.handle.createWritable();
    await writable.write(pdfBlob);
    await writable.close();
  } else {
    downloadBlob(pdfBlob, target.name);
  }

  } catch (err) {
    console.error('Error generating PDF:', err);
    alert('Error generating PDF: ' + err.message);
  }
}
// Lets the user name the PDF before it is saved.
//  - Chrome / Edge on desktop: the system "Save As" dialog (name + folder)
//  - Other browsers: a name prompt, then a normal download with that name
// Returns { handle } or { name }, or null if the user cancelled.
async function chooseSaveTarget(suggestedName) {
  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName,
        types: [{ description: 'PDF document', accept: { 'application/pdf': ['.pdf'] } }]
      });
      return { handle };
    } catch (err) {
      if (err && err.name === 'AbortError') return null; // user cancelled
      // Not allowed here (e.g. inside an embedded frame): fall back to a prompt
      console.warn('Save dialog unavailable, falling back to a name prompt:', err);
    }
  }

  const entered = window.prompt('Name your PDF file:', suggestedName.replace(/\.pdf$/i, ''));
  if (entered === null) return null; // cancelled
  return { name: cleanPdfFileName(entered, suggestedName) };
}

// Strips characters that aren't allowed in file names and makes sure it ends in .pdf
function cleanPdfFileName(name, fallback) {
  let clean = String(name).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').trim().replace(/^\.+/, '');
  if (!clean) return fallback;
  if (!/\.pdf$/i.test(clean)) clean += '.pdf';
  return clean;
}

function downloadBlob(blob, filename) {
  const blobUrl = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = blobUrl;
  downloadLink.download = filename;
  downloadLink.style.display = 'none';
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}

// ==========================================================================
// COLOR HELPERS
// ==========================================================================
function lightenColor(col, amt) {
  return adjustColorBrightness(col, amt);
}

function darkenColor(col, amt) {
  return adjustColorBrightness(col, -amt);
}

function adjustColorBrightness(hex, percent) {
  let R = parseInt(hex.substring(1, 3), 16);
  let G = parseInt(hex.substring(3, 5), 16);
  let B = parseInt(hex.substring(5, 7), 16);

  R = parseInt((R * (100 + percent)) / 100);
  G = parseInt((G * (100 + percent)) / 100);
  B = parseInt((B * (100 + percent)) / 100);

  R = R < 255 ? R : 255;
  G = G < 255 ? G : 255;
  B = B < 255 ? B : 255;

  R = R > 0 ? R : 0;
  G = G > 0 ? G : 0;
  B = B > 0 ? B : 0;

  const rHex = R.toString(16).padStart(2, '0');
  const gHex = G.toString(16).padStart(2, '0');
  const bHex = B.toString(16).padStart(2, '0');

  return `#${rHex}${gHex}${bHex}`;
}
