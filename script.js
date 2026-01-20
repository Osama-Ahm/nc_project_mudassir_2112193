// Numerical Computing Calculator
// NC Project - 6.5th Semester
// September 2025

// globals
let currentMethod = 'lagrange';

// render math stuff
function renderMathJax(element) {
    if (window.MathJax) {
        if (MathJax.typesetPromise) {
            // v3
            MathJax.typesetPromise([element]).catch(function (err) {
                console.log('MathJax typeset error:', err.message);
            });
        } else if (MathJax.Hub) {
            // v2 backup
            MathJax.Hub.Queue(["Typeset", MathJax.Hub, element]);
        } else {
            // wait for mathjax to load
            setTimeout(() => renderMathJax(element), 100);
        }
    }
}

// startup
document.addEventListener('DOMContentLoaded', function() {
    initializeMethodSelector();
    generateLagrangeInputs(); // start with default inputs
});

// method switching
function initializeMethodSelector() {
    const methodButtons = document.querySelectorAll('.method-btn');
    const methodPanels = document.querySelectorAll('.method-panel');

    methodButtons.forEach(button => {
        button.addEventListener('click', function() {
            const method = this.dataset.method;
            
            // switch active button
            methodButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // switch active panel
            methodPanels.forEach(panel => panel.classList.remove('active'));
            document.getElementById(method).classList.add('active');
            
            currentMethod = method;
        });
    });
}

// parse math expressions
function parseExpression(expr) {
    // convert common notation
    return expr.replace(/\^/g, '**')
               .replace(/sin/g, 'Math.sin')
               .replace(/cos/g, 'Math.cos')
               .replace(/tan/g, 'Math.tan')
               .replace(/ln/g, 'Math.log')
               .replace(/log/g, 'Math.log10')
               .replace(/exp/g, 'Math.exp')
               .replace(/sqrt/g, 'Math.sqrt')
               .replace(/pi/g, 'Math.PI')
               .replace(/e/g, 'Math.E');
}

// basic symbolic differentiation
function symbolicDerivative(expr) {
    // clean up the expression
    expr = expr.toLowerCase().replace(/\s+/g, '');
    
    // basic cases
    if (expr === 'x') return '1';
    if (!expr.includes('x')) return '0';
    
    // power rule: x^n -> n*x^(n-1)
    const powerMatch = expr.match(/^([+-]?\d*\.?\d*)\*?x\^([+-]?\d+\.?\d*)$/);
    if (powerMatch) {
        const coeff = powerMatch[1] === '' || powerMatch[1] === '+' ? 1 : 
                     powerMatch[1] === '-' ? -1 : parseFloat(powerMatch[1]);
        const power = parseFloat(powerMatch[2]);
        
        if (power === 0) return '0';
        if (power === 1) return coeff.toString();
        
        const newCoeff = coeff * power;
        const newPower = power - 1;
        
        if (newPower === 1) return `${newCoeff}*x`;
        return `${newCoeff}*x^${newPower}`;
    }
    
    // linear terms: ax -> a
    const linearMatch = expr.match(/^([+-]?\d*\.?\d*)\*?x$/);
    if (linearMatch) {
        const coeff = linearMatch[1] === '' || linearMatch[1] === '+' ? 1 : 
                     linearMatch[1] === '-' ? -1 : parseFloat(linearMatch[1]);
        return coeff.toString();
    }
    
    // handle addition/subtraction by splitting terms
    if (expr.includes('+') || (expr.includes('-') && expr.indexOf('-') > 0)) {
        const terms = [];
        let currentTerm = '';
        let depth = 0;
        
        for (let i = 0; i < expr.length; i++) {
            const char = expr[i];
            if (char === '(') depth++;
            else if (char === ')') depth--;
            else if ((char === '+' || char === '-') && depth === 0 && i > 0) {
                if (currentTerm) terms.push(currentTerm);
                currentTerm = char === '-' ? '-' : '';
                continue;
            }
            currentTerm += char;
        }
        if (currentTerm) terms.push(currentTerm);
        
        const derivatives = terms.map(term => symbolicDerivative(term)).filter(d => d !== '0');
        if (derivatives.length === 0) return '0';
        return derivatives.join('+').replace(/\+\-/g, '-');
    }
    
    // trig functions
    if (expr.includes('sin(x)')) return expr.replace(/sin\(x\)/g, 'cos(x)');
    if (expr.includes('cos(x)')) return expr.replace(/cos\(x\)/g, '-sin(x)');
    if (expr.includes('tan(x)')) return expr.replace(/tan\(x\)/g, 'sec^2(x)');
    
    // exp and log
    if (expr === 'exp(x)' || expr === 'e^x') return 'exp(x)';
    if (expr === 'ln(x)') return '1/x';
    
    // fallback to numerical
    return 'numerical_derivative';
}

// numerical derivative (backup)
function numericalDerivative(expr, x, h = 1e-8) {
    const f1 = evaluateExpression(expr, x + h);
    const f2 = evaluateExpression(expr, x - h);
    return (f1 - f2) / (2 * h);
}

// evaluate expression safely
function evaluateExpression(expr, x) {
    try {
        const parsedExpr = parseExpression(expr);
        return Function('x', `return ${parsedExpr}`)(x);
    } catch (error) {
        throw new Error(`Invalid expression: ${expr}`);
    }
}

// LAGRANGE INTERPOLATION
function generateLagrangeInputs() {
    const numPoints = parseInt(document.getElementById('lagrange-points').value);
    const container = document.getElementById('lagrange-data-inputs');
    
    container.innerHTML = '<div class="matrix-label">Data Points (x, y):</div>';
    
    for (let i = 0; i < numPoints; i++) {
        const pointDiv = document.createElement('div');
        pointDiv.className = 'data-point-input';
        pointDiv.innerHTML = `
            <span>Point ${i + 1}:</span>
            <input type="number" id="x${i}" placeholder="x${i}" step="any">
            <input type="number" id="y${i}" placeholder="y${i}" step="any">
        `;
        container.appendChild(pointDiv);
    }
}

