// 🔧 стан
let category = 'date';

let settings = {
  format: 'normal',   // normal | reverse
  operation: 'diff'   // diff | add
};

let windows = [];

// 📌 вибір категорії
function setCategory(c) {
  category = c;
  renderSubpanel();
}

// ⚙️ панель підзадач
function renderSubpanel() {
  const panel = document.getElementById('subpanel');

  if (category === 'date') {
    panel.innerHTML = `
      <div class="row">
        <button onclick="setFormat('normal')">Звичайна</button>
        <button onclick="setFormat('reverse')">Реверс</button>
      </div>

      <div class="row">
        <button onclick="setOperation('diff')">Дата - Дата</button>
        <button onclick="setOperation('add')">Дата + Кількість</button>
      </div>

      <div class="row">
        <button onclick="createWindows()">Створити вікна</button>
      </div>
    `;
  }
}

// зміна налаштувань
function setFormat(f) { settings.format = f; }
function setOperation(o) { settings.operation = o; }

// ➕ створити 3 вікна
function createWindows() {
  windows = [];

  for (let i = 0; i < 3; i++) {
    windows.push({
      type: category,
      d1: '',
      d2: '',
      num: '',
      result: '',
      showCode: false
    });
  }

  render();
}

// 🪟 рендер
function render() {
  const ws = document.getElementById('workspace');
  ws.innerHTML = '';

  windows.forEach((w, i) => {
    const div = document.createElement('div');
    div.className = 'card open';

    let html = '';

    // 📅 DATE
    if (w.type === 'date') {
      html = `
        <input class="d1" placeholder="31/12/2026" value="${w.d1}">

        ${settings.operation === 'diff'
          ? `<input class="d2" placeholder="01/01/2027" value="${w.d2}">`
          : `<input type="number" class="num" placeholder="10" value="${w.num}">`
        }

        <button class="calc">OK</button>
        <p>${w.result}</p>
      `;
    }

    // 📊 2D
    if (w.type === '2d') {
      const id = 'c' + i;
      html = `<canvas id="${id}" width="200" height="120"></canvas>`;

      setTimeout(() => {
        new Chart(document.getElementById(id), {
          type: 'line',
          data: {
            labels: [1, 2, 3, 4],
            datasets: [{ data: [1, 3, 2, 5] }]
          }
        });
      }, 0);
    }

    // 🧊 3D
    if (w.type === '3d') {
      const id = 't' + i;
      html = `<div id="${id}" style="width:200px;height:120px;"></div>`;

      setTimeout(() => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, 200/120, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer();
        renderer.setSize(200,120);

        document.getElementById(id).appendChild(renderer.domElement);

        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(),
          new THREE.MeshBasicMaterial({ wireframe: true })
        );

        scene.add(cube);
        camera.position.z = 2;

        function animate() {
          requestAnimationFrame(animate);
          cube.rotation.x += 0.01;
          cube.rotation.y += 0.01;
          renderer.render(scene, camera);
        }

        animate();
      }, 0);
    }

    // 📝 TEXT
    if (w.type === 'text') {
      html = `
        <textarea class="txt" placeholder="Введи текст"></textarea>
        <button onclick="this.previousElementSibling.value = this.previousElementSibling.value.toUpperCase()">UPPER</button>
      `;
    }

    // код + delete
    html += `
      <label>
        <input type="checkbox" class="codeToggle" ${w.showCode ? 'checked' : ''}>
        код
      </label>
      <pre class="code" style="display:${w.showCode ? 'block' : 'none'}">
${getCodeExample(i)}
      </pre>

      <button class="delete">❌</button>
    `;

    div.innerHTML = html;

    // 📌 автоформат /
    div.querySelectorAll('.d1, .d2').forEach(inp => {
      inp.oninput = () => {
        let v = inp.value.replace(/\D/g, '');

        if (v.length > 2) v = v.slice(0,2) + '/' + v.slice(2);
        if (v.length > 5) v = v.slice(0,5) + '/' + v.slice(5,9);

        inp.value = v;

        if (inp.classList.contains('d1')) w.d1 = v;
        if (inp.classList.contains('d2')) w.d2 = v;
      }
    });

    // 🔢 number
    const num = div.querySelector('.num');
    if (num) {
      num.oninput = () => w.num = num.value;
    }

    // 📊 calc
    const calc = div.querySelector('.calc');
    if (calc) {
      calc.onclick = () => {

        if (settings.operation === 'diff') {
          let [d1,m1,y1] = w.d1.split('/');
          let [d2,m2,y2] = w.d2.split('/');

          let a = new Date(`${y1}-${m1}-${d1}`);
          let b = new Date(`${y2}-${m2}-${d2}`);

          let days = Math.floor(Math.abs(b - a) / (1000*60*60*24));
          w.result = days + ' днів';
        }

        if (settings.operation === 'add') {
          let [d,m,y] = w.d1.split('/');
          let dt = new Date(`${y}-${m}-${d}`);

          dt.setDate(dt.getDate() + parseInt(w.num || 0));

          w.result = `${dt.getDate()}/${dt.getMonth()+1}/${dt.getFullYear()}`;
        }

        // формат
        if (settings.format === 'reverse' && w.result.includes('/')) {
          let [d,m,y] = w.result.split('/');
          w.result = `${y}/${m}/${d}`;
        }

        render();
      };
    }

    // toggle code
    div.querySelector('.codeToggle').onchange = (e) => {
      w.showCode = e.target.checked;
      render();
    };

    // delete
    div.querySelector('.delete').onclick = () => {
      windows.splice(i,1);
      render();
    };

    ws.appendChild(div);
  });
}

// 📄 приклад коду
function getCodeExample(i) {
  if (i === 0) return `// JS
new Date()`;

  if (i === 1) return `// Chart.js
new Chart(...)`;

  if (i === 2) return `// Three.js
new THREE.Scene()`;
}

// старт
renderSubpanel();