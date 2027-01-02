
// MUHAMMAD HAZIQ BIN HALIZAM CD25025
// TEACUPS RIDE

var TEACUP_X = -6.0, TEACUP_Y = 0.2, TEACUP_Z = 5.0;
var TEACUP_RADIUS = 1.8;
var DEGREE = Math.PI / 180;

var TEACUP_POSITIONS = [
    { x: 1.27, z: 1.27, angle: -45 },
    { x: -1.27, z: 1.27, angle: -135 },
    { x: -1.27, z: -1.27, angle: 135 },
    { x: 1.27, z: -1.27, angle: 45 }
];

// COLOURS

function createFaceColors(r, g, b, a) {
    var colors = [];

    for (var i = 0; i < 6; i++) {
        colors.push([r, g, b, a]);
    }

    return colors;
}


// PARENT ANIMATION AND CONTROLS

var platformRotation = 0;
var platformSpeed = 1;
var platformRunning = true;

var platformTimer = setInterval(animatePlatform, 10);

function stopParent4() {
    if (platformRunning) {
        platformRunning = false;
        clearInterval(platformTimer);
        document.getElementById("stopParent4").value = "Start Teacups PLatform";
    } else {
        platformRunning = true;
        platformTimer = setInterval(animatePlatform, 10);
        document.getElementById("stopParent4").value = "Stop Teacups Platform";
    }
}

function animatePlatform() {
    platformRotation += platformSpeed * 0.012;

    if (platformRotation >= Math.PI * 2) {
        platformRotation -= Math.PI * 2;
    }

    main();
}

function speedParent4() {
    platformSpeed = document.getElementById("speedParent4").value;
    document.getElementById("sP4Label").innerHTML = platformSpeed;
}

var platformTeal = true;
var platformAlpha = 1.0;

function getPlatformColors() {
    var r, g, b;

    if (platformTeal) {
        r = 0.05; g = 0.65; b = 0.65;
    } else {
        r = 1.0; g = 0.5; b = 0.05;
    }

    return createFaceColors(r, g, b, platformAlpha);
}

function colorParent4() {
    platformTeal = !platformTeal;
    alphaParent4();
}

function alphaParent4() {
    platformAlpha = document.getElementById("alphaParent4").value / 10;
    document.getElementById("aP4Label").innerHTML = platformAlpha.toFixed(1);
    main();
}

// CHILD ANIMATION AND CONTROLS

var cupRotation = 0;
var cupSpeed = 1;
var cupRunning = true;

var cupTimer = setInterval(animateCups, 10);

function stopChild4() {
    if (cupRunning) {
        cupRunning = false;
        clearInterval(cupTimer);
        document.getElementById("stopChild4").value = "Start Teacups";
    } else {
        cupRunning = true;
        cupTimer = setInterval(animateCups, 10);
        document.getElementById("stopChild4").value = "Stop Teacups";
    }
}

function animateCups() {
    cupRotation += cupSpeed * 0.05;

    if (cupRotation >= Math.PI * 2) {
        cupRotation -= Math.PI * 2;
    }

    main();
}

function speedChild4() {
    cupSpeed = document.getElementById("speedChild4").value;
    document.getElementById("sC4Label").innerHTML = cupSpeed;
}

var cupsPink = true;

function getCupColors() {
    if (cupsPink) {
        return createFaceColors(1.0, 0.4, 0.6, 1.0);
    }

    return createFaceColors(0.55, 0.9, 0.2, 1.0);
}

function colorChild4() {
    cupsPink = !cupsPink;
    main();
}

// CUBE DRAWING
var cubeBuffers = {
    parent: null,
    child: null
};

function getCubeBuffers(gl, cubePositions, type, colorKey, colors) {
    var old = cubeBuffers[type];

    if (old != null && old.gl == gl && old.key == colorKey) {
        return old.buffers;
    }

    if (old != null && old.gl == gl) {
        gl.deleteBuffer(old.buffers.position);
        gl.deleteBuffer(old.buffers.normal);
        gl.deleteBuffer(old.buffers.color);
        gl.deleteBuffer(old.buffers.indices);
    }

    var buffers = initBuffers(gl, cubePositions, colors);

    cubeBuffers[type] = {
        gl: gl,
        key: colorKey,
        buffers: buffers
    };

    return buffers;
}

