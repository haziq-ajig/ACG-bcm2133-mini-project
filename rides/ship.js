// ########################################### //
// rides/ship.js
// Ride 3: Pirate Ship
//
// Static parts : platform, top beam, 2 A-frames (never swing)           ->  8 cubes
// Parent 3     : swing arms, hull, rails, seats, mast, sail             -> 17 cubes
//                -> swings like a pendulum around the top beam (Z axis)
// Child 3      : flag (cloth + tip)                                     ->  2 cubes
//                -> inherits the swing, then waves around the mast (Y axis)
// Total        : 27 cubes
// ########################################### //

// Control numbering: funfair.html uses Parent 3 / Child 3 for the pirate ship
var SHIP_SLOT = 3;

// World position on the base plate (back-right quarter) and size
var SHIP_X = 6.0, SHIP_Z = -6.0;
var SHIP_SCALE = 0.85;
var SHIP_Y = 0.1 + 3.25 * SHIP_SCALE;   // keeps the platform sitting on the plate

var SHIP_PIVOT_Y = 2.6;        // height of the top beam (swing pivot)
var SHIP_GROUND_Y = -3.05;     // top of the platform
var SHIP_SWING_MAX = 0.9;      // swing limit in radians (about 52 degrees)

// Build a 6-face RGBA color array for one cube (same format as Project.html)
function shipFaceColors(rgb, a) {
    var c = [];
    for (var i = 0; i < 6; ++i) { c.push([rgb[0], rgb[1], rgb[2], a]); }
    return c;
}

// ########################################### //
// PARENT 3 (pirate ship) TRANSFORMATION & COLOR functions
// ########################################### //

var shipSwingBool = true, shipSwingMove = 0, shipSwingSpeed = 1;
var shipTimer = setInterval(function(){ animateShipSwingLoop() }, 10);

function shipStopParent() {
    shipSwingBool = !shipSwingBool;
    if (shipSwingBool) {
        shipTimer = setInterval(function(){ animateShipSwingLoop() }, 10);
        document.getElementById("stopParent" + SHIP_SLOT).value = "Stop Pirate Ship";
    } else {
        clearInterval(shipTimer);
        document.getElementById("stopParent" + SHIP_SLOT).value = "Start Pirate Ship";
    }
}

// The phase only moves forward, so stop / start and speed changes never make the boat jump
function animateShipSwingLoop() {
    shipSwingMove = (shipSwingMove + shipSwingSpeed * 0.012) % (Math.PI * 2);
    main();
}

function shipSpeedParent() {
    shipSwingSpeed = Number(document.getElementById("speedParent" + SHIP_SLOT).value);
    document.getElementById("sP" + SHIP_SLOT + "Label").innerHTML = shipSwingSpeed;
}

var shipParentOriginal = true, shipParentAlpha = 1.0;

function shipColorParent() { // brown/red boat <-> blue boat, alpha is kept
    shipParentOriginal = !shipParentOriginal;
    main();
}

function shipAlphaParent() {
    shipParentAlpha = document.getElementById("alphaParent" + SHIP_SLOT).value / 10;
    document.getElementById("aP" + SHIP_SLOT + "Label").innerHTML = shipParentAlpha.toFixed(1);
    main();
}

// ########################################### //
// CHILD 3 (flag) TRANSFORMATION & COLOR functions
// ########################################### //

var shipFlagBool = true, shipFlagMove = 0, shipFlagSpeed = 1;
var shipTimer2 = setInterval(function(){ animateShipFlagLoop() }, 10);

function shipStopChild() {
    shipFlagBool = !shipFlagBool;
    if (shipFlagBool) {
        shipTimer2 = setInterval(function(){ animateShipFlagLoop() }, 10);
        document.getElementById("stopChild" + SHIP_SLOT).value = "Stop Flag";
    } else {
        clearInterval(shipTimer2);
        document.getElementById("stopChild" + SHIP_SLOT).value = "Start Flag";
    }
}

function animateShipFlagLoop() {
    shipFlagMove = (shipFlagMove + shipFlagSpeed * 0.05) % (Math.PI * 2);
    main();
}

function shipSpeedChild() {
    shipFlagSpeed = Number(document.getElementById("speedChild" + SHIP_SLOT).value);
    document.getElementById("sC" + SHIP_SLOT + "Label").innerHTML = shipFlagSpeed;
}

var shipChildRed = true;

function shipColorChild() { // red flag <-> green flag
    shipChildRed = !shipChildRed;
    main();
}

