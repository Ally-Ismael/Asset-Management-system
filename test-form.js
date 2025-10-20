// Simple test to validate form structure and functionality
// Run this in browser console after loading the form

function validateFormStructure() {
    console.log('🧪 Testing SAP Change Request Form...');
    
    const tests = [];
    
    // Test 1: Check if main form exists
    const form = document.getElementById('sapChangeRequestForm');
    tests.push({
        name: 'Main form exists',
        passed: !!form,
        element: form
    });
    
    // Test 2: Check required fields
    const requiredFields = [
        'originatorName',
        'requestNumber', 
        'requestDate',
        'errorDescription',
        'requestBy',
        'requestByDate'
    ];
    
    requiredFields.forEach(fieldName => {
        const field = document.getElementById(fieldName);
        tests.push({
            name: `Required field '${fieldName}' exists`,
            passed: !!field && field.hasAttribute('required'),
            element: field
        });
    });
    
    // Test 3: Check signature canvases
    const signatureCanvases = [
        'supervisorSignatureCanvas',
        'originatorAcceptanceCanvas',
        'finalAcceptanceCanvas'
    ];
    
    signatureCanvases.forEach(canvasId => {
        const canvas = document.getElementById(canvasId);
        tests.push({
            name: `Signature canvas '${canvasId}' exists`,
            passed: !!canvas && canvas.tagName === 'CANVAS',
            element: canvas
        });
    });
    
    // Test 4: Check form sections
    const sections = document.querySelectorAll('.form-section');
    tests.push({
        name: 'Form has multiple sections',
        passed: sections.length >= 3,
        element: sections
    });
    
    // Test 5: Check buttons
    const buttons = [
        'saveForm',
        'exportPDF'
    ];
    
    buttons.forEach(buttonId => {
        const button = document.getElementById(buttonId);
        tests.push({
            name: `Button '${buttonId}' exists`,
            passed: !!button,
            element: button
        });
    });
    
    // Test 6: Check CSS is loaded
    const container = document.querySelector('.container');
    const computedStyle = window.getComputedStyle(container);
    tests.push({
        name: 'CSS styles are applied',
        passed: computedStyle.maxWidth !== 'none' && computedStyle.margin !== '0px',
        element: container
    });
    
    // Test 7: Check JavaScript class is initialized
    tests.push({
        name: 'SAPChangeRequestForm class exists',
        passed: typeof SAPChangeRequestForm !== 'undefined',
        element: window.SAPChangeRequestForm
    });
    
    // Display results
    console.log('\n📊 Test Results:');
    console.log('================');
    
    let passed = 0;
    let total = tests.length;
    
    tests.forEach(test => {
        const status = test.passed ? '✅' : '❌';
        console.log(`${status} ${test.name}`);
        if (test.passed) passed++;
        else if (test.element) {
            console.log('   Element:', test.element);
        }
    });
    
    console.log(`\n📈 Summary: ${passed}/${total} tests passed (${Math.round(passed/total*100)}%)`);
    
    if (passed === total) {
        console.log('🎉 All tests passed! The form is ready to use.');
    } else {
        console.log('⚠️  Some tests failed. Please check the issues above.');
    }
    
    return { passed, total, tests };
}

// Test form functionality
function testFormFunctionality() {
    console.log('\n🔧 Testing Form Functionality...');
    
    // Test auto-save
    const testField = document.getElementById('originatorName');
    if (testField) {
        testField.value = 'Test User';
        testField.dispatchEvent(new Event('input', { bubbles: true }));
        console.log('✅ Auto-save trigger test completed');
    }
    
    // Test validation
    const requiredField = document.querySelector('[required]');
    if (requiredField) {
        requiredField.focus();
        requiredField.blur();
        console.log('✅ Validation test completed');
    }
    
    // Test signature pad
    const canvas = document.querySelector('.signature-pad');
    if (canvas) {
        console.log('✅ Signature pad found');
    }
    
    console.log('🎯 Functionality tests completed');
}

// Auto-run tests if script is loaded directly
if (typeof window !== 'undefined' && window.document) {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                validateFormStructure();
                testFormFunctionality();
            }, 1000);
        });
    } else {
        setTimeout(() => {
            validateFormStructure();
            testFormFunctionality();
        }, 1000);
    }
}

// Export for manual testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { validateFormStructure, testFormFunctionality };
}