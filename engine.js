/* Mesin template undangan digital — data-driven.
   Satu kode merender semua tema. Data pasangan ada di file demo-*.html
   dalam objek window.INVITATION_DATA. Ganti data = undangan baru. */
(function () {
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function fmtDate(iso) {
    var d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function startCountdown(targetIso, box) {
    var target = new Date(targetIso + "T00:00:00").getTime();
    var dEl = box.querySelector(".cd-d"), hEl = box.querySelector(".cd-h"),
        mEl = box.querySelector(".cd-m"), sEl = box.querySelector(".cd-s");
    function tick() {
      var diff = Math.max(0, target - Date.now());
      var d = Math.floor(diff / 86400000);
      var h = Math.floor(diff / 3600000) % 24;
      var m = Math.floor(diff / 60000) % 60;
      var s = Math.floor(diff / 1000) % 60;
      dEl.textContent = d; hEl.textContent = String(h).padStart(2, "0");
      mEl.textContent = String(m).padStart(2, "0"); sEl.textContent = String(s).padStart(2, "0");
    }
    tick(); setInterval(tick, 1000);
  }

  /* Musik: nada lembut hasil WebAudio (bukan lagu berhak cipta).
     Pembeli bisa minta diganti lagu pilihannya. */
  var audioCtx = null, musicOn = false, musicTimer = null;
  function note(freq, t, dur) {
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.08, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + dur + 0.1);
  }
  function playMelody() {
    if (!musicOn || !audioCtx) return;
    var scale = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
    var t = audioCtx.currentTime + 0.1;
    scale.forEach(function (f, i) { note(f, t + i * 0.55, 0.5); });
    musicTimer = setTimeout(playMelody, scale.length * 550 + 800);
  }
  function toggleMusic(btn) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    musicOn = !musicOn;
    if (musicOn) { audioCtx.resume(); playMelody(); btn.textContent = "⏸ Matikan Musik"; btn.classList.add("on"); }
    else { clearTimeout(musicTimer); btn.textContent = "♪ Putar Musik"; btn.classList.remove("on"); }
  }

  function render(data, themeId) {
    var app = document.getElementById("app");
    app.className = "theme-" + themeId;
    var storeKey = "ucapan-" + themeId;
    var wishes = [];
    try { wishes = JSON.parse(localStorage.getItem(storeKey) || "[]"); } catch (e) { wishes = []; }

    /* COVER */
    var cover = el("section", "cover reveal");
    cover.appendChild(el("p", "cover-eyebrow", "Undangan Pernikahan"));
    var names = el("h1", "cover-names", esc(data.groom.short) + " <span>&amp;</span> " + esc(data.bride.short));
    cover.appendChild(names);
    cover.appendChild(el("p", "cover-date", fmtDate(data.date)));
    var img = el("img", "cover-img"); img.src = data.photo; img.alt = "Ilustrasi mempelai";
    cover.appendChild(img);
    cover.appendChild(el("p", "cover-to", "Kepada Yth.<br><strong>Bapak/Ibu/Saudara/i</strong><br>Tamu Undangan"));
    var openBtn = el("button", "btn-primary", "Buka Undangan");
    openBtn.addEventListener("click", function () {
      document.getElementById("content").scrollIntoView({ behavior: "smooth" });
    });
    cover.appendChild(openBtn);
    app.appendChild(cover);

    var content = el("div", ""); content.id = "content";
    app.appendChild(content);

    /* COUNTDOWN */
    var cd = el("section", "section countdown reveal");
    cd.appendChild(el("h2", "section-title", "Menghitung Hari"));
    cd.appendChild(el("p", "section-sub", "Menuju hari bahagia kami"));
    var box = el("div", "cd-box");
    box.innerHTML = '<div class="cd-item"><span class="cd-d">0</span><small>Hari</small></div>' +
      '<div class="cd-item"><span class="cd-h">00</span><small>Jam</small></div>' +
      '<div class="cd-item"><span class="cd-m">00</span><small>Menit</small></div>' +
      '<div class="cd-item"><span class="cd-s">00</span><small>Detik</small></div>';
    cd.appendChild(box);
    content.appendChild(cd);
    startCountdown(data.date, box);

    /* PROFIL MEMPELAI */
    var prof = el("section", "section couple reveal");
    prof.appendChild(el("h2", "section-title", "Mempelai"));
    prof.appendChild(el("p", "section-sub", "Dengan memohon rahmat dan ridha Tuhan Yang Maha Esa"));
    var g = el("div", "person");
    g.innerHTML = '<div class="avatar">' + esc(data.groom.short[0]) + "</div><h3>" + esc(data.groom.name) + "</h3><p>Putra dari<br>" + esc(data.groom.parents) + "</p>";
    var amp = el("div", "amp", "&amp;");
    var b = el("div", "person");
    b.innerHTML = '<div class="avatar">' + esc(data.bride.short[0]) + "</div><h3>" + esc(data.bride.name) + "</h3><p>Putri dari<br>" + esc(data.bride.parents) + "</p>";
    prof.appendChild(g); prof.appendChild(amp); prof.appendChild(b);
    content.appendChild(prof);

    /* JADWAL */
    var sch = el("section", "section schedule reveal");
    sch.appendChild(el("h2", "section-title", "Rangkaian Acara"));
    sch.appendChild(el("p", "section-sub", fmtDate(data.date)));
    data.events.forEach(function (ev) {
      var card = el("div", "event-card");
      card.innerHTML = "<h3>" + esc(ev.title) + "</h3><p class='event-time'>" + esc(ev.time) + "</p><p>" + esc(ev.venue) + "</p><p class='event-addr'>" + esc(ev.address) + "</p>";
      var a = el("a", "btn-outline", "Lihat Lokasi di Google Maps");
      a.href = ev.maps; a.target = "_blank"; a.rel = "noopener";
      card.appendChild(a);
      sch.appendChild(card);
    });
    content.appendChild(sch);

    /* GALERI */
    var gal = el("section", "section gallery reveal");
    gal.appendChild(el("h2", "section-title", "Galeri"));
    gal.appendChild(el("p", "section-sub", "Momen bahagia kami"));
    var grid = el("div", "gallery-grid");
    data.gallery.forEach(function (src, i) {
      var im = el("img", "gallery-img"); im.src = src; im.alt = "Galeri " + (i + 1); im.loading = "lazy";
      grid.appendChild(im);
    });
    gal.appendChild(grid);
    content.appendChild(gal);

    /* RSVP + UCAPAN */
    var rsvp = el("section", "section rsvp reveal");
    rsvp.appendChild(el("h2", "section-title", "RSVP &amp; Ucapan"));
    rsvp.appendChild(el("p", "section-sub", "Kehadiran dan doa Anda sangat berarti bagi kami"));
    var list = el("div", "wish-list");
    function drawWishes() {
      list.innerHTML = "";
      if (!wishes.length) { list.appendChild(el("p", "wish-empty", "Belum ada ucapan. Jadilah yang pertama!")); return; }
      wishes.slice().reverse().forEach(function (w) {
        var item = el("div", "wish-item");
        item.innerHTML = "<strong>" + esc(w.name) + "</strong> <span class='wish-attend'>" + esc(w.attend) + "</span><p>" + esc(w.text) + "</p>";
        list.appendChild(item);
      });
    }
    drawWishes();
    rsvp.appendChild(list);
    var form = el("form", "rsvp-form");
    form.innerHTML = '<input type="text" name="nama" placeholder="Nama Anda" required maxlength="60">' +
      '<select name="hadir" required><option value="">Konfirmasi kehadiran…</option><option>Hadir</option><option>Berhalangan</option></select>' +
      '<textarea name="ucapan" placeholder="Tulis ucapan & doa…" rows="3" required maxlength="300"></textarea>' +
      '<button type="submit" class="btn-primary">Kirim Ucapan</button>' +
      '<p class="form-note">Ucapan tersimpan di perangkat Anda (demo — belum ada server).</p>';
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      wishes.push({ name: form.nama.value.trim(), attend: form.hadir.value, text: form.ucapan.value.trim() });
      try { localStorage.setItem(storeKey, JSON.stringify(wishes)); } catch (err) {}
      form.reset(); drawWishes();
    });
    rsvp.appendChild(form);
    content.appendChild(rsvp);

    /* AMPLOP DIGITAL */
    var gift = el("section", "section gift reveal");
    gift.appendChild(el("h2", "section-title", "Amplop Digital"));
    gift.appendChild(el("p", "section-sub", "Tanda kasih untuk kedua mempelai"));
    data.accounts.forEach(function (acc) {
      var card = el("div", "gift-card");
      card.innerHTML = "<p class='gift-bank'>" + esc(acc.bank) + "</p><p class='gift-num'>" + esc(acc.number) + "</p><p>a.n. " + esc(acc.holder) + "</p>";
      var copyBtn = el("button", "btn-outline", "Salin Nomor Rekening");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", function () {
        var done = function () { copyBtn.textContent = "✓ Tersalin!"; setTimeout(function () { copyBtn.textContent = "Salin Nomor Rekening"; }, 2000); };
        if (navigator.clipboard) navigator.clipboard.writeText(acc.number).then(done, done); else done();
      });
      card.appendChild(copyBtn);
      gift.appendChild(card);
    });
    content.appendChild(gift);

    /* PENUTUP + MUSIK */
    var close = el("section", "section closing reveal");
    close.appendChild(el("p", "closing-text", "Merupakan suatu kehormatan dan kebahagiaan bagi kami beserta keluarga apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."));
    close.appendChild(el("p", "closing-names", esc(data.groom.short) + " &amp; " + esc(data.bride.short)));
    var musicBtn = el("button", "btn-music", "♪ Putar Musik");
    musicBtn.type = "button";
    musicBtn.addEventListener("click", function () { toggleMusic(musicBtn); });
    close.appendChild(musicBtn);
    close.appendChild(el("p", "music-note", "Musik: nada lembut bawaan. Pembeli bisa memilih lagu lain saat pemesanan."));
    close.appendChild(el("p", "footer-note", "Undangan digital contoh — " + esc(data.templateName) + " · Dibuat dengan Katalog Undangan Nikah"));
    content.appendChild(close);

    /* Animasi fade-in saat scroll */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (n) { io.observe(n); });
  }

  window.renderInvitation = render;
})();
