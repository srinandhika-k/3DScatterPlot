const can = document.getElementById("canvas");
const draw = can.getContext("2d");

let yaw = 0;
let pitch = 0;
let roll = 0;
let projectionSelect = "perspective";

const yawslider = document.getElementById("yaw");
const rollslider = document.getElementById("roll");
const pitchslider = document.getElementById("pitch");
const autocheck = document.getElementById("autoRotate");
const projection = document.getElementById("projection");

yawslider.oninput = function () {
    yaw = yawslider.value * Math.PI / 180;
};

rollslider.oninput = function () {
    roll = rollslider.value * Math.PI / 180;
};

pitchslider.oninput = function () {
    pitch = pitchslider.value * Math.PI / 180;
};

projection.onchange = function () {
    projectionSelect = projection.value.toLowerCase();
};

let arr = [];

fetch("data.json")
.then(mca => mca.json())
.then(store => {
    arr = store;
    animate();
});

function show() {

    draw.fillStyle = "black";
    draw.fillRect(0, 0, can.width, can.height);

    const cx = can.width / 2;
    const cy = can.height / 2;
    const viewscale = 0.4;

    for (let p of arr) {

        let point = pitchX(p, pitch);
        point = yawY(point, yaw);
        point = rollZ(point, roll);

        point.z += 250;

        let screen;
        let size = 0.5;

        if (projectionSelect == "orthographic") {

            screen = orthographic(point);

            let x = cx + screen.x * viewscale;
            let y = cy - screen.y * viewscale;

            drawPoint(x, y, size);

        } else {

            screen = perspective(point);

            size = Math.max(0.5, 3 * screen.scale);

            let x = cx + screen.x * viewscale;
            let y = cy - screen.y * viewscale;

            drawPoint(x, y, size);
        }
    }
}

function rollZ(O, a) {

    let c = Math.cos(a);
    let s = Math.sin(a);

    return {
        x: O.x * c - O.y * s,
        y: O.x * s + O.y * c,
        z: O.z
    };
}

function pitchX(O, a) {

    let c = Math.cos(a);
    let s = Math.sin(a);

    return {
        x: O.x,
        y: O.y * c - O.z * s,
        z: O.y * s + O.z * c
    };
}

function yawY(O, a) {

    let c = Math.cos(a);
    let s = Math.sin(a);

    return {
        x: O.x * c + O.z * s,
        y: O.y,
        z: -O.x * s + O.z * c
    };
}

function orthographic(O) {

    return {
        x: O.x,
        y: O.y
    };
}

function perspective(O) {

    const f = 400;
    const scale = f / (f + O.z);

    return {
        x: O.x * scale,
        y: O.y * scale,
        scale: scale
    };
}

function drawPoint(x, y, size) {

    draw.beginPath();
    draw.arc(x, y, size, 0, Math.PI * 2);

    draw.fillStyle = "#7C4DFF";
    draw.shadowColor = "#7C4DFF";
    draw.shadowBlur = 2;

    draw.fill();
    draw.shadowBlur = 0;
}

function animate() {

    if (autocheck.checked) {

        yaw += 0.02;
        pitch += 0.01;
        roll += 0.01;

        yawslider.value = (yaw * 180 / Math.PI) % 360;
        pitchslider.value = (pitch * 180 / Math.PI) % 360;
        rollslider.value = (roll * 180 / Math.PI) % 360;
    }

    show();

    requestAnimationFrame(animate);
}