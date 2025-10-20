// SAP Change Request Form JavaScript
class SAPChangeRequestForm {
    constructor() {
        this.form = document.getElementById('sapChangeRequestForm');
        this.signaturePads = {};
        this.autoSaveTimer = null;
        this.init();
    }

    init() {
        this.initSignaturePads();
        this.initEventListeners();
        this.initAutoSave();
        this.loadSavedData();
        this.initFormProgress();
    }

    // Initialize signature pads
    initSignaturePads() {
        const signatureCanvases = ['supervisorSignatureCanvas', 'originatorAcceptanceCanvas', 'finalAcceptanceCanvas'];
        
        signatureCanvases.forEach(canvasId => {
            const canvas = document.getElementById(canvasId);
            if (canvas) {
                // Set canvas size
                this.resizeCanvas(canvas);
                
                // Initialize SignaturePad
                this.signaturePads[canvasId] = new SignaturePad(canvas, {
                    backgroundColor: 'rgba(255, 255, 255, 0)',
                    penColor: 'rgb(0, 0, 0)',
                    minWidth: 0.5,
                    maxWidth: 2.5
                });

                // Handle window resize
                window.addEventListener('resize', () => this.resizeCanvas(canvas));
            }
        });
    }

    resizeCanvas(canvas) {
        const ratio = Math.max(window.devicePixelRatio || 1, 1);
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * ratio;
        canvas.height = rect.height * ratio;
        canvas.getContext('2d').scale(ratio, ratio);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
    }

    // Initialize event listeners
    initEventListeners() {
        // Form submission
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Form reset
        this.form.addEventListener('reset', (e) => this.handleReset(e));
        
        // Button clicks
        document.getElementById('saveForm').addEventListener('click', () => this.saveForm());
        document.getElementById('exportPDF').addEventListener('click', () => this.exportToPDF());
        
        // Clear signature buttons
        document.querySelectorAll('.clear-signature').forEach(btn => {
            btn.addEventListener('click', (e) => this.clearSignature(e.target.dataset.canvas));
        });
        
        // Form field changes for auto-save
        this.form.addEventListener('input', () => this.scheduleAutoSave());
        this.form.addEventListener('change', () => this.scheduleAutoSave());
        
        // Real-time validation
        this.form.querySelectorAll('input, textarea, select').forEach(field => {
            field.addEventListener('blur', () => this.validateField(field));
        });
    }

    // Form validation
    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Remove existing validation classes
        field.classList.remove('error', 'success');