// Expose the page-facing control functions under this page's slot number
window["stopParent" + SHIP_SLOT] = shipStopParent;
window["speedParent" + SHIP_SLOT] = shipSpeedParent;
window["colorParent" + SHIP_SLOT] = shipColorParent;
window["alphaParent" + SHIP_SLOT] = shipAlphaParent;
window["stopChild" + SHIP_SLOT] = shipStopChild;
window["speedChild" + SHIP_SLOT] = shipSpeedChild;
window["colorChild" + SHIP_SLOT] = shipColorChild;

// ########################################### //
// PIRATE SHIP DRAWING
// ########################################### //

// Cached GPU buffers (one cube per colour) so we do not rebuild them every frame
var shipBuffers = {};

function shipGetBuffers(gl, cubePositions, name, rgb, alpha) {
    var key = rgb.join(",") + "|" + alpha;
    var entry = shipBuffers[name];
    if (entry && entry.gl === gl && entry.key === key) {
        return entry.buffers;
    }
    if (entry && entry.gl === gl) { // colour or alpha changed: free the old buffers
        gl.deleteBuffer(entry.buffers.position);
        gl.deleteBuffer(entry.buffers.normal);
        gl.deleteBuffer(entry.buffers.color);
        gl.deleteBuffer(entry.buffers.indices);
    }
    var buffers = initBuffers(gl, cubePositions, shipFaceColors(rgb, alpha));
    shipBuffers[name] = { gl: gl, key: key, buffers: buffers };
    return buffers;
}

// Draw one box: move it to "pos", tilt it around Z, then stretch the unit cube
function shipDrawPart(gl, programInfo, buffers, parentMatrix, pos, angleZ, scl, projectionMatrix) {
    var m = mat4.clone(parentMatrix);
    mat4.translate(m, m, pos);
    mat4.rotateZ(m, m, angleZ);
    mat4.scale(m, m, scl);
    drawScene(gl, programInfo, buffers, m, projectionMatrix);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
}

