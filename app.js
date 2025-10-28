// Electricity Monitoring System - Main Application Logic

// DOM Elements
const sidebarToggle = document.getElementById('sidebar-toggle');
const sidebar = document.getElementById('sidebar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
const fileUpload = document.getElementById('file-upload');
const uploadStatus = document.getElementById('upload-status');
const uploadMessage = document.getElementById('upload-message');
const searchInput = document.getElementById('search-input');
const exportBtn = document.getElementById('export-btn');

// Stats Elements
const totalUnitsEl = document.getElementById('total-units');
const totalCostEl = document.getElementById('total-cost');
const avgCostEl = document.getElementById('avg-cost');

// Chart Elements
const monthlyUsageChart = document.getElementById('monthly-usage-chart');
const yearlyTrendChart = document.getElementById('yearly-trend-chart');
const costDistributionChart = document.getElementById('cost-distribution-chart');
const dailyUsageChart = document.getElementById('daily-usage-chart');

// Global Data Storage
let electricityData = [];
let filteredData = [];
let charts = {};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFileUpload();
    initSearch();
    initExport();
    
    // Load sample data for demonstration
    loadSampleData();
});

// Navigation Functionality
function initNavigation() {
    // Mobile sidebar toggle
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('show');
        
        // Add/remove overlay
        if (sidebar.classList.contains('show')) {
            const overlay = document.createElement('div');
            overlay.classList.add('sidebar-overlay');
            overlay.addEventListener('click', () => {
                sidebar.classList.remove('show');
                overlay.remove();
            });
            document.body.appendChild(overlay);
        } else {
            const overlay = document.querySelector('.sidebar-overlay');
            if (overlay) overlay.remove();
        }
    });
    
    // Section navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Update active link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show corresponding section
            const targetId = link.getAttribute('data-target');
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `${targetId}-section`) {
                    section.classList.add('active');
                }
            });
            
            // Close mobile sidebar if open
            if (sidebar.classList.contains('show')) {
                sidebar.classList.remove('show');
                const overlay = document.querySelector('.sidebar-overlay');
                if (overlay) overlay.remove();
            }
        });
    });
}

// File Upload Functionality
function initFileUpload() {
    fileUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        uploadStatus.classList.remove('hidden');
        uploadMessage.textContent = 'Processing file...';
        
        const fileExtension = file.name.split('.').pop().toLowerCase();
        
        if (fileExtension === 'csv') {
            parseCSV(file);
        } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
            parseExcel(file);
        } else {
            uploadMessage.textContent = 'Invalid file format. Please upload a CSV or Excel file.';
        }
    });
    
    // Drag and drop functionality
    const dropArea = fileUpload.parentElement.parentElement.parentElement;
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, unhighlight, false);
    });
    
    function highlight() {
        dropArea.classList.add('border-green-500');
    }
    
    function unhighlight() {
        dropArea.classList.remove('border-green-500');
    }
    
    dropArea.addEventListener('drop', handleDrop, false);
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const file = dt.files[0];
        
        fileUpload.files = dt.files;
        
        if (!file) return;
        
        uploadStatus.classList.remove('hidden');
        uploadMessage.textContent = 'Processing file...';
        
        const fileExtension = file.name.split('.').pop().toLowerCase();
        
        if (fileExtension === 'csv') {
            parseCSV(file);
        } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
            parseExcel(file);
        } else {
            uploadMessage.textContent = 'Invalid file format. Please upload a CSV or Excel file.';
        }
    }
}

// Parse CSV File
function parseCSV(file) {
    Papa.parse(file, {
        header: true,
        complete: function(results) {
            processData(results.data);
            uploadMessage.textContent = 'File uploaded and processed successfully!';
            
            // Navigate to dashboard
            document.querySelector('[data-target="dashboard"]').click();
        },
        error: function(error) {
            uploadMessage.textContent = 'Error processing CSV file: ' + error.message;
        }
    });
}

// Parse Excel File
function parseExcel(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        // Get first sheet
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        
        processData(jsonData);
        uploadMessage.textContent = 'File uploaded and processed successfully!';
        
        // Navigate to dashboard
        document.querySelector('[data-target="dashboard"]').click();
    };
    
    reader.onerror = function() {
        uploadMessage.textContent = 'Error reading Excel file';
    };
    
    reader.readAsBinaryString(file);
}

