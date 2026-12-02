// This should match the baud rate in your Arduino sketch
const BAUD_RATE = 9600;

// Serial port and connect button
let port, connectBtn;
// Game state: "idle", "waiting", "go", or "result"
let state = "idle";
// Direction to push this round
let target = "";
// Time when the target should appear
let goTime = 0;
// Time when the target actually appeared
let goStart = 0;
// Text shown on screen
let message = "Press SPACE to start";

function setup() {
  // Set up the serial connection (below)
  setupSerial();
  // Canvas the size of the window
  createCanvas(windowWidth, windowHeight);
  // Text size and centering
  textSize(50);
  textAlign(CENTER, CENTER);
}

function draw() {
  // If the port is not open, stop here
  if (!checkPort()) return;

  // If the wait is over, show the target
  if (state === "waiting" && millis() > goTime) {
    // Now it's time to push
    state = "go";
    // Remember when the target appeared
    goStart = millis();
    // Show the direction
    message = target;
  }

  // Read one line from the Arduino
  let str = port.readUntil("\n");
  // If we got something
  if (str.length > 0) {
    // Split it into x and y
    const parts = str.trim().split(",");
    // X distance from center (512)
    const x = Number(parts[0]) - 512;
    // Y distance from center (512)
    const y = Number(parts[1]) - 512;
    // Set do direction
    let dir = "";
    // Only count a push if the stick is far from center
    if (abs(x) > 300 || abs(y) > 300) {
      // Whichever axis is bigger decides the direction
      if (abs(x) > abs(y)) {
        // Left or right
        dir = x > 0 ? "RIGHT" : "LEFT";
      } else {
        // Up or down
        dir = y > 0 ? "DOWN" : "UP";
      }
      // Score the push
      scorePush(dir);
    }
  }

  // Background color for each state
  if (state === "waiting") {
    // Red = wait
    background("red");
  } else if (state === "go") {
    // Green = push now
    background("green");
  } else {
    // Gray otherwise
    background("gray");
  }
  // White text
  fill("white");
  // Show the message in the middle
  text(message, windowWidth / 2, windowHeight / 2);
}

function scorePush(dir) {
  // Pushed too early
  if (state === "waiting") {
    // Show message and light the red LED
    message = "Too early!";
    port.write("L");
    // Round over
    state = "result";
  }
  // Pushed after the target appeared
  else if (state === "go") {
    // Reaction time in ms
    const reaction = round(millis() - goStart);
    // Right direction is a win
    if (dir === target) {
      // Show time and light the green LED
      message = reaction + " ms!";
      port.write("W");
    } else {
      // Wrong direction: show message and light the red LED
      message = "Wrong way!";
      port.write("L");
    }
    // Round over
    state = "result";
  }
}

function keyPressed() {
  // SPACE starts a new round if one isn't running
  if (key === " " && (state === "idle" || state === "result")) {
    // Turn the LEDs off
    port.write("C");
    // Pick a random direction
    target = random(["UP", "DOWN", "LEFT", "RIGHT"]);
    // Wait 1.5 to 4 seconds before showing it
    goTime = millis() + random(1500, 4000);
    // Start waiting
    state = "waiting";
    message = "Wait for green...";
  }
}

// Three helper functions for managing the serial connection.

function setupSerial() {
  // Create the port
  port = createSerial();

  // Reopen a port we used before, if any
  let usedPorts = usedSerialPorts();
  if (usedPorts.length > 0) {
    port.open(usedPorts[0], BAUD_RATE);
  }

  // Create the connect button in the top left
  connectBtn = createButton("Connect to Arduino");
  connectBtn.position(5, 5);
  // Run onConnectButtonClicked when clicked
  connectBtn.mouseClicked(onConnectButtonClicked);
}

function checkPort() {
  // Port closed: show the connect screen
  if (!port.opened()) {
    connectBtn.html("Connect to Arduino");
    background("gray");
    return false;
  }
  // Port open: we are connected
  connectBtn.html("Disconnect");
  return true;
}

function onConnectButtonClicked() {
  // Open the port if closed, close it if open
  if (!port.opened()) {
    port.open(BAUD_RATE);
  } else {
    port.close();
  }
}