function calculateLagrange() {
    try {
        const numPoints = parseInt(document.getElementById('lagrange-points').value);
        const xValue = parseFloat(document.getElementById('lagrange-x').value);
        
        if (isNaN(xValue)) {
            throw new Error('Please enter a valid x value to interpolate');
        }
        
        // collect data points
        const points = [];
        for (let i = 0; i < numPoints; i++) {
            const x = parseFloat(document.getElementById(`x${i}`).value);
            const y = parseFloat(document.getElementById(`y${i}`).value);
            
            if (isNaN(x) || isNaN(y)) {
                throw new Error(`Please enter valid values for point ${i + 1}`);
            }
            
            points.push({ x, y });
        }
        
        // check for duplicates
        const xValues = points.map(p => p.x);
        if (new Set(xValues).size !== xValues.length) {
            throw new Error('Duplicate x values found. Each x value must be unique.');
        }
        
        const result = lagrangeInterpolation(points, xValue);
        displayLagrangeSolution(points, xValue, result);
        
    } catch (error) {
        displayError('lagrange-solution', error.message);
    }
}

function lagrangeInterpolation(points, x) {
    const n = points.length;
    const steps = [];
    
    // show the formula
    steps.push({
        title: 'Step 1: Lagrange Interpolation Formula',
        content: `The Lagrange interpolation formula is:
        $$P(x) = \\sum_{i=0}^{n-1} y_i \\cdot L_i(x)$$
        where $$L_i(x) = \\prod_{j=0, j \\neq i}^{n-1} \\frac{x - x_j}{x_i - x_j}$$`
    });
    
    // show data points
    let dataPointsStr = 'Given data points:<br>';
    points.forEach((point, i) => {
        dataPointsStr += `$(x_${i}, y_${i}) = (${point.x}, ${point.y})$<br>`;
    });
    steps.push({
        title: 'Step 2: Data Points',
        content: dataPointsStr
    });
    
    // derive each basis polynomial
    const lagrangeBasisPolynomials = [];
    for (let i = 0; i < n; i++) {
        let formula = `L_${i}(x) = `;
        let expandedFormula = '';
        
        // build the polynomial
        const factors = [];
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                const denominator = points[i].x - points[j].x;
                factors.push({
                    numeratorConstant: -points[j].x,
                    denominator: denominator
                });
                formula += `\\frac{x - ${points[j].x}}{${points[i].x} - ${points[j].x}} \\cdot `;
            }
        }
        
        formula = formula.slice(0, -7); // remove last " \cdot "
        
        // expand the polynomial (simplified)
        let simplifiedFormula = `L_${i}(x) = `;
        if (factors.length === 1) {
            const factor = factors[0];
            simplifiedFormula += `\\frac{x + (${factor.numeratorConstant})}{${factor.denominator}}`;
        } else if (factors.length === 2) {
            const [f1, f2] = factors;
            const a = 1 / (f1.denominator * f2.denominator);
            const b = (f1.numeratorConstant + f2.numeratorConstant) / (f1.denominator * f2.denominator);
            const c = (f1.numeratorConstant * f2.numeratorConstant) / (f1.denominator * f2.denominator);
            
            let terms = [];
            if (Math.abs(a - 1) < 1e-10) terms.push('x^2');
            else if (Math.abs(a + 1) < 1e-10) terms.push('-x^2');
            else terms.push(`${a.toFixed(4)}x^2`);
            
            if (Math.abs(b) > 1e-10) {
                if (b > 0) terms.push(`+${b.toFixed(4)}x`);
                else terms.push(`${b.toFixed(4)}x`);
            }
            
            if (Math.abs(c) > 1e-10) {
                if (c > 0) terms.push(`+${c.toFixed(4)}`);
                else terms.push(`${c.toFixed(4)}`);
            }
            
            simplifiedFormula += terms.join('').replace(/\+\-/g, '-');
        } else {
            // for higher order, show factored form
            simplifiedFormula = formula;
        }
        
        lagrangeBasisPolynomials.push({
            formula: formula,
            simplified: simplifiedFormula,
            factors: factors
        });
        
        steps.push({
            title: `Step ${3 + i}: Derive L₍${i}₎(x)`,
            content: `$$${formula}$$<br>Simplified: $$${simplifiedFormula}$$`
        });
    }
    
    // build complete polynomial P(x)
    let polynomialConstruction = 'P(x) = ';
    for (let i = 0; i < n; i++) {
        polynomialConstruction += `${points[i].y} \\cdot L_${i}(x)`;
        if (i < n - 1) polynomialConstruction += ' + ';
    }
    
    steps.push({
        title: `Step ${3 + n}: Construct Complete Polynomial`,
        content: `$$${polynomialConstruction}$$<br>
        Substituting the Lagrange basis polynomials:<br>
        ${lagrangeBasisPolynomials.map((poly, i) => 
            `$$P(x) ${i === 0 ? '=' : '+'} ${points[i].y} \\cdot (${poly.simplified.replace('L_' + i + '(x) = ', '')})$$`
        ).join('<br>')}`
    });

    // Calculate expanded polynomial forms for degrees 1, 2, and 3
    const polynomialForms = calculatePolynomialForms(points, lagrangeBasisPolynomials);
    
    if (polynomialForms.length > 0) {
        steps.push({
            title: `Step ${4 + n}: Expanded Polynomial Forms`,
            content: polynomialForms.map(form => `<div class="polynomial-form"><strong>${form.title}:</strong><br>$$${form.equation}$$</div>`).join('<br>')
        });
    }
    
    // substitute the x value
    let substitutionStep = `Now substituting x = ${x}:<br><br>`;
    const lagrangeBasisValues = [];
    
    for (let i = 0; i < n; i++) {
        let Li = 1;
        let calculation = `L_${i}(${x}) = `;
        
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                const numerator = x - points[j].x;
                const denominator = points[i].x - points[j].x;
                Li *= numerator / denominator;
                calculation += `\\frac{${x} - ${points[j].x}}{${points[i].x} - ${points[j].x}} \\cdot `;
            }
        }
        
        calculation = calculation.slice(0, -7); // remove last " \cdot "
        calculation += ` = ${Li.toFixed(6)}`;
        
        lagrangeBasisValues.push(Li);
        substitutionStep += `$$${calculation}$$<br>`;
    }
    
    steps.push({
        title: `Step ${5 + n}: Substitute x = ${x}`,
        content: substitutionStep
    });
    
    // final calculation
    let result = 0;
    let finalCalculation = `P(${x}) = `;
    for (let i = 0; i < n; i++) {
        const term = points[i].y * lagrangeBasisValues[i];
        result += term;
        finalCalculation += `${points[i].y} \\cdot (${lagrangeBasisValues[i].toFixed(6)})`;
        if (i < n - 1) finalCalculation += ' + ';
    }
    finalCalculation += ` = ${result.toFixed(6)}`;
    
    steps.push({
        title: `Step ${6 + n}: Final Calculation`,
        content: `$$${finalCalculation}$$`
    });
    
    return { value: result, steps, polynomialForms };
}

