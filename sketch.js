
const PURPLE = [25, 10, 45];
const GOLD = [223, 190, 122];
const CREAM = [245, 227, 193];

const AUTO_TIME = 60 * 1000;

const names = [
  'beauty', 'destiny', 'door', 'earth',
  'eye', 'moon', 'nature', 'saturn',
  'snake', 'star', 'sun', 'venus'
];

const meanings = {
  beauty: 'Notice the beauty in what is becoming.',
  destiny: 'Your choices help shape the path ahead.',
  door: 'An unexpected opening is possible.',
  earth: 'Return to what makes you feel grounded.',
  eye: 'Trust yourself to notice what matters.',
  moon: 'Not every mystery needs an answer today.',
  nature: 'Allow yourself room to grow.',
  saturn: 'Patience can become your strength.',
  snake: 'Release what you have outgrown.',
  star: 'Follow the quiet light of hope.',
  sun: 'Make space for warmth and clarity.',
  venus: 'Choose tenderness without losing yourself.'
};

const roles = ['THE ROOT', 'THE MIRROR', 'THE HORIZON'];

let images = {};
let stars = [];
let placedStars = [];
let buttons = [];

let chapter = 0;
let revealed = false;
let intention = '';
let chosen = [];
let hand = [];
let nextTime = 0;


// canvas

function isMobile() {
  return width < 800;
}

function canvasHeight(w = min(windowWidth - 20, 1100)) {
  if (w < 800) {
    return chapter === 5 ? 1390 : 1030;
  }
  return chapter === 5 ? 1010 : 865;
}

function frameBox() {
  return {
    x: 15,
    y: 120,
    w: width - 30,
    h: isMobile() ? 420 : 455
  };
}

function picking() {
  return chapter === 1 ||
    ((chapter === 3 || chapter === 4) && !revealed);
}


// setup and pngs

async function setup() {

  const canvas = createCanvas(
    min(windowWidth - 20, 1100),
    canvasHeight()
  );

  canvas.style('display', 'block');
  canvas.style('margin', 'auto');

  document.body.style.margin = '0';
  document.body.style.background = `rgb(${PURPLE})`;

  textFont('Georgia');

  // Load images directly from the same folder
  for (const name of names) {
    try {
      images[name] = await loadImage(name + '.png');
    } catch (error) {
      console.warn('Could not load ' + name + '.png', error);
    }
  }

  // Background stars
  for (let i = 0; i < 125; i++) {
    stars.push({
      x: random(),
      y: random(),
      phase: random(TWO_PI)
    });
  }
}


// drawing rooms

function draw() {

  if (nextTime && Date.now() >= nextTime) {
    nextChapter();
  }

  if (height !== canvasHeight()) {
    resizeCanvas(width, canvasHeight());
  }

  background(...PURPLE);

  buttons = [];

  drawHeader();

  const f = frameBox();

  drawSky(f);
  drawCards(f);
  drawPanel(f);
}


// the header

function drawHeader() {

  noStroke();
  fill(...GOLD);
  textAlign(LEFT);

  textSize(11);
  text('AN ORACLE OF CHANCE', 22, 27);

  textSize(isMobile() ? 22 : 30);
  text('THE CELESTIAL ARCHIVE', 22, 64);

  textAlign(RIGHT);
  textSize(10);
  text('A GENERATIVE RITUAL', width - 22, 87);


  const gap = 5;
  const w = (width - 40 - gap * 5) / 6;

  for (let i = 0; i < 6; i++) {
    fill(...GOLD, i <= chapter ? 230 : 55);
    rect(20 + i * (w + gap), 101, w, 2);
  }
}


// sky

