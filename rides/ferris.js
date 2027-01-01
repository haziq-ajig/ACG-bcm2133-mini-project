// ########################################### //
// rides/ferris.js
// CD25108 MUHAMMAD YUNUS BIN YA"AKOB //
// Ride 1: Ferris wheel (smart cube-based design)
//
// Parent 1 : support legs + spinning wheel (hub, 12 rim segments, 8 spokes) -> 25 cubes
//            -> the wheel rotates around its hub
// Child 1  : 6 cabins hanging from the rim (hanger + gondola cabin)         -> 12 cubes
//            -> inherit the wheel spin, stay upright and swing like pendulums
// Total    : 37 cubes (matches the group plan)
// ########################################### //
 
var F1_DEG = Math.PI / 180;

// World position on the funfair base plate
var F1_X = -6.0, F1_Y = 0.2, F1_Z = -6.0;

// Ferris wheel dimensions (local, measured from the ground point)
var F1_HUB = 4.95;      // hub height
var F1_R = 3.35;        // rim radius
var F1_LEG_X = 2.0;     // wider A-frame stance on the ground
var F1_CABINS = 6;      // number of cabins around the rim

function f1FaceColors(r, g, b, a) {
    var c = [];
    for (var i = 0; i < 6; ++i) { c.push([r, g, b, a]); }
    return c;
}

function f1RenderScene() {
    if (typeof main === "function") {
        main();
    }
}

// ########################################### //
// PARENT 1 (wheel) TRANSFORMATION & COLOR functions
// ########################################### //

var f1WheelBool = true, f1WheelMove = 0, f1WheelSpeed = 1;
var f1Timer = setInterval(function () { animateWheelMoveLoop(); }, 10);

function stopParent1() {
    f1WheelBool = !f1WheelBool;
    clearInterval(f1Timer);

    if (f1WheelBool) {
        f1Timer = setInterval(function () { animateWheelMoveLoop(); }, 10);
        document.getElementById("stopParent1").value = "Stop Ferris Wheel";
    } else {
        document.getElementById("stopParent1").value = "Start Ferris Wheel";
    }
}

function animateWheelMoveLoop() {
    f1WheelMove = (f1WheelMove + (f1WheelSpeed * 0.01)) % (Math.PI * 2);
    f1RenderScene();
}

function speedParent1() {
    f1WheelSpeed = parseFloat(document.getElementById("speedParent1").value) || 1;
    document.getElementById("sP1Label").innerHTML = f1WheelSpeed;
}

var f1ParentRed = true, f1ParentAlpha = 1.0;

function f1ParentColors() { // red <-> blue, with alpha from the slider
    var rgb = f1ParentRed ? [0.9, 0.12, 0.12] : [0.1, 0.35, 0.9];
    return f1FaceColors(rgb[0], rgb[1], rgb[2], f1ParentAlpha);
}

function colorParent1() {
    f1ParentRed = !f1ParentRed;
    alphaParent1();
}

function alphaParent1() {
    f1ParentAlpha = (parseFloat(document.getElementById("alphaParent1").value) || 0) / 10;
    document.getElementById("aP1Label").innerHTML = f1ParentAlpha.toFixed(1);
    f1RenderScene();
}

// ########################################### //
// CHILD 1 (cabins) TRANSFORMATION & COLOR functions
// ########################################### //

var f1SwingBool = true, f1SwingMove = 0, f1SwingSpeed = 1;
var f1Timer2 = setInterval(function () { animateSwingMoveLoop(); }, 10);

function stopChild1() {
    f1SwingBool = !f1SwingBool;
    clearInterval(f1Timer2);

    if (f1SwingBool) {
        f1Timer2 = setInterval(function () { animateSwingMoveLoop(); }, 10);
        document.getElementById("stopChild1").value = "Stop Cabins";
    } else {
        document.getElementById("stopChild1").value = "Start Cabins";
    }
}

function animateSwingMoveLoop() {
    f1SwingMove = (f1SwingMove + (f1SwingSpeed * 0.05)) % (Math.PI * 2);
    f1RenderScene();
}

function speedChild1() {
    f1SwingSpeed = parseFloat(document.getElementById("speedChild1").value) || 1;
    document.getElementById("sC1Label").innerHTML = f1SwingSpeed;
}

var f1ChildYellow = true;

function f1ChildColors() { // yellow <-> green, synced with parent alpha
    var rgb = f1ChildYellow ? [1, 0.85, 0.1] : [0.2, 0.8, 0.35];
    return f1FaceColors(rgb[0], rgb[1], rgb[2], f1ParentAlpha);
}

function colorChild1() {
    f1ChildYellow = !f1ChildYellow;
    f1RenderScene();
}

// ########################################### //
// FERRIS WHEEL DRAWING
// ########################################### //

var f1Buffers = { parent: null, child: null };

