// A fák neve és ára (a kosárhoz kell)
var FAK = {
  tolgy: { nev: 'Kocsányos tölgy', ar: 6900 },
  luc: { nev: 'Lucfenyő', ar: 4500 },
  fenyo: { nev: 'Jegenyefenyő', ar: 5900 },
  hars: { nev: 'Kislevelű hárs', ar: 5400 },
  fuz: { nev: 'Fehér fűz', ar: 4300 },
};

// A kosár egy objektum, pl.: { tolgy: 2, luc: 1 } (fa azonosítója: darabszám)
// A böngésző localStorage-ában tároljuk, így az oldalak között megmarad.
function kosarBetoltese() {
  var szoveg = localStorage.getItem('kosar');
  if (szoveg) {
    return JSON.parse(szoveg);
  }
  return {};
}

function kosarMentese(kosar) {
  localStorage.setItem('kosar', JSON.stringify(kosar));
}

function formazottAr(szam) {
  return szam.toLocaleString('hu-HU') + ' Ft';
}

// A menüben a "Kosár (n)" szám frissítése
function szamlaloFrissitese() {
  var kosar = kosarBetoltese();
  var osszes = 0;
  for (var id in kosar) {
    osszes = osszes + kosar[id];
  }
  document.getElementById('db').textContent = osszes;
}

function kosarba(id, darab) {
  var kosar = kosarBetoltese();
  if (kosar[id]) {
    kosar[id] = kosar[id] + darab;
  } else {
    kosar[id] = darab;
  }
  kosarMentese(kosar);
  szamlaloFrissitese();
}

// A kosár oldal (kosar.html) kirajzolása
function kosarKirajzolasa() {
  var hely = document.getElementById('kosar-lista');
  if (!hely) {
    return; // nem a kosár oldalon vagyunk
  }
  var kosar = kosarBetoltese();
  var urlap = document.getElementById('rendeles');
  var sorok = '';
  var vegosszeg = 0;
  var rendelesSzoveg = '';

  for (var id in kosar) {
    var fa = FAK[id];
    var db = kosar[id];
    var osszeg = fa.ar * db;
    vegosszeg = vegosszeg + osszeg;
    rendelesSzoveg = rendelesSzoveg + db + ' db ' + fa.nev + ' - ' + formazottAr(osszeg) + ' | ';
    sorok = sorok + '<tr><td>' + fa.nev + '</td><td>' + formazottAr(fa.ar) + '</td>' +
      '<td><button data-akcio="kevesebb" data-id="' + id + '" aria-label="Kevesebb">−</button> ' + db +
      ' <button data-akcio="tobb" data-id="' + id + '" aria-label="Több">+</button></td>' +
      '<td>' + formazottAr(osszeg) + '</td>' +
      '<td><button data-akcio="torol" data-id="' + id + '">Törlés</button></td></tr>';
  }

  if (sorok === '') {
    hely.innerHTML = '<p>A kosarad üres. <a href="novenyek.html">Válassz egy fát a Növények oldalon.</a></p>';
    urlap.hidden = true;
    return;
  }

  hely.innerHTML = '<div class="tablatarto"><table><thead><tr><th>Fa</th><th>Ár</th><th>Darab</th><th>Összeg</th><th></th></tr></thead><tbody>' +
    sorok + '</tbody></table></div><p class="vegosszeg">Végösszeg: ' + formazottAr(vegosszeg) + '</p>';
  urlap.hidden = false;
  document.getElementById('rendeles-szoveg').value = rendelesSzoveg + 'Végösszeg: ' + formazottAr(vegosszeg);
}

// Gombok figyelése az egész oldalon
document.addEventListener('click', function (esemeny) {
  var gomb = esemeny.target.closest('button');
  if (!gomb) {
    return;
  }
  var id = gomb.dataset.id;

  // "Kosárba" gombok (növények és fa oldalak)
  if (gomb.classList.contains('kosarba')) {
    var darab = 1;
    var mezo = document.getElementById('mennyiseg');
    if (mezo) {
      darab = parseInt(mezo.value, 10) || 1;
    }
    kosarba(id, darab);
    var uzenet = document.getElementById('visszajelzes');
    if (uzenet) {
      uzenet.textContent = 'A kosárba tettük: ' + darab + ' db ' + FAK[id].nev + '.';
    } else {
      gomb.textContent = 'Hozzáadva ✓';
    }
    return;
  }

  // Gombok a kosár oldalon
  var kosar = kosarBetoltese();
  if (gomb.dataset.akcio === 'tobb') {
    kosar[id] = kosar[id] + 1;
  } else if (gomb.dataset.akcio === 'kevesebb') {
    kosar[id] = kosar[id] - 1;
    if (kosar[id] < 1) {
      delete kosar[id];
    }
  } else if (gomb.dataset.akcio === 'torol') {
    delete kosar[id];
  } else {
    return;
  }
  kosarMentese(kosar);
  szamlaloFrissitese();
  kosarKirajzolasa();
});

szamlaloFrissitese();
kosarKirajzolasa();