function drawBox(gl, programInfo, buffers, matrix, projectionMatrix) {
    drawScene(gl, programInfo, buffers, matrix, projectionMatrix);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
}

// Draw a cube using a parent matrix, position and size

function drawPart(gl, programInfo, buffers, parentMatrix,
    position, size, projectionMatrix) {

    var matrix = mat4.clone(parentMatrix);

    mat4.translate(matrix, matrix, position);
    mat4.scale(matrix, matrix, size);

    drawBox(gl, programInfo, buffers, matrix, projectionMatrix);
}

// OCTAGON PLATFORM

var octagonBuffers = null;
var octagonGL = null;
var octagonColor = "";

function createOctagon(gl, colors) {
    var positions = [];
    var normals = [];
    var colorValues = [];
    var indices = [];

    var radius = 2.6;
    var height = 0.06;

    // Add one triangle to the octagon
    function addTriangle(a, b, c, normal) {
        var points = [a, b, c];

        for (var i = 0; i < 3; i++) {
            positions.push(points[i][0], points[i][1], points[i][2]);
            normals.push(normal[0], normal[1], normal[2]);

            colorValues.push(
                colors[0][0], colors[0][1],
                colors[0][2], colors[0][3]
            );

            indices.push(indices.length);
        }
    }

    var top = [];
    var bottom = [];

    // Calculate the eight corners
    for (var i = 0; i < 8; i++) {
        var angle = Math.PI / 8 + i * Math.PI / 4;

        var x = Math.cos(angle) * radius;
        var z = Math.sin(angle) * radius;

        top.push([x, height, z]);
        bottom.push([x, -height, z]);
    }

    // Build the top, bottom and sides
    for (var j = 0; j < 8; j++) {
        var next = (j + 1) % 8;
        var angle = Math.PI / 8 + (j + 0.5) * Math.PI / 4;

        var sideNormal = [
            Math.cos(angle), 0, Math.sin(angle)
        ];

        addTriangle([0, height, 0], top[j], top[next], [0, 1, 0]);
        addTriangle([0, -height, 0], bottom[next], bottom[j], [0, -1, 0]);

        addTriangle(bottom[j], bottom[next], top[next], sideNormal);
        addTriangle(bottom[j], top[next], top[j], sideNormal);
    }

    // Upload the vertex data to WebGL
    function makeBuffer(data) {
        var buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);

        return buffer;
    }

    octagonBuffers = {
        position: makeBuffer(positions),
        normal: makeBuffer(normals),
        color: makeBuffer(colorValues)
    };

    octagonBuffers.indices = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, octagonBuffers.indices);

    gl.bufferData(
        gl.ELEMENT_ARRAY_BUFFER,
        new Uint16Array(indices),
        gl.STATIC_DRAW
    );

    octagonBuffers.indexCount = indices.length;
    octagonGL = gl;
    octagonColor = "";

    updateOctagonColor(gl, colors);

    return octagonBuffers;
}

// Change the octagon colour
function updateOctagonColor(gl, colors) {
    var newColor =
        colors[0][0] + "|" + colors[0][1] + "|" +
        colors[0][2] + "|" + colors[0][3];

    if (octagonColor == newColor) {
        return;
    }

    var colorValues = [];

    for (var i = 0; i < octagonBuffers.indexCount; i++) {
        colorValues.push(
            colors[0][0], colors[0][1],
            colors[0][2], colors[0][3]
        );
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, octagonBuffers.color);

    gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(colorValues),
        gl.STATIC_DRAW
    );

    octagonColor = newColor;
}

function drawOctagon(gl, programInfo, parentMatrix, projectionMatrix) {
    var matrix = mat4.clone(parentMatrix);

    mat4.translate(matrix, matrix, [0, 0.30, 0]);

    drawScene(gl, programInfo, octagonBuffers, matrix, projectionMatrix);

    gl.drawElements(
        gl.TRIANGLES,
        octagonBuffers.indexCount,
        gl.UNSIGNED_SHORT,
        0
    );
}

// MAIN TEACUPS DRAWING FUNCTION