// Process and Analyze Data
function processData(data) {
    // Clean and standardize data
    electricityData = data.map(item => {
        // Ensure all required fields exist and are in the correct format
        return {
            buildingName: item['Building/Vendor Name'] || item.buildingName || '',
            currentReading: parseFloat(item['Current Reading'] || item.currentReading || 0),
            previousReading: parseFloat(item['Previous Reading'] || item.previousReading || 0),
            difference: parseFloat(item['Difference'] || item.difference || 0),
            multiplicationFactor: parseFloat(item['Multiplication Factor'] || item.multiplicationFactor || 1),
            totalUnits: parseFloat(item['Total Units in kWH'] || item['Units in kWh'] || item.totalUnits || 0),
            perUnitCost: parseFloat(item['Per Unit Cost (Rs.)'] || item.perUnitCost || 0),
            totalCost: parseFloat(item['Total Cost'] || item.totalCost || 0),
            // Add date information (if available or generate mock data)
            date: item.date || new Date().toISOString().split('T')[0]
        };
    });
    
    // Filter out invalid entries
    electricityData = electricityData.filter(item => 
        item.buildingName && 
        !isNaN(item.totalUnits) && 
        !isNaN(item.totalCost)
    );
    
    // Set filtered data to all data initially
    filteredData = [...electricityData];
    
    // Update UI with the data
    updateDashboard();
    updateReports();
}

// Update Dashboard with Data
function updateDashboard() {
    if (filteredData.length === 0) return;
    
    // Calculate summary statistics
    const totalUnits = filteredData.reduce((sum, item) => sum + item.totalUnits, 0);
    const totalCost = filteredData.reduce((sum, item) => sum + item.totalCost, 0);
    const avgCost = totalCost / totalUnits;
    
    // Update stats cards
    totalUnitsEl.textContent = totalUnits.toLocaleString(undefined, { maximumFractionDigits: 2 });
    totalCostEl.textContent = '₹' + totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 });
    avgCostEl.textContent = '₹' + avgCost.toLocaleString(undefined, { maximumFractionDigits: 2 });
    
    // Create or update charts
    createMonthlyUsageChart();
    createYearlyTrendChart();
    createCostDistributionChart();
    createDailyUsageChart();
}

// Create Monthly Usage Bar Chart
function createMonthlyUsageChart() {
    // Group data by month
    const monthlyData = {};
    
    filteredData.forEach(item => {
        const date = new Date(item.date);
        const month = date.toLocaleString('default', { month: 'short' });
        
        if (!monthlyData[month]) {
            monthlyData[month] = {
                units: 0,
                cost: 0
            };
        }
        
        monthlyData[month].units += item.totalUnits;
        monthlyData[month].cost += item.totalCost;
    });
    
    const months = Object.keys(monthlyData);
    const units = months.map(month => monthlyData[month].units);
    const costs = months.map(month => monthlyData[month].cost);
    
    // Destroy existing chart if it exists
    if (charts.monthlyUsage) {
        charts.monthlyUsage.destroy();
    }
    
    // Create new chart
    charts.monthlyUsage = new Chart(monthlyUsageChart, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Units (kWh)',
                    data: units,
                    backgroundColor: 'rgba(5, 150, 105, 0.6)',
                    borderColor: 'rgba(5, 150, 105, 1)',
                    borderWidth: 1
                },
                {
                    label: 'Cost (₹)',
                    data: costs,
                    backgroundColor: 'rgba(59, 130, 246, 0.6)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Units (kWh)'
                    }
                },
                y1: {
                    beginAtZero: true,
                    position: 'right',
                    grid: {
                        drawOnChartArea: false
                    },
                    title: {
                        display: true,
                        text: 'Cost (₹)'
                    }
                }
            }
        }
    });
}

// Create Yearly Trend Line Chart
function createYearlyTrendChart() {
    // Group data by month for yearly trend
    const yearlyData = {};
    
    filteredData.forEach(item => {
        const date = new Date(item.date);
        const month = date.toLocaleString('default', { month: 'short' });
        
        if (!yearlyData[month]) {
            yearlyData[month] = {
                units: 0
            };
        }
        
        yearlyData[month].units += item.totalUnits;
    });
    
    const months = Object.keys(yearlyData);
    const units = months.map(month => yearlyData[month].units);
    
    // Destroy existing chart if it exists
    if (charts.yearlyTrend) {
        charts.yearlyTrend.destroy();
    }
    
    // Create new chart
    charts.yearlyTrend = new Chart(yearlyTrendChart, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Units (kWh)',
                    data: units,
                    fill: false,
                    backgroundColor: 'rgba(5, 150, 105, 0.6)',
                    borderColor: 'rgba(5, 150, 105, 1)',
                    tension: 0.1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Units (kWh)'
                    }
                }
            }
        }
    });
}

