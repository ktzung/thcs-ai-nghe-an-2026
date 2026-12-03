/* Inline SVG icon set + keyword picker for THCS AI Pedagogy deck */
(function () {
  'use strict';

  var P = {
    landmark: '<path d="M12 3.2L3.2 8.4h17.6L12 3.2zM4.6 8.4v9.4M9.5 8.4v9.4M14.5 8.4v9.4M19.4 8.4v9.4M3 20.8h18"/>',
    shield: '<path d="M12 3l7 2.6v5.3c0 4.6-3 7.9-7 9.1-4-1.2-7-4.5-7-9.1V5.6L12 3z"/>',
    'shield-check': '<path d="M12 3l7 2.6v5.3c0 4.6-3 7.9-7 9.1-4-1.2-7-4.5-7-9.1V5.6L12 3zM8.9 11.9l2.1 2.1 4.2-4.4"/>',
    lock: '<rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M8.6 11V8.2a3.4 3.4 0 0 1 6.8 0V11"/>',
    'book-open': '<path d="M12 6.6C10.3 5.3 8.2 4.6 5.5 4.6V18c2.7 0 4.8.7 6.5 2 1.7-1.3 3.8-2 6.5-2V4.6c-2.7 0-4.8.7-6.5 2zM12 6.6V20"/>',
    'graduation-cap': '<path d="M3 9l9-4 9 4-9 4-9-4zM7 11.6V16c0 1.2 2.2 2.4 5 2.4s5-1.2 5-2.4v-4.4M21 9v5"/>',
    clipboard: '<path d="M9 3.5h6V6H9zM7 5.2H5v15.6h14V5.2h-2"/><path d="M8.7 13.2l2 2 3.6-3.9"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="15" rx="1.5"/><path d="M4 10h16M8 3.2v4M16 3.2v4"/>',
    presentation: '<rect x="3" y="4" width="18" height="11.5" rx="1.2"/><path d="M12 15.5v3.4M8.4 21l3.6-2.1 3.6 2.1M6.8 12.2l3.1-3.1 2.5 2.5 4.8-5"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.9-.9 1.9-1.9 0-1.4-1.5-1.6-1.5-2.7 0-.8.7-1.4 1.5-1.4H16a5 5 0 0 0 5-5C21 6.3 17 3 12 3z"/><circle cx="8.2" cy="9.1" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.4" cy="13.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="10.7" cy="6.7" r="1.15" fill="currentColor" stroke="none"/>',
    gamepad: '<path d="M7.6 8h8.8A4.4 4.4 0 0 1 21 12.4c0 2.9-1.2 5.4-3.2 5.4-1.1 0-1.9-.7-2.8-1.8H8.9c-.9 1.1-1.7 1.8-2.8 1.8C4.2 17.8 3 15.3 3 12.4A4.4 4.4 0 0 1 7.6 8z"/><path d="M8 11v4M6 13h4"/><circle cx="16.2" cy="11.8" r=".95" fill="currentColor" stroke="none"/><circle cx="14.6" cy="14" r=".95" fill="currentColor" stroke="none"/>',
    bot: '<rect x="5" y="9" width="14" height="10" rx="2"/><path d="M12 5v4M9.5 4h5M8.8 13.2h.01M15.2 13.2h.01M9.5 16h5"/>',
    sparkles: '<path d="M11 3.5l1.6 4.4 4.4 1.6-4.4 1.6L11 15.5l-1.6-4.4L5 9.5l4.4-1.6L11 3.5zM18.5 15l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3z"/>',
    cpu: '<rect x="7" y="7" width="10" height="10" rx="1.2"/><rect x="10" y="10" width="4" height="4" rx=".6"/><path d="M10 3.2v3M14 3.2v3M10 17.8v3M14 17.8v3M3.2 10h3M3.2 14h3M17.8 10h3M17.8 14h3"/>',
    'chart-bar': '<path d="M4 20h16M7.2 20v-6.4M12 20V5.6M16.8 20v-9.4"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
    users: '<circle cx="9.2" cy="8.6" r="3.1"/><path d="M3.6 19.2c.6-3 2.8-4.7 5.6-4.7s5 1.7 5.6 4.7M15.8 5.7a3 3 0 0 1 0 5.8M17.4 14.8c1.7.5 2.7 1.9 3.1 4.2"/>',
    route: '<path d="M5.4 5.6h4.8a3 3 0 0 1 0 6H8.6a3 3 0 0 0 0 6h4.8"/><circle cx="4" cy="5.6" r="1.5"/><circle cx="20" cy="17.6" r="1.5"/>',
    layers: '<path d="M12 3.4l8.6 4.7-8.6 4.7L3.4 8.1 12 3.4zM3.4 12.6l8.6 4.7 8.6-4.7M3.4 16.9l8.6 4.7 8.6-4.7"/>',
    'alert-triangle': '<path d="M12 4.2L2.9 20h18.2L12 4.2zM12 10.2v4.4M12 17.1v.1"/>',
    search: '<circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6L20.6 20.6"/>',
    globe: '<circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c2.6 2.4 4 5.2 4 8.6s-1.4 6.2-4 8.6c-2.6-2.4-4-5.2-4-8.6s1.4-6.2 4-8.6z"/>',
    'file-text': '<path d="M6 3h8l4 4v14H6V3zM14 3v4h4M9.2 12h5.6M9.2 15.8h5.6"/>',
    database: '<ellipse cx="12" cy="5.8" rx="7.6" ry="2.8"/><path d="M4.4 5.8v12.4c0 1.6 3.4 2.9 7.6 2.9s7.6-1.3 7.6-2.9V5.8M4.4 12c0 1.6 3.4 2.9 7.6 2.9s7.6-1.3 7.6-2.9"/>',
    wand: '<path d="M5 19L16.4 7.6M13.6 4.6l1 2.9 2.9 1-2.9 1-1 2.9-1-2.9-2.9-1 2.9-1 1-2.9zM6.4 4l.6 1.9 1.9.6-1.9.6L6.4 9l-.6-1.9L3.9 6.5l1.9-.6L6.4 4z"/>',
    message: '<path d="M4.4 5.4h15.2v11.2H9.2L4.4 20V5.4z"/><path d="M8 9.2h8M8 12.2h5"/>',
    flag: '<path d="M6.2 21V3.8M6.2 4.4h11.6l-2.4 3.9 2.4 3.9H6.2"/>',
    lightbulb: '<path d="M9.2 17.8h5.6M10.2 21h3.6M12 3.2a6 6 0 0 0-3.5 10.9c.8.6 1.2 1.3 1.2 2.1h4.6c0-.8.4-1.5 1.2-2.1A6 6 0 0 0 12 3.2z"/>',
    video: '<rect x="3" y="6" width="12" height="12" rx="1.4"/><path d="M15 10.2l6-3v9.6l-6-3"/>',
    image: '<rect x="3.6" y="4.8" width="16.8" height="14.4" rx="1.4"/><path d="M3.6 16l4.7-4.7 3 3 3.4-3.4 5.7 5.7"/><circle cx="15.6" cy="8.7" r="1.5"/>',
    mic: '<path d="M12 14.8a3.4 3.4 0 0 0 3.4-3.4V6.2a3.4 3.4 0 0 0-6.8 0v5.2A3.4 3.4 0 0 0 12 14.8zM5.8 11.4a6.2 6.2 0 0 0 12.4 0M12 17.6V21M9 21h6"/>',
    code: '<path d="M9 7.2L3.8 12 9 16.8M15 7.2L20.2 12 15 16.8"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.2V12l3.2 2"/>',
    compass: '<circle cx="12" cy="12" r="8.4"/><path d="M15 9l-2 5.6-5.6 2 2-5.6L15 9z"/>',
    'check-circle': '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.5 2.5 4.7-5.2"/>',
    pen: '<path d="M4 20l1.1-4.2L16.2 4.7l3.1 3.1L8.2 18.9 4 20zM13.4 7.5l3.1 3.1"/>',
    eye: '<path d="M2.6 12S6.1 6.2 12 6.2 21.4 12 21.4 12 17.9 17.8 12 17.8 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.7"/>',
    key: '<circle cx="8" cy="15.4" r="3.6"/><path d="M10.6 12.8L20 3.4M17.2 6.2l2 2M14.8 8.6l2 2"/>',
    link: '<path d="M10.2 13.8a4 4 0 0 0 5.6 0l2.8-2.8a4 4 0 0 0-5.6-5.6L11.5 6.9M13.8 10.2a4 4 0 0 0-5.6 0L5.4 13a4 4 0 0 0 5.6 5.6l1.4-1.4"/>',
    'help-circle': '<circle cx="12" cy="12" r="8.8"/><path d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.4c-.8.4-1.2 1-1.2 1.9v.3"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>'
  };

  var CH = {
    CD01: 'landmark',
    CD02: 'shield-check',
    CD03: 'book-open',
    CD04: 'palette',
    CD05: 'clipboard',
    CD06: 'chart-bar'
  };

  var RULES = [
    [/\ban toan mang\b|\bdao duc\b|\bbat nat\b|\blua dao\b|\bma doc\b|\bdanh tinh\b|\bdang nhap\b|\bdang xuat\b/, 'shield-check'],
    [/\bphap ly\b|\bcan cu\b|\bnghi dinh\b|\bthong tu\b|\bluat\b|\bche tai\b|\bquy pham\b|\bnghi quyet\b/, 'landmark'],
    [/\bquy trinh\b|\bquy uoc\b|\btrinh tu\b|\bbuoc\b|\bvong\b|\bchang\b|\bgiai doan\b/, 'route'],
    [/\bloi\b|\brui ro\b|\bthat bai\b|\bhong\b|\blo hong\b|\bsai\b|\blech\b|\bcanh bao\b|\bvi pham\b/, 'alert-triangle'],
    [/\bmuc tieu\b|\buu tien\b|\btrong tam\b|\bdinh huong\b|\bdanh doi\b|\blua chon\b/, 'target'],
    [/\bap luc\b|\bhieu lam\b|\bnham lan\b/, 'lightbulb'],
    [/\bkhao thi\b|\bdanh gia\b|\bkiem tra\b|\brubric\b|\bma tran\b|\bcham\b|\bbang kiem\b|\bchi so\b|\bdo luong\b|\btieu chi\b|\bthang do\b/, 'clipboard'],
    [/\bkhung\b|\btang\b|\bnen tang\b|\bmien\b|\bcap do\b|\bcao do\b/, 'layers'],
    [/\bke hoach\b|\blo trinh\b|\btrien khai\b|\bhanh dong\b|\btuan\b|\blich\b|\bbuoi\b/, 'calendar'],
    [/\bsu pham\b|\bbai day\b|\bgiao an\b|\bthiet ke bai\b|\bchuong trinh\b|\bnoi dung day\b/, 'book-open'],
    [/\bnang luc\b|\bchuan dau ra\b|\bdao tao\b|\bboi duong\b/, 'graduation-cap'],
    [/\btro ly\b|\bgem\b|\bchatbot\b|\bagent\b/, 'bot'],
    [/\btri tue nhan tao\b|\bsinh thanh\b|\bllm\b/, 'sparkles'],
    [/\bhoc lieu\b|\bsang tao\b|\binfographic\b|\bdo hoa\b|\bthiet ke\b|\bmau sac\b|\btrinh bay\b/, 'palette'],
    [/\btro choi\b|\bgame\b|\bgamif/, 'gamepad'],
    [/\bvideo\b|\bquay phim\b|\bdung phim\b|\bphim\b/, 'video'],
    [/\bam thanh\b|\baudio\b|\bgiong noi\b|\bthu am\b|\bgiong\b/, 'mic'],
    [/\bhinh anh\b|\b3d\b|\btruc quan\b/, 'image'],
    [/\bmarkdown\b|\blatex\b|\bhtml\b|\bcss\b|\bma nguon\b|\bky thuat\b|\bma cau hoi\b/, 'code'],
    [/\bvan ban\b|\bbieu mau\b|\bho so\b|\btep\b|\bde kiem tra\b|\bde thi\b|\bphieu\b/, 'file-text'],
    [/\bdu lieu\b|\bkho dung chung\b|\bngan hang\b|\bluu tru\b|\bco so du lieu\b/, 'database'],
    [/\bprompt\b|\bcau lenh\b|\btu khoa\b/, 'wand'],
    [/\bgiao tiep\b|\blien lac\b|\bphan hoi\b|\btrao doi\b|\bkenh\b|\bzalo\b/, 'message'],
    [/\bcam ket\b|\bnguyen tac\b|\bdong thuan\b|\bhien chuong\b|\btuyen ngon\b/, 'flag'],
    [/\bnhan luc\b|\bnhom\b|\bto chuyen mon\b|\bdoi ngu\b|\bnong cot\b|\bvai tro\b|\bphu huynh\b|\bgiao vien\b|\bto truong\b|\bhoc sinh\b/, 'users'],
    [/\bthiet bi\b|\bcong nghe\b|\bphan mem\b|\bcong cu\b|\bmay tinh\b|\bha tang\b/, 'cpu'],
    [/\btra cuu\b|\btim kiem\b|\bkiem chung\b|\bxac minh\b|\bxac thuc\b|\bsift\b|\btruy goc\b/, 'search'],
    [/\binternet\b|\bwebsite\b|\btruc tuyen\b|\btoan cau\b|\bmang may\b/, 'globe'],
    [/\bthoi gian\b|\bthoi luong\b|\bphut\b|\bgiay\b|\bgio\b|\bdeadline\b/, 'clock'],
    [/\bsoan thao\b|\bbien ban\b|\bvan phong\b|\bviet lai\b|\bviet cho\b/, 'pen'],
    [/\bquan sat\b|\bdau hieu\b|\bnhan ra\b|\bnhan dien\b/, 'eye'],
    [/\blien ket\b|\bneo vao\b|\bgan voi\b|\bgan nguon\b/, 'link'],
    [/\bdieu kien\b|\byeu cau\b|\btieu chuan\b|\bdat chuan\b|\bdat duoc\b/, 'check-circle'],
    [/\bcau hoi\b/, 'help-circle'],
    [/\bviec\b|\bchot\b|\bket luan\b/, 'check-circle'],
    [/\bslide\b|\btrinh chieu\b|\bbai giang\b/, 'presentation']
  ];

  function svg(name, size, sw) {
    var body = P[name] || P.layers;
    size = size || 14;
    sw = sw || 1.9;
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" ' +
      'stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function norm(s) {
    return String(s || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  function pick(title, chId) {
    var t = norm(String(title).replace(/\bAI\b/g, 'trí tuệ nhân tạo'))
      .replace(/tra loi|loi ich|loi the|cot loi/g, ' ');
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(t)) return RULES[i][1];
    }
    return CH[chId] || 'layers';
  }

  window.ICONS = { svg: svg, pick: pick, CH: CH };
})();