// Function to calculate polynomial forms for different degrees
function calculatePolynomialForms(points, lagrangeBasisPolynomials) {
    const n = points.length;
    const forms = [];
    
    // Linear interpolation (degree 1) - for 2 points
    if (n >= 2) {
        const [p0, p1] = points;
        const m = (p1.y - p0.y) / (p1.x - p0.x);
        const b = p0.y - m * p0.x;
        
        let equation = `P_1(x) = `;
        if (Math.abs(m - 1) < 1e-10) equation += `x`;
        else if (Math.abs(m + 1) < 1e-10) equation += `-x`;
        else equation += `${m.toFixed(4)}x`;
        
        if (Math.abs(b) > 1e-10) {
            if (b > 0) equation += ` + ${b.toFixed(4)}`;
            else equation += ` - ${Math.abs(b).toFixed(4)}`;
        }
        
        forms.push({
            title: 'Linear Interpolation (Degree 1)',
            equation: equation
        });
    }
    
    // Quadratic interpolation (degree 2) - for 3 points
    if (n >= 3) {
        const coeffs = calculateQuadraticCoefficients(points.slice(0, 3));
        let equation = `P_2(x) = `;
        
        // x² term
        if (Math.abs(coeffs.a - 1) < 1e-10) equation += `x^2`;
        else if (Math.abs(coeffs.a + 1) < 1e-10) equation += `-x^2`;
        else equation += `${coeffs.a.toFixed(4)}x^2`;
        
        // x term
        if (Math.abs(coeffs.b) > 1e-10) {
            if (coeffs.b > 0) equation += ` + ${coeffs.b.toFixed(4)}x`;
            else equation += ` - ${Math.abs(coeffs.b).toFixed(4)}x`;
        }
        
        // constant term
        if (Math.abs(coeffs.c) > 1e-10) {
            if (coeffs.c > 0) equation += ` + ${coeffs.c.toFixed(4)}`;
            else equation += ` - ${Math.abs(coeffs.c).toFixed(4)}`;
        }
        
        forms.push({
            title: 'Quadratic Interpolation (Degree 2)',
            equation: equation
        });
    }
    
    // Cubic interpolation (degree 3) - for 4 points
    if (n >= 4) {
        const coeffs = calculateCubicCoefficients(points.slice(0, 4));
        let equation = `P_3(x) = `;
        
        // x³ term
        if (Math.abs(coeffs.a - 1) < 1e-10) equation += `x^3`;
        else if (Math.abs(coeffs.a + 1) < 1e-10) equation += `-x^3`;
        else equation += `${coeffs.a.toFixed(4)}x^3`;
        
        // x² term
        if (Math.abs(coeffs.b) > 1e-10) {
            if (coeffs.b > 0) equation += ` + ${coeffs.b.toFixed(4)}x^2`;
            else equation += ` - ${Math.abs(coeffs.b).toFixed(4)}x^2`;
        }
        
        // x term
        if (Math.abs(coeffs.c) > 1e-10) {
            if (coeffs.c > 0) equation += ` + ${coeffs.c.toFixed(4)}x`;
            else equation += ` - ${Math.abs(coeffs.c).toFixed(4)}x`;
        }
        
        // constant term
        if (Math.abs(coeffs.d) > 1e-10) {
            if (coeffs.d > 0) equation += ` + ${coeffs.d.toFixed(4)}`;
            else equation += ` - ${Math.abs(coeffs.d).toFixed(4)}`;
        }
        
        forms.push({
            title: 'Cubic Interpolation (Degree 3)',
            equation: equation
        });
    }
    
    return forms;
}

// Helper function to calculate quadratic coefficients ax² + bx + c
function calculateQuadraticCoefficients(points) {
    const [p0, p1, p2] = points;
    const x0 = p0.x, y0 = p0.y;
    const x1 = p1.x, y1 = p1.y;
    const x2 = p2.x, y2 = p2.y;
    
    // Using Lagrange method to find coefficients
    const denom1 = (x0 - x1) * (x0 - x2);
    const denom2 = (x1 - x0) * (x1 - x2);
    const denom3 = (x2 - x0) * (x2 - x1);
    
    const a = y0/denom1 + y1/denom2 + y2/denom3;
    const b = -y0*(x1 + x2)/denom1 - y1*(x0 + x2)/denom2 - y2*(x0 + x1)/denom3;
    const c = y0*x1*x2/denom1 + y1*x0*x2/denom2 + y2*x0*x1/denom3;
    
    return { a, b, c };
}

// Helper function to calculate cubic coefficients ax³ + bx² + cx + d
function calculateCubicCoefficients(points) {
    const [p0, p1, p2, p3] = points;
    
    // Set up the system Ax = b where A is Vandermonde matrix
    const A = [
        [p0.x**3, p0.x**2, p0.x, 1],
        [p1.x**3, p1.x**2, p1.x, 1],
        [p2.x**3, p2.x**2, p2.x, 1],
        [p3.x**3, p3.x**2, p3.x, 1]
    ];
    const b = [p0.y, p1.y, p2.y, p3.y];
    
    // Solve using Gaussian elimination (simplified for 4x4)
    const coeffs = solveLinearSystem(A, b);
    return { a: coeffs[0], b: coeffs[1], c: coeffs[2], d: coeffs[3] };
}