function drawShip(gl, programInfo, projectionMatrix, rotateX, rotateY, rotateZ, cubePositions) {
    // Base matrix: mouse-drag rotation + boat placement
    var baseMatrix = mat4.create();
    mat4.rotateX(baseMatrix, baseMatrix, rotateX);
    mat4.rotateY(baseMatrix, baseMatrix, rotateY);
    mat4.rotateZ(baseMatrix, baseMatrix, rotateZ);
    mat4.translate(baseMatrix, baseMatrix, [SHIP_X, SHIP_Y, SHIP_Z]);
    mat4.scale(baseMatrix, baseMatrix, [SHIP_SCALE, SHIP_SCALE, SHIP_SCALE]);

    // Colour buffers (the static frame is always solid)
    var platform = shipGetBuffers(gl, cubePositions, "platform", [0.45, 0.28, 0.12], 1.0);
    var beam     = shipGetBuffers(gl, cubePositions, "beam",     [0.0, 0.0, 0.35],   1.0);
    var frame    = shipGetBuffers(gl, cubePositions, "frame",    [0.85, 0.10, 0.10], 1.0);

    // Parent colours: original set <-> blue set, all using the alpha slider
    var o = shipParentOriginal, a = shipParentAlpha;
    var hull = shipGetBuffers(gl, cubePositions, "hull", o ? [0.72, 0.45, 0.22] : [0.10, 0.35, 0.85], a);
    var trim = shipGetBuffers(gl, cubePositions, "trim", o ? [0.95, 0.15, 0.15] : [1.00, 0.55, 0.00], a);
    var wood = shipGetBuffers(gl, cubePositions, "wood", o ? [0.45, 0.28, 0.12] : [0.05, 0.15, 0.45], a);
    var arm  = shipGetBuffers(gl, cubePositions, "arm",  o ? [0.0, 0.0, 0.35] : [0.0, 0.35, 0.1], a);
    var sail = shipGetBuffers(gl, cubePositions, "sail", o ? [0.95, 0.95, 0.95] : [1.00, 0.90, 0.35], a);

    // Child colour
    var flag = shipGetBuffers(gl, cubePositions, "flag", shipChildRed ? [0.90, 0.05, 0.35] : [0.10, 0.80, 0.20], 1.0);

    // ---------------- STATIC PARTS (do not swing) ----------------

    // Platform
    shipDrawPart(gl, programInfo, platform, baseMatrix, [0, SHIP_GROUND_Y - 0.1, 0], 0, [3.4, 0.1, 2.5], projectionMatrix);

    // Top beam (the swing axis)
    shipDrawPart(gl, programInfo, beam, baseMatrix, [0, SHIP_PIVOT_Y, 0], 0, [0.1, 0.1, 2.15], projectionMatrix);

    // Two A-frames, one at each end of the beam
    var legSpread = 1.6;
    var legHeight = SHIP_PIVOT_Y - SHIP_GROUND_Y;
    var legAngle = Math.atan(legSpread / legHeight);
    var legHalf = Math.sqrt(legSpread * legSpread + legHeight * legHeight) / 2;
    var legCentreY = (SHIP_PIVOT_Y + SHIP_GROUND_Y) / 2;

    [-2.0, 2.0].forEach(function (z) {
        [-1, 1].forEach(function (side) {
            shipDrawPart(gl, programInfo, frame, baseMatrix, [side * legSpread / 2, legCentreY, z],
                       side * legAngle, [0.1, legHalf, 0.1], projectionMatrix);
        });
        shipDrawPart(gl, programInfo, frame, baseMatrix, [0, -0.8, z], 0, [0.96, 0.06, 0.06], projectionMatrix);
    });

    // Parent matrix: move to the beam (pivot), then swing around Z
    var swingMatrix = mat4.clone(baseMatrix);
    mat4.translate(swingMatrix, swingMatrix, [0, SHIP_PIVOT_Y, 0]);
    mat4.rotateZ(swingMatrix, swingMatrix, SHIP_SWING_MAX * Math.sin(shipSwingMove));

    // ---------------- CHILD 3: flag waving around the mast ----------------
    // Drawn before the parent so it stays visible when the parent is see-through
    var flagMatrix = mat4.clone(swingMatrix);
    mat4.translate(flagMatrix, flagMatrix, [0, -1.75, 0]);                 // pivot on the mast
    mat4.rotateY(flagMatrix, flagMatrix, 0.9 * Math.sin(shipFlagMove));

    shipDrawPart(gl, programInfo, flag, flagMatrix, [0.36, 0, 0], 0, [0.3, 0.18, 0.025], projectionMatrix);
    shipDrawPart(gl, programInfo, flag, flagMatrix, [0.82, 0, 0], 0, [0.16, 0.09, 0.025], projectionMatrix);

    // ---------------- PARENT 3: everything that swings ----------------

    // Two swing arms, mast
    [-1, 1].forEach(function (s) {
        shipDrawPart(gl, programInfo, arm, swingMatrix, [0, -2.0, s * 0.95], 0, [0.06, 2.0, 0.06], projectionMatrix);
    });
    shipDrawPart(gl, programInfo, wood, swingMatrix, [0, -2.7, 0], 0, [0.06, 1.1, 0.06], projectionMatrix);

    // Seats (4 benches across the ship)
    [-1.2, -0.4, 0.4, 1.2].forEach(function (x) {
        shipDrawPart(gl, programInfo, wood, swingMatrix, [x, -3.72, 0], 0, [0.18, 0.08, 0.7], projectionMatrix);
    });

    // Hull: flat keel + bow and stern curving upward
    shipDrawPart(gl, programInfo, hull, swingMatrix, [0, -4.0, 0], 0, [1.7, 0.2, 0.85], projectionMatrix);

    [-1, 1].forEach(function (t) {
        var tilt = t * 0.7;
        shipDrawPart(gl, programInfo, hull, swingMatrix, [t * 2.05, -3.75, 0], tilt, [0.65, 0.2, 0.85], projectionMatrix);

        // rails on top of the bow / stern, on both sides
        [-1, 1].forEach(function (s) {
            shipDrawPart(gl, programInfo, trim, swingMatrix,
                       [t * 2.05 - 0.22 * Math.sin(tilt), -3.75 + 0.22 * Math.cos(tilt), s * 0.85],
                       tilt, [0.65, 0.06, 0.05], projectionMatrix);
        });
    });

    // Rails along the middle of the hull
    [-1, 1].forEach(function (s) {
        shipDrawPart(gl, programInfo, trim, swingMatrix, [0, -3.78, s * 0.85], 0, [1.7, 0.08, 0.05], projectionMatrix);
    });

    // Sail
    shipDrawPart(gl, programInfo, sail, swingMatrix, [0, -2.55, 0], 0, [0.6, 0.5, 0.025], projectionMatrix);
}