function f1GetBuffers(gl, cubePositions, slot, key, colors) {
    var entry = f1Buffers[slot];
    if (entry && entry.gl === gl && entry.key === key) {
        return entry.buffers;
    }
    if (entry && entry.gl === gl) {
        gl.deleteBuffer(entry.buffers.position);
        gl.deleteBuffer(entry.buffers.normal);
        gl.deleteBuffer(entry.buffers.color);
        gl.deleteBuffer(entry.buffers.indices);
    }
    var buffers = initBuffers(gl, cubePositions, colors);
    f1Buffers[slot] = { gl: gl, key: key, buffers: buffers };
    return buffers;
}

function f1DrawBox(gl, programInfo, buffers, matrix, projectionMatrix) {
    drawScene(gl, programInfo, buffers, matrix, projectionMatrix);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
}

function f1BuildMatrix(parentMat, pos, rotZ, scale) {
    var m = mat4.clone(parentMat);
    if (pos) mat4.translate(m, m, pos);
    if (rotZ) mat4.rotateZ(m, m, rotZ);
    if (scale) mat4.scale(m, m, scale);
    return m;
}

function drawFerris(gl, programInfo, projectionMatrix, rotateX, rotateY, rotateZ, cubePositions) {
    if (!gl || !programInfo) return;

    // World placement: mouse-drag rotation + position on the plate
    var baseMatrix = mat4.create();
    mat4.rotateX(baseMatrix, baseMatrix, rotateX);
    mat4.rotateY(baseMatrix, baseMatrix, rotateY);
    mat4.rotateZ(baseMatrix, baseMatrix, rotateZ);
    mat4.translate(baseMatrix, baseMatrix, [F1_X, F1_Y, F1_Z]);

    var parentKey = (f1ParentRed ? "red" : "blue") + "|" + f1ParentAlpha;
    var parentBuffers = f1GetBuffers(gl, cubePositions, "parent", parentKey, f1ParentColors());

    // ---------------- PARENT 1: A-frame legs (4 cubes) ----------------
    var legHalf = Math.sqrt(F1_LEG_X * F1_LEG_X + F1_HUB * F1_HUB) / 2;
    var legAngle = Math.atan2(F1_LEG_X, F1_HUB);

    for (var s = -1; s <= 1; s += 2) {
        for (var side = -1; side <= 1; side += 2) {
            var legMat = f1BuildMatrix(
                baseMatrix,
                [side * F1_LEG_X / 2, F1_HUB / 2, s * 0.48],
                side * legAngle,
                [0.16, legHalf, 0.16]
            );
            f1DrawBox(gl, programInfo, parentBuffers, legMat, projectionMatrix);
        }
    }

    // ---------------- PARENT 1: spinning wheel (21 cubes) ----------------
    var wheelMatrix = f1BuildMatrix(baseMatrix, [0, F1_HUB, 0], f1WheelMove, null);

    // Hub (1 cube)
    f1DrawBox(
        gl,
        programInfo,
        parentBuffers,
        f1BuildMatrix(wheelMatrix, null, 0, [0.58, 0.58, 0.68]),
        projectionMatrix
    );

    // Rim: 12 tangential segments (12 cubes)
    var rimHalfLen = F1_R * Math.sin(Math.PI / 12) + 0.08;
    for (var i = 0; i < 12; ++i) {
        var rimMat = f1BuildMatrix(wheelMatrix, null, i * (Math.PI * 2 / 12), null);
        rimMat = f1BuildMatrix(rimMat, [0, F1_R, 0], 0, [rimHalfLen, 0.14, 0.26]);
        f1DrawBox(gl, programInfo, parentBuffers, rimMat, projectionMatrix);
    }

    // Spokes: 8 slim cubes (8 cubes)
    for (var j = 0; j < 8; ++j) {
        var spokeMat = f1BuildMatrix(wheelMatrix, null, j * (Math.PI * 2 / 8), null);
        spokeMat = f1BuildMatrix(spokeMat, [0, F1_R / 2, 0], 0, [0.08, F1_R / 2, 0.08]);
        f1DrawBox(gl, programInfo, parentBuffers, spokeMat, projectionMatrix);
    }

    // ---------------- CHILD 1: cabins orbiting + swinging (12 cubes) ----------------
    var childKey = (f1ChildYellow ? "yellow" : "green") + "|" + f1ParentAlpha;
    var childBuffers = f1GetBuffers(gl, cubePositions, "child", childKey, f1ChildColors());

    for (var c = 0; c < F1_CABINS; ++c) {
        var phi = (c * (Math.PI * 2 / F1_CABINS)) + f1WheelMove;
        var px = F1_R * Math.cos(phi);
        var py = F1_HUB + F1_R * Math.sin(phi);
        var swing = Math.sin(f1SwingMove + c * 0.9) * 0.38;

        var cabinMatrix = f1BuildMatrix(baseMatrix, [px, py, 0], swing, null);
        f1DrawBox(
            gl,
            programInfo,
            childBuffers,
            f1BuildMatrix(cabinMatrix, [0, -0.38, 0], 0, [0.06, 0.38, 0.06]),
            projectionMatrix
        );
        f1DrawBox(
            gl,
            programInfo,
            childBuffers,
            f1BuildMatrix(cabinMatrix, [0, -1.04, 0], 0, [0.48, 0.30, 0.40]),
            projectionMatrix
        );
    }
}
