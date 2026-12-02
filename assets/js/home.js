// Hero slider: auto-advances every 5s; clicking an indicator stops auto-play.
  (function () {
    var slider = document.getElementById('tc-slider');
    var slides = slider.querySelectorAll('.tc-slide');
    var dots = slider.querySelectorAll('.tc-dot');
    var current = 0;
    function go(i) {
      slides[current].classList.remove('is-active');
      dots[current].classList.remove('is-active');
      current = i;
      slides[current].classList.add('is-active');
      dots[current].classList.add('is-active');
    }
    var timer = setInterval(function () { go((current + 1) % slides.length); }, 5000);
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        clearInterval(timer);
        go(parseInt(dot.dataset.slide, 10));
      });
    });
  })();