// Simple Gaussian elimination solver for the polynomial coefficient calculation
function solveLinearSystem(A, b) {
    const n = A.length;
    const augmented = A.map((row, i) => [...row, b[i]]);
    
    // Forward elimination
    for (let i = 0; i < n; i++) {
        // Find pivot
        let maxRow = i;
        for (let k = i + 1; k < n; k++) {
            if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
                maxRow = k;
            }
        }
        [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];
        
        // Make all rows below this one 0 in current column
        for (let k = i + 1; k < n; k++) {
            const factor = augmented[k][i] / augmented[i][i];
            for (let j = i; j < n + 1; j++) {
                augmented[k][j] -= factor * augmented[i][j];
            }
        }
    }
    
    // Back substitution
    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
        x[i] = augmented[i][n];
        for (let j = i + 1; j < n; j++) {
            x[i] -= augmented[i][j] * x[j];
        }
        x[i] /= augmented[i][i];
    }
    
    return x;
}

function displayLagrangeSolution(points, x, result) {
    const container = document.getElementById('lagrange-solution');
    
    // Create polynomial forms display
    let polynomialFormsHTML = '';
    if (result.polynomialForms && result.polynomialForms.length > 0) {
        polynomialFormsHTML = `
            <div class="result-highlight">
                <h4>Polynomial Forms for Different Degrees</h4>
                <div class="polynomial-forms">
                    ${result.polynomialForms.map(form => `
                        <div class="polynomial-form">
                            <strong>${form.title}:</strong><br>
                            <div class="polynomial-equation">$$${form.equation}$$</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    container.innerHTML = `
        <h3>Solution Steps</h3>
        ${result.steps.map(step => `
            <div class="step">
                <h4>${step.title}</h4>
                <div class="step-content">${step.content}</div>
            </div>
        `).join('')}
        
        ${polynomialFormsHTML}
        
        <div class="result-highlight">
            <h4>Final Result</h4>
            <div class="result-value">P(${x}) = ${result.value.toFixed(6)}</div>
        </div>
    `;
    
    // render MathJax
    renderMathJax(container);
}

// NEWTON'S METHOD
function calculateNewton() {
    try {
        const functionExpr = document.getElementById('newton-function').value.trim();
        const x0 = parseFloat(document.getElementById('newton-initial').value);
        const tolerance = parseFloat(document.getElementById('newton-tolerance').value);
        const maxIterations = parseInt(document.getElementById('newton-max-iterations').value);
        
        if (!functionExpr) {
            throw new Error('Please enter a function');
        }
        
        if (isNaN(x0) || isNaN(tolerance) || isNaN(maxIterations)) {
            throw new Error('Please enter valid numerical values');
        }
        
        // calculate derivative
        const derivativeExpr = symbolicDerivative(functionExpr);
        
        // run IVP test first
        const ivpResult = intermediateValueTest(functionExpr, x0);
        
        const result = newtonMethod(functionExpr, derivativeExpr, x0, tolerance, maxIterations, ivpResult);
        displayNewtonSolution(functionExpr, derivativeExpr, x0, tolerance, result, ivpResult);
        
    } catch (error) {
        displayError('newton-solution', error.message);
    }
}

// test for root existence
function intermediateValueTest(functionExpr, x0, searchRadius = 2) {
    const testPoints = [];
    const step = searchRadius / 10; // test 10 points each way
    
    // test points around initial guess
    for (let i = -10; i <= 10; i++) {
        const x = x0 + i * step;
        try {
            const fx = evaluateExpression(functionExpr, x);
            testPoints.push({ x: x, fx: fx });
        } catch (error) {
            // skip undefined points
            continue;
        }
    }
    
    // find sign changes (potential roots)
    const signChanges = [];
    for (let i = 0; i < testPoints.length - 1; i++) {
        const current = testPoints[i];
        const next = testPoints[i + 1];
        
        if (current.fx * next.fx < 0) { // Sign change detected
            signChanges.push({
                interval: [current.x, next.x],
                values: [current.fx, next.fx]
            });
        }
    }
    
    // Evaluate function at initial guess
    const f_x0 = evaluateExpression(functionExpr, x0);
    
    return {
        initialValue: f_x0,
        signChanges: signChanges,
        testPoints: testPoints,
        searchRadius: searchRadius,
        hasNearbyRoot: signChanges.length > 0,
        closestRootInterval: signChanges.length > 0 ? 
            signChanges.reduce((closest, current) => {
                const currentDistance = Math.min(
                    Math.abs(current.interval[0] - x0),
                    Math.abs(current.interval[1] - x0)
                );
                const closestDistance = Math.min(
                    Math.abs(closest.interval[0] - x0),
                    Math.abs(closest.interval[1] - x0)
                );
                return currentDistance < closestDistance ? current : closest;
            }) : null
    };
}

function newtonMethod(functionExpr, derivativeExpr, x0, tolerance, maxIterations, ivpResult) {
    const iterations = [];
    let x = x0;
    let iteration = 0;
    
    const steps = [];
    
    // Determine if we're using symbolic or numerical derivative
    const useNumericalDerivative = derivativeExpr === 'numerical_derivative';
    
    // Step 1: Show IVP Test Results
    let ivpContent = `<strong>Intermediate Value Property (IVP) Test:</strong><br>
    Testing for roots in the vicinity of initial guess x₀ = ${x0}<br>
    Search radius: ±${ivpResult.searchRadius}<br><br>
    
    Function value at initial guess: $f(${x0}) = ${ivpResult.initialValue.toFixed(6)}$<br><br>`;
    
    if (ivpResult.hasNearbyRoot) {
        ivpContent += ` <strong>Root existence confirmed!</strong><br>
        Found ${ivpResult.signChanges.length} sign change(s) indicating potential root(s):<br>`;
        
        ivpResult.signChanges.forEach((change, index) => {
            ivpContent += `Root ${index + 1}: Interval [${change.interval[0].toFixed(3)}, ${change.interval[1].toFixed(3)}] 
            where f(${change.interval[0].toFixed(3)}) = ${change.values[0].toFixed(6)} and 
            f(${change.interval[1].toFixed(3)}) = ${change.values[1].toFixed(6)}<br>`;
        });
        
        if (ivpResult.closestRootInterval) {
            const closest = ivpResult.closestRootInterval;
            ivpContent += `<br>Closest root to initial guess is in interval [${closest.interval[0].toFixed(3)}, ${closest.interval[1].toFixed(3)}]`;
        }
    } else {
        ivpContent += `⚠️ <strong>Warning:</strong> No sign changes detected in the search area.<br>
        This doesn't guarantee no root exists, but Newton's method may not converge.<br>
        Consider trying a different initial guess or expanding the search radius.`;
    }
    
    steps.push({
        title: 'Step 1: Root Existence Test (IVP)',
        content: ivpContent
    });
    
    // Step 2: Show the formula and derivative calculation
    steps.push({
        title: 'Step 2: Newton\'s Method Setup',
        content: `Newton's method uses the iterative formula:
        $$x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}$$
        Given function: $f(x) = ${functionExpr}$<br>
        ${useNumericalDerivative ? 
            'Derivative calculated numerically: $f\'(x) \\approx \\frac{f(x+h) - f(x-h)}{2h}$ where $h = 10^{-8}$' :
            `Calculated derivative: $f'(x) = ${derivativeExpr}$`
        }<br>
        Initial guess: $x_0 = ${x0}$<br>
        Tolerance: ${tolerance}`
    });
    
    while (iteration < maxIterations) {
        const fx = evaluateExpression(functionExpr, x);
        
        let fpx;
        if (useNumericalDerivative) {
            fpx = numericalDerivative(functionExpr, x);
        } else {
            fpx = evaluateExpression(derivativeExpr, x);
        }
        
        if (Math.abs(fpx) < 1e-15) {
            throw new Error(`Derivative is zero at x = ${x}. Method fails.`);
        }
        
        const xNew = x - fx / fpx;
        const error = Math.abs(xNew - x);
        
        iterations.push({
            n: iteration,
            x: x,
            fx: fx,
            fpx: fpx,
            xNew: xNew,
            error: error
        });
        
        if (error < tolerance) {
            steps.push({
                title: `Step ${iteration + 3}: Iteration ${iteration}`,
                content: `
                $x_{${iteration}} = ${x.toFixed(6)}$<br>
                $f(${x.toFixed(6)}) = ${fx.toFixed(6)}$<br>
                $f'(${x.toFixed(6)}) = ${fpx.toFixed(6)}$${useNumericalDerivative ? ' (numerical)' : ''}<br>
                $x_{${iteration + 1}} = ${x.toFixed(6)} - \\frac{${fx.toFixed(6)}}{${fpx.toFixed(6)}} = ${xNew.toFixed(6)}$<br>
                Error = $|${xNew.toFixed(6)} - ${x.toFixed(6)}| = ${error.toFixed(8)} < ${tolerance}$<br>
                <strong>Convergence achieved!</strong>
                `
            });
            break;
        }
        
        steps.push({
            title: `Step ${iteration + 3}: Iteration ${iteration}`,
            content: `
            $x_{${iteration}} = ${x.toFixed(6)}$<br>
            $f(${x.toFixed(6)}) = ${fx.toFixed(6)}$<br>
            $f'(${x.toFixed(6)}) = ${fpx.toFixed(6)}$${useNumericalDerivative ? ' (numerical)' : ''}<br>
            $x_{${iteration + 1}} = ${x.toFixed(6)} - \\frac{${fx.toFixed(6)}}{${fpx.toFixed(6)}} = ${xNew.toFixed(6)}$<br>
            Error = $|${xNew.toFixed(6)} - ${x.toFixed(6)}| = ${error.toFixed(8)}$
            `
        });
        
        x = xNew;
        iteration++;
    }
    
    if (iteration >= maxIterations) {
        steps.push({
            title: 'Warning',
            content: `Maximum iterations (${maxIterations}) reached without convergence.`
        });
    }
    
    return {
        root: x,
        iterations: iterations,
        converged: iteration < maxIterations,
        steps: steps,
        derivativeMethod: useNumericalDerivative ? 'Numerical' : 'Symbolic'
    };
}

function displayNewtonSolution(functionExpr, derivativeExpr, x0, tolerance, result, ivpResult) {
    const container = document.getElementById('newton-solution');
    
    // Create iterations table
    const tableHTML = `
        <table class="iteration-table">
            <thead>
                <tr>
                    <th>n</th>
                    <th>xₙ</th>
                    <th>f(xₙ)</th>
                    <th>f'(xₙ)</th>
                    <th>xₙ₊₁</th>
                    <th>Error</th>
                </tr>
            </thead>
            <tbody>
                ${result.iterations.map(iter => `
                    <tr>
                        <td>${iter.n}</td>
                        <td>${iter.x.toFixed(6)}</td>
                        <td>${iter.fx.toFixed(6)}</td>
                        <td>${iter.fpx.toFixed(6)}</td>
                        <td>${iter.xNew.toFixed(6)}</td>
                        <td>${iter.error.toFixed(8)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    // Create IVP test summary
    const ivpSummaryClass = ivpResult.hasNearbyRoot ? 'step' : 'warning-message';
    const ivpSummary = `
        <div class="${ivpSummaryClass}">
            <h4>IVP Test Summary</h4>
            <div class="step-content">
                <strong>Root existence:</strong> ${ivpResult.hasNearbyRoot ? ' Confirmed' : ' Uncertain'}<br>
                <strong>Sign changes found:</strong> ${ivpResult.signChanges.length}<br>
                <strong>Function at x₀:</strong> f(${x0}) = ${ivpResult.initialValue.toFixed(6)}<br>
                ${ivpResult.hasNearbyRoot ? 
                    `<strong>Recommendation:</strong> Good initial guess - root likely exists nearby` :
                    `<strong>Recommendation:</strong> Consider different initial guess or verify function behavior`
                }
            </div>
        </div>
    `;
    
    container.innerHTML = `
        <h3>Solution Steps</h3>
        
        ${ivpSummary}
        
        ${result.steps.map(step => `
            <div class="step">
                <h4>${step.title}</h4>
                <div class="step-content">${step.content}</div>
            </div>
        `).join('')}
        
        <div class="step">
            <h4>Iteration Table</h4>
            <div class="step-content">${tableHTML}</div>
        </div>
        
        <div class="result-highlight">
            <h4>
            esult</h4>
            <div class="result-value">Root ≈ ${result.root.toFixed(8)}</div>
            <p>Iterations: ${result.iterations.length}</p>
            <p>IVP Test: ${ivpResult.hasNearbyRoot ? 'Passed ✅' : 'Warning ⚠️'}</p>
        </div>
    `;
    
    // Render MathJax
    renderMathJax(container);
}

// GAUSS-SEIDEL METHOD
function generateGaussInputs() {
    const size = parseInt(document.getElementById('gauss-size').value);
    const container = document.getElementById('gauss-matrix-inputs');
    
    container.innerHTML = `
        <div class="matrix-input">
            <div class="matrix-label">Coefficient Matrix A and Constants Vector b (Ax = b):</div>
            <div id="matrix-a"></div>
        </div>
    `;
    
    const matrixA = document.getElementById('matrix-a');
    
    for (let i = 0; i < size; i++) {
        const row = document.createElement('div');
        row.className = 'matrix-row';
        
        for (let j = 0; j < size; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.id = `a${i}${j}`;
            input.placeholder = `a${i+1}${j+1}`;
            input.step = 'any';
            row.appendChild(input);
        }
        
        // Add equals sign and b vector
        const equals = document.createElement('span');
        equals.textContent = ' = ';
        equals.style.margin = '0 10px';
        row.appendChild(equals);
        
        const bInput = document.createElement('input');
        bInput.type = 'number';
        bInput.id = `b${i}`;
        bInput.placeholder = `b${i+1}`;
        bInput.step = 'any';
        row.appendChild(bInput);
        
        matrixA.appendChild(row);
    }
}

function calculateGaussSeidel() {
    try {
        const size = parseInt(document.getElementById('gauss-size').value);
        const tolerance = parseFloat(document.getElementById('gauss-tolerance').value);
        const maxIterations = parseInt(document.getElementById('gauss-max-iterations').value);
        
        // Collect matrix A and vector b
        const A = [];
        const b = [];
        
        for (let i = 0; i < size; i++) {
            A[i] = [];
            for (let j = 0; j < size; j++) {
                const value = parseFloat(document.getElementById(`a${i}${j}`).value);
                if (isNaN(value)) {
                    throw new Error(`Please enter a valid value for a${i+1}${j+1}`);
                }
                A[i][j] = value;
            }
            
            const bValue = parseFloat(document.getElementById(`b${i}`).value);
            if (isNaN(bValue)) {
                throw new Error(`Please enter a valid value for b${i+1}`);
            }
            b[i] = bValue;
        }
        
        // Check diagonal dominance
        checkDiagonalDominance(A, size);
        
        const result = gaussSeidelMethod(A, b, size, tolerance, maxIterations);
        displayGaussSeidelSolution(A, b, size, tolerance, result);
        
    } catch (error) {
        displayError('gauss-solution', error.message);
    }
}

function checkDiagonalDominance(A, n) {
    for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                sum += Math.abs(A[i][j]);
            }
        }
        if (Math.abs(A[i][i]) <= sum) {
            console.warn(`Warning: Matrix may not be diagonally dominant. Row ${i+1} fails the test.`);
        }
    }
}

function gaussSeidelMethod(A, b, n, tolerance, maxIterations) {
    const x = new Array(n).fill(0); // Initial guess
    const iterations = [];
    const steps = [];
    
    // Step 1: Show the method
    steps.push({
        title: 'Step 1: Gauss-Seidel Method Setup',
        content: `
        The Gauss-Seidel method solves the system Ax = b iteratively using:
        $$x_i^{(k+1)} = \\frac{1}{a_{ii}} \\left( b_i - \\sum_{j=1}^{i-1} a_{ij}x_j^{(k+1)} - \\sum_{j=i+1}^{n} a_{ij}x_j^{(k)} \\right)$$
        Starting with initial guess: $x^{(0)} = [${x.map(val => val.toFixed(3)).join(', ')}]^T$
        `
    });
    
    // Step 2: Show the original system
    let systemStr = 'Original system of equations:<br>';
    for (let i = 0; i < n; i++) {
        let equation = '';
        for (let j = 0; j < n; j++) {
            if (j === 0) {
                equation += `${A[i][j]}x_${j+1}`;
            } else {
                equation += `${A[i][j] >= 0 ? ' + ' : ' - '}${Math.abs(A[i][j])}x_${j+1}`;
            }
        }
        equation += ` = ${b[i]}`;
        systemStr += `$${equation}$<br>`;
    }
    
    steps.push({
        title: 'Step 2: Original System of Equations',
        content: systemStr
    });
    
    // Step 3: Derive the iteration equations
    let iterationEquationsStr = 'Rearranged equations for Gauss-Seidel iteration:<br><br>';
    
    for (let i = 0; i < n; i++) {
        // Check if diagonal element is zero
        if (Math.abs(A[i][i]) < 1e-15) {
            throw new Error(`Zero diagonal element at position (${i+1}, ${i+1}). Cannot proceed with Gauss-Seidel method.`);
        }
        
        let equation = `x_${i+1}^{(k+1)} = \\frac{1}{${A[i][i]}} \\left( ${b[i]}`;
        
        // Add terms for variables before current one (use new values)
        for (let j = 0; j < i; j++) {
            if (A[i][j] !== 0) {
                equation += ` - (${A[i][j]})x_${j+1}^{(k+1)}`;
            }
        }
        
        // Add terms for variables after current one (use old values)
        for (let j = i + 1; j < n; j++) {
            if (A[i][j] !== 0) {
                equation += ` - (${A[i][j]})x_${j+1}^{(k)}`;
            }
        }
        
        equation += ' \\right)';
        
        // Simplified form
        let simplifiedEquation = `x_${i+1}^{(k+1)} = \\frac{${b[i]}`;
        
        for (let j = 0; j < n; j++) {
            if (j !== i && A[i][j] !== 0) {
                const superscript = j < i ? '^{(k+1)}' : '^{(k)}';
                simplifiedEquation += ` - ${A[i][j]}x_${j+1}${superscript}`;
            }
        }
        
        simplifiedEquation += `}{${A[i][i]}}`;
        
        iterationEquationsStr += `$$${equation}$$<br>`;
        iterationEquationsStr += `Simplified: $$${simplifiedEquation}$$<br><br>`;
    }
    
    steps.push({
        title: 'Step 3: Iteration Equations',
        content: iterationEquationsStr
    });
    
    let iteration = 0;
    let converged = false;
    
    while (iteration < maxIterations && !converged) {
        const xOld = [...x];
        let maxError = 0;
        
        let iterationContent = `Iteration ${iteration}:<br>`;
        
        for (let i = 0; i < n; i++) {
            let sum = 0;
            let calculation = `x_${i+1}^{(${iteration+1})} = \\frac{1}{${A[i][i]}} \\left( ${b[i]}`;
            
            for (let j = 0; j < n; j++) {
                if (i !== j) {
                    sum += A[i][j] * x[j];
                    calculation += ` - (${A[i][j]})(${x[j].toFixed(6)})`;
                }
            }
            
            x[i] = (b[i] - sum) / A[i][i];
            calculation += ` \\right) = ${x[i].toFixed(6)}`;
            
            const error = Math.abs(x[i] - xOld[i]);
            maxError = Math.max(maxError, error);
            
            iterationContent += `$${calculation}$<br>`;
        }
        
        iterationContent += `Current solution: $x^{(${iteration+1})} = [${x.map(val => val.toFixed(6)).join(', ')}]^T$<br>`;
        iterationContent += `Maximum error: ${maxError.toFixed(8)}`;
        
        iterations.push({
            iteration: iteration,
            x: [...x],
            error: maxError
        });
        
        steps.push({
            title: `Step ${iteration + 4}: Iteration ${iteration}`,
            content: iterationContent
        });
        
        if (maxError < tolerance) {
            converged = true;
            steps.push({
                title: 'Convergence',
                content: `Convergence achieved! Maximum error ${maxError.toFixed(8)} < ${tolerance}`
            });
        }
        
        iteration++;
    }
    
    if (!converged) {
        steps.push({
            title: 'Warning',
            content: `Maximum iterations (${maxIterations}) reached without convergence.`
        });
    }
    
    return {
        solution: x,
        iterations: iterations,
        converged: converged,
        steps: steps
    };
}

function displayGaussSeidelSolution(A, b, n, tolerance, result) {
    const container = document.getElementById('gauss-solution');
    
    // Create iterations table
    const tableHTML = `
        <table class="iteration-table">
            <thead>
                <tr>
                    <th>Iteration</th>
                    ${Array.from({length: n}, (_, i) => `<th>x₍${i+1}₎</th>`).join('')}
                    <th>Max Error</th>
                </tr>
            </thead>
            <tbody>
                ${result.iterations.map(iter => `
                    <tr>
                        <td>${iter.iteration}</td>
                        ${iter.x.map(val => `<td>${val.toFixed(6)}</td>`).join('')}
                        <td>${iter.error.toFixed(8)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = `
        <h3>Solution Steps</h3>
        ${result.steps.map(step => `
            <div class="step">
                <h4>${step.title}</h4>
                <div class="step-content">${step.content}</div>
            </div>
        `).join('')}
        
        <div class="step">
            <h4>Iteration Table</h4>
            <div class="step-content">${tableHTML}</div>
        </div>
        
        <div class="result-highlight">
            <h4>Final Solution</h4>
            <div class="result-value">
                ${result.solution.map((val, i) => `x₍${i+1}₎ = ${val.toFixed(6)}`).join('<br>')}
            </div>
            <p>Iterations: ${result.iterations.length}</p>
        </div>
    `;
    
    // Render MathJax
    renderMathJax(container);
}

// NUMERICAL INTEGRATION
function calculateIntegration() {
    try {
        const method = document.getElementById('integration-method').value;
        const functionExpr = document.getElementById('integration-function').value.trim();
        const a = parseFloat(document.getElementById('integration-lower').value);
        const b = parseFloat(document.getElementById('integration-upper').value);
        const n = parseInt(document.getElementById('integration-intervals').value);
        
        if (!functionExpr) {
            throw new Error('Please enter a function');
        }
        
        if (isNaN(a) || isNaN(b) || isNaN(n)) {
            throw new Error('Please enter valid numerical values');
        }
        
        if (a >= b) {
            throw new Error('Lower limit must be less than upper limit');
        }
        
        if (n <= 0) {
            throw new Error('Number of intervals must be positive');
        }
        
        if (method === 'simpson13' && n % 2 !== 0) {
            throw new Error('For Simpson\'s 1/3 rule, number of intervals must be even');
        }
        
        let result;
        if (method === 'trapezoidal') {
            result = trapezoidalRule(functionExpr, a, b, n);
        } else {
            result = simpson13Rule(functionExpr, a, b, n);
        }
        
        displayIntegrationSolution(method, functionExpr, a, b, n, result);
        
    } catch (error) {
        displayError('integration-solution', error.message);
    }
}

function trapezoidalRule(functionExpr, a, b, n) {
    const h = (b - a) / n;
    const steps = [];
    
    // Step 1: Show the formula
    steps.push({
        title: 'Step 1: Trapezoidal Rule Formula',
        content: `
        The Trapezoidal Rule approximates the integral using:
        $$\\int_a^b f(x) dx \\approx \\frac{h}{2} \\left[ f(x_0) + 2\\sum_{i=1}^{n-1} f(x_i) + f(x_n) \\right]$$
        where $h = \\frac{b-a}{n} = \\frac{${b}-${a}}{${n}} = ${h}$
        `
    });
    
    // Step 2: Show the intervals
    steps.push({
        title: 'Step 2: Interval Division',
        content: `
        Interval [${a}, ${b}] is divided into ${n} equal subintervals of width h = ${h}<br>
        Points: $x_i = a + ih$ for $i = 0, 1, 2, ..., ${n}$
        `
    });
    
    // Step 3: Calculate function values
    const points = [];
    let valuesStr = 'Function values at each point:<br>';
    
    for (let i = 0; i <= n; i++) {
        const x = a + i * h;
        const fx = evaluateExpression(functionExpr, x);
        points.push({ x, fx });
        valuesStr += `$f(x_${i}) = f(${x.toFixed(4)}) = ${fx.toFixed(6)}$<br>`;
    }
    
    steps.push({
        title: 'Step 3: Function Values',
        content: valuesStr
    });
    
    // Step 4: Apply the formula
    let sum = points[0].fx + points[n].fx;
    let calculation = `I \\approx \\frac{${h}}{2} \\left[ ${points[0].fx.toFixed(6)} + 2(`;
    
    for (let i = 1; i < n; i++) {
        sum += 2 * points[i].fx;
        calculation += `${points[i].fx.toFixed(6)}`;
        if (i < n - 1) calculation += ' + ';
    }
    
    calculation += `) + ${points[n].fx.toFixed(6)} \\right]`;
    
    const result = (h / 2) * sum;
    calculation += ` = ${result.toFixed(8)}`;
    
    steps.push({
        title: 'Step 4: Apply Trapezoidal Rule',
        content: `$$${calculation}$$`
    });
    
    return { value: result, steps, points };
}

function simpson13Rule(functionExpr, a, b, n) {
    const h = (b - a) / n;
    const steps = [];
    
    // Step 1: Show the formula
    steps.push({
        title: 'Step 1: Simpson\'s 1/3 Rule Formula',
        content: `
        Simpson's 1/3 Rule approximates the integral using:
        $$\\int_a^b f(x) dx \\approx \\frac{h}{3} \\left[ f(x_0) + 4\\sum_{\\text{odd } i} f(x_i) + 2\\sum_{\\text{even } i} f(x_i) + f(x_n) \\right]$$
        where $h = \\frac{b-a}{n} = \\frac{${b}-${a}}{${n}} = ${h}$
        `
    });
    
    // Step 2: Show the intervals
    steps.push({
        title: 'Step 2: Interval Division',
        content: `
        Interval [${a}, ${b}] is divided into ${n} equal subintervals of width h = ${h}<br>
        Points: $x_i = a + ih$ for $i = 0, 1, 2, ..., ${n}$<br>
        Note: n = ${n} is even, as required for Simpson's 1/3 rule.
        `
    });
    
    // Step 3: Calculate function values
    const points = [];
    let valuesStr = 'Function values at each point:<br>';
    
    for (let i = 0; i <= n; i++) {
        const x = a + i * h;
        const fx = evaluateExpression(functionExpr, x);
        points.push({ x, fx });
        valuesStr += `$f(x_${i}) = f(${x.toFixed(4)}) = ${fx.toFixed(6)}$<br>`;
    }
    
    steps.push({
        title: 'Step 3: Function Values',
        content: valuesStr
    });
    
    // Step 4: Apply the formula
    let sum = points[0].fx + points[n].fx;
    let calculation = `I \\approx \\frac{${h}}{3} \\left[ ${points[0].fx.toFixed(6)} + 4(`;
    
    // Add odd terms
    for (let i = 1; i < n; i += 2) {
        sum += 4 * points[i].fx;
        calculation += `${points[i].fx.toFixed(6)}`;
        if (i < n - 2) calculation += ' + ';
    }
    
    calculation += ') + 2(';
    
    // Add even terms
    let hasEvenTerms = false;
    for (let i = 2; i < n; i += 2) {
        sum += 2 * points[i].fx;
        if (hasEvenTerms) calculation += ' + ';
        calculation += `${points[i].fx.toFixed(6)}`;
        hasEvenTerms = true;
    }
    
    if (!hasEvenTerms) calculation += '0';
    
    calculation += `) + ${points[n].fx.toFixed(6)} \\right]`;
    
    const result = (h / 3) * sum;
    calculation += ` = ${result.toFixed(8)}`;
    
    steps.push({
        title: 'Step 4: Apply Simpson\'s 1/3 Rule',
        content: `$$${calculation}$$`
    });
    
    return { value: result, steps, points };
}

function displayIntegrationSolution(method, functionExpr, a, b, n, result) {
    const container = document.getElementById('integration-solution');
    
    const methodName = method === 'trapezoidal' ? 'Trapezoidal Rule' : 'Simpson\'s 1/3 Rule';
    
    // Create points table
    const tableHTML = `
        <table class="iteration-table">
            <thead>
                <tr>
                    <th>i</th>
                    <th>xᵢ</th>
                    <th>f(xᵢ)</th>
                    <th>Coefficient</th>
                </tr>
            </thead>
            <tbody>
                ${result.points.map((point, i) => {
                    let coefficient = 1;
                    if (method === 'trapezoidal') {
                        coefficient = (i === 0 || i === n) ? 1 : 2;
                    } else { // simpson13
                        if (i === 0 || i === n) coefficient = 1;
                        else if (i % 2 === 1) coefficient = 4;
                        else coefficient = 2;
                    }
                    
                    return `
                        <tr>
                            <td>${i}</td>
                            <td>${point.x.toFixed(4)}</td>
                            <td>${point.fx.toFixed(6)}</td>
                            <td>${coefficient}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = `
        <h3>Solution Steps - ${methodName}</h3>
        ${result.steps.map(step => `
            <div class="step">
                <h4>${step.title}</h4>
                <div class="step-content">${step.content}</div>
            </div>
        `).join('')}
        
        <div class="step">
            <h4>Calculation Table</h4>
            <div class="step-content">${tableHTML}</div>
        </div>
        
        <div class="result-highlight">
            <h4>Final Result</h4>
            <div class="result-value">∫[${a}, ${b}] ${functionExpr} dx ≈ ${result.value.toFixed(8)}</div>
            <p>Method: ${methodName} | Intervals: ${n}</p>
        </div>
    `;
    
    // Render MathJax
    renderMathJax(container);
}

// Error display function
function displayError(containerId, message) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
        <div class="error-message">
            <strong>Error:</strong> ${message}
        </div>
    `;
}
