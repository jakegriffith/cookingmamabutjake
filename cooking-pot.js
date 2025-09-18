// Cooking Pot Animation for Cooking Jake
// p5.js sketch with realistic pot, stirring animation, and ingredient drops

let pot;
let stirrer;
let ingredients = [];
let bubbles = [];
let stirAngle = 0;
let potColor, rimColor, handleColor, stirrerColor;

function setup() {
  let canvas = createCanvas(120, 120);
  canvas.parent('p5-cooking-pot');
  
  // Warm, cartoonish Cooking Mama colors
  potColor = color(180, 140, 100);      // Warm brown pot
  rimColor = color(160, 120, 80);       // Darker rim
  handleColor = color(140, 100, 60);    // Handle color
  stirrerColor = color(139, 69, 19);    // Wooden spoon color
  
  // Initialize pot object (scaled for smaller canvas)
  pot = {
    x: width / 2,
    y: height / 2,
    outerRadius: 50,
    innerRadius: 40,
    rimWidth: 8,
    handleLength: 16,
    handleWidth: 5
  };
  
  // Initialize stirrer object (scaled for smaller canvas)
  stirrer = {
    x: pot.x,
    y: pot.y,
    radius: 30,
    length: 32,
    width: 3,
    speed: 0.03
  };
}

function draw() {
  background(255, 248, 240); // Warm cream background
  
  // Draw pot shadow
  drawPotShadow();
  
  // Draw pot
  drawPot();
  
  // Update and draw stirring animation
  updateStirrer();
  drawStirrer();
  
  // Update and draw ingredients
  updateIngredients();
  drawIngredients();
  
  // Update and draw bubbles
  updateBubbles();
  drawBubbles();
  
  // Add occasional bubbles for liveliness
  if (random() < 0.02) {
    addBubble();
  }
}

function drawPotShadow() {
  // Soft shadow under the pot
  fill(0, 0, 0, 30);
  noStroke();
  ellipse(pot.x + 5, pot.y + 5, pot.outerRadius * 2.2, pot.outerRadius * 1.8);
}

function drawPot() {
  push();
  translate(pot.x, pot.y);
  
  // Pot outer rim (3D effect)
  fill(rimColor);
  stroke(120, 80, 40);
  strokeWeight(2);
  ellipse(0, 0, pot.outerRadius * 2, pot.outerRadius * 2);
  
  // Pot inner area (cooking surface)
  fill(255, 235, 200); // Light cream cooking surface
  stroke(200, 180, 140);
  strokeWeight(1);
  ellipse(0, 0, pot.innerRadius * 2, pot.innerRadius * 2);
  
  // Pot handles (left and right)
  drawHandle(-pot.outerRadius - 10, 0);
  drawHandle(pot.outerRadius + 10, 0);
  
  // Inner rim highlight
  noFill();
  stroke(220, 200, 160);
  strokeWeight(2);
  ellipse(0, 0, pot.innerRadius * 2 - 10, pot.innerRadius * 2 - 10);
  
  pop();
}

function drawHandle(x, y) {
  push();
  translate(x, y);
  
  // Handle shadow
  fill(0, 0, 0, 40);
  noStroke();
  ellipse(2, 2, pot.handleLength, pot.handleWidth);
  
  // Handle body
  fill(handleColor);
  stroke(100, 60, 20);
  strokeWeight(1);
  ellipse(0, 0, pot.handleLength, pot.handleWidth);
  
  // Handle highlight
  stroke(200, 160, 120);
  strokeWeight(1);
  line(-pot.handleLength/3, -2, pot.handleLength/3, -2);
  
  pop();
}

function updateStirrer() {
  stirAngle += stirrer.speed;
  stirrer.x = pot.x + cos(stirAngle) * 30;
  stirrer.y = pot.y + sin(stirAngle) * 30;
}