// Create Cost Distribution Pie Chart
function createCostDistributionChart() {
    // Group data by building
    const buildingData = {};
    
    filteredData.forEach(item => {
        if (!buildingData[item.buildingName]) {
            buildingData[item.buildingName] = {
                cost: 0
            };
        }
        
        buildingData[item.buildingName].cost += item.totalCost;
    });
    
    const buildings = Object.keys(buildingData);
    const costs = buildings.map(building => buildingData[building].cost);
    
    // Generate colors
    const backgroundColors = buildings.map((_, index) => {
        const hue = (index * 137) % 360; // Golden angle approximation for good color distribution
        return `hsla(${hue}, 70%, 60%, 0.7)`;
    });
    
    // Destroy existing chart if it exists
    if (charts.costDistribution) {
        charts.costDistribution.destroy();
    }
    
    // Create new chart
    charts.costDistribution = new Chart(costDistributionChart, {
        type: 'pie',
        data: {
            labels: buildings,
            datasets: [
                {
                    data: costs,
                    backgroundColor: backgroundColors,
                    borderColor: backgroundColors.map(color => color.replace('0.7', '1')),
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ₹${value.toLocaleString()} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Create Daily Usage Histogram
function createDailyUsageChart() {
    // Group data by day
    const dailyData = {};
    
    filteredData.forEach(item => {
        const date = new Date(item.date);
        const day = date.getDate();
        
        if (!dailyData[day]) {
            dailyData[day] = {
                units: 0
            };
        }
        
        dailyData[day].units += item.totalUnits;
    });
    
    const days = Object.keys(dailyData).sort((a, b) => a - b);
    const units = days.map(day => dailyData[day].units);
    
    // Destroy existing chart if it exists
    if (charts.dailyUsage) {
        charts.dailyUsage.destroy();
    }
    
    // Create new chart
    charts.dailyUsage = new Chart(dailyUsageChart, {
        type: 'bar',
        data: {
            labels: days,
            datasets: [
                {
                    label: 'Units (kWh)',
                    data: units,
                    backgroundColor: 'rgba(5, 150, 105, 0.6)',
                    borderColor: 'rgba(5, 150, 105, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Units (kWh)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Day of Month'
                    }
                }
            }
        }
    });
}

// Update Reports Section
function updateReports() {
    if (filteredData.length === 0) return;
    
    // Group data by building
    const buildingData = {};
    
    filteredData.forEach(item => {
        if (!buildingData[item.buildingName]) {
            buildingData[item.buildingName] = {
                units: 0,
                cost: 0
            };
        }
        
        buildingData[item.buildingName].units += item.totalUnits;
        buildingData[item.buildingName].cost += item.totalCost;
    });
    
    // Calculate total units and cost
    const totalUnits = filteredData.reduce((sum, item) => sum + item.totalUnits, 0);
    const totalCost = filteredData.reduce((sum, item) => sum + item.totalCost, 0);
    
    // Convert to array and sort by units (descending)
    const buildingsArray = Object.keys(buildingData).map(building => ({
        name: building,
        units: buildingData[building].units,
        cost: buildingData[building].cost,
        percentage: (buildingData[building].units / totalUnits) * 100
    })).sort((a, b) => b.units - a.units);
    
    // Get top consumers
    const topConsumers = buildingsArray.slice(0, 5);
    
    // Update table
    const tableBody = document.getElementById('top-consumers-body');
    tableBody.innerHTML = '';
    
    topConsumers.forEach(consumer => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">${consumer.name}</td>
            <td class="px-6 py-4 whitespace-nowrap">${consumer.units.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
            <td class="px-6 py-4 whitespace-nowrap">₹${consumer.cost.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
            <td class="px-6 py-4 whitespace-nowrap">${consumer.percentage.toFixed(2)}%</td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Search Functionality
function initSearch() {
    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        if (searchTerm === '') {
            // Reset to all data
            filteredData = [...electricityData];
        } else {
            // Filter data based on search term
            filteredData = electricityData.filter(item => 
                item.buildingName.toLowerCase().includes(searchTerm)
            );
        }
        
        // Update UI with filtered data
        updateDashboard();
        updateReports();
    });
}

// Export Functionality
function initExport() {
    exportBtn.addEventListener('click', () => {
        // Create dropdown menu for export options
        const dropdown = document.createElement('div');
        dropdown.classList.add('absolute', 'right-0', 'mt-2', 'w-48', 'bg-white', 'rounded-md', 'shadow-lg', 'z-50');
        dropdown.innerHTML = `
            <div class="py-1">
                <button id="export-csv" class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Export as CSV</button>
                <button id="export-pdf" class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Export as PDF</button>
            </div>
        `;
        
        // Position dropdown
        const rect = exportBtn.getBoundingClientRect();
        dropdown.style.top = `${rect.bottom}px`;
        dropdown.style.right = `${window.innerWidth - rect.right}px`;
        
        // Add to DOM
        document.body.appendChild(dropdown);
        
        // Add event listeners
        document.getElementById('export-csv').addEventListener('click', exportCSV);
        document.getElementById('export-pdf').addEventListener('click', exportPDF);
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function closeDropdown(e) {
            if (!dropdown.contains(e.target) && e.target !== exportBtn) {
                dropdown.remove();
                document.removeEventListener('click', closeDropdown);
            }
        });
    });
}

// Export as CSV
function exportCSV() {
    if (filteredData.length === 0) return;
    
    // Convert data to CSV format
    const headers = ['Building/Vendor Name', 'Current Reading', 'Previous Reading', 'Difference', 
                    'Multiplication Factor', 'Total Units in kWH', 'Per Unit Cost (Rs.)', 'Total Cost', 'Date'];
    
    const csvData = [
        headers.join(','),
        ...filteredData.map(item => [
            `"${item.buildingName}"`,
            item.currentReading,
            item.previousReading,
            item.difference,
            item.multiplicationFactor,
            item.totalUnits,
            item.perUnitCost,
            item.totalCost,
            item.date
        ].join(','))
    ].join('\n');
    
    // Create download link
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'electricity_data.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Export as PDF
function exportPDF() {
    if (filteredData.length === 0) return;
    
    // Create new PDF document
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text('Electricity Monitoring System - Report', 14, 22);
    
    // Add date
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Add summary statistics
    const totalUnits = filteredData.reduce((sum, item) => sum + item.totalUnits, 0);
    const totalCost = filteredData.reduce((sum, item) => sum + item.totalCost, 0);
    const avgCost = totalCost / totalUnits;
    
    doc.setFontSize(12);
    doc.text('Summary Statistics:', 14, 40);
    doc.setFontSize(10);
    doc.text(`Total Units: ${totalUnits.toLocaleString(undefined, { maximumFractionDigits: 2 })} kWh`, 14, 48);
    doc.text(`Total Cost: ₹${totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, 14, 54);
    doc.text(`Average Cost per kWh: ₹${avgCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, 14, 60);
    
    // Add table
    doc.setFontSize(12);
    doc.text('Top Energy Consumers:', 14, 70);
    
    // Group data by building
    const buildingData = {};
    
    filteredData.forEach(item => {
        if (!buildingData[item.buildingName]) {
            buildingData[item.buildingName] = {
                units: 0,
                cost: 0
            };
        }
        
        buildingData[item.buildingName].units += item.totalUnits;
        buildingData[item.buildingName].cost += item.totalCost;
    });
    
    // Convert to array and sort by units (descending)
    const buildingsArray = Object.keys(buildingData).map(building => ({
        name: building,
        units: buildingData[building].units,
        cost: buildingData[building].cost,
        percentage: (buildingData[building].units / totalUnits) * 100
    })).sort((a, b) => b.units - a.units);
    
    // Get top consumers
    const topConsumers = buildingsArray.slice(0, 5);
    
    // Create table
    const tableData = topConsumers.map(consumer => [
        consumer.name,
        consumer.units.toLocaleString(undefined, { maximumFractionDigits: 2 }),
        `₹${consumer.cost.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
        `${consumer.percentage.toFixed(2)}%`
    ]);
    
    doc.autoTable({
        startY: 75,
        head: [['Building/Vendor', 'Total Units (kWh)', 'Total Cost (₹)', '% of Total']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [5, 150, 105] }
    });
    
    // Save PDF
    doc.save('electricity_report.pdf');
}

// Load Sample Data for Demonstration
function loadSampleData() {
    // Generate sample data for demonstration
    const buildings = ['Main Building', 'Science Block', 'Library', 'Hostel A', 'Hostel B', 'Admin Block', 'Canteen'];
    const months = ['2023-01', '2023-02', '2023-03', '2023-04', '2023-05', '2023-06'];
    
    const sampleData = [];
    
    buildings.forEach(building => {
        months.forEach(month => {
            // Generate random days in the month
            const daysInMonth = new Date(month.split('-')[0], month.split('-')[1], 0).getDate();
            const numEntries = Math.floor(Math.random() * 10) + 5; // 5-15 entries per building per month
            
            for (let i = 0; i < numEntries; i++) {
                const day = Math.floor(Math.random() * daysInMonth) + 1;
                const date = `${month}-${day.toString().padStart(2, '0')}`;
                
                const previousReading = Math.floor(Math.random() * 5000) + 1000;
                const currentReading = previousReading + Math.floor(Math.random() * 500) + 100;
                const difference = currentReading - previousReading;
                const multiplicationFactor = 1;
                const totalUnits = difference * multiplicationFactor;
                const perUnitCost = Math.random() * 3 + 5; // 5-8 Rs per unit
                const totalCost = totalUnits * perUnitCost;
                
                sampleData.push({
                    buildingName: building,
                    currentReading: currentReading,
                    previousReading: previousReading,
                    difference: difference,
                    multiplicationFactor: multiplicationFactor,
                    totalUnits: totalUnits,
                    perUnitCost: perUnitCost,
                    totalCost: totalCost,
                    date: date
                });
            }
        });
    });
    
    // Process the sample data
    processData(sampleData);
}