function drawTeacups(gl, programInfo, projectionMatrix,
    rotateX, rotateY, rotateZ, cubePositions) {

    // Root matrix: position of the whole ride
    var modelViewMatrix = mat4.create();

    mat4.rotateX(modelViewMatrix, modelViewMatrix, rotateX);
    mat4.rotateY(modelViewMatrix, modelViewMatrix, rotateY);
    mat4.rotateZ(modelViewMatrix, modelViewMatrix, rotateZ);

    mat4.translate(
        modelViewMatrix,
        modelViewMatrix,
        [TEACUP_X, TEACUP_Y, TEACUP_Z]
    );

    // Parent matrix: rotating platform
    var platformMatrix = mat4.clone(modelViewMatrix);

    mat4.rotateY(
        platformMatrix,
        platformMatrix,
        platformRotation
    );

    // Get cube buffers
    var parentBuffers = getCubeBuffers(
        gl, cubePositions, "parent",
        platformTeal + "|" + platformAlpha,
        getPlatformColors()
    );

    var childBuffers = getCubeBuffers(
        gl, cubePositions, "child",
        cupsPink,
        getCupColors()
    );

    // Create octagon once
    if (octagonBuffers == null || octagonGL != gl) {
        createOctagon(gl, getPlatformColors());
    } else {
        updateOctagonColor(gl, getPlatformColors());
    }

    // PARENT OBJECTS

    // Fixed square platform
    drawPart(gl, programInfo, parentBuffers, modelViewMatrix,
        [0, 0.1, 0], [3, 0.1, 3], projectionMatrix);

    // Moving octagonal platform
    drawOctagon(gl, programInfo, platformMatrix, projectionMatrix);

    // Centre column
    drawPart(gl, programInfo, parentBuffers, platformMatrix,
        [0, 1.05, 0], [0.28, 0.75, 0.28], projectionMatrix);

    // Column cap
    drawPart(gl, programInfo, parentBuffers, platformMatrix,
        [0, 1.86, 0], [0.55, 0.12, 0.55], projectionMatrix);

    // Entrance steps (remain fixed)
    drawPart(gl, programInfo, parentBuffers, modelViewMatrix,
        [0, 0.13, 3.35], [0.8, 0.13, 0.2], projectionMatrix);

    drawPart(gl, programInfo, parentBuffers, modelViewMatrix,
        [0, 0.06, 3.68], [0.9, 0.06, 0.16], projectionMatrix);


    // CHILD OBJECTS: FOUR TEACUPS
    
    for (var i = 0; i < TEACUP_POSITIONS.length; i++) {
        var spot = TEACUP_POSITIONS[i];

        // Each cup inherits the platform rotation
        var cupMatrix = mat4.clone(platformMatrix);

        mat4.translate(
            cupMatrix,
            cupMatrix,
            [spot.x, 0.36, spot.z]
        );

        mat4.rotateY(
            cupMatrix,
            cupMatrix,
            spot.angle * DEGREE + cupRotation
        );

        // Saucer
        drawPart(gl, programInfo, childBuffers, cupMatrix,
            [0, 0.03, 0], [0.48, 0.03, 0.48], projectionMatrix);

        // Hollow cup bottom
        drawPart(gl, programInfo, childBuffers, cupMatrix,
            [0, 0.11, 0], [0.26, 0.04, 0.26], projectionMatrix);

        // Hollow cup walls (8 sides)
        for (var j = 0; j < 8; j++) {
            var wallMatrix = mat4.clone(cupMatrix);

            mat4.rotateY(
                wallMatrix,
                wallMatrix,
                j * Math.PI / 4
            );

            mat4.translate(
                wallMatrix,
                wallMatrix,
                [0, 0.32, 0.26]
            );

            mat4.scale(
                wallMatrix,
                wallMatrix,
                [0.13, 0.25, 0.05]
            );

            drawBox(gl, programInfo, childBuffers,
                wallMatrix, projectionMatrix);
        }

        // Handle
        drawPart(gl, programInfo, childBuffers, cupMatrix,
            [0.38, 0.32, 0], [0.11, 0.13, 0.06], projectionMatrix);
    }
}