function drawStirrer() {
  push();
  translate(stirrer.x, stirrer.y);
  rotate(stirAngle + PI/2);
  
  // Stirrer shadow
  fill(0, 0, 0, 30);
  noStroke();
  ellipse(2, 2, stirrer.width + 2, stirrer.length + 2);
  
  // Stirrer handle
  fill(stirrerColor);
  stroke(100, 40, 0);
  strokeWeight(1);
  rect(-stirrer.width/2, -stirrer.length/2, stirrer.width, stirrer.length, 4);
  
  // Stirrer spoon end
  fill(160, 80, 20);
  ellipse(0, stirrer.length/2 - 10, stirrer.width + 4, 20);
  
  // Wood grain effect
  stroke(120, 50, 10);
  strokeWeight(0.5);
  for (let i = -stirrer.length/3; i < stirrer.length/3; i += 8) {
    line(-stirrer.width/4, i, stirrer.width/4, i);
  }
  
  pop();
}

// Function to add ingredient animation (called from main game)
function addIngredientParticles(ingredientName, color1, color2) {
  let numParticles = random(8, 15);
  
  for (let i = 0; i < numParticles; i++) {
    ingredients.push({
      x: random(width * 0.2, width * 0.8),
      y: -20,
      targetX: pot.x + random(-pot.innerRadius + 20, pot.innerRadius - 20),
      targetY: pot.y + random(-pot.innerRadius + 20, pot.innerRadius - 20),
      vx: 0,
      vy: 0,
      size: random(4, 12),
      color: lerpColor(color1 || color(255, 100, 100), color2 || color(255, 200, 100), random()),
      life: 255,
      fadeRate: random(1, 3),
      bounceCount: 0,
      settled: false,
      rotation: random(TWO_PI),
      rotationSpeed: random(-0.1, 0.1)
    });
  }
}

// Predefined ingredient colors for common ingredients
function addIngredientByName(name) {
  let colors = getIngredientColors(name);
  addIngredientParticles(name, colors.primary, colors.secondary);
}

function getIngredientColors(ingredientName) {
  const colorMap = {
    'tomato': { primary: color(255, 99, 71), secondary: color(255, 160, 122) },
    'onion': { primary: color(255, 248, 220), secondary: color(255, 228, 181) },
    'carrot': { primary: color(255, 140, 0), secondary: color(255, 165, 0) },
    'herbs': { primary: color(34, 139, 34), secondary: color(124, 252, 0) },
    'spice': { primary: color(160, 82, 45), secondary: color(210, 180, 140) },
    'salt': { primary: color(248, 248, 255), secondary: color(230, 230, 250) },
    'default': { primary: color(255, 182, 193), secondary: color(255, 218, 185) }
  };
  
  return colorMap[ingredientName.toLowerCase()] || colorMap['default'];
}

function updateIngredients() {
  for (let i = ingredients.length - 1; i >= 0; i--) {
    let ingredient = ingredients[i];
    
    if (!ingredient.settled) {
      // Physics for falling and settling
      let dx = ingredient.targetX - ingredient.x;
      let dy = ingredient.targetY - ingredient.y;
      
      ingredient.vx += dx * 0.01;
      ingredient.vy += dy * 0.01 + 0.3; // gravity
      
      ingredient.vx *= 0.98; // air resistance
      ingredient.vy *= 0.98;
      
      ingredient.x += ingredient.vx;
      ingredient.y += ingredient.vy;
      
      // Check if ingredient reached the pot
      let distToPot = dist(ingredient.x, ingredient.y, pot.x, pot.y);
      if (distToPot < pot.innerRadius - 10 && ingredient.y > pot.y - 20) {
        ingredient.bounceCount++;
        if (ingredient.bounceCount > 2) {
          ingredient.settled = true;
          ingredient.vy = 0;
          ingredient.vx = 0;
        } else {
          ingredient.vy *= -0.3; // bounce
          ingredient.vx *= 0.7;
        }
      }
    }
    
    // Rotation
    ingredient.rotation += ingredient.rotationSpeed;
    
    // Fade out over time
    ingredient.life -= ingredient.fadeRate;
    
    // Remove dead ingredients
    if (ingredient.life <= 0) {
      ingredients.splice(i, 1);
    }
  }
}