function drawSky(f) {

  noFill();
  stroke(...GOLD, 170);
  strokeWeight(1);
  rect(f.x, f.y, f.w, f.h);

  const t = frameCount * 0.003;

 //stars
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(
    f.x + 1,
    f.y + 1,
    f.w - 2,
    f.h - 2
  );
  drawingContext.clip();

  // moving golden ellipses
  push();
  translate(width / 2, f.y + f.h / 2);

  for (let i = 0; i < 3; i++) {
    push();

    rotate(i * 0.4 + t * (i % 2 ? 1 : -1));

    noFill();
    stroke(...GOLD, 42);

    ellipse(
      0, 0,
      min(f.w - 25, 450 + i * 90),
      f.h * (0.5 + i * 0.18)
    );

    pop();
  }

  pop();

  // twinkling stars in th ebackgroung
  noStroke();

  for (const s of stars) {
    fill(...CREAM, 65 + 85 * sin(t + s.phase));

    circle(
      f.x + s.x * f.w,
      f.y + s.y * f.h,
      2
    );
  }

  // drawing stars
  drawPlacedStars(f);

  drawingContext.restore();

  noStroke();
  fill(...GOLD);
  textAlign(CENTER);
  textSize(11);

  text(
    '✧  AS ABOVE, SO WITHIN  ✧',
    width / 2,
    f.y + f.h - 21
  );
}


// leave a star

function drawPlacedStars(f) {

  for (let i = 0; i < placedStars.length; i++) {

    const s = placedStars[i];

    const x = f.x + s.x * f.w;
    const y = f.y + s.y * f.h;

    if (i > 0) {
      const p = placedStars[i - 1];

      stroke(...GOLD, 85);
      strokeWeight(1.2);

      line(
        f.x + p.x * f.w,
        f.y + p.y * f.h,
        x, y
      );
    }

    // Golden glow
    noStroke();

    fill(...GOLD, 12);
    circle(x, y, 30);

    fill(...GOLD, 24);
    circle(x, y, 17);

    // Rotating star
    push();
    translate(x, y);

    rotate(frameCount * 0.0023 + s.phase);

    fill(...GOLD);
    noStroke();

    beginShape();

    for (let k = 0; k < 8; k++) {

      const angle = k * PI / 4 - HALF_PI;
      const r = k % 2 === 0 ? 7 : 1.1;

      vertex(
        cos(angle) * r,
        sin(angle) * r
      );
    }

    endShape(CLOSE);
    pop();
  }
}

function leaveStar(
  x = random(0.21, 0.79),
  y = random(0.19, 0.82)
) {

  if (chapter === 0) return;

  // Maximum 13 stars
  if (placedStars.length >= 13) {
    placedStars.shift();
  }

  placedStars.push({
    x: x,
    y: y,
    phase: random(TWO_PI)
  });
}


// card outlines

function drawCards(f) {

  const cards = chapter === 0
    ? [null, null, null]
    : picking()
      ? hand
      : chosen;

  const gap = 15;

  const w = min(
    172,
    (f.w - 65 - gap * (cards.length - 1)) / cards.length
  );

  const h = w * 1149 / 834;

  const left =
    (width - (cards.length * w + gap * (cards.length - 1))) / 2;

  const top = f.y + (f.h - h) / 2 - 10;

  cards.forEach((name, i) => {

    const x = left + i * (w + gap);

    if (chapter === 0 || picking()) {

      // hidden card?
      fill(...PURPLE);
      stroke(...GOLD);
      strokeWeight(1);

      rect(x, top, w, h);
      rect(x + 8, top + 8, w - 16, h - 16);

      noStroke();
      fill(...GOLD);

      textAlign(CENTER);
      textSize(38);

      text('✧', x + w / 2, top + h / 2 + 12);

      if (picking()) {
        buttons.push({
          x, y: top, w, h,
          run: () => pickCard(name)
        });
      }

    } else {

    
      const img = images[name];

      if (img && img.width > 1) {
        image(img, x, top, w, h);
      }

      noFill();
      stroke(...GOLD);
      rect(x, top, w, h);

      noStroke();
      fill(...CREAM);
      textAlign(CENTER);
      textSize(11);

      text(
        roles[i],
        x + w / 2,
        top + h + 20
      );
    }
  });
}


// chapters and the texts

