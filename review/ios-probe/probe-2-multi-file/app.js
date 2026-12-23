(function () {
  var card = document.getElementById('js-card');
  card.className = 'card good';
  document.getElementById('js-verdict').textContent = 'The separate JavaScript file RAN.';
  document.getElementById('js-detail').textContent = 'Written by app.js. Engine: ' + navigator.userAgent;
})();