function drawIngredients() {
  for (let ingredient of ingredients) {
    push();
    translate(ingredient.x, ingredient.y);
    rotate(ingredient.rotation);
    
    // Only draw if inside pot or still falling
    let distToPot = dist(ingredient.x, ingredient.y, pot.x, pot.y);
    if (distToPot < pot.innerRadius + 20) {
      // Ingredient shadow
      fill(0, 0, 0, 20);
      noStroke();
      ellipse(1, 1, ingredient.size + 2, ingredient.size + 2);
      
      // Ingredient body
      fill(red(ingredient.color), green(ingredient.color), blue(ingredient.color), ingredient.life);
      stroke(0, 0, 0, ingredient.life * 0.3);
      strokeWeight(0.5);
      ellipse(0, 0, ingredient.size, ingredient.size);
      
      // Ingredient highlight
      fill(255, 255, 255, ingredient.life * 0.4);
      noStroke();
      ellipse(-ingredient.size * 0.2, -ingredient.size * 0.2, ingredient.size * 0.3, ingredient.size * 0.3);
    }
    
    pop();
  }
}

function addBubble() {
  bubbles.push({
    x: pot.x + random(-pot.innerRadius + 30, pot.innerRadius - 30),
    y: pot.y + random(-pot.innerRadius + 30, pot.innerRadius - 30),
    size: random(3, 8),
    life: 255,
    fadeRate: random(2, 4),
    vy: random(-0.5, -1.5)
  });
}

function updateBubbles() {
  for (let i = bubbles.length - 1; i >= 0; i--) {
    let bubble = bubbles[i];
    
    bubble.y += bubble.vy;
    bubble.life -= bubble.fadeRate;
    bubble.size += 0.1;
    
    if (bubble.life <= 0) {
      bubbles.splice(i, 1);
    }
  }
}

function drawBubbles() {
  for (let bubble of bubbles) {
    push();
    
    // Only draw bubbles inside the pot
    let distToPot = dist(bubble.x, bubble.y, pot.x, pot.y);
    if (distToPot < pot.innerRadius - 10) {
      fill(255, 255, 255, bubble.life * 0.6);
      stroke(200, 200, 255, bubble.life * 0.8);
      strokeWeight(0.5);
      ellipse(bubble.x, bubble.y, bubble.size, bubble.size);
      
      // Bubble highlight
      fill(255, 255, 255, bubble.life * 0.9);
      noStroke();
      ellipse(bubble.x - bubble.size * 0.2, bubble.y - bubble.size * 0.2, bubble.size * 0.3, bubble.size * 0.3);
    }
    
    pop();
  }
}

// Integration functions for the main game
function addRandomIngredient() {
  const ingredients = ['tomato', 'onion', 'carrot', 'herbs', 'spice', 'salt'];
  const randomIngredient = ingredients[Math.floor(Math.random() * ingredients.length)];
  addIngredientByName(randomIngredient);
}

// Function to be called from main game when user answers correctly
function onIngredientAdded(ingredientText) {
  // Parse ingredient text to determine color
  let ingredientType = 'default';
  
  if (ingredientText.toLowerCase().includes('tomato') || ingredientText.toLowerCase().includes('red')) {
    ingredientType = 'tomato';
  } else if (ingredientText.toLowerCase().includes('onion') || ingredientText.toLowerCase().includes('white')) {
    ingredientType = 'onion';
  } else if (ingredientText.toLowerCase().includes('carrot') || ingredientText.toLowerCase().includes('orange')) {
    ingredientType = 'carrot';
  } else if (ingredientText.toLowerCase().includes('herb') || ingredientText.toLowerCase().includes('green')) {
    ingredientType = 'herbs';
  } else if (ingredientText.toLowerCase().includes('spice') || ingredientText.toLowerCase().includes('brown')) {
    ingredientType = 'spice';
  }
  
  addIngredientByName(ingredientType);
}

// No manual interaction - ingredients are added automatically by the game
