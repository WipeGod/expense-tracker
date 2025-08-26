class ExpenseTracker {
    constructor() {
        this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        this.editingId = null;
        this.chart = null;
        
        this.categories = {
            income: ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other Income'],
            expense: ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Education', 'Travel', 'Other Expense']
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.populateCategories();
        this.setDefaultDate();
        this.updateDisplay();
        this.updateChart();
    }
    
    setupEventListeners() {
        // Form submission
        document.getElementById('transaction-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });
        
        // Type change to update categories
        document.getElementById('type').addEventListener('change', () => {
            this.populateCategories();
        });
        
        document.getElementById('edit-type').addEventListener('change', () => {
            this.populateEditCategories();
        });
        
        // Filter controls
        document.getElementById('filter-category').addEventListener('change', () => {
            this.filterTransactions();
        });
        
        document.getElementById('filter-type').addEventListener('change', () => {
            this.filterTransactions();
        });
        
        document.getElementById('clear-filters').addEventListener('click', () => {
            this.clearFilters();
        });
        
        // Export/Import
        document.getElementById('export-btn').addEventListener('click', () => {
            this.exportData();
        });
        
        document.getElementById('import-btn').addEventListener('click', () => {
            document.getElementById('import-file').click();
        });
        
        document.getElementById('import-file').addEventListener('change', (e) => {
            this.importData(e);
        });
        
        // Modal controls
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });
        
        document.getElementById('edit-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateTransaction();
        });
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('edit-modal');
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }
    
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    }
    
    populateCategories() {
        const type = document.getElementById('type').value;
        const categorySelect = document.getElementById('category');
        const filterCategorySelect = document.getElementById('filter-category');
        
        // Clear existing options
        categorySelect.innerHTML = '<option value="">Select Category</option>';
        
        if (type && this.categories[type]) {
            this.categories[type].forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categorySelect.appendChild(option);
            });
        }
        
        // Update filter categories
        this.updateFilterCategories();
    }
    
    populateEditCategories() {
        const type = document.getElementById('edit-type').value;
        const categorySelect = document.getElementById('edit-category');
        
        categorySelect.innerHTML = '<option value="">Select Category</option>';
        
        if (type && this.categories[type]) {
            this.categories[type].forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categorySelect.appendChild(option);
            });
        }
    }
    
    updateFilterCategories() {
        const filterCategorySelect = document.getElementById('filter-category');
        const currentValue = filterCategorySelect.value;
        
        filterCategorySelect.innerHTML = '<option value="">All Categories</option>';
        
        const allCategories = [...this.categories.income, ...this.categories.expense];
        const uniqueCategories = [...new Set(allCategories)];
        
        uniqueCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            filterCategorySelect.appendChild(option);
        });
        
        filterCategorySelect.value = currentValue;
    }
    
    addTransaction() {
        const date = document.getElementById('date').value;
        const type = document.getElementById('type').value;
        const description = document.getElementById('description').value.trim();
        const category = document.getElementById('category').value;
        const amount = parseFloat(document.getElementById('amount').value);
        
        // Validation
        if (!this.validateTransaction(date, type, description, category, amount)) {
            return;
        }
        
        const transaction = {
            id: Date.now().toString(),
            date,
            type,
            description,
            category,
            amount
        };
        
        this.transactions.push(transaction);
        this.saveToLocalStorage();
        this.updateDisplay();
        this.updateChart();
        this.resetForm();
        this.showSuccess('Transaction added successfully!');
    }
    
    validateTransaction(date, type, description, category, amount) {
        const errorElement = document.getElementById('error-message');
        
        if (!date || !type || !description || !category || !amount || amount <= 0) {
            this.showError('Please fill in all fields with valid data.');
            return false;
        }
        
        if (description.length < 3) {
            this.showError('Description must be at least 3 characters long.');
            return false;
        }
        
        if (amount > 1000000) {
            this.showError('Amount cannot exceed $1,000,000.');
            return false;
        }
        
        errorElement.style.display = 'none';
        return true;
    }
    
    showError(message) {
        const errorElement = document.getElementById('error-message');
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 5000);
    }
    
    showSuccess(message) {
        // Create a temporary success message
        const successElement = document.createElement('div');
        successElement.className = 'success-message';
        successElement.textContent = message;
        successElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #d4edda;
            color: #155724;
            padding: 15px 20px;
            border-radius: 5px;
            border: 1px solid #c3e6cb;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(successElement);
        
        setTimeout(() => {
            successElement.remove();
        }, 3000);
    }
    
    resetForm() {
        document.getElementById('transaction-form').reset();
        this.setDefaultDate();
        document.getElementById('category').innerHTML = '<option value="">Select Category</option>';
    }
    
    deleteTransaction(id) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.saveToLocalStorage();
            this.updateDisplay();
            this.updateChart();
            this.showSuccess('Transaction deleted successfully!');
        }
    }
    
    editTransaction(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (!transaction) return;
        
        this.editingId = id;
        
        // Populate edit form
        document.getElementById('edit-id').value = id;
        document.getElementById('edit-date').value = transaction.date;
        document.getElementById('edit-type').value = transaction.type;
        document.getElementById('edit-description').value = transaction.description;
        document.getElementById('edit-amount').value = transaction.amount;
        
        // Populate categories for the selected type
        this.populateEditCategories();
        
        // Set category after populating options
        setTimeout(() => {
            document.getElementById('edit-category').value = transaction.category;
        }, 0);
        
        // Show modal
        document.getElementById('edit-modal').style.display = 'block';
    }
    
    updateTransaction() {
        const id = document.getElementById('edit-id').value;
        const date = document.getElementById('edit-date').value;
        const type = document.getElementById('edit-type').value;
        const description = document.getElementById('edit-description').value.trim();
        const category = document.getElementById('edit-category').value;
        const amount = parseFloat(document.getElementById('edit-amount').value);
        
        // Validation
        if (!this.validateEditTransaction(date, type, description, category, amount)) {
            return;
        }
        
        const transactionIndex = this.transactions.findIndex(t => t.id === id);
        if (transactionIndex !== -1) {
            this.transactions[transactionIndex] = {
                id,
                date,
                type,
                description,
                category,
                amount
            };
            
            this.saveToLocalStorage();
            this.updateDisplay();
            this.updateChart();
            this.closeModal();
            this.showSuccess('Transaction updated successfully!');
        }
    }
    
    validateEditTransaction(date, type, description, category, amount) {
        if (!date || !type || !description || !category || !amount || amount <= 0) {
            alert('Please fill in all fields with valid data.');
            return false;
        }
        
        if (description.length < 3) {
            alert('Description must be at least 3 characters long.');
            return false;
        }
        
        if (amount > 1000000) {
            alert('Amount cannot exceed $1,000,000.');
            return false;
        }
        
        return true;
    }
    
    closeModal() {
        document.getElementById('edit-modal').style.display = 'none';
        this.editingId = null;
    }
    
    updateDisplay() {
        this.updateSummary();
        this.displayTransactions();
    }
    
    updateSummary() {
        const totalIncome = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const totalExpenses = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const netBalance = totalIncome - totalExpenses;
        
        document.getElementById('total-income').textContent = `$${totalIncome.toFixed(2)}`;
        document.getElementById('total-expenses').textContent = `$${totalExpenses.toFixed(2)}`;
        document.getElementById('net-balance').textContent = `$${netBalance.toFixed(2)}`;
        
        // Update balance color
        const balanceElement = document.getElementById('net-balance');
        balanceElement.style.color = netBalance >= 0 ? '#28a745' : '#dc3545';
    }
    
    displayTransactions(transactionsToShow = this.transactions) {
        const container = document.getElementById('transactions-list');
        
        if (transactionsToShow.length === 0) {
            container.innerHTML = '<p class="no-transactions">No transactions found.</p>';
            return;
        }
        
        // Sort transactions by date (newest first)
        const sortedTransactions = [...transactionsToShow].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        container.innerHTML = sortedTransactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-header">
                        <span class="transaction-description">${transaction.description}</span>
                        <span class="transaction-amount ${transaction.type}-amount">
                            ${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}
                        </span>
                    </div>
                    <div class="transaction-details">
                        <span class="transaction-date">
                            <i class="fas fa-calendar"></i> ${new Date(transaction.date).toLocaleDateString()}
                        </span>
                        <span class="transaction-category">
                            <i class="fas fa-tag"></i> ${transaction.category}
                        </span>
                        <span class="transaction-type">
                            <i class="fas ${transaction.type === 'income' ? 'fa-arrow-up' : 'fa-arrow-down'}"></i> 
                            ${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                        </span>
                    </div>
                </div>
                <div class="transaction-actions">
                    <button class="edit-btn" onclick="expenseTracker.editTransaction('${transaction.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="delete-btn" onclick="expenseTracker.deleteTransaction('${transaction.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }
    
        filterTransactions() {
        const categoryFilter = document.getElementById('filter-category').value;
        const typeFilter = document.getElementById('filter-type').value;
        
        let filteredTransactions = this.transactions;
        
        if (categoryFilter) {
            filteredTransactions = filteredTransactions.filter(t => t.category === categoryFilter);
        }
        
        if (typeFilter) {
            filteredTransactions = filteredTransactions.filter(t => t.type === typeFilter);
        }
        
        this.displayTransactions(filteredTransactions);
    }
    
    clearFilters() {
        document.getElementById('filter-category').value = '';
        document.getElementById('filter-type').value = '';
        this.displayTransactions();
    }
    
    updateChart() {
        const ctx = document.getElementById('expense-chart').getContext('2d');
        
        // Get expense data by category
        const expenseData = {};
        this.transactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                expenseData[t.category] = (expenseData[t.category] || 0) + t.amount;
            });
        
        const labels = Object.keys(expenseData);
        const data = Object.values(expenseData);
        const colors = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
            '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384'
        ];
        
        if (this.chart) {
            this.chart.destroy();
        }
        
        if (labels.length === 0) {
            // Show message when no expense data
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            ctx.font = '16px Arial';
            ctx.fillStyle = '#666';
            ctx.textAlign = 'center';
            ctx.fillText('No expense data to display', ctx.canvas.width / 2, ctx.canvas.height / 2);
            return;
        }
        
        this.chart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    exportData() {
        const dataStr = JSON.stringify(this.transactions, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `expense-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        this.showSuccess('Data exported successfully!');
    }
    
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                
                // Validate imported data
                if (!Array.isArray(importedData)) {
                    throw new Error('Invalid data format');
                }
                
                // Validate each transaction
                const validTransactions = importedData.filter(t => 
                    t.id && t.date && t.type && t.description && t.category && t.amount
                );
                
                if (validTransactions.length === 0) {
                    throw new Error('No valid transactions found');
                }
                
                // Merge with existing data (avoid duplicates)
                const existingIds = new Set(this.transactions.map(t => t.id));
                const newTransactions = validTransactions.filter(t => !existingIds.has(t.id));
                
                this.transactions = [...this.transactions, ...newTransactions];
                this.saveToLocalStorage();
                this.updateDisplay();
                this.updateChart();
                
                this.showSuccess(`Imported ${newTransactions.length} new transactions!`);
                
            } catch (error) {
                alert('Error importing data: ' + error.message);
            }
        };
        
        reader.readAsText(file);
        event.target.value = ''; // Reset file input
    }
    
    saveToLocalStorage() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }
}

// Initialize the application
const expenseTracker = new ExpenseTracker();

// Add CSS animation for success message
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
