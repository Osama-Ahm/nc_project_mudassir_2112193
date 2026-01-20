# Numerical Computing Calculator

A comprehensive web-based calculator for numerical computing methods with step-by-step solutions. This project was developed for a Numerical Computing course and provides interactive implementations of four key numerical methods.

## Features

### 1. Lagrange Interpolation
- Interactive input for data points
- Step-by-step calculation of Lagrange basis polynomials
- Complete mathematical derivation shown
- Supports 2-10 data points

### 2. Newton's Method
- Root finding for nonlinear equations
- Requires function and its derivative
- Iteration table with convergence tracking
- Customizable tolerance and maximum iterations

### 3. Gauss-Seidel Method
- Iterative solution for systems of linear equations
- Dynamic matrix input (2×2 to 6×6)
- Convergence analysis with error tracking
- Diagonal dominance checking

### 4. Numerical Integration
- **Trapezoidal Rule**: Basic numerical integration
- **Simpson's 1/3 Rule**: More accurate integration (requires even intervals)
- Step-by-step calculations with coefficient tables
- Support for various mathematical functions

## Technologies Used

- **HTML5**: Structure and semantic markup
- **CSS3**: Modern styling with gradients and animations
- **JavaScript (ES6+)**: Core computational logic
- **MathJax**: Mathematical notation rendering
- **Google Fonts**: Typography (Inter font family)

## Mathematical Functions Supported

The calculator supports standard mathematical functions including:
- Basic arithmetic: `+`, `-`, `*`, `/`, `^` (power)
- Trigonometric: `sin(x)`, `cos(x)`, `tan(x)`
- Logarithmic: `ln(x)`, `log(x)`
- Exponential: `exp(x)`
- Square root: `sqrt(x)`
- Constants: `pi`, `e`

## Project Structure

```
NC_Project/
├── index.html          # Main HTML structure
├── styles.css          # CSS styling and responsive design
├── script.js           # JavaScript implementation of numerical methods
├── README.md           # Project documentation
└── .github/
    └── copilot-instructions.md  # Development guidelines
```

## How to Use

1. **Setup**: Open `index.html` in a modern web browser
2. **Method Selection**: Click on any of the four method buttons in the navigation
3. **Input Data**: 
   - Fill in the required parameters for your selected method
   - Use the "Generate" buttons for dynamic input creation
4. **Calculate**: Click the "Calculate" button to see step-by-step solutions
5. **Review Results**: Examine the detailed mathematical steps and final answers

## Method-Specific Instructions

### Lagrange Interpolation
1. Set the number of data points (2-10)
2. Click "Generate Inputs" to create input fields
3. Enter x and y coordinates for each point
4. Enter the x value you want to interpolate
5. Click "Calculate" for the complete solution

### Newton's Method
1. Enter the function f(x) using standard notation
2. Enter the derivative f'(x)
3. Provide an initial guess x₀
4. Set tolerance and maximum iterations
5. Click "Calculate" to see convergence steps

### Gauss-Seidel Method
1. Choose matrix size (2×2 to 6×6)
2. Click "Generate Matrix" to create input fields
3. Fill in coefficient matrix A and constants vector b
4. Set convergence parameters
5. Click "Calculate" for iterative solution

### Numerical Integration
1. Select integration method (Trapezoidal or Simpson's 1/3)
2. Enter the function to integrate
3. Set integration limits (a, b)
4. Choose number of intervals
5. Click "Calculate" for numerical approximation

## Educational Value

This calculator is designed as a learning tool that:
- Shows complete mathematical derivations
- Provides step-by-step calculations
- Displays intermediate results and error analysis
- Uses proper mathematical notation via MathJax
- Includes convergence criteria and warnings

## Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Development Notes

- Responsive design for mobile and desktop use
- Input validation and error handling
- Mathematical expression parsing and evaluation
- MathJax integration for LaTeX rendering
- Clean, modern UI with intuitive navigation

## Future Enhancements

Potential additions could include:
- More numerical methods (Runge-Kutta, Bisection, etc.)
- Graphical visualizations
- Export functionality for results
- More advanced function parsing
- Comparison between different methods

## Author

Student Project for Numerical Computing Course  
SZABIST University  
September 2025

## License

This project is created for educational purposes as part of a university course assignment.