function chapterText() {

  if (chapter === 0) return [
    'I. THE INVITATION',
    'A question without an answer.',
    'Choose what you are carrying into the night.'
  ];

  if (chapter === 1) return [
    'II. THE ALIGNMENT',
    'Choose your first card.',
    'Three hidden cards. One belongs to you.'
  ];

  if (chapter === 2) return [
    'III. THE ROOT',
    chosen[0].toUpperCase() + ' was waiting.',
    meanings[chosen[0]]
  ];

  if (chapter === 3 && !revealed) return [
    'IV. THE MIRROR',
    'What is asking to be seen?',
    'Choose your second card.'
  ];

  if (chapter === 3) return [
    'IV. THE MIRROR',
    chosen[1].toUpperCase() + ' appears.',
    meanings[chosen[1]]
  ];

  if (chapter === 4 && !revealed) return [
    'V. THE HORIZON',
    'A future not yet written.',
    'Choose your final card.'
  ];

  if (chapter === 4) return [
    'V. THE HORIZON',
    chosen[2].toUpperCase() + ' appears.',
    meanings[chosen[2]]
  ];

  return [
    'VI. THE CONSTELLATION',
    'Three signs. One unfolding story.',
    'Your ' + intention.toLowerCase() + ' reading is complete.'
  ];
}


// lower pannel buttons

function drawPanel(f) {

  const mobile = isMobile();
  const y = f.y + f.h + 38;
  const left = 24;

  const textW = mobile
    ? width - 48
    : width - 435;

  const [label, title, message] = chapterText();

  noStroke();
  fill(...GOLD);
  textAlign(LEFT);
  textSize(11);

  text(label, left, y);

  // title
  const titleEnd = wrappedText(
    title,
    left,
    y + 48,
    textW,
    mobile ? 29 : 34,
    mobile ? 36 : 42
  );

  // description
  const messageEnd = wrappedText(
    message,
    left,
    titleEnd + 29,
    textW,
    15,
    23
  );

  // positions of the buttons
  const x = mobile ? left : width - 373;

  const buttonW = mobile
    ? (width - 58) / 2
    : 168;

  const buttonY = mobile
    ? max(y + 178, messageEnd + 30)
    : y + 4;

  if (chapter === 0) {

    button(
      '♡ LOVE',
      x, buttonY, buttonW, 48,
      () => start('LOVE')
    );

    button(
      '◇ CHANGE',
      x + buttonW + 10, buttonY, buttonW, 48,
      () => start('CHANGE')
    );

    button(
      '☾ MYSTERY',
      x, buttonY + 58, buttonW, 48,
      () => start('MYSTERY')
    );

    button(
      '✧ HOPE',
      x + buttonW + 10, buttonY + 58, buttonW, 48,
      () => start('HOPE')
    );

  } else {

    // next Chapter  and save This Sky
    if (chapter === 5) {

      button(
        '↓ SAVE THIS SKY',
        x, buttonY, buttonW, 48,
        () => saveCanvas('my-tarot-reading', 'png'),
        true
      );

    } else {

      button(
        'NEXT CHAPTER →',
        x, buttonY, buttonW, 48,
        nextChapter,
        true
      );
    }

    // leave a Star
    button(
      '✦ LEAVE A STAR',
      x + buttonW + 10,
      buttonY,
      buttonW,
      48,
      leaveStar
    );

    // begin again
    button(
      '↺ BEGIN AGAIN',
      x,
      buttonY + 58,
      buttonW * 2 + 10,
      44,
      restart
    );
  }

  // countdown
  fill(...GOLD);
  noStroke();
  textAlign(LEFT);
  textSize(11);

  const seconds = max(
    0,
    ceil((nextTime - Date.now()) / 1000)
  );

  const hint = nextTime
    ? `Next chapter in ${seconds}s`
    : picking()
      ? 'Choose a card, or let the archive choose.'
      : chapter === 5
        ? 'Your constellation is complete.'
        : 'Take your time';

  text(
    hint,
    x,
    buttonY + 127,
    mobile ? width - 48 : 348,
    40
  );

  if (chapter === 5) {
    drawFinalReading(
      mobile ? buttonY + 178 : y + 190
    );
  }
}


// final reading

