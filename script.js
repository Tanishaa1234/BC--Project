// frontend/script.js
// Frontend Script - Backend se connected

/* ============================================   CONFIGURATION   ============================================ */
const API_URL = 'http://localhost:5000/api';

/* ============================================   GLOBAL VARIABLES   ============================================ */
let blockchain = null;
let userCount = 0;
let docCount = 0;

/* ============================================   UTILITY FUNCTIONS   ============================================ */

// API call karne ka helper function
async function apiCall(endpoint, method = 'GET', data = null) {
    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        const token = localStorage.getItem('token');
        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        if (data) {
            options.body = JSON.stringify(data);
        }
        
        const response = await fetch(`${API_URL}${endpoint}`, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || result.msg || 'API call failed');
        }
        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Alert dikhao
function showAlert(elementId, message, type) {
    const alertDiv = document.getElementById(elementId);
    if (!alertDiv) return; // Safely exit if element is not found
    
    alertDiv.innerHTML = `<div style="padding: 10px; margin: 10px 0; border-radius: 5px; color: white; background: ${type === 'success' ? '#28a745' : '#dc3545'};">${message}</div>`;
        
    setTimeout(() => {
        alertDiv.innerHTML = '';
    }, 5000);
}

/* ============================================   DATA FETCHING FUNCTIONS   ============================================ */

// Blockchain load karo backend se
async function loadBlockchain() {
    try {
        // Assuming there is a /api/blockchain endpoint
        const result = await apiCall('/blockchain/chain'); 
        blockchain = result.data;
        displayBlockchain();
        updateStats();
    } catch (error) {
        // showAlert('userAlert', 'Failed to load blockchain', 'error');
        // This is fine to fail silently if the element doesn't exist on the page
    }
}

// Statistics load karo
async function updateStats() {
    try {
        // Assuming there is a /api/stats endpoint
        const result = await apiCall('/stats'); 
        const stats = result.data;
        
        // Ensure elements exist before updating (for different pages)
        if (document.getElementById('totalBlocks')) {
            document.getElementById('totalBlocks').textContent = stats.totalBlocks;
        }
        if (document.getElementById('totalUsers')) {
            document.getElementById('totalUsers').textContent = stats.totalUsers;
            userCount = stats.totalUsers;
        }
        if (document.getElementById('totalDocs')) {
            document.getElementById('totalDocs').textContent = stats.totalDocuments;
            docCount = stats.totalDocuments;
        }
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

/* ============================================   USER REGISTRATION (Example)  ============================================ */

const userForm = document.getElementById('userForm');
if (userForm) {
    userForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = '⏳ Registering...';
        submitBtn.disabled = true;

        try {
            const userData = {
                name: document.getElementById('userName').value,
                email: document.getElementById('userEmail').value,
                idNumber: document.getElementById('userId').value
            };

            const result = await apiCall('/users/register', 'POST', userData);
            showAlert('userAlert', '✅ ' + result.message, 'success');

            // Form clear karo
            this.reset();
        } catch (error) {
            showAlert('userAlert', '❌ Error: ' + error.message, 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

/* ============================================   DOCUMENT UPLOAD (Example)  ============================================ */

const docForm = document.getElementById('docForm');
if (docForm) {
    docForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = '⏳ Adding...';
        submitBtn.disabled = true;

        try {
            const docData = {
                documentType: document.getElementById('docType').value,
                documentNumber: document.getElementById('docNumber').value,
                owner: document.getElementById('docOwner').value,
                additionalInfo: document.getElementById('docInfo').value
            };

            const result = await apiCall('/documents', 'POST', docData);
            showAlert('docAlert', '✅ ' + result.message, 'success');

            // Blockchain reload karo (if needed on this page)
            // await loadBlockchain();

            this.reset();
        } catch (error) {
            showAlert('docAlert', '❌ Error: ' + error.message, 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

/* ============================================   DISPLAY BLOCKCHAIN (Fixed)  ============================================ */

function displayBlockchain() {
    if (!blockchain || !blockchain.chain) return;
    const display = document.getElementById('blockchainDisplay');
    if (!display) return;
    
    display.innerHTML = '';
    
    blockchain.chain.forEach(block => {
        const blockDiv = document.createElement('div');
        blockDiv.className = 'block';

        let dataHTML = '';

        if(block.data.type === 'User Registration') {
            dataHTML = `
                <p><strong>Name:</strong> ${block.data.name}</p>
                <p><strong>Email:</b> ${block.data.email}</p>
                <p><strong>ID Number:</strong> ${block.data.idNumber}</p>
                <span class="status pending">${block.data.status}</span>
            `;
        } else if(block.data.type === 'Document Upload') {
            dataHTML = `
                <p><strong>Document Type:</strong> ${block.data.documentType}</p>
                <p><strong>Document Number:</strong> ${block.data.documentNumber}</p>
                <p><strong>Owner:</strong> ${block.data.owner}</p>
                <p><strong>Info:</strong> ${block.data.additionalInfo || 'N/A'}</p>
                <span class="status pending">${block.data.status}</span>
            `;
        }
        
        // Block data aur metadata ko blockDiv mein set karein
        blockDiv.innerHTML = `
            <h3>Block #${block.index}</h3>
            <div class="data">${dataHTML}</div>
            <p class="hash"><strong>Hash:</strong> ${block.hash.substring(0, 20)}...</p>
            <p class="prev-hash"><strong>Prev Hash:</strong> ${block.previousHash.substring(0, 20)}...</p>
        `;
        
        display.appendChild(blockDiv);
    }); 
}

/* ============================================   INITIALIZATION   ============================================ */

// Jab page load ho, toh data load karein
window.onload = () => {
    loadBlockchain();
};