        // Check required fields
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        }

        // Specific validations
        switch (field.type) {
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (value && !emailRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                }
                break;
            
            case 'date':
                if (value && new Date(value) > new Date()) {
                    // Allow future dates for some fields like planned dates
                    if (!field.id.includes('planned') && !field.id.includes('Due')) {
                        // For most date fields, warn about future dates
                        this.showStatus('Warning: Future date selected', 'info');
                    }
                }
                break;
        }

        // Apply validation styling
        if (isValid) {
            field.classList.add('success');
        } else {
            field.classList.add('error');
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    validateForm() {
        let isValid = true;
        const requiredFields = this.form.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        // Validate signatures if required
        Object.keys(this.signaturePads).forEach(canvasId => {
            const signaturePad = this.signaturePads[canvasId];
            if (signaturePad && signaturePad.isEmpty()) {
                // Only validate supervisor signature as required for initial request
                if (canvasId === 'supervisorSignatureCanvas') {
                    isValid = false;
                    this.showStatus('Supervisor signature is required', 'error');
                }
            }
        });

        return isValid;
    }

    showFieldError(field, message) {
        // Remove existing error message
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }

        // Add error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.style.cssText = 'color: #e74c3c; font-size: 12px; margin-top: 5px;';
        errorDiv.textContent = message;
        field.parentNode.appendChild(errorDiv);
    }

    // Handle form submission
    handleSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            this.showStatus('Please fix the errors before submitting', 'error');
            return;
        }

        const formData = this.getFormData();
        
        // Here you would typically send the data to your server
        console.log('Form submitted:', formData);
        
        // Simulate submission
        this.showStatus('Form submitted successfully!', 'success');
        
        // You could integrate with your backend API here:
        // this.submitToServer(formData);
    }

    // Handle form reset
    handleReset(e) {
        if (!confirm('Are you sure you want to reset all form data? This action cannot be undone.')) {
            e.preventDefault();
            return;
        }
        
        // Clear signatures
        Object.keys(this.signaturePads).forEach(canvasId => {
            this.signaturePads[canvasId].clear();
        });
        
        // Clear saved data
        localStorage.removeItem('sapChangeRequestForm');
        
        // Remove validation classes
        this.form.querySelectorAll('.error, .success').forEach(field => {
            field.classList.remove('error', 'success');
        });
        
        // Remove error messages
        this.form.querySelectorAll('.field-error').forEach(error => {
            error.remove();
        });
        
        this.showStatus('Form reset successfully', 'info');
        this.updateProgress();
    }

    // Clear signature
    clearSignature(canvasId) {
        if (this.signaturePads[canvasId]) {
            this.signaturePads[canvasId].clear();
            this.scheduleAutoSave();
        }
    }

    // Get form data including signatures
    getFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        // Get regular form fields
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        // Get signature data
        Object.keys(this.signaturePads).forEach(canvasId => {
            const signaturePad = this.signaturePads[canvasId];
            if (signaturePad && !signaturePad.isEmpty()) {
                data[canvasId] = signaturePad.toDataURL();
            }
        });
        
        return data;
    }

    // Auto-save functionality
    initAutoSave() {
        // Auto-save every 30 seconds
        setInterval(() => this.autoSave(), 30000);
    }

    scheduleAutoSave() {
        clearTimeout(this.autoSaveTimer);
        this.autoSaveTimer = setTimeout(() => this.autoSave(), 2000);
        this.updateProgress();
    }

    autoSave() {
        const data = this.getFormData();
        localStorage.setItem('sapChangeRequestForm', JSON.stringify(data));
        this.showAutoSaveStatus('saved');
    }

    loadSavedData() {
        const savedData = localStorage.getItem('sapChangeRequestForm');
        if (!savedData) return;

        try {
            const data = JSON.parse(savedData);
            
            // Load form fields
            Object.keys(data).forEach(key => {
                const field = this.form.querySelector(`[name="${key}"]`);
                if (field && !key.includes('Canvas')) {
                    field.value = data[key];
                }
            });
            
            // Load signatures
            Object.keys(this.signaturePads).forEach(canvasId => {
                if (data[canvasId]) {
                    const signaturePad = this.signaturePads[canvasId];
                    signaturePad.fromDataURL(data[canvasId]);
                }
            });
            
            this.showStatus('Previous data loaded', 'info');
            this.updateProgress();
        } catch (error) {
            console.error('Error loading saved data:', error);
        }
    }

    saveForm() {
        this.autoSave();
        this.showStatus('Form saved successfully', 'success');
    }

    showAutoSaveStatus(status) {
        let statusElement = document.querySelector('.auto-save-status');
        if (!statusElement) {
            statusElement = document.createElement('div');
            statusElement.className = 'auto-save-status';
            this.form.appendChild(statusElement);
        }
        
        statusElement.className = `auto-save-status ${status}`;
        
        switch (status) {
            case 'saving':
                statusElement.textContent = 'Saving...';
                break;
            case 'saved':
                statusElement.textContent = 'Auto-saved';
                setTimeout(() => {
                    statusElement.textContent = '';
                }, 3000);
                break;
            case 'error':
                statusElement.textContent = 'Save failed';
                break;
        }
    }

    // Form progress tracking
    initFormProgress() {
        const progressContainer = document.createElement('div');
        progressContainer.className = 'form-progress';
        progressContainer.innerHTML = '<div class="form-progress-bar"></div>';
        this.form.insertBefore(progressContainer, this.form.firstChild);
        
        this.updateProgress();
    }

    updateProgress() {
        const allFields = this.form.querySelectorAll('input, textarea, select');
        const filledFields = Array.from(allFields).filter(field => {
            return field.value.trim() !== '' || (field.type === 'checkbox' && field.checked);
        });
        
        // Count signatures
        let signatureCount = 0;
        Object.keys(this.signaturePads).forEach(canvasId => {
            if (this.signaturePads[canvasId] && !this.signaturePads[canvasId].isEmpty()) {
                signatureCount++;
            }
        });
        
        const totalFields = allFields.length + Object.keys(this.signaturePads).length;
        const completedFields = filledFields.length + signatureCount;
        const progress = Math.round((completedFields / totalFields) * 100);
        
        const progressBar = document.querySelector('.form-progress-bar');
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }
    }

    // Export to PDF
    exportToPDF() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Set font
        doc.setFont('helvetica', 'normal');
        
        // Add header
        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text('NAMWATER', 20, 20);
        doc.setFontSize(16);
        doc.text('SAP ERROR/CHANGE REQUEST FORM', 20, 35);
        
        // Reset font
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        
        let yPos = 50;
        const data = this.getFormData();
        
        // Helper function to add field to PDF
        const addField = (label, value, isLarge = false) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            
            doc.setFont('helvetica', 'bold');
            doc.text(label + ':', 20, yPos);
            doc.setFont('helvetica', 'normal');
            
            if (isLarge && value) {
                const lines = doc.splitTextToSize(value, 160);
                doc.text(lines, 20, yPos + 8);
                yPos += 8 + (lines.length * 5);
            } else {
                doc.text(value || 'N/A', 80, yPos);
            }
            
            yPos += 15;
        };

        // Add form sections
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Request Information', 20, yPos);
        yPos += 10;
        doc.setFontSize(12);

        addField('Originator Name', data.originatorName);
        addField('Request #', data.requestNumber);
        addField('Date', data.requestDate);
        addField('Description of Error/Change', data.errorDescription, true);
        addField('Motivation of Change', data.changeMotivation, true);
        
        // Problem Classification
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Problem Classification', 20, yPos);
        yPos += 10;
        doc.setFontSize(12);
        
        addField('Modules Affected', data.modulesAffected);
        addField('Problem Classification', data.problemClassification);
        addField('Request By', data.requestBy);
        addField('Request Date', data.requestByDate);
        addField('Supervisor Date', data.supervisorDate);
        
        // Implementation
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Implementation', 20, yPos);
        yPos += 10;
        doc.setFontSize(12);
        
        addField('Change Description Plan', data.changeDescriptionPlan, true);
        addField('Change Done By', data.changeDoneBy);
        addField('Change Done Date', data.changeDoneDate);
        addField('Testing/Acceptance/Comments', data.originatorTesting, true);
        addField('Acceptance Date', data.originatorAcceptanceDate);
        
        // Transport
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Transport Information', 20, yPos);
        yPos += 10;
        doc.setFontSize(12);
        
        addField('Transport Request', data.transportRequest);
        addField('Transported By', data.transportedBy);
        addField('Transport Date', data.transportedDate);
        addField('Final Acceptance', data.originatorFinalAcceptance, true);
        addField('Final Acceptance Date', data.finalAcceptanceDate);
        
        // Add signatures
        Object.keys(this.signaturePads).forEach(canvasId => {
            if (data[canvasId]) {
                if (yPos > 200) {
                    doc.addPage();
                    yPos = 20;
                }
                
                let label = canvasId.replace('Canvas', '').replace(/([A-Z])/g, ' $1').trim();
                label = label.charAt(0).toUpperCase() + label.slice(1);
                
                doc.setFont('helvetica', 'bold');
                doc.text(label + ':', 20, yPos);
                
                try {
                    doc.addImage(data[canvasId], 'PNG', 20, yPos + 5, 60, 20);
                } catch (error) {
                    console.warn('Could not add signature to PDF:', error);
                }
                
                yPos += 35;
            }
        });
        
        // Save PDF
        const fileName = `SAP_Change_Request_${data.requestNumber || 'New'}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
        
        this.showStatus('PDF exported successfully', 'success');
    }

    // Show status message
    showStatus(message, type = 'info') {
        // Remove existing status
        const existingStatus = document.querySelector('.status-indicator');
        if (existingStatus) {
            existingStatus.remove();
        }
        
        // Create new status
        const status = document.createElement('div');
        status.className = `status-indicator ${type} show`;
        status.textContent = message;
        document.body.appendChild(status);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            status.classList.remove('show');
            setTimeout(() => status.remove(), 300);
        }, 5000);
    }
}

// Initialize the form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SAPChangeRequestForm();
});

// Handle page unload - warn about unsaved changes
window.addEventListener('beforeunload', (e) => {
    const form = document.getElementById('sapChangeRequestForm');
    if (form) {
        const formData = new FormData(form);
        let hasData = false;
        
        for (let [key, value] of formData.entries()) {
            if (value.trim()) {
                hasData = true;
                break;
            }
        }
        
        if (hasData) {
            e.preventDefault();
            e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        }
    }
});