function drawFinalReading(y) {

  const left = 24;
  const gap = 14;
  const mobile = isMobile();

  const boxW = mobile
    ? width - 48
    : (width - 48 - gap * 2) / 3;

  const boxH = mobile ? 112 : 142;

  noStroke();
  fill(...GOLD);
  textAlign(LEFT);
  textSize(12);

  text('YOUR THREE-CARD READING', left, y - 20);

  chosen.forEach((name, i) => {

    const x = mobile
      ? left
      : left + i * (boxW + gap);

    const top = mobile
      ? y + i * (boxH + 12)
      : y;

    // card description box
    noFill();
    stroke(...GOLD, 105);
    strokeWeight(1);

    rect(x, top, boxW, boxH);

    // card name
    noStroke();
    fill(...GOLD);
    textSize(11);

    text(
      roles[i] + ' · ' + name.toUpperCase(),
      x + 16,
      top + 25
    );

    // interpretation
    fill(...CREAM);
    textSize(mobile ? 14 : 15);
    textLeading(22);

    text(
      meanings[name],
      x + 16,
      top + 48,
      boxW - 32,
      boxH - 55
    );
  });
}


// text

function wrappedText(value, x, y, maxWidth, size, lineHeight) {

  noStroke();
  fill(...CREAM);
  textAlign(LEFT);
  textSize(size);

  let line = '';

  for (const word of value.split(' ')) {

    const candidate = line
      ? line + ' ' + word
      : word;

    if (line && textWidth(candidate) > maxWidth) {

      text(line, x, y);
      y += lineHeight;
      line = word;

    } else {
      line = candidate;
    }
  }

  text(line, x, y);

  return y;
}


// buttons

function button(label, x, y, w, h, action, primary = false) {

  stroke(...GOLD);
  strokeWeight(1);

  fill(...(primary ? GOLD : PURPLE));

  rect(x, y, w, h);

  noStroke();
  fill(...(primary ? PURPLE : CREAM));

  textAlign(CENTER);
  textSize(11);

  text(
    label,
    x + w / 2,
    y + h / 2 + 4
  );

  buttons.push({
    x, y, w, h,
    run: action
  });
}


// reading

function newHand() {

  hand = shuffle(
    names.filter(name => !chosen.includes(name))
  ).slice(0, 3);
}

function start(word) {

  intention = word;
  chosen = [];
  placedStars = [];

  chapter = 1;
  revealed = false;
  nextTime = 0;

  newHand();
}

function pickCard(name) {

  if (!picking() || !hand.includes(name)) return;

  chosen.push(name);

  if (chapter === 1) {
    chapter = 2;
  } else {
    revealed = true;
  }

  nextTime = Date.now() + AUTO_TIME;
}

function nextChapter() {

  // choosing a card randomly if still hidden
  if (picking()) {
    pickCard(random(hand));
    return;
  }

  if (chapter === 2) {
    chapter = 3;

  } else if (chapter === 3 && revealed) {
    chapter = 4;

  } else if (chapter === 4 && revealed) {
    chapter = 5;

  } else {
    return;
  }

  revealed = false;
  nextTime = 0;

  if (chapter === 3 || chapter === 4) {
    newHand();
  }
}

function restart() {

  chapter = 0;
  chosen = [];
  hand = [];
  placedStars = [];

  revealed = false;
  nextTime = 0;
}


function mousePressed() {

  // buttons and tarot cards
  for (const b of buttons) {

    if (
      mouseX >= b.x &&
      mouseX <= b.x + b.w &&
      mouseY >= b.y &&
      mouseY <= b.y + b.h
    ) {
      b.run();
      return false;
    }
  }

  // leave a star
  const f = frameBox();

  if (
    chapter > 0 &&
    mouseX > f.x &&
    mouseX < f.x + f.w &&
    mouseY > f.y &&
    mouseY < f.y + f.h
  ) {

    leaveStar(
      (mouseX - f.x) / f.w,
      (mouseY - f.y) / f.h
    );

    return false;
  }
}


// canvas responses

function windowResized() {

  const w = min(windowWidth - 20, 1100);

  resizeCanvas(
    w,
    canvasHeight(w)
  );